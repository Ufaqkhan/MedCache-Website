#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
PORT="${1:-8000}"
HOST="${HOST:-0.0.0.0}"
PID_FILE="server.pid"
LOG_FILE="server.log"

if [[ -f "$PID_FILE" ]] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
  echo "MedCache website already running on ${HOST}:${PORT} with PID $(cat "$PID_FILE")"
  exit 0
fi

if command -v ss >/dev/null 2>&1 && ss -ltn | grep -q ":${PORT} "; then
  echo "Port ${PORT} is already in use. Stop the existing process or choose another port." >&2
  exit 1
fi

nohup python3 -m http.server "$PORT" --bind "$HOST" > "$LOG_FILE" 2>&1 &
echo $! > "$PID_FILE"
sleep 0.5

if kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
  echo "MedCache website running on http://${HOST}:${PORT} with PID $(cat "$PID_FILE")"
  echo "Logs: $(pwd)/${LOG_FILE}"
else
  echo "Failed to start MedCache website. Check ${LOG_FILE}." >&2
  exit 1
fi
