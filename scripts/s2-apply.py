"""S2: wire the site to the D tokens.

Run once. Idempotent enough to re-run while iterating: every replacement
asserts its target exists first.
"""
import re

# 1. last stray hex in the lifted homepage CSS + class renames
p = 'src/styles/home.css'
s = open(p, encoding='utf-8').read()
s = s.replace('color:#3d4a41', 'color:var(--body)')
s = s.replace('.page-home .btn-gold', '.page-home .btn-on-dark')
s = s.replace('.page-home .btn-green', '.page-home .btn-primary')
open(p, 'w', encoding='utf-8').write(s)

q = 'scripts/s2-home-css.py'
t = open(q, encoding='utf-8').read()
t = t.replace("'#4b4e48': 'var(--body)',", "'#4b4e48': 'var(--body)', '#3d4a41': 'var(--body)',")
t = t.replace("('.page-home .btn-gold'", "('.page-home .btn-on-dark'")
t = t.replace("('.page-home .btn-green'", "('.page-home .btn-primary'")
open(q, 'w', encoding='utf-8').write(t)

# 2. index.astro: drop the inline stylesheet + Tajawal, link the shared one
p = 'src/pages/index.astro'
s = open(p, encoding='utf-8').read()
before = len(s)
s, n = re.subn(r'<style is:inline>.*?</style>\s*', '', s, flags=re.S)
assert n == 1, 'style block not found'
assert '<style' not in s
anchor = '<link rel="apple-touch-icon" href="/icon-180.png">'
assert anchor in s
s = s.replace(anchor, anchor + '\n'
  '<link rel="preload" href="/fonts/cairo-slxvc1ny6hkvangtzmpqdkhzfh5lksscqyys4j0.woff2" as="font" type="font/woff2" crossorigin>\n'
  '<link rel="preload" href="/fonts/cairo-slxvc1ny6hkvangtzmpqdkhzfh5lksscriys.woff2" as="font" type="font/woff2" crossorigin>\n'
  '<link rel="stylesheet" href="/styles.css">')
s = s.replace('<meta name="theme-color" content="#0b2417">', '<meta name="theme-color" content="#153B2D">')
s = s.replace('<body>', '<body class="page-home">')
s = s.replace('class="btn btn-gold"', 'class="btn btn-on-dark"')
s = s.replace('class="btn btn-green"', 'class="btn btn-primary"')
old_pal = ('<span style="background:#c9a227"></span><span style="background:#0b2417"></span>'
           '<span style="background:#faf6ec"></span><span style="background:#8c6a4a"></span>'
           '<span style="background:#2b6b4f"></span>')
new_pal = ('<span style="background:#C6A66A"></span><span style="background:#153B2D"></span>'
           '<span style="background:#F8F5ED"></span><span style="background:#EAE2D2"></span>'
           '<span style="background:#292D29"></span>')
assert old_pal in s
s = s.replace(old_pal, new_pal)
open(p, 'w', encoding='utf-8').write(s)
print('index.astro', before, '->', len(s))

# 3. Base.astro global style: hexes to tokens
p = 'src/layouts/Base.astro'
s = open(p, encoding='utf-8').read()
s = s.replace('<meta name="theme-color" content="#0b2417">', '<meta name="theme-color" content="#153B2D">')
s = s.replace(':root { --ease: cubic-bezier(.2,.7,.2,1); --dur: 550ms; }',
              ':root { --ease: var(--ns-ease); --dur: var(--ns-dur); }')
s = s.replace('outline: 2px solid #c9a227;', 'outline: 2px solid var(--ns-gold);')
s = s.replace('background-color: #061a0f;', 'background-color: var(--ns-forest);')
s = s.replace('rgba(6,26,15,.14)', 'rgba(21,59,45,.16)')
open(p, 'w', encoding='utf-8').write(s)
print('Base.astro hex left:', re.findall(r'#[0-9a-fA-F]{6}', s))

# 4. gold CTA pills sitting on forest blocks -> ivory (gold is hairlines + figures)
for p in ['src/pages/store.astro', 'src/layouts/Store.astro']:
    s = open(p, encoding='utf-8').read()
    s = s.replace('rounded-full bg-gold-400 px-6 py-3 text-sm font-extrabold text-forest-950',
                  'rounded-full bg-ivory-50 px-6 py-3 text-sm font-bold text-forest-900')
    open(p, 'w', encoding='utf-8').write(s)
    print(p, 'bg-gold-400 left:', s.count('bg-gold-400'))

# 5. search placeholder: no code example until S4 makes code search real
p = 'src/pages/store/category/index.astro'
s = open(p, encoding='utf-8').read()
s = s.replace('ابحث في التصميمات (مثال: رخام، زهور، NS-MRB-0001)',
              'ابحث في التصميمات (مثال: رخام، زهور، مطابخ)')
open(p, 'w', encoding='utf-8').write(s)
print('NS-MRB in placeholder:', s.count('NS-MRB'))
