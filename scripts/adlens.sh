#!/usr/bin/env bash
# AdLens stack manager — controls the local backend that powers adlibrary.serves.in
# Services auto-start on login via LaunchAgents; this is for manual control + checks.
set -euo pipefail

SERVER_PLIST="$HOME/Library/LaunchAgents/com.bosc.adlens.server.plist"
TUNNEL_PLIST="$HOME/Library/LaunchAgents/com.bosc.adlens.tunnel.plist"
API="https://adlens.justassign.com"

case "${1:-status}" in
  start)
    docker start ollama >/dev/null 2>&1 || echo "⚠️  Docker not running — open Docker Desktop"
    launchctl load -w "$SERVER_PLIST" 2>/dev/null || true
    launchctl load -w "$TUNNEL_PLIST" 2>/dev/null || true
    echo "✅ started server + tunnel (ollama via Docker)"
    ;;
  stop)
    launchctl unload "$SERVER_PLIST" 2>/dev/null || true
    launchctl unload "$TUNNEL_PLIST" 2>/dev/null || true
    echo "🛑 stopped server + tunnel (ollama container left running)"
    ;;
  restart)
    "$0" stop; sleep 1; "$0" start
    ;;
  status)
    echo "== LaunchAgents =="
    launchctl list | grep adlens || echo "  (not loaded)"
    echo "== Ollama (Docker) =="
    docker ps --filter name=ollama --format "  {{.Names}}: {{.Status}}" || echo "  Docker not running"
    echo "== Local server =="
    curl -s --max-time 5 http://localhost:3001/health || echo "  down"
    echo ""
    echo "== Public backend =="
    curl -s --max-time 8 "$API/health" || echo "  unreachable"
    echo ""
    ;;
  logs)
    echo "Ctrl+C to stop. Tailing server + tunnel logs…"
    tail -f "$HOME/Library/Logs/adlens-server.log" "$HOME/Library/Logs/adlens-tunnel.log"
    ;;
  *)
    echo "usage: $0 {start|stop|restart|status|logs}"
    exit 1
    ;;
esac
