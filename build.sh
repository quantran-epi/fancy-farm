#!/bin/bash
set -e
node_modules/.bin/asc engine.ts -O3 --runtime stub --initialMemory 320 -o dist/engine.wasm
node tools/pwa.mjs
