#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"

# ---------- helpers ----------
log() { echo -e "\n[run.sh] $*\n"; }

need_cmd() {
  command -v "$1" >/dev/null 2>&1 || {
    echo "[run.sh] Missing dependency: $1"
    exit 1
  }
}

copy_env_if_missing() {
  local dir="$1"
  if [[ -f "$dir/.env" ]]; then
    return 0
  fi
  if [[ -f "$dir/.env.example" ]]; then
    log "Creating $dir/.env from .env.example"
    cp "$dir/.env.example" "$dir/.env"
  else
    log "No .env or .env.example found in $dir (skipping)"
  fi
}

# Clean shutdown on Ctrl+C
cleanup() {
  log "Stopping services..."
  # stop npm processes started by this script
  [[ -n "${BACKEND_PID:-}" ]] && kill "$BACKEND_PID" >/dev/null 2>&1 || true
  [[ -n "${FRONTEND_PID:-}" ]] && kill "$FRONTEND_PID" >/dev/null 2>&1 || true

  # stop docker compose stack (optional: comment out if you want DB to keep running)
  if [[ -f "$ROOT_DIR/docker-compose.yml" ]]; then
    docker compose -f "$ROOT_DIR/docker-compose.yml" down >/dev/null 2>&1 || true
  fi
  log "Done."
}
trap cleanup INT TERM

# ---------- checks ----------
need_cmd docker
need_cmd node
need_cmd npm

log "Root: $ROOT_DIR"
log "Node: $(node -v)"
log "NPM : $(npm -v)"

# ---------- docker compose (DB, etc.) ----------
if [[ -f "$ROOT_DIR/docker-compose.yml" ]]; then
  log "Starting Docker services (docker compose up -d)..."
  docker compose -f "$ROOT_DIR/docker-compose.yml" up -d
else
  log "docker-compose.yml not found at repo root. Skipping Docker startup."
fi

# ---------- env files ----------
copy_env_if_missing "$BACKEND_DIR"
copy_env_if_missing "$FRONTEND_DIR"

# ---------- install deps ----------
log "Installing backend dependencies..."
cd "$BACKEND_DIR"
npm install

log "Installing frontend dependencies..."
cd "$FRONTEND_DIR"
npm install

# ---------- backend: migrations/seed (optional) ----------
# If you have scripts like "migration:run" or "seed" in backend/package.json,
# uncomment these lines and adjust to your scripts.
#
# log "Running database migrations..."
# cd "$BACKEND_DIR"
# npm run migration:run
#
# log "Seeding database..."
# npm run seed

# ---------- start apps ----------
log "Starting backend (npm run start:dev)..."
cd "$BACKEND_DIR"
npm run start:dev &
BACKEND_PID=$!

log "Starting frontend (npm run dev / start)..."
cd "$FRONTEND_DIR"
# Try common scripts: dev (Vite/Next), start (CRA)
if npm run | grep -qE " dev"; then
  npm run dev &
else
  npm run start &
fi
FRONTEND_PID=$!

log "All running."
log "Backend PID : $BACKEND_PID"
log "Frontend PID: $FRONTEND_PID"
log "Press CTRL+C to stop."

wait
