// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Cliente nativo MariaDB / MySQL (Protocolo Wire v10, Zero-Dependency)
 * Soporta pool de conexiones, consultas parametrizadas seguras y transacciones.
 */
import net from "node:net";
import crypto from "node:crypto";

const CLIENT_LONG_PASSWORD = 0x00000001;
const CLIENT_FOUND_ROWS = 0x00000002;
const CLIENT_LONG_FLAG = 0x00000004;
const CLIENT_CONNECT_WITH_DB = 0x00000008;
const CLIENT_PROTOCOL_41 = 0x00000200;
const CLIENT_TRANSACTIONS = 0x00002000;
const CLIENT_SECURE_CONNECTION = 0x00008000;
const CLIENT_PLUGIN_AUTH = 0x00080000;

const UTF8MB4_UNICODE_CI = 224; // utf8mb4_unicode_ci

const NUMERIC_TYPES = new Set([
  0x01, // TINY
  0x02, // SHORT
  0x03, // LONG
  0x04, // FLOAT
  0x05, // DOUBLE
  0x08, // LONGLONG
  0x09, // INT24
]);

function sha1(buf) {
  return crypto.createHash("sha1").update(buf).digest();
}

function xorBuffers(a, b) {
  const out = Buffer.allocUnsafe(a.length);
  for (let i = 0; i < a.length; i++) out[i] = a[i] ^ b[i];
  return out;
}

function mysqlNativePassword(password, scramble) {
  if (!password) return Buffer.alloc(0);
  const stage1 = sha1(Buffer.from(password, "utf8"));
  const stage2 = sha1(stage1);
  const combined = sha1(Buffer.concat([scramble, stage2]));
  return xorBuffers(stage1, combined);
}

function readLenEncInt(buf, offset) {
  const first = buf[offset];
  if (first < 0xfb) return { value: first, next: offset + 1 };
  if (first === 0xfb) return { value: null, next: offset + 1 };
  if (first === 0xfc) return { value: buf.readUInt16LE(offset + 1), next: offset + 3 };
  if (first === 0xfd) {
    const val = buf[offset + 1] | (buf[offset + 2] << 8) | (buf[offset + 3] << 16);
    return { value: val, next: offset + 4 };
  }
  if (first === 0xfe) {
    const val = Number(buf.readBigUInt64LE(offset + 1));
    return { value: val, next: offset + 9 };
  }
  throw new Error(`Invalid lenenc int marker: 0x${first.toString(16)}`);
}

function readLenEncStr(buf, offset) {
  const { value: len, next } = readLenEncInt(buf, offset);
  if (len === null) return { value: null, next };
  return {
    value: buf.toString("utf8", next, next + len),
    next: next + len,
  };
}

function writeLenEncInt(n) {
  if (n < 251) return Buffer.from([n]);
  if (n < 65536) {
    const b = Buffer.allocUnsafe(3);
    b[0] = 0xfc;
    b.writeUInt16LE(n, 1);
    return b;
  }
  if (n < 16777216) {
    const b = Buffer.allocUnsafe(4);
    b[0] = 0xfd;
    b[1] = n & 0xff;
    b[2] = (n >> 8) & 0xff;
    b[3] = (n >> 16) & 0xff;
    return b;
  }
  const b = Buffer.allocUnsafe(9);
  b[0] = 0xfe;
  b.writeBigUInt64LE(BigInt(n), 1);
  return b;
}

