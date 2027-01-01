// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
/**
 * Clasificador determinista trilingüe (es/en/zh) para el globo universal de feedback.
 * Cero dependencias externas, cero APIs de pago, detección de duplicados por Jaccard.
 */

export const CLASSIFIER_VERSION = "rules-v1";

const TYPE_RULES = Object.freeze([
  {
    type: "seguridad",
    chip: "tipo_seguridad",
    minSeverity: "high",
    weight: 4.0,
    re: /\b(xss|csrf|sql\s*injection|sqli|token|password|passwd|secret|leak|vulnerab|exploit|auth\s*bypass)\b|contrase[nñ]a|secreto|fuga\s+de\s+datos|漏洞|安全|密码|注入/i,
  },
  {
    type: "fisica",
    chip: "tipo_fisica",
    minSeverity: "medium",
    weight: 2.5,
    re: /\b(soc|soh|voltage|voltaje|current|corriente|torque|pid|pwm|sensor|adc|ohm|ecuaci[oó]n|f[oó]rmula|c[aá]lculo|simulaci[oó]n|physics|formula|calculation|battery|bater[ií]a|tanque|tank|cpg)\b|物理|公式|计算|传感器|电池|电压/i,
  },
  {
    type: "i18n",
    chip: "tipo_i18n",
    minSeverity: "medium",
    weight: 2.8,
    re: /\b(i18n|idioma|traducc|ingles|ingl[eé]s|chino|espa[nñ]ol|sin\s+traducir|mojibake|acento|accent|translation|language|untranslated|encoding|utf-?8)\b|翻译|中文|英文|语言|乱码/i,
  },
  {
    type: "falla",
    chip: "tipo_falla",
    minSeverity: "medium",
    weight: 3.0,
    re: /\b(error|bug|falla|no\s+funciona|roto|crash|404|500|freeze|congel|pantalla\s+en\s+blanco|broken|doesn'?t\s+work|fail|exception|trab[oó]|bloquea)\b|故障|报错|崩溃|打不开|无法|错误/i,
  },
  {
    type: "ux",
    chip: "tipo_ux",
    minSeverity: "low",
    weight: 2.0,
    re: /\b(bot[oó]n|button|men[uú]|menu|m[oó]vil|mobile|scroll|oscuro|dark\s*mode|claro|lento|slow|confuso|dise[nñ]o|layout|responsive|accesib|teclado)\b|按钮|界面|卡顿|手机|深色|浅色|布局/i,
  },
  {
    type: "contenido",
    chip: "tipo_contenido",
    minSeverity: "low",
    weight: 2.0,
    re: /\b(wiki|art[ií]culo|article|cita|citation|explicaci[oó]n|gu[ií]a|tour|typo|ortograf[ií]a|spelling|documentation|tutorial|diagrama|diagram)\b|文章|说明|引用|教程|导览|错别字/i,
  },
  {
    type: "mejora",
    chip: "tipo_mejora",
    minSeverity: "low",
    weight: 1.8,
    re: /\b(sugerencia|agregar|a[nñ]adir|mejorar|ser[ií]a\s+bueno|podr[ií]a|falta|feature|suggest|improve|add|wish|enhancement|nuevo|nueva)\b|建议|增加|优化|希望|改进|功能/i,
  },
]);

const CRITICAL_RE = /\b(crash|pantalla\s+en\s+blanco|data\s*loss|p[eé]rdida\s+de\s+datos|500|no\s+puedo\s+entrar|cannot\s+login|exam\s*blocked|examen\s+bloqueado|rce|xss)\b|崩溃|白屏|无法登录|严重/i;
const HIGH_RE = /\b(no\s+funciona|doesn'?t\s+work|broken|compil|404|error\s+al\s+guardar|save\s+failed|bloquea|freeze|no\s+carga)\b|无法|报错|失败|打不开/i;

const SEVERITY_RANK = Object.freeze({ low: 1, medium: 2, high: 3, critical: 4 });
const SEVERITY_CHIP = Object.freeze({
  critical: "sev_critical",
  high: "sev_high",
  medium: "sev_medium",
  low: "sev_low",
});

export function normalizeTextForTokens(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenizeForJaccard(text) {
  const norm = normalizeTextForTokens(text);
  if (!norm) return new Set();
  const tokens = norm.split(" ").filter((t) => t.length >= 3);
  return new Set(tokens);
}

export function jaccardSimilarity(setA, setB) {
  if (!setA.size || !setB.size) return 0;
  let intersection = 0;
  for (const tok of setA) {
    if (setB.has(tok)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union > 0 ? intersection / union : 0;
}

export function sanitizePagePath(rawPath) {
  const raw = String(rawPath || "/").trim().slice(0, 255);
  if (!raw.startsWith("/")) return "/";
  const qIdx = raw.indexOf("?");
  const hashIdx = raw.indexOf("#");
  const endIdx = hashIdx >= 0 ? hashIdx : raw.length;
  if (qIdx < 0 || qIdx > endIdx) {
    return raw.slice(0, endIdx).replace(/[^\w\-./]/g, "") || "/";
  }
  const basePath = raw.slice(0, qIdx).replace(/[^\w\-./]/g, "") || "/";
  const qs = raw.slice(qIdx + 1, endIdx);
  const caseMatch = qs.match(/(?:^|&)case=(CP-\d{2})(?:&|$)/i);
  if (caseMatch) return `${basePath}?case=${caseMatch[1].toUpperCase()}`;
  const pracMatch = qs.match(/(?:^|&)prac=([a-z0-9_]{1,24})(?:&|$)/i);
  if (pracMatch) return `${basePath}?prac=${pracMatch[1].toLowerCase()}`;
  return basePath;
}

export function inferModuleCode(pagePath, explicitModule) {
  const p = String(pagePath || "").toLowerCase();
  const exp = String(explicitModule || "").toLowerCase().trim();
  if (exp === "escaner_obd_exam") return "escaner_obd_exam";
  if (p.includes("/iot/") || p.includes("iot.html")) {
    const cp = p.match(/case=(cp-\d{2})/i);
    return cp ? `iot_${cp[1].replace("-", "")}` : "mod_iot";
  }
  if (p.includes("/escaner/") || p.includes("/simucanbus/") || p.includes("/simucanconnect/")) return "mod_can";
  if (p.includes("/hexapodo/") || p.includes("robotica-movil")) return "mod_hexapodo";
  if (p.includes("/wiki/")) return "mod_wiki";
  if (p.includes("/eval/")) return "mod_eval";
  if (p.includes("/web/") || p.includes("electromovilidad")) return "mod_bev";
  return "mod_portal";
}

export function moduleToChipCode(moduleCode) {
  const m = String(moduleCode || "");
  if (m.startsWith("iot_") || m === "mod_iot") return "mod_iot";
  if (m === "escaner_obd_exam" || m === "mod_can") return "mod_can";
  if (m === "mod_hexapodo") return "mod_hexapodo";
  if (m === "mod_wiki") return "mod_wiki";
  if (m === "mod_eval") return "mod_eval";
  if (m === "mod_bev") return "mod_bev";
  return "mod_portal";
}

export function classifyFeedback({ comment, pagePath, moduleCode, uiLang = "es" }) {
  const cleanComment = String(comment || "").trim().slice(0, 2000);
  const safePath = sanitizePagePath(pagePath);
  const resolvedModule = inferModuleCode(safePath, moduleCode);
  const modChip = moduleToChipCode(resolvedModule);

  let bestType = "otro";
  let bestScore = 0;
  let minSev = "low";
  const matchedChips = new Set(["st_new", modChip]);

  for (const rule of TYPE_RULES) {
    if (rule.re.test(cleanComment)) {
      matchedChips.add(rule.chip);
      if (rule.weight > bestScore) {
        bestScore = rule.weight;
        bestType = rule.type;
        minSev = rule.minSeverity;
      }
    }
  }

  if (bestType === "otro") {
    bestType = "mejora";
    matchedChips.add("tipo_mejora");
    bestScore = 0.5;
  }

  let severity = minSev;
  if (CRITICAL_RE.test(cleanComment)) {
    severity = "critical";
  } else if (HIGH_RE.test(cleanComment) && SEVERITY_RANK.high > SEVERITY_RANK[severity]) {
    severity = "high";
  }
  matchedChips.add(SEVERITY_CHIP[severity]);

  const confidence = Math.min(0.95, Math.max(0.5, Number((0.45 + bestScore * 0.12).toFixed(3))));
  const suggestions = [];
  if (resolvedModule.startsWith("iot_cp")) {
    const cpCode = resolvedModule.replace("iot_cp", "CP-");
    suggestions.push({
      type: "module_ref",
      label_es: `Revisar ${cpCode}`,
      label_en: `Inspect ${cpCode}`,
      label_zh: `查看 ${cpCode}`,
      href: `/IoT/lab.html?case=${cpCode}`,
    });
  }
  if (bestType === "i18n") {
    suggestions.push({
      type: "wiki_ref",
      label_es: "Verificar paridad es/en/zh",
      label_en: "Verify es/en/zh parity",
      label_zh: "检查三语对照",
      href: safePath,
    });
  }

  return {
    commentText: cleanComment,
    pagePath: safePath,
    moduleCode: resolvedModule,
    uiLang: ["es", "en", "zh"].includes(uiLang) ? uiLang : "es",
    classifiedType: bestType,
    severity,
    status: "new",
    classifierVersion: CLASSIFIER_VERSION,
    confidence,
    chipCodes: Array.from(matchedChips),
    suggestions,
  };
}
