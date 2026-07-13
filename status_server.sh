#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
PID_FILE="server.pid"

if [[ -f "$PID_FILE" ]] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
  echo "MedCache website is running with PID $(cat "$PID_FILE")."
else
  echo "MedCache website is not running from this folder."
fi
