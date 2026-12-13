#!/usr/bin/env bash
# Sert ce dossier sur http://localhost:8000 pour que les vidéos YouTube
# puissent être lues (les iframes YouTube sont bloquées depuis file://).
set -euo pipefail

cd "$(dirname "$0")"
PORT="${PORT:-8000}"
URL="http://localhost:${PORT}/index.html"

echo "Playlist : ${URL}"
echo "Ctrl+C pour arrêter."

if command -v xdg-open >/dev/null 2>&1; then
  ( sleep 1; xdg-open "$URL" >/dev/null 2>&1 || true ) &
fi

exec python3 -m http.server "$PORT" --bind 127.0.0.1
