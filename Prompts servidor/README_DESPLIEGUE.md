# Paquete de Despliegue Servidor (`Prompts servidor/`)

Copia autocontenida de los artefactos de migración y despliegue `v2.6.0` para ejecución en `https://didaktikos.com.mx`:

- `PROMPT_despliegue_migracion_eval_v2_profesor.md`: prompt paso a paso para el agente/SSH del servidor.
- `BDD Design/08_migracion_banco_v2.sql`: migración aditiva del banco v2.
- `BDD Design/09_migracion_modulo_profesor.sql`: migración aditiva del módulo Profesor e invitaciones QR.
- `Conocimiento acumulado/banco_preguntas.json`: 177 reactivos v2.0.
- `site/media/eval/`: 95 imágenes de apoyo para `/media/eval/`.
- `tools/import-eval-bank-v2.mjs`: importador transaccional a MariaDB.
- `docs/nginx-eval-v2.conf.example`: bloque `location /media/eval/` para Nginx.
