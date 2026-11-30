#!/usr/bin/env bash
# Wave2 acceptance — exit 0 / 10 / 90
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "== wave1 still green =="
bash "$ROOT/scripts/gate-wave1.sh"

SLUGS=(booking-signup sheets-backend order-notify discord-bot onepager-studio)
echo "== wave2 files =="
for s in "${SLUGS[@]}"; do
  for f in "demo/$s.html" "js/demo-$s.js" "css/demo-$s.css" "work/$s.html"; do
    if [[ ! -f "$ROOT/$f" ]]; then
      echo "FAIL missing $f"
      exit 10
    fi
  done
  node --check "$ROOT/js/demo-$s.js"
  if ! grep -q 'noindex' "$ROOT/demo/$s.html"; then
    echo "FAIL noindex $s"
    exit 10
  fi
  if ! grep -q "demo/$s.html" "$ROOT/index.html"; then
    echo "FAIL index link $s"
    exit 10
  fi
  if ! grep -q '開啟完整示意' "$ROOT/work/$s.html"; then
    echo "FAIL work launch $s"
    exit 10
  fi
  if grep -q 'demos.js' "$ROOT/work/$s.html"; then
    echo "FAIL work still loads demos.js $s"
    exit 10
  fi
  echo "PASS $s"
done

echo "== XSS guard all demo JS =="
if grep -nE 'innerHTML[[:space:]]*=' "$ROOT"/js/demo-*.js; then
  echo "FAIL innerHTML"
  exit 10
fi
echo "PASS no innerHTML"

echo "== demos.js unused by work =="
if grep -n 'demos.js' "$ROOT"/work/*.html; then
  echo "FAIL"
  exit 10
fi
echo "PASS"

echo "== design-tokens-v3-check =="
python3 "$ROOT/scripts/design-tokens-v3-check.py"

echo "GATE WAVE2 PASS"
