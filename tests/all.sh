#!/bin/bash
# all.sh <playwright-core> <Chromium> <a new folder for profiles and outputs> [<Brave>]: every walk at once, some half a minute; run make.py first. Google Chrome is taken from $CHROME, or /usr/bin/google-chrome.
# What counts is the lines, not the exit code: everything that does not say HELD is shown. The folder is left for you to look into and to remove.
set -u
[ $# -ge 3 ] || { sed -n 2p "$0"; exit 2; }
E=$(cd "$(dirname "$0")/.." && pwd); P=$(realpath "$1"); X=$2; O=$(realpath -m "$3"); B=${4:-}; C=${CHROME:-/usr/bin/google-chrome}
[ ! -e "$O" ] || { echo "$O is there already; name a new folder"; exit 2; }
mkdir -p "$O"; V=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["version"])' "$E/manifest.json")
walk() { local name=$1 script=$2; shift 2; timeout 90 node "$E/tests/$script" "$@" > "$O/$name.txt" 2>&1; }
python3 "$E/tests/rebuild.py"
walk firefox walk_firefox.cjs "$E/dist/light-switch-firefox-$V.zip" "$O/p_firefox" &
walk chrome walk_chrome.cjs "$C" "$E" "$O/p_chrome" &
for b in chromium ${B:+brave}; do
  [ $b = brave ] && x=$B || x=$X; [ $b = brave ] && scheme=dark || scheme=light
  walk ${b}_pages walk.cjs "$P" "$x" "$E" "$O/p_${b}_pages" $b &
  walk ${b}_own_dark walk_own_dark.cjs "$P" "$x" "$E" "$O/p_${b}_own" $scheme &
  walk ${b}_icons walk_icons.cjs "$P" "$x" "$E" "$O/p_${b}_icons" &
done
wait
for f in "$O"/*.txt; do echo "$(basename "$f" .txt): $(grep -c HELD "$f") held, $(grep -c FAILED "$f") failed"; grep -v HELD "$f" | grep -v '^failed: 0 ' | sed 's/^/    /'; done
