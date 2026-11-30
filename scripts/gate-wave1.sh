#!/usr/bin/env bash
# Wave1 acceptance gate — exit 0 / 10 / 90
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "== kit-logic-test =="
node "$ROOT/scripts/kit-logic-test.mjs"
code=$?
if [[ $code -ne 0 ]]; then
  exit "$code"
fi

echo "== syntax =="
node --check "$ROOT/js/demo-kit.js"
node --check "$ROOT/js/demo-shop-checkout.js"
node --check "$ROOT/js/case-tour.js"

echo "== XSS guard (no innerHTML assignment in demo JS) =="
if grep -nE 'innerHTML[[:space:]]*=' "$ROOT/js/demo-kit.js" "$ROOT/js/demo-shop-checkout.js"; then
  echo "FAIL: innerHTML assignment found"
  exit 10
fi
echo "PASS: no innerHTML assignment"

echo "== noindex on demo =="
if ! grep -q 'noindex' "$ROOT/demo/shop-checkout.html"; then
  echo "FAIL: demo missing noindex"
  exit 10
fi
echo "PASS: noindex"

echo "GATE WAVE1 PASS"
exit 0
