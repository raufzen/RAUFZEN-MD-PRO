#!/usr/bin/env bash
# Pull the latest upstream code, re-apply RAUFZEN branding, then start the bot.
# Used by pm2 / systemd / a cron job so upstream updates arrive automatically.
set -euo pipefail
cd "$(dirname "$0")/.."

BRANCH="${BRANCH:-main}"
SKIP_INSTALL="${SKIP_INSTALL:-0}"

git fetch origin "$BRANCH"
git reset --hard "origin/$BRANCH"

node brand/apply.js

if [ ! -d node_modules ] || [ "$SKIP_INSTALL" != "1" ]; then
  npm install --no-audit --no-fund || npm install
fi

exec npm start
