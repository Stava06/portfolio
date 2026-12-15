#!/usr/bin/env bash
# Prints the built site (dist/) to a PDF for application forms that only take a file upload.
# Usage: npm run pdf [-- "output.pdf"]   (default: portfolio.pdf in the project folder)
# Builds without PUBLIC_TRACKER_URL, so rendering it never sends a visit note.
set -euo pipefail
cd "$(dirname "$0")/.."

out="${1:-portfolio.pdf}"
port=4398
chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"

site="${SITE_URL:-https://stav-avraham.onrender.com}"
PUBLIC_TRACKER_URL= npx astro build >/dev/null
# Links in the PDF must lead to the live site, not to the local server that renders it. Section
# links go through /PDF, so a click from the file shows up as "PDF" in the visit notes.
SITE="$site" perl -pi -e 's{(<a\b[^>]*?\bhref=")/#}{$1$ENV{SITE}/PDF#}g; s{(<a\b[^>]*?\bhref=")/(?!/)}{$1$ENV{SITE}/}g' dist/index.html
PORT=$port node scripts/serve-with-headers.ts >/dev/null &
server=$!
trap 'kill $server 2>/dev/null' EXIT
for _ in $(seq 1 40); do curl -sf -o /dev/null "http://127.0.0.1:$port/" && break; sleep 0.25; done

profile="$(mktemp -d)"
"$chrome" --headless=new --disable-gpu --no-first-run --user-data-dir="$profile" \
  --no-pdf-header-footer --virtual-time-budget=4000 \
  --print-to-pdf="$out" "http://127.0.0.1:$port/" 2>/dev/null
rm -rf "$profile"
echo "Wrote $out"
