#!/bin/sh
# Take the Bookshelf share image (1200x630) from the real page.
# Start the site first: bundle exec jekyll serve
set -e
cd "$(dirname "$0")/.."
mkdir -p img/bookshelf
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --use-angle=metal --hide-scrollbars \
  --window-size=1200,630 --virtual-time-budget=8000 \
  --screenshot="$PWD/img/bookshelf/og.png" "http://localhost:4000/bookshelf/"