export function escapeValue(val) {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "boolean") return val ? "1" : "0";
  if (typeof val === "number") {
    if (!Number.isFinite(val)) throw new Error("Non-finite number in SQL parameter");
    return String(val);
  }
  if (typeof val === "bigint") return val.toString();
  if (val instanceof Date) {
    const pad = (n, w = 2) => String(n).padStart(w, "0");
    return `'${val.getUTCFullYear()}-${pad(val.getUTCMonth() + 1)}-${pad(val.getUTCDate())} ${pad(val.getUTCHours())}:${pad(val.getUTCMinutes())}:${pad(val.getUTCSeconds())}.${pad(val.getUTCMilliseconds(), 3)}'`;
  }
  if (typeof val === "object") {
    return escapeValue(JSON.stringify(val));
  }
  const str = String(val)
    .replace(/\\/g, "\\\\")
    .replace(/\0/g, "\\0")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r")
    .replace(/\x1a/g, "\\Z")
    .replace(/'/g, "\\'")
    .replace(/"/g, '\\"');
  return `'${str}'`;
}

export function formatSql(sql, params = []) {
  if (!params || params.length === 0) return sql;
  let idx = 0;
  let inSingle = false;
  let inDouble = false;
  let out = "";
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === "\\" && (inSingle || inDouble)) {
      out += ch + (sql[i + 1] || "");
      i++;
      continue;
    }
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
      out += ch;
      continue;
    }
    if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
      out += ch;
      continue;
    }
    if (ch === "?" && !inSingle && !inDouble) {
      if (idx >= params.length) {
        throw new Error(`Missing SQL parameter at index ${idx}`);
      }
      out += escapeValue(params[idx++]);
      continue;
    }
    out += ch;
  }
  return out;
}

class MariaConnection {
  constructor(config) {
    this.config = config;
    this.socket = null;
    this.buffer = Buffer.alloc(0);
    this.waiters = [];
    this.closed = false;
    this.inUse = false;
  }

  connect() {
    return new Promise((resolve, reject) => {
      const sock = net.createConnection({
        host: this.config.host || "127.0.0.1",
        port: Number(this.config.port || 3306),
      });
      this.socket = sock;
      sock.setNoDelay(true);
      sock.setTimeout(Number(this.config.socketTimeoutMs || 15_000));
      sock.on("timeout", () => {
        const err = new Error("MariaDB socket timeout");
        this.closed = true;
        this.#rejectAll(err);
        sock.destroy(err);
      });

      sock.on("data", (chunk) => {
        this.buffer = Buffer.concat([this.buffer, chunk]);
        this.#drainPackets();
      });

      sock.on("error", (err) => {
        this.closed = true;
        this.#rejectAll(err);
        reject(err);
      });

      sock.on("close", () => {
        this.closed = true;
        this.#rejectAll(new Error("MariaDB connection closed"));
      });

      sock.once("connect", async () => {
        try {
          const handshake = await this.#readPacket();
          await this.#authenticate(handshake.payload);
          resolve();
        } catch (err) {
          this.destroy();
          reject(err);
        }
      });
    });
  }

