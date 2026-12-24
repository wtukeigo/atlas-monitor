#!/bin/bash
# All tests. Node.js 22 or later. The Python tests run only where uproot and awkward are installed.
set -euo pipefail
cd "$(dirname "$0")/.."
node tests/physics.mjs
node tests/check_text.mjs i18n.js --text strings.js lesson.js \
  --code index.html app.js render.js geometry.js physics.js files.js learn.js \
  --swift macos/Strings.swift macos/main.swift macos/Language.swift
if python3 -c 'import uproot, awkward' 2>/dev/null; then python3 -B test_adapter.py
else echo "Skipped test_adapter.py: uproot and awkward are not installed"; fi
