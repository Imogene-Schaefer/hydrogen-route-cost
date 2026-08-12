#!/usr/bin/env bash
set -euo pipefail
cd /workspace/hydrogen-route-cost
npx vercel whoami
npx vercel link --yes --project hydrogen-route-cost || true
npx vercel --prod --yes 2>&1 | tee /tmp/vercel-deploy.log
