#!/bin/sh
# Crawl every URL in the live sitemap: status codes, tel and wa.me presence.
BASE=https://amrgoma813.github.io
MAP=$BASE/newskin/sitemap.xml
curl -s -m 30 "$MAP" -o /tmp/live-sitemap.xml
echo "sitemap bytes: $(wc -c < /tmp/live-sitemap.xml)"
grep -o '<loc>[^<]*</loc>' /tmp/live-sitemap.xml | sed 's/<[^>]*>//g' > /tmp/live-urls.txt
echo "urls: $(wc -l < /tmp/live-urls.txt)"
bad=0
notel=0
nowa=0
while read -r u; do
  code=$(curl -s -o /tmp/pg.html -w '%{http_code}' -m 25 "$u")
  if [ "$code" != "200" ]; then
    echo "BAD $code $u"
    bad=$((bad+1))
    continue
  fi
  grep -q 'tel:+201021738940' /tmp/pg.html || { echo "NO-TEL $u"; notel=$((notel+1)); }
  grep -q 'wa.me/201021738940' /tmp/pg.html || { echo "NO-WA $u"; nowa=$((nowa+1)); }
done < /tmp/live-urls.txt
echo "non-200: $bad   missing-tel: $notel   missing-wa: $nowa"