  #rejectAll(err) {
    while (this.waiters.length) {
      const w = this.waiters.shift();
      w.reject(err);
    }
  }

  #drainPackets() {
    while (this.waiters.length > 0 && this.buffer.length >= 4) {
      const len = this.buffer[0] | (this.buffer[1] << 8) | (this.buffer[2] << 16);
      if (this.buffer.length < 4 + len) break;
      const seq = this.buffer[3];
      const payload = this.buffer.subarray(4, 4 + len);
      this.buffer = this.buffer.subarray(4 + len);
      const waiter = this.waiters.shift();
      waiter.resolve({ seq, payload });
    }
  }

  #readPacket() {
    return new Promise((resolve, reject) => {
      if (this.closed) return reject(new Error("Connection is closed"));
      this.waiters.push({ resolve, reject });
      this.#drainPackets();
    });
  }

  #writePacket(payload, seq) {
    const header = Buffer.allocUnsafe(4);
    header[0] = payload.length & 0xff;
    header[1] = (payload.length >> 8) & 0xff;
    header[2] = (payload.length >> 16) & 0xff;
    header[3] = seq & 0xff;
    this.socket.write(Buffer.concat([header, payload]));
  }

  async #authenticate(payload) {
    const protocolVersion = payload[0];
    if (protocolVersion !== 10) {
      throw new Error(`Unsupported MariaDB protocol version: ${protocolVersion}`);
    }
    let pos = 1;
    const nulIdx = payload.indexOf(0, pos);
    pos = nulIdx + 1;
    pos += 4; // connection_id
    const scramble1 = payload.subarray(pos, pos + 8);
    pos += 8;
    pos += 1; // filler
    pos += 2; // cap_low
    pos += 1; // charset
    pos += 2; // status_flags
    pos += 2; // cap_high
    const authPluginDataLen = payload[pos];
    pos += 1;
    pos += 10; // reserved
    const scramble2Len = Math.max(13, authPluginDataLen - 8);
    const scramble2 = payload.subarray(pos, pos + scramble2Len - 1);
    const scramble = Buffer.concat([scramble1, scramble2]);

    const authResp = mysqlNativePassword(this.config.password || "", scramble);
    const flags =
      CLIENT_LONG_PASSWORD |
      CLIENT_FOUND_ROWS |
      CLIENT_LONG_FLAG |
      CLIENT_CONNECT_WITH_DB |
      CLIENT_PROTOCOL_41 |
      CLIENT_TRANSACTIONS |
      CLIENT_SECURE_CONNECTION |
      CLIENT_PLUGIN_AUTH;

    const head = Buffer.alloc(32);
    head.writeUInt32LE(flags >>> 0, 0);
    head.writeUInt32LE(0x01000000, 4); // max_packet_size 16MB
    head[8] = UTF8MB4_UNICODE_CI;

    const userBuf = Buffer.from(`${this.config.user}\0`, "utf8");
    const authLenBuf = writeLenEncInt(authResp.length);
    const dbBuf = Buffer.from(`${this.config.database}\0`, "utf8");
    const pluginBuf = Buffer.from("mysql_native_password\0", "utf8");

    const authPacket = Buffer.concat([head, userBuf, authLenBuf, authResp, dbBuf, pluginBuf]);
    this.#writePacket(authPacket, 1);

    const resp = await this.#readPacket();
    if (resp.payload[0] === 0xff) {
      throw this.#parseError(resp.payload);
    }
    if (resp.payload[0] !== 0x00) {
      throw new Error(`Unexpected auth response packet: 0x${resp.payload[0].toString(16)}`);
    }
  }

  #parseError(payload) {
    const errno = payload.readUInt16LE(1);
    let offset = 3;
    let sqlState = "";
    if (payload[offset] === 0x23) {
      sqlState = payload.toString("utf8", offset + 1, offset + 6);
      offset += 6;
    }
    const message = payload.toString("utf8", offset);
    const err = new Error(`MariaDB [${errno}/${sqlState}]: ${message}`);
    err.errno = errno;
    err.sqlState = sqlState;
    return err;
  }

  #parseOk(payload) {
    let offset = 1;
    const affected = readLenEncInt(payload, offset);
    offset = affected.next;
    const insert = readLenEncInt(payload, offset);
    return {
      affectedRows: affected.value,
      insertId: insert.value,
    };
  }

  #parseColumnDef(payload) {
    let pos = 0;
    for (let i = 0; i < 4; i++) {
      pos = readLenEncStr(payload, pos).next; // catalog, schema, table, org_table
    }
    const nameRes = readLenEncStr(payload, pos);
    pos = nameRes.next;
    pos = readLenEncStr(payload, pos).next; // org_name
    pos += 1; // fixed length 0x0c
    pos += 2; // charset
    pos += 4; // column_length
    const columnType = payload[pos];
    return { name: nameRes.value, columnType };
  }

  async query(sql, params = []) {
    const finalSql = formatSql(sql, params);
    const sqlBuf = Buffer.from(finalSql, "utf8");
    const cmdBuf = Buffer.allocUnsafe(1 + sqlBuf.length);
    cmdBuf[0] = 0x03; // COM_QUERY
    sqlBuf.copy(cmdBuf, 1);

    this.#writePacket(cmdBuf, 0);
    const first = await this.#readPacket();
    const marker = first.payload[0];

    if (marker === 0x00) {
      return this.#parseOk(first.payload);
    }
    if (marker === 0xff) {
      throw this.#parseError(first.payload);
    }

    const colCount = readLenEncInt(first.payload, 0).value;
    const columns = [];
    for (let i = 0; i < colCount; i++) {
      const colPkt = await this.#readPacket();
      columns.push(this.#parseColumnDef(colPkt.payload));
    }

    const eof1 = await this.#readPacket();
    if (eof1.payload[0] !== 0xfe || eof1.payload.length >= 9) {
      throw new Error("Expected EOF after column definitions");
    }

    const rows = [];
    while (true) {
      const pkt = await this.#readPacket();
      if (pkt.payload[0] === 0xff) {
        throw this.#parseError(pkt.payload);
      }
      if (pkt.payload[0] === 0xfe && pkt.payload.length < 9) {
        break;
      }
      const row = {};
      let pos = 0;
      for (let i = 0; i < colCount; i++) {
        const cell = readLenEncStr(pkt.payload, pos);
        pos = cell.next;
        const col = columns[i];
        if (cell.value === null) {
          row[col.name] = null;
        } else if (NUMERIC_TYPES.has(col.columnType)) {
          const num = Number(cell.value);
          row[col.name] = Number.isSafeInteger(num) || col.columnType === 0x04 || col.columnType === 0x05
            ? num
            : cell.value;
        } else {
          row[col.name] = cell.value;
        }
      }
      rows.push(row);
    }
    return rows;
  }

  destroy() {
    this.closed = true;
    if (this.socket) {
      this.socket.destroy();
      this.socket = null;
    }
  }
}

