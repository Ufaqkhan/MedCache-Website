#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
PID_FILE="server.pid"

if [[ ! -f "$PID_FILE" ]]; then
  echo "No server.pid found."
  exit 0
fi

PID="$(cat "$PID_FILE")"
if kill -0 "$PID" 2>/dev/null; then
  kill "$PID"
  echo "Stopped MedCache website server PID ${PID}."
else
  echo "PID ${PID} is not running."
fi
rm -f "$PID_FILE"
