#!/usr/bin/env bash
# AdLens — local dev launcher
# Starts Ollama (Docker), the API server, and the Vite dev UI all at once.
# Open http://localhost:8080 when ready.
set -euo pipefail

REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"
OLLAMA_MODEL="${OLLAMA_MODEL:-llama3.2:3b}"

# ── 1. Ollama ──────────────────────────────────────────────────────────────────
echo "🐳 Starting Ollama container…"
if ! docker info >/dev/null 2>&1; then
  echo "❌  Docker is not running. Open Docker Desktop first, then re-run this script."
  exit 1
fi

if docker ps --filter name=ollama --format "{{.Names}}" | grep -q ollama; then
  echo "   Ollama already running — skipping"
else
  docker start ollama 2>/dev/null || \
    docker run -d --name ollama --restart unless-stopped -p 11434:11434 ollama/ollama
  echo "   Waiting for Ollama to be ready…"
  for i in $(seq 1 20); do
    curl -s http://localhost:11434/api/tags >/dev/null 2>&1 && break
    sleep 1
  done
fi

# Pull model if missing
if ! docker exec ollama ollama list 2>/dev/null | grep -q "${OLLAMA_MODEL}"; then
  echo "📥 Pulling ${OLLAMA_MODEL} (first-time, ~2 GB)…"
  docker exec ollama ollama pull "${OLLAMA_MODEL}"
fi
echo "✅ Ollama ready"

# ── 2. Kill any stale API server ───────────────────────────────────────────────
pkill -f "node server.cjs" 2>/dev/null && echo "   Killed stale server" || true

# ── 3. Launch API + Vite via concurrently ──────────────────────────────────────
cd "$REPO_DIR"
echo ""
echo "🚀 Starting API server (port 3001) + Vite dev server (port 8080)…"
echo "   Open → http://localhost:8080"
echo "   Press Ctrl+C to stop everything."
echo ""

npx concurrently \
  --kill-others \
  --names "API,UI" \
  --prefix-colors "cyan,magenta" \
  "node server.cjs" \
  "npx vite"
