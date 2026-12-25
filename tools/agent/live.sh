#!/bin/bash
# Waits until the published site serves the current dist/. Usually takes one to three minutes; run it in the background.
cd "$(dirname "$0")/../.." || exit 1
D=$(mktemp -d); cp -r dist/. "$D"; U=https://garvinhicking.github.io/zoo; s=$(date +%s)
while [ $(( $(date +%s) - s )) -lt 400 ]; do
  ok=1; for f in $(cd "$D"; find . -type f | sed 's#^\./##'); do curl -s -m 10 "$U/$f?t=$RANDOM" | cmp -s - "$D/$f" || { ok=0; break; }; done
  [ $ok = 1 ] && { echo "live after $(( $(date +%s) - s ))s, all files identical"; exit; }; sleep 6
done; echo "NOT LIVE after 400 s"
