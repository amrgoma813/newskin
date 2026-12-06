import re
src = open('previews/home-d.html', encoding='utf-8').read()

# pull the comp apart
head_start = src.index('<style>')
head_end = src.index('</style>') + len('</style>')
css = src[head_start:head_end]
css = css.replace('<style>', '<style is:inline>', 1)
body_start = src.index('<body>')
body = src[body_start:]
body = body.replace('<script>', '<script is:inline>', 1)

# head: keep the comp meta, add the site manifest / icons / description (no visual effect)
head = '''<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content={desc}>
<title>{title}</title>
<meta name="theme-color" content="#0b2417">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icon-180.png">
'''
fm = """---
const title = 'نيو سكين - تجديد الأسطح بدون تكسير';
const desc = 'نيو سكين: تصميمات ورق حائط وفينيل بأشكال وألوان مختلفة، وتفصيل على مقاس الحيط. دمياط.';
---
"""
out = fm + '<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n' + head + css + '\n</head>\n' + body
open('src/pages/index.astro', 'w', encoding='utf-8').write(out)
print('wrote src/pages/index.astro', len(out), 'bytes')
print('script is:inline:', '<script is:inline>' in out, '| style is:inline:', '<style is:inline>' in out)
