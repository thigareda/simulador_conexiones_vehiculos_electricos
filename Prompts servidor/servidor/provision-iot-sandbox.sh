#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0
# Provisión idempotente de g++, python3 y arduino-cli para /api/v1/iot/compile-verify
set -euo pipefail

if ! command -v g++ >/dev/null 2>&1 || ! command -v python3 >/dev/null 2>&1; then
  apt-get update -y
  apt-get install -y --no-install-recommends g++ python3 curl ca-certificates
fi

if ! command -v arduino-cli >/dev/null 2>&1; then
  curl -fsSL https://raw.githubusercontent.com/arduino/arduino-cli/master/install.sh | BINDIR=/usr/local/bin sh
fi

if command -v arduino-cli >/dev/null 2>&1; then
  arduino-cli config init --overwrite >/dev/null 2>&1 || true
  arduino-cli core update-index || true
  arduino-cli core install arduino:avr || true
fi

echo "OK: g++=$(command -v g++) python3=$(command -v python3) arduino-cli=$(command -v arduino-cli || echo opcional)"
