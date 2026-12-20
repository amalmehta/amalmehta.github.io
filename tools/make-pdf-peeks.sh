#!/bin/sh
# Page-one pictures for the PDFs the profile links to, shown by deep-peek.js when you point at a PDF link.
# Run it again whenever one of these PDFs changes (the resume most of all): tools/make-pdf-peeks.sh
# macOS only (Quick Look makes the picture, sips turns it into a small JPEG).
set -e
cd "$(dirname "$0")/.."
out=images/pdf-peeks
mkdir -p "$out"
tmp=$(mktemp -d)
for pdf in $(grep -o 'href="[^"#]*\.pdf"' index.html | sed 's/href="//;s/"$//' | sort -u); do
  name=$(basename "$pdf" .pdf)
  qlmanage -t -s 640 -o "$tmp" "$pdf" >/dev/null 2>&1
  sips -s format jpeg -s formatOptions 72 --resampleWidth 320 "$tmp/$name.pdf.png" --out "$out/$name.jpg" >/dev/null
  echo "wrote $out/$name.jpg"
done
rm -rf "$tmp"
