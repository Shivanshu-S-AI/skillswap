#!/usr/bin/env bash
set -euo pipefail

# Navigate to the SkillSwap project directory regardless of where this file is launched from
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"

echo "=================================================="
echo "  SkillSwap — Local Full-Stack Launcher"
echo "  Frontend (Vite + React) + Backend (Hono + D1)"
echo "=================================================="
echo ""

# Ensure Node.js and npm are available (also check Homebrew paths for Finder double-clicks)
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.nvm/versions/node/$(ls "$HOME/.nvm/versions/node" 2>/dev/null | tail -n 1)/bin:$PATH"

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "Error: Node.js and npm are required. Install Node.js >= 20 and try again."
  read -r -p "Press Enter to close..."
  exit 1
fi

# 1. Install dependencies if node_modules is missing
if [ ! -d "node_modules" ]; then
  echo "[1/3] Installing dependencies..."
  npm install
else
  echo "[1/3] Dependencies already installed."
fi

# 2. Apply local Cloudflare D1 migrations and idempotent seed
echo "[2/3] Applying local D1 migrations and demo seed..."
CI=true npm run db:migrate:local
npm run db:seed:local

# 3. Start local Vite + Cloudflare Workers runtime and open browser once ready
PORT=5173
URL="http://localhost:${PORT}"
echo ""
echo "[3/3] Starting SkillSwap at ${URL} ..."
echo "      Press Ctrl+C to stop the server."
echo ""

(
  for _ in $(seq 1 40); do
    if curl -sSf "${URL}/api/health" >/dev/null 2>&1; then
      open "${URL}" 2>/dev/null || true
      break
    fi
    sleep 0.5
  done
) &

exec npx vite --port "${PORT}"
