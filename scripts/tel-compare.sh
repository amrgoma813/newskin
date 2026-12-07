#!/bin/sh
cd /tmp/ghp || exit 1
git show 331e1cf:store/design/NS-MRB-0001/index.html > /tmp/old-design.html
echo "old tel count: $(grep -c 'tel:' /tmp/old-design.html)"
echo "old wa  count: $(grep -c 'wa.me' /tmp/old-design.html)"
echo "new tel count: $(grep -c 'tel:' store/design/NS-MRB-0001/index.html)"
echo "new wa  count: $(grep -c 'wa.me' store/design/NS-MRB-0001/index.html)"
echo "old index tel: $(git show 331e1cf:index.html | grep -c 'tel:')"
echo "new index tel: $(grep -c 'tel:' index.html)"
