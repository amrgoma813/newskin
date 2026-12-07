#!/bin/sh
# Live check of the deployed GitHub Pages site.
sleep 40
BASE=https://amrgoma813.github.io/newskin
for u in "" "store/category/" "pagefind/pagefind-ui.js" "pagefind/pagefind-entry.json" "sitemap.xml" "robots.txt" "store/category/kitchens/"; do
  code=$(curl -s -o /dev/null -w '%{http_code}' -m 20 "$BASE/$u")
  echo "$code  /$u"
done
