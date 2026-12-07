"""S3 geometry: D's 2px corners across buttons and cards, plus the design-page
button cleanup. One commit, geometry only.

- Homepage CSS: every pill and card radius becomes var(--ns-radius) (2px).
- Tailwind: the radius scale maps to 2px, and rounded-full on store buttons
  becomes rounded-sm.
- Design page: one filled order button, one call button beside it, and the two
  secondary actions become quiet text links. The price card keeps a text link.
"""
import re

# --- 1. homepage radii ----------------------------------------------------
for f in ['src/styles/home.css', 'src/styles/home-s3.css', 'src/styles/home-s3-sections.css']:
    s = open(f, encoding='utf-8').read()
    before = len(re.findall(r'border-radius:\s*(?:999px|\d{2,3}px)', s))
    s = re.sub(r'border-radius:\s*(?:999px|\d{2,3}px)', 'border-radius:var(--ns-radius)', s)
    s = s.replace('.page-home .arrow{border-radius:50%', '.page-home .arrow{border-radius:var(--ns-radius)')
    open(f, 'w', encoding='utf-8').write(s)
    print(f, 'radii squared:', before)

# --- 2. tailwind radius scale + store buttons ----------------------------
p = 'src/styles.css'
s = open(p, encoding='utf-8').read()
if '--radius-sm' not in s:
    s = s.replace('  --color-brand-900: var(--ns-forest);',
                  '  --color-brand-900: var(--ns-forest);\n\n'
                  '  /* D geometry: 2px corners, no pills */\n'
                  '  --radius-sm: var(--ns-radius);\n'
                  '  --radius-md: var(--ns-radius);\n'
                  '  --radius-lg: var(--ns-radius);\n'
                  '  --radius-xl: var(--ns-radius);\n'
                  '  --radius-2xl: var(--ns-radius);\n'
                  '  --radius-3xl: var(--ns-radius);')
    open(p, 'w', encoding='utf-8').write(s)
print('radius tokens in styles.css:', s.count('--radius-'))

store_files = ['src/pages/store.astro', 'src/layouts/Store.astro',
               'src/pages/store/category/index.astro', 'src/pages/store/category/[slug].astro',
               'src/pages/store/custom/index.astro', 'src/pages/store/try/index.astro',
               'src/pages/store/design/[code].astro']
for f in store_files:
    s = open(f, encoding='utf-8').read()
    n = s.count('rounded-full') + len(re.findall(r'rounded-(?:xl|2xl|3xl|lg)\b', s))
    s = s.replace('rounded-full', 'rounded-sm')
    s = re.sub(r'rounded-(?:xl|2xl|3xl|lg)\b', 'rounded-sm', s)
    open(f, 'w', encoding='utf-8').write(s)
    print(f, 'radius classes changed:', n)

# --- 3. design page: one primary, one call, two quiet links --------------
p = 'src/pages/store/design/[code].astro'
s = open(p, encoding='utf-8').read()

# price card: filled button + call -> one text link
old_ask = re.search(r'<a href=\{WA\} class="mt-3 inline-block rounded-sm bg-forest-900 px-5 py-2\.5 text-sm font-bold text-white">اسأل عن مقاسك على واتساب</a>.*?</a>', s, re.S)
assert old_ask, 'price card CTA not found'
s = s.replace(old_ask.group(0),
  '<a href={WA} class="mt-3 inline-block text-[12px] font-bold text-forest-900 underline decoration-gold-500 underline-offset-4">اسأل عن مقاسك على واتساب</a>')

# main CTA row: primary + call, then quiet links
old_row = re.search(r'<div class="mt-4 flex flex-wrap gap-3">.*?\n          </div>', s, re.S)
assert old_row, 'CTA row not found'
new_row = '''<div class="mt-4 flex flex-wrap items-stretch gap-3">
            {isPiece ? (
              pieceSizes.map((s) => (
                <a href={orderLink(s.label)} class="rounded-sm bg-forest-900 px-5 py-3 text-sm font-bold text-white">اطلب {s.label}</a>
              ))
            ) : (
              <a href={WA} class="rounded-sm bg-forest-900 px-6 py-3 text-sm font-bold text-white">اطلب التصميم على واتساب</a>
            )}
            <a href="tel:+201021738940" class="inline-flex items-center gap-2 rounded-sm border border-forest-900/45 px-5 py-3 text-sm font-bold text-forest-900"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4"><path d="M6.4 3.5h3.1l1.4 3.9-2 1.4a12.4 12.4 0 0 0 6.3 6.3l1.4-2 3.9 1.4v3.1a2 2 0 0 1-2.2 2A17.2 17.2 0 0 1 4.4 5.7a2 2 0 0 1 2-2.2z"/></svg><span dir="ltr">01021738940</span></a>
          </div>
          <div class="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[12px] font-bold text-forest-900">
            <a href={`/store/try/?d=${d.code}`} class="underline decoration-gold-500 underline-offset-4">جرّبه على صورة مكانك</a>
            <a href="/store/custom/" class="underline decoration-gold-500 underline-offset-4">صمّم نسخة مخصصة</a>
          </div>'''
s = s.replace(old_row.group(0), new_row)
open(p, 'w', encoding='utf-8').write(s)
print('design page: filled CTAs left =', s.count('bg-forest-900 px-'), ' tel links =', s.count('tel:+201021738940'))

# --- 4. wire the asset check into the build ------------------------------
import json
pkg = json.load(open('package.json', encoding='utf-8'))
if 'check-assets' not in pkg['scripts']['build']:
    pkg['scripts']['build'] = pkg['scripts']['build'].replace('astro build', 'astro build && node scripts/check-assets.mjs')
    json.dump(pkg, open('package.json', 'w', encoding='utf-8'), indent=2, ensure_ascii=False)
print('build script:', pkg['scripts']['build'])
