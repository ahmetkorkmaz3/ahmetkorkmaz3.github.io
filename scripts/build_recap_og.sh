#!/bin/sh
# Render the Recap 2026 share image (1200x630) from scripts/og-recap-2026.html.
set -e
cd "$(dirname "$0")/.."
mkdir -p img/recap
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars \
  --window-size=1200,630 --virtual-time-budget=4000 \
  --screenshot="$PWD/img/recap/og-2026.png" "file://$PWD/scripts/og-recap-2026.html"
