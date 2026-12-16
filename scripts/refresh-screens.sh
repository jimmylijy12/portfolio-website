#!/usr/bin/env bash
# Recapture the HiveMind and PlateScan screenshots used on the site, from the booted iOS Simulator.
#
#   scripts/refresh-screens.sh            # screenshots only
#   scripts/refresh-screens.sh --clip     # also re-record the HiveMind feed clip (needs Accessibility
#                                         # permission for your terminal, to drive swipes)
#
# Before running: boot a simulator with both dev builds installed, and start HiveMind's Metro server
# (npx expo start in HiveMind-Native). Check every image before committing: the screens show
# whatever stories are live at the time.
set -euo pipefail

SITE="$(cd "$(dirname "$0")/.." && pwd)"
HIVE_APP="${HIVE_APP:-$HOME/Antigravity-Projects/HiveMind-Native}"
HM_ID="com.j12.hivemind"
PS_ID="com.jimmyli.platescan.PlateScan"
OUT_HM="$SITE/public/projects/hivemind"
OUT_PS="$SITE/public/projects/platescan"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

jpg() { sips -s format jpeg -s formatOptions 82 --resampleWidth "$3" "$1" --out "$2" >/dev/null; echo "  wrote ${2#$SITE/}"; }
shot() { xcrun simctl io booted screenshot "$1" >/dev/null 2>&1; }

xcrun simctl list devices booted | grep -q Booted || { echo "No booted simulator." >&2; exit 1; }
xcrun simctl ui booted appearance light

echo "HiveMind"
xcrun simctl terminate booted "$HM_ID" 2>/dev/null || true
xcrun simctl launch booted "$HM_ID" >/dev/null
sleep 8
# Deep links into the app's own routes; long waits so photos finish loading.
for pair in "test-combined-card:feed-v103" "notifications:predictions-v103" "search:search-v103"; do
  route="${pair%%:*}"; name="${pair##*:}"
  xcrun simctl openurl booted "hivemind:///$route"
  sleep 12
  shot "$TMP/$name.png"
  jpg "$TMP/$name.png" "$OUT_HM/$name.jpg" 800
done

echo "PlateScan"
# HOME_DEBUG + JOURNAL_DEMO seed the demo diary (2,750 goal, so the calorie ring stays black).
xcrun simctl terminate booted "$PS_ID" 2>/dev/null || true
SIMCTL_CHILD_HOME_DEBUG=1 SIMCTL_CHILD_JOURNAL_DEMO=1 xcrun simctl launch booted "$PS_ID" >/dev/null
sleep 8
shot "$TMP/ps-home.png"
jpg "$TMP/ps-home.png" "$OUT_PS/home-v11.jpg" 900
xcrun simctl terminate booted "$PS_ID" 2>/dev/null || true

if [[ "${1:-}" == "--clip" ]]; then
  echo "HiveMind feed clip"
  command -v ffmpeg >/dev/null || { echo "ffmpeg is needed for --clip." >&2; exit 1; }
  xcrun swiftc -O "$SITE/scripts/sim-swipe.swift" -o "$TMP/swipe"

  # The dev build shows a warning bar at the bottom. Silence it for the recording only, and always
  # put the file back exactly as it was, even if something fails.
  LAYOUT="$HIVE_APP/app/_layout.tsx"
  cp "$LAYOUT" "$TMP/_layout.backup.tsx"
  trap 'cp "$TMP/_layout.backup.tsx" "$LAYOUT"; rm -rf "$TMP"' EXIT
  { echo "import { LogBox } from 'react-native'; LogBox.ignoreAllLogs(); // TEMP: refresh-screens.sh"; cat "$TMP/_layout.backup.tsx"; } > "$LAYOUT"

  xcrun simctl terminate booted "$HM_ID" 2>/dev/null || true
  xcrun simctl launch booted "$HM_ID" >/dev/null
  sleep 14
  osascript -e 'tell application "Simulator" to activate'
  sleep 1
  # Centre of the phone screen, in screen points, from the Simulator window's frame.
  read -r WX WY WW WH < <(osascript -e 'tell application "System Events" to tell process "Simulator" to get {position, size} of window 1' | tr -d ',')
  CX=$((WX + WW / 2)); Y1=$((WY + WH * 49 / 100)); Y2=$((WY + WH * 9 / 100))

  xcrun simctl io booted recordVideo --codec=h264 --force "$TMP/raw.mp4" >/dev/null 2>&1 &
  REC=$!
  sleep 2.5
  for _ in 1 2; do "$TMP/swipe" "$CX" "$Y1" "$CX" "$Y2" 240; sleep 2.8; done
  sleep 0.4
  kill -INT "$REC"; wait "$REC" 2>/dev/null || true

  ffmpeg -v error -y -ss 1.2 -t 7.6 -i "$TMP/raw.mp4" -an -vf "scale=450:-2,fps=30" \
    -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 31 -preset slow -movflags +faststart "$OUT_HM/feed-loop.mp4"
  ffmpeg -v error -y -ss 1.2 -i "$TMP/raw.mp4" -frames:v 1 -vf scale=800:-2 -q:v 3 "$OUT_HM/feed-loop-poster.jpg"
  echo "  wrote public/projects/hivemind/feed-loop.mp4 and feed-loop-poster.jpg"
fi

echo "Done. Review the images (git diff --stat public/projects) before committing."