export class MariaPool {
  constructor(config) {
    this.config = config;
    this.maxConnections = Number(config.poolMax || 10);
    this.idle = [];
    this.total = 0;
  }

  async #acquire(deadline = Date.now() + Number(this.config.acquireTimeoutMs || 5_000)) {
    while (this.idle.length > 0) {
      const conn = this.idle.pop();
      if (!conn.closed) {
        conn.inUse = true;
        return conn;
      }
      this.total = Math.max(0, this.total - 1);
    }
    if (this.total < this.maxConnections) {
      const conn = new MariaConnection(this.config);
      this.total++;
      try {
        await conn.connect();
        conn.inUse = true;
        return conn;
      } catch (err) {
        this.total = Math.max(0, this.total - 1);
        throw err;
      }
    }
    if (Date.now() >= deadline) {
      throw Object.assign(new Error("Database connection pool exhausted"), { statusCode: 503 });
    }
    await new Promise((r) => setTimeout(r, 25));
    return this.#acquire(deadline);
  }

  #release(conn) {
    conn.inUse = false;
    if (conn.closed) {
      this.total = Math.max(0, this.total - 1);
    } else {
      this.idle.push(conn);
    }
  }

  async query(sql, params = []) {
    const conn = await this.#acquire();
    try {
      return await conn.query(sql, params);
    } finally {
      this.#release(conn);
    }
  }

  async queryOne(sql, params = []) {
    const rows = await this.query(sql, params);
    return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
  }

  async withTransaction(fn) {
    const conn = await this.#acquire();
    try {
      await conn.query("START TRANSACTION");
      const tx = {
        query: (sql, params = []) => conn.query(sql, params),
        queryOne: async (sql, params = []) => {
          const rows = await conn.query(sql, params);
          return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
        },
      };
      const result = await fn(tx);
      await conn.query("COMMIT");
      return result;
    } catch (err) {
      try {
        await conn.query("ROLLBACK");
      } catch (_) {}
      throw err;
    } finally {
      this.#release(conn);
    }
  }
}
