#!/bin/bash
# All checks side by side, one line each. "quick" skips the browser tests.
cd "$(dirname "$0")/../.." || exit 1
npx vite build 2>&1 | grep -E 'rror|built'
(npx tsc --noEmit | head -30; echo "tsc ${PIPESTATUS[0]}") &
(npm test 2>&1 | cut -c1-240 | grep -E '^ *(Tests|Duration)|FAIL|Error:' | head -${LINES_MAX:-40}) &
if [ "$1" != quick ]; then
  (timeout 80 npm run -s test:shader 2>&1 | cut -c1-300 | tail -4) &
  (timeout 110 node tests/smoke.mjs 2>&1 | cut -c1-500 | tail -8) &
fi
wait
