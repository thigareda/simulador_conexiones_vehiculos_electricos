-- SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
-- Migración aditiva Wiki v3: registra artículos f13..f29 en wiki_articles.
-- No destructiva: preserva f01..f12 y versiones previas.

INSERT INTO wiki_articles (
  article_code, article_number, slug, icon_emoji,
  title_i18n_key, desc_i18n_key, related_simulator_id, demo_route_url, is_public
) VALUES
  ('f13', '13', '13-enfriamiento-desmontaje-bateria', '❄️', 'land_m13_title', 'land_m13_desc', 6, '../web/index.html?view=batteryLab', 1),
  ('f14', '14', '14-vcu-gestion-energia', '🎛️', 'land_m14_title', 'land_m14_desc', 7, '../web/index.html?view=autonomy', 1),
  ('f15', '15', '15-pdu-seguridad-alta-tension', '🛡️', 'land_m15_title', 'land_m15_desc', 1, '../web/index.html?view=simulator&module=bevWiring', 1),
  ('f16', '16', '16-obc-carga-ccdc', '🔌', 'land_m16_title', 'land_m16_desc', 6, '../web/index.html?view=batteryLab', 1),
  ('f17', '17', '17-motor-traccion-control-refrigeracion', '⚙️', 'land_m17_title', 'land_m17_desc', 2, '../web/index.html?view=simulator&module=bevPrinciples', 1),
  ('f18', '18', '18-bus-can-cantest', '📡', 'land_m18_title', 'land_m18_desc', NULL, '../SimuCANBus/dist/index.html', 1),
  ('f19', '19', '19-cuatro-motores-electricos', '🧲', 'land_m19_title', 'land_m19_desc', 2, '../web/index.html?view=simulator&module=bevPrinciples', 1),
  ('f20', '20', '20-eje-integrado-fallas-traccion', '🔩', 'land_m20_title', 'land_m20_desc', 8, '../web/index.html?view=eprix', 1),
  ('f21', '21', '21-pruebas-mantenimiento-tren-motriz', '🧰', 'land_m21_title', 'land_m21_desc', 1, '../web/index.html?view=simulator&module=bevWiring', 1),
  ('f22', '22', '22-climatizacion-bomba-calor-ptc', '🌡️', 'land_m22_title', 'land_m22_desc', 7, '../web/index.html?view=autonomy', 1),
  ('f23', '23', '23-diagnostico-fallas-amef', '🩺', 'land_m23_title', 'land_m23_desc', NULL, '../escaner/dist/index.html', 1),
  ('f24', '24', '24-arquitecturas-hibridas-phev-erev', '🔀', 'land_m24_title', 'land_m24_desc', 5, '../web/index.html?view=simulator&module=hybridCombined', 1),
  ('f25', '25', '25-chasis-xbywire-frenado-fsae', '🛞', 'land_m25_title', 'land_m25_desc', 8, '../web/index.html?view=eprix', 1),
  ('f26', '26', '26-industria-normativa-aito-m7', '🏭', 'land_m26_title', 'land_m26_desc', NULL, '../hub.html', 1),
  ('f27', '27', '27-plataforma-didaktikos', '🚀', 'land_m27_title', 'land_m27_desc', NULL, '../hub.html', 1),
  ('f28', '28', '28-modelo-electrotermico-bateria', '🧪', 'land_m28_title', 'land_m28_desc', 6, '../web/index.html?view=batteryLab', 1),
  ('f29', '29', '29-mapa-temario-00-47', '🗺️', 'land_m29_title', 'land_m29_desc', NULL, NULL, 1)
ON DUPLICATE KEY UPDATE
  slug = VALUES(slug),
  icon_emoji = VALUES(icon_emoji),
  title_i18n_key = VALUES(title_i18n_key),
  desc_i18n_key = VALUES(desc_i18n_key),
  demo_route_url = VALUES(demo_route_url),
  is_public = 1;
