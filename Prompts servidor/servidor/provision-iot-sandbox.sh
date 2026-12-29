#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
# Provisión idempotente y verificada por SHA-256 de g++, python3 y arduino-cli
# (core arduino:avr para Uno, Mega 2560 y Nano) aislado en /opt/arduino-cli para www-data.
set -euo pipefail

ARDUINO_CLI_VERSION="1.6.1"
ARDUINO_CLI_SHA256="dfc19ec8da960ac5ab8b527a8964ce1ba9252b29bf025971c496efc3294f24c4"
ARDUINO_CLI_DIR="/opt/arduino-cli"
ARDUINO_CLI_CFG="${ARDUINO_CLI_DIR}/arduino-cli.yaml"

if ! command -v g++ >/dev/null 2>&1 || ! command -v python3 >/dev/null 2>&1; then
  apt-get update -y
  apt-get install -y --no-install-recommends g++ python3 curl ca-certificates
fi

if ! command -v arduino-cli >/dev/null 2>&1 || ! arduino-cli version | grep -q "Version: ${ARDUINO_CLI_VERSION}"; then
  TMP="$(mktemp -d)"
  trap 'rm -rf "$TMP"' EXIT
  TAR="arduino-cli_${ARDUINO_CLI_VERSION}_Linux_64bit.tar.gz"
  curl -fsSL -o "${TMP}/${TAR}" "https://github.com/arduino/arduino-cli/releases/download/v${ARDUINO_CLI_VERSION}/${TAR}"
  echo "${ARDUINO_CLI_SHA256}  ${TMP}/${TAR}" | sha256sum -c -
  tar -xzf "${TMP}/${TAR}" -C "${TMP}" arduino-cli
  install -o root -g root -m 0755 "${TMP}/arduino-cli" /usr/local/bin/arduino-cli
fi

install -d -o root -g www-data -m 0750 "${ARDUINO_CLI_DIR}" "${ARDUINO_CLI_DIR}/data" "${ARDUINO_CLI_DIR}/user" "${ARDUINO_CLI_DIR}/downloads"
cat > "${ARDUINO_CLI_CFG}" <<'YAML'
board_manager:
  additional_urls: []
directories:
  data: /opt/arduino-cli/data
  downloads: /opt/arduino-cli/downloads
  user: /opt/arduino-cli/user
library:
  enable_unsafe_install: false
telemetry:
  enabled: false
YAML
chown root:www-data "${ARDUINO_CLI_CFG}"
chmod 0640 "${ARDUINO_CLI_CFG}"

arduino-cli --config-file "${ARDUINO_CLI_CFG}" core update-index
arduino-cli --config-file "${ARDUINO_CLI_CFG}" core install arduino:avr
rm -rf "${ARDUINO_CLI_DIR}/downloads/"*
chown -R root:www-data "${ARDUINO_CLI_DIR}"
chmod -R u=rwX,g=rX,o= "${ARDUINO_CLI_DIR}"

echo "OK: g++=$(command -v g++) python3=$(command -v python3) arduino-cli=$(/usr/local/bin/arduino-cli version)"
