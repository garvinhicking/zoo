#!/bin/bash
# Contact sheet of many species: herd.sh <performance|highQuality> <out.png> <azimuth> species...
# Options as variables: ZOOM=head, MOTION=walk, POLAR=1.5, COLS=6, W=330, H=275, SCENE=stones,night (see photo.mjs), TRAVEL=3
here=$(dirname "$0"); mode=$1; out=$2; az=$3; shift 3; a=("$@"); n=${#a[@]}; k=5; t=$(mktemp -d)
for ((p=0;p<k;p++)); do jobs=(); for ((i=p;i<n;i+=k)); do jobs+=("${a[$i]}|||$az|${POLAR:-1.42}|$ZOOM|$MOTION"); done
  [ ${#jobs[@]} -gt 0 ] && (timeout 110 node "$here/photo.mjs" "$t/h-$p" "$mode" 480 400 "${jobs[@]}" 2>&1 | tail -4) & done; wait
f=(); for ((i=0;i<n;i++)); do f+=("$t/h-$((i%k))-$((i/k)).png"); done
uv run -q --no-project --with pillow python "$here/sheet.py" "$out" "${COLS:-7}" "${W:-280}" "${H:-233}" "${f[@]}"
