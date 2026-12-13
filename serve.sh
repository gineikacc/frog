#!/usr/bin/env bash
# Sert l'application sur http://localhost:8000 pour que les vidéos YouTube
# puissent être lues (les iframes YouTube sont bloquées depuis file://).
set -euo pipefail

cd "$(dirname "$0")"
PORT="${PORT:-8000}"

if [ ! -d node_modules ]; then
  echo "Installation des dépendances…"
  npm install
fi

echo "Playlist : http://localhost:${PORT}/index.html"
echo "Ctrl+C pour arrêter."

if command -v xdg-open >/dev/null 2>&1; then
  ( sleep 1; xdg-open "http://localhost:${PORT}/index.html" >/dev/null 2>&1 || true ) &
fi

exec npm run dev -- --port "$PORT"
