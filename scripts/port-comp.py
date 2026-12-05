import re,sys
src = sys.argv[1] if len(sys.argv)>1 else 'previews/home-stage2.html'
comp=open(src,encoding='utf-8').read()
css=comp.split('<style>',1)[1].split('</style>',1)[0]
body=comp.split('<body>',1)[1].split('</body>',1)[0]
body=body.replace('<script>','<script is:inline>')
head=f'''---
const title = 'نيو سكين - تجديد الأسطح بدون تكسير';
const desc = 'نيو سكين: تصميمات ورق حائط وفينيل بأشكال وألوان مختلفة، وتفصيل على مقاس الحيط. دمياط.';
---
<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content={{desc}}>
<title>{{title}}</title>
<meta name="theme-color" content="#0b2417">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icon-180.png">
<link rel="preload" href="/fonts/cairo-slxvc1ny6hkvangtzmpqdkhzfh5lksscqyys4j0.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/cairo-slxvc1ny6hkvangtzmpqdkhzfh5lksscriys.woff2" as="font" type="font/woff2" crossorigin>
<style is:inline>
{css}
</style>
<script is:inline>document.documentElement.classList.add("js")</script>
</head>
<body>
'''
open('src/pages/index.astro','w',encoding='utf-8').write(head+body+'\n</body>\n</html>\n')
print('ported from', src, len(head+body))
