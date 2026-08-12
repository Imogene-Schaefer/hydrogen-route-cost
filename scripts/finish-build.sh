#!/bin/sh
set -e
cd /workspace/hydrogen-route-cost
python3 scripts/preflight.py
./node_modules/.bin/tsc --noEmit
./node_modules/.bin/vite build
node --input-type=module scripts/check-example.mjs
echo BUILD_OK
