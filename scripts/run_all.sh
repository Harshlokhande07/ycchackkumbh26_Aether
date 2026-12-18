#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PIDS=()

cleanup() {
  echo "Stopping all services..."
  for pid in "${PIDS[@]:-}"; do
    kill "$pid" 2>/dev/null || true
  done
}
trap cleanup EXIT INT TERM

(cd "$ROOT_DIR/python-engines/genomics" && python3 -m uvicorn app:app --host 0.0.0.0 --port 8001) &
PIDS+=($!)
(cd "$ROOT_DIR/python-engines/crispr" && python3 -m uvicorn app:app --host 0.0.0.0 --port 8002) &
PIDS+=($!)
(cd "$ROOT_DIR/python-engines/population" && python3 -m uvicorn app:app --host 0.0.0.0 --port 8003) &
PIDS+=($!)
(cd "$ROOT_DIR/python-engines/rewilding" && python3 -m uvicorn app:app --host 0.0.0.0 --port 8004) &
PIDS+=($!)
(cd "$ROOT_DIR/java-backend" && mvn spring-boot:run) &
PIDS+=($!)
(cd "$ROOT_DIR/frontend" && npm run dev) &
PIDS+=($!)

echo "All 6 services started. Press Ctrl+C to stop."
wait
