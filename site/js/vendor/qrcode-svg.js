// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Didaktikos · Generador local de códigos QR en SVG (100 % offline, CSP-safe)
 * Implementa codificación Byte-mode QR (Versiones 1–6, EC Nivel L) con Reed-Solomon GF(256).
 */
(function () {
  "use strict";

  // Tablas GF(256) con polinomio 0x11D
  var EXP = new Uint8Array(512);
  var LOG = new Uint8Array(256);
  (function initGf() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
  })();

  function gfMul(a, b) {
    return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function rsGenerator(ecCount) {
    var poly = [1];
    for (var i = 0; i < ecCount; i++) {
      var next = new Array(poly.length + 1).fill(0);
      var factor = EXP[i];
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecCount) {
    var gen = rsGenerator(ecCount);
    var res = new Array(data.length + ecCount).fill(0);
    for (var i = 0; i < data.length; i++) res[i] = data[i];
    for (var j = 0; j < data.length; j++) {
      var coef = res[j];
      if (coef !== 0) {
        for (var k = 0; k < gen.length; k++) {
          res[j + k] ^= gfMul(gen[k], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // Versiones 1..8 EC-L: [version, dataCodewords, ecCodewordsPerBlock, alignPos]
  var VERSIONS = [
    null,
    { ver: 1, data: 19, ec: 7, align: [] },
    { ver: 2, data: 34, ec: 10, align: [6, 18] },
    { ver: 3, data: 55, ec: 15, align: [6, 22] },
    { ver: 4, data: 80, ec: 20, align: [6, 26] },
    { ver: 5, data: 108, ec: 26, align: [6, 30] },
    { ver: 6, data: 136, ec: 18, blocks: 2, align: [6, 34] },
    { ver: 7, data: 156, ec: 20, blocks: 2, align: [6, 22, 38] },
    { ver: 8, data: 194, ec: 24, blocks: 2, align: [6, 24, 42] }
  ];

  function encodeData(bytes, verInfo) {
    var bits = [];
    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    }
    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, verInfo.ver >= 10 ? 16 : 8);
    for (var i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
    var maxBits = verInfo.data * 8;
    for (var t = 0; t < 4 && bits.length < maxBits; t++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    var padBytes = [0xec, 0x11];
    var pi = 0;
    while (bits.length < maxBits) {
      pushBits(padBytes[pi % 2], 8);
      pi++;
    }
    var codewords = [];
    for (var b = 0; b < bits.length; b += 8) {
      var byte = 0;
      for (var k = 0; k < 8; k++) byte = (byte << 1) | bits[b + k];
      codewords.push(byte);
    }
    var blocks = verInfo.blocks || 1;
    if (blocks === 1) {
      return codewords.concat(rsEncode(codewords, verInfo.ec));
    }
    var bSize = Math.floor(codewords.length / blocks);
    var dataBlocks = [];
    var ecBlocks = [];
    for (var bl = 0; bl < blocks; bl++) {
      var chunk = codewords.slice(bl * bSize, (bl + 1) * bSize);
      dataBlocks.push(chunk);
      ecBlocks.push(rsEncode(chunk, verInfo.ec));
    }
    var interleaved = [];
    for (var c = 0; c < bSize; c++) {
      for (var d = 0; d < blocks; d++) interleaved.push(dataBlocks[d][c]);
    }
    for (var e = 0; e < verInfo.ec; e++) {
      for (var f = 0; f < blocks; f++) interleaved.push(ecBlocks[f][e]);
    }
    return interleaved;
  }

  function buildMatrix(text) {
    var bytes = new TextEncoder().encode(String(text || ""));
    var verInfo = null;
    for (var v = 1; v < VERSIONS.length; v++) {
      if (bytes.length + 2 <= VERSIONS[v].data) { verInfo = VERSIONS[v]; break; }
    }
    if (!verInfo) verInfo = VERSIONS[VERSIONS.length - 1];

    var size = verInfo.ver * 4 + 17;
    var mat = Array.from({ length: size }, function () { return new Int8Array(size).fill(-1); });
    var fixed = Array.from({ length: size }, function () { return new Uint8Array(size); });

    function setMod(r, c, val, isFixed) {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      mat[r][c] = val ? 1 : 0;
      if (isFixed) fixed[r][c] = 1;
    }

    function drawFinder(r0, c0) {
      for (var r = -1; r <= 7; r++) {
        for (var c = -1; c <= 7; c++) {
          var inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          var border = r === 0 || r === 6 || c === 0 || c === 6;
          var center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          setMod(r0 + r, c0 + c, inBox && (border || center), true);
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (var i = 8; i < size - 8; i++) {
      setMod(6, i, i % 2 === 0, true);
      setMod(i, 6, i % 2 === 0, true);
    }

    // Alignment patterns
    var pos = verInfo.align;
    for (var a = 0; a < pos.length; a++) {
      for (var b = 0; b < pos.length; b++) {
        var ar = pos[a], ac = pos[b];
        if (fixed[ar][ac]) continue;
        for (var dr = -2; dr <= 2; dr++) {
          for (var dc = -2; dc <= 2; dc++) {
            var on = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
            setMod(ar + dr, ac + dc, on, true);
          }
        }
      }
    }

    // Reserve format info + dark module
    setMod(size - 8, 8, 1, true);
    for (var k = 0; k < 9; k++) {
      if (k !== 6) {
        if (!fixed[8][k]) fixed[8][k] = 1;
        if (!fixed[k][8]) fixed[k][8] = 1;
      }
    }
    for (var m = 0; m < 8; m++) {
      fixed[8][size - 1 - m] = 1;
      fixed[size - 1 - m][8] = 1;
    }

    // Place data bits (mask 0: (r + c) % 2 === 0)
    var codewords = encodeData(bytes, verInfo);
    var bitIdx = 0;
    var totalBits = codewords.length * 8;
    var up = true;
    for (var col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var step = 0; step < size; step++) {
        var r = up ? (size - 1 - step) : step;
        for (var dx = 0; dx < 2; dx++) {
          var c = col - dx;
          if (fixed[r][c]) continue;
          var bit = 0;
          if (bitIdx < totalBits) {
            bit = (codewords[bitIdx >> 3] >>> (7 - (bitIdx & 7))) & 1;
            bitIdx++;
          }
          var masked = ((r + c) % 2 === 0) ? (bit ^ 1) : bit;
          mat[r][c] = masked;
        }
      }
      up = !up;
    }

    // Format info for EC-L (01) + Mask 0 (000) -> BCH 15-bit: 0x77C4
    var fmt = 0x77c4;
    for (var f = 0; f < 15; f++) {
      var fBit = (fmt >>> f) & 1;
      if (f < 6) mat[f][8] = fBit;
      else if (f < 8) mat[f + 1][8] = fBit;
      else mat[size - 15 + f][8] = fBit;

      if (f < 8) mat[8][size - 1 - f] = fBit;
      else if (f < 9) mat[8][15 - f] = fBit;
      else mat[8][14 - f] = fBit;
    }

    return mat;
  }

  function toSvg(text, opts) {
    var o = opts || {};
    var px = Number(o.size || 220);
    var margin = Number(o.margin != null ? o.margin : 2);
    var dark = o.dark || "#1A132B";
    var light = o.light || "#FFFFFF";
    var mat = buildMatrix(text);
    var n = mat.length;
    var view = n + margin * 2;

    var paths = [];
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (mat[r][c] === 1) {
          paths.push("M" + (c + margin) + "," + (r + margin) + "h1v1h-1z");
        }
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + view + " " + view + '" width="' + px + '" height="' + px + '" shape-rendering="crispEdges">' +
      '<rect width="' + view + '" height="' + view + '" fill="' + light + '"/>' +
      '<path d="' + paths.join("") + '" fill="' + dark + '"/></svg>';
  }

  window.DidakQRCode = { toSvg: toSvg };
})();
