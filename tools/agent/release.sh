#!/bin/bash
# Commits everything (message on stdin), builds and asks the host daemon to publish.
# Set SESSION_URL to add the Claude-Session line and CO_AUTHOR to name another model than the default. "local" only commits and builds. Never pushes; see CLAUDE.md.
cd "$(dirname "$0")/../.." || exit 1
set -e
m=$(mktemp); { cat; printf '\n\nCo-Authored-By: %s <noreply@anthropic.com>\n' "${CO_AUTHOR:-Claude Opus 5.6}"; [ -z "$SESSION_URL" ] || echo "Claude-Session: $SESSION_URL"; } > "$m"
git add -A . ':!.mcp.json'; git commit -q -F "$m"; rm "$m"
npx vite build 2>&1 | grep -E 'rror' && exit 1 || true
grep -ohE 'Build [0-9]+ \([^)]*\)[^`"]*Uhr' dist/assets/index-*.js | sort -u; git status --short
[ "$1" = local ] && exit 0
rm -f .daemon/publish.result; mkdir -p .daemon; touch .daemon/publish.request
for i in $(seq 12); do [ -e .daemon/publish.request ] || break; sleep 1; done
[ -e .daemon/publish.request ] && { rm -f .daemon/publish.request; echo "DAEMON NOT RUNNING, request withdrawn"; exit 0; }
for i in $(seq 60); do [ -s .daemon/publish.result ] && break; sleep 1; done
echo "publish: $(cat .daemon/publish.result 2>/dev/null || echo 'no result yet')"
