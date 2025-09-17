#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR=$(dirname "$(realpath "$0")")
cd "$ROOT_DIR"

# Create virtualenv if missing
if [ ! -d .venv ]; then
  python3 -m venv .venv
fi

source .venv/bin/activate
pip install --upgrade pip
pip install -r backend/requirements.txt

# Kill any process listening on 5000 (best-effort)
if lsof -i :5000 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Killing process on port 5000"
  lsof -tiTCP:5000 -sTCP:LISTEN | xargs -r kill -9 || true
  sleep 0.3
fi

python backend/app.py
