#!/usr/bin/env bash
set -euo pipefail

# Deploys MarketVoice backend (Render) and frontend (Vercel).
# Usage:
#   RENDER_URL="https://marketvoice-api.onrender.com" ./scripts/deploy.sh
#   RENDER_URL="https://marketvoice-api.onrender.com" RENDER_DEPLOY_HOOK="https://api.render.com/deploy/srv-xxx?key=yyy" ./scripts/deploy.sh

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$REPO_ROOT"

RENDER_URL="${RENDER_URL:-}"
RENDER_DEPLOY_HOOK="${RENDER_DEPLOY_HOOK:-}"
SKIP_TESTS="${SKIP_TESTS:-0}"
SKIP_VERCEL="${SKIP_VERCEL:-0}"

step() {
  printf "\n==> %s\n" "$1"
}

if [[ "$SKIP_TESTS" != "1" ]]; then
  step "Running syntax check and unit tests"
  npm run check
  npm test
else
  step "Skipping tests (SKIP_TESTS=1)"
fi

if [[ ! -f "vercel.json" ]]; then
  echo "Error: vercel.json not found" >&2
  exit 1
fi

if [[ -n "$RENDER_URL" ]]; then
  RENDER_URL="${RENDER_URL%/}"
  node -e '
    const fs = require("fs");
    const url = process.argv[1];
    if (!/^https?:\/\//.test(url)) {
      console.error("RENDER_URL must start with https:// or http://");
      process.exit(1);
    }
    const cfg = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
    cfg.rewrites[0].destination = `${url}/api/:path*`;
    fs.writeFileSync("vercel.json", JSON.stringify(cfg, null, 2) + "\n");
  ' "$RENDER_URL"
  step "Updated vercel.json API rewrite -> $RENDER_URL/api/:path*"
else
  RENDER_URL="$(node -e '
    const fs = require("fs");
    const cfg = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
    console.log(cfg.rewrites[0].destination.replace(/\/api\/:path\*$/, ""));
  ')"
  step "Using Render URL from vercel.json: $RENDER_URL"
fi

if [[ -n "$RENDER_DEPLOY_HOOK" ]]; then
  step "Triggering Render deploy hook"
  curl -fsSL -X POST "$RENDER_DEPLOY_HOOK"
  echo
fi

step "Checking Render backend health ($RENDER_URL/api/health)"
HEALTHY=0
for i in $(seq 1 12); do
  if curl -fsSL --max-time 15 "$RENDER_URL/api/health" >/dev/null 2>&1; then
    echo "Backend healthy!"
    HEALTHY=1
    break
  fi
  echo "Attempt $i/12: waiting for Render backend..."
  sleep 5
done

if [[ "$HEALTHY" != "1" ]]; then
  echo "Warning: Render backend did not respond healthy at $RENDER_URL/api/health" >&2
fi

if [[ "$SKIP_VERCEL" != "1" ]]; then
  step "Deploying frontend to Vercel (production)"
  if command -v vercel >/dev/null 2>&1; then
    vercel --prod --yes
  else
    npx --yes vercel --prod --yes
  fi
  step "Deployment complete!"
else
  step "Skipping Vercel deployment (SKIP_VERCEL=1)"
fi
