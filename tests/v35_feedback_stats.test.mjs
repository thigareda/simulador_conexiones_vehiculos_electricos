// SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  classifyFeedback,
  jaccardSimilarity,
  tokenizeForJaccard,
  sanitizePagePath,
} from "../api/lib/feedback-classifier.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("classifyFeedback: trilingüe (es/en/zh) + inferencia de módulo IoT CP", () => {
  const esRes = classifyFeedback({
    comment: "El sensor ultrasónico no funciona y marca error 500 al guardar",
    pagePath: "/IoT/lab.html?case=CP-09&token=secret",
    uiLang: "es",
  });
  assert.equal(esRes.classifiedType, "falla");
  assert.equal(esRes.severity, "critical");
  assert.equal(esRes.moduleCode, "iot_cp09");
  assert.equal(esRes.pagePath, "/IoT/lab.html?case=CP-09");
  assert.ok(esRes.chipCodes.includes("mod_iot"));
  assert.ok(esRes.chipCodes.includes("sev_critical"));

  const zhRes = classifyFeedback({
    comment: "翻译缺失中文界面建议优化",
    pagePath: "/wiki/index.html",
    uiLang: "zh",
  });
  assert.equal(zhRes.classifiedType, "i18n");
  assert.equal(zhRes.moduleCode, "mod_wiki");
  assert.ok(zhRes.chipCodes.includes("tipo_i18n"));

  const secRes = classifyFeedback({
    comment: "Possible XSS vulnerability in comment field",
    pagePath: "/hub.html",
    uiLang: "en",
  });
  assert.equal(secRes.classifiedType, "seguridad");
  assert.ok(secRes.severity === "high" || secRes.severity === "critical");
});

test("jaccardSimilarity detecta comentarios duplicados >= 0.65", () => {
  const a = tokenizeForJaccard("El botón de compilar en CP-09 no funciona en Arduino Uno");
  const b = tokenizeForJaccard("El botón de compilar en CP-09 no funciona con Arduino Uno");
  const sim = jaccardSimilarity(a, b);
  assert.ok(sim >= 0.65, `sim=${sim}`);
});

test("sanitizePagePath elimina parámetros sensibles", () => {
  assert.equal(sanitizePagePath("/unirse.html?token=abc123&foo=bar"), "/unirse.html");
  assert.equal(sanitizePagePath("/IoT/lab.html?case=cp-14&extra=1"), "/IoT/lab.html?case=CP-14");
});

test("Contador de visitas exclusivo en index.html y KNOWN_KEYS incluye hexapodo_cnn e iot_lab", () => {
  const tourEngine = fs.readFileSync(path.join(root, "site/js/tour-engine.js"), "utf8");
  assert.ok(tourEngine.includes('"hexapodo_cnn"'));
  assert.ok(tourEngine.includes('"iot_lab"'));

  const indexHtml = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.ok(indexHtml.includes("ddk_landing_stats"));

  for (const name of fs.readdirSync(root).filter((f) => f.endsWith(".html") && f !== "index.html")) {
    const html = fs.readFileSync(path.join(root, name), "utf8");
    assert.ok(!html.includes("ddk_landing_stats"), `${name} no debe tener ddk_landing_stats`);
  }
});

test("visitas.html y visitas.css usan tokens --ddk-* y topbar canónica sin hexadecimales fijos ni Tailwind", () => {
  const html = fs.readFileSync(path.join(root, "visitas.html"), "utf8");
  const css = fs.readFileSync(path.join(root, "site/css/visitas.css"), "utf8");
  assert.ok(html.includes("data-ddk-theme"));
  assert.ok(html.includes("ddk_mode_toggle"));
  assert.ok(html.includes("lang-btn"));
  assert.ok(html.includes("ddk-visitas-clean"));
  assert.ok(!html.includes("tailwind"));
  assert.ok(!css.includes("#163042"));
  assert.ok(!css.includes("#F2F6F9"));
  assert.ok(css.includes("var(--ddk-bg-surface)"));
  assert.ok(css.includes("var(--ddk-purple)"));
  assert.ok(css.includes("var(--ddk-aquamarine)"));
});
