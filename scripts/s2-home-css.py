"""S2: lift the hand-written homepage CSS into the shared stylesheet.

Source is the pre-S2 index.astro (git HEAD copy at /tmp/s2-orig-index.astro),
so this is reproducible after the style block has been removed from the page.

Output: src/styles/home.css - every rule scoped to .page-home, every colour a
direction-D token from src/styles/tokens.css.
"""
import re

SRC = '/tmp/s2-orig-index.astro'
OUT = 'src/styles/home.css'

html = open(SRC, encoding='utf-8').read()
css = re.search(r'<style is:inline>(.*?)</style>', html, re.S).group(1)
css = re.sub(r'@font-face\{[^}]*\}\s*', '', css)          # Cairo lives in styles.css
css = re.sub(r':root\{[^}]*\}\s*', '', css, count=1)      # tokens.css owns the palette
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)


def scope_sel(sel):
    parts = []
    for s in [x.strip() for x in sel.split(',')]:
        if not s:
            continue
        if s == '*':
            parts.append('.page-home *')
        elif s.startswith('html.js'):
            parts.append('html.js .page-home' + s[len('html.js'):])
        elif s == 'html':
            parts.append('html')
        elif s.startswith('body'):
            parts.append('.page-home' + s[4:])
        elif s.startswith('.js '):
            parts.append('html.js .page-home ' + s[4:])
        elif s.startswith('html'):
            parts.append('html' + s[4:])
        else:
            parts.append('.page-home ' + s)
    return ', '.join(parts)


def walk(text):
    out, i, n = [], 0, len(text)
    while i < n:
        j = text.find('{', i)
        if j == -1:
            tail = text[i:].strip()
            if tail:
                out.append(tail)
            break
        prelude = text[i:j].strip()
        depth, k = 0, j
        while k < n:
            if text[k] == '{':
                depth += 1
            elif text[k] == '}':
                depth -= 1
                if depth == 0:
                    break
            k += 1
        body = text[j + 1:k]
        if prelude.startswith('@media') or prelude.startswith('@supports'):
            out.append(prelude + '{' + walk(body) + '}')
        elif prelude.startswith('@'):
            out.append(prelude + '{' + body + '}')
        else:
            out.append(scope_sel(prelude) + '{' + body + '}')
        i = k + 1
    return ''.join(x + '\n' if not x.endswith('\n') else x for x in out)


out = walk(css)

HEX = {
    '#fffdf7': 'var(--paper)', '#fdfcf6': 'var(--cream)', '#faf6ec': 'var(--cream)',
    '#f7f1e1': 'var(--cream)', '#f4efe0': 'var(--sand)', '#f2eee1': 'var(--sand)',
    '#e9e4d5': 'var(--sand)', '#0b2417': 'var(--forest)', '#061a0f': 'var(--deep)',
    '#081c11': 'var(--deep)', '#0e2a1c': 'var(--deep)', '#10251a': 'var(--ink)',
    '#12251a': 'var(--ink)', '#16302a': 'var(--ink)', '#1d3a2a': 'var(--ink)',
    '#1d2a22': 'var(--ink)', '#241f0c': 'var(--ink)', '#c9a227': 'var(--gold)',
    '#e8c65a': 'var(--gold-l)', '#d8b34a': 'var(--gold-l)', '#f2d98a': 'var(--gold-l)',
    '#f2e6bb': 'var(--gold-l)', '#0b7a44': 'var(--forest)', '#4b4e48': 'var(--body)',
    '#3d4a41': 'var(--body)', '#6b7570': 'var(--muted-2)',
    '#e2ece4': 'var(--onforest)', '#cfdcd2': 'var(--onforest-2)',
    '#c9d8cd': 'var(--onforest-2)', '#c2d1c7': 'var(--onforest-2)',
    '#b9cbbf': 'var(--onforest-3)', '#a9bdb0': 'var(--onforest-3)',
    '#8fa497': 'var(--onforest-3)',
}
for k, v in HEX.items():
    out = re.sub(re.escape(k), v, out, flags=re.I)

RGBA = {
    'rgba(6,26,15,': 'rgba(15,42,32,', 'rgba(16,37,26,': 'rgba(41,45,41,',
    'rgba(201,162,39,': 'rgba(198,166,106,', 'rgba(250,246,236,': 'rgba(248,245,237,',
    'rgba(11,122,68,': 'rgba(21,59,45,', 'rgba(216,179,74,': 'rgba(198,166,106,',
}
for k, v in RGBA.items():
    out = out.replace(k, v)

out = re.sub(r'font-family:(Cairo|Tajawal)[^;}]*', 'font-family:var(--ns-font)', out)
out = out.replace('Cairo,Tajawal,system-ui,sans-serif', 'var(--ns-font)')
out = out.replace('font:700 15px/1', 'font:600 15px/1')   # D buttons are 600
out = out.replace('font-weight:800', 'font-weight:600')   # D has 400 / 600 / 700 only


def set_rule(css, sel, body):
    """Replace the body of the rule whose whole selector is `sel`."""
    pat = r'(?m)^' + re.escape(sel) + r'\{[^}]*\}'
    if not re.search(pat, css):
        raise SystemExit('MISSING RULE ' + sel)
    return re.sub(pat, sel + '{' + body + '}', css, count=1)


P = [
    # header: D forest, cream lockup, gold hairline under the bar
    ('.page-home .hdr', 'position:sticky;top:0;z-index:40;background:rgba(21,59,45,.97);backdrop-filter:blur(10px);border-bottom:1px solid rgba(198,166,106,.45)'),
    ('.page-home nav', 'display:flex;align-items:center;gap:18px;font-size:13.5px;font-weight:600;color:var(--cream);flex:none'),
    ('.page-home nav a.on', 'color:var(--cream)'),
    ('.page-home .phone-pill', 'display:inline-flex;align-items:center;gap:8px;background:var(--cream);color:var(--forest);border-radius:999px;padding:12px 17px;font-size:13px;font-weight:600;white-space:nowrap;flex:none'),
    ('.page-home .phone-pill svg', 'width:16px;height:16px;stroke:var(--gold-600)'),
    ('.page-home .wa-pill', 'display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:999px;background:rgba(248,245,237,.16);border:1px solid rgba(198,166,106,.6);flex:none'),
    ('.page-home .wa-pill svg', 'width:19px;height:19px;stroke:var(--cream)'),
    ('.page-home .burger i', 'display:block;width:22px;height:2px;background:var(--cream);border-radius:2px'),
    ('.page-home .mnav', 'display:none'),
    # sand band for the trust strip
    ('.page-home .trust', 'background:var(--sand);border-block:1px solid rgba(198,166,106,.34);margin-top:26px'),
    # buttons: primary forest, on-photo cream, secondary outline
    ('.page-home .btn-gold', 'background:var(--cream);color:var(--forest)'),
    ('.page-home .btn-green', 'background:var(--forest);color:var(--cream)'),
    # conversion block
    ('.page-home .close', 'position:relative;isolation:isolate;overflow:hidden;background:var(--forest);color:var(--cream)'),
    ('.page-home .close .call', 'display:inline-flex;align-items:center;gap:12px;background:var(--cream);color:var(--forest);border-radius:999px;padding:18px 30px;font-size:16px;font-weight:600;white-space:nowrap'),
    ('.page-home .close .call svg', 'width:20px;height:20px;stroke:var(--forest);fill:none;stroke-width:1.7'),
    ('.page-home .close .price b', 'font-size:20px;font-weight:700;color:var(--gold);letter-spacing:0'),
    # footer
    ('.page-home footer', 'background:var(--forest);border-top:1px solid rgba(198,166,106,.35);color:var(--onforest-2);padding:46px 0 26px'),
    ('.page-home footer h4', 'margin:0 0 12px;font-size:13px;font-weight:600;color:var(--cream);letter-spacing:.04em'),
    # cards
    ('.page-home .dcard', 'background:var(--ns-surface-raised);border:1px solid var(--line);border-radius:14px;overflow:hidden'),
    # hero: gold stays on the hairline, not on the headline
    ('.page-home .hero h1 em', 'display:block;font-style:normal;margin-top:18px;font-size:46px;line-height:1.24;color:var(--onforest-2)'),
    ('.page-home .hero .kicker', 'display:flex;align-items:center;gap:10px;margin:0 0 22px;font-size:12.5px;font-weight:600;letter-spacing:.18em;color:var(--onforest-2)'),
]
for sel, body in P:
    out = set_rule(out, sel, body)

# class names follow the markup: gold -> on-dark, green -> primary
out = out.replace('.page-home .btn-gold', '.page-home .btn-on-dark')
out = out.replace('.page-home .btn-green', '.page-home .btn-primary')

# the mobile menu panel is the raised surface, not the page surface
out = out.replace('.page-home .mnav{display:block;position:absolute;inset-inline:0;top:100%;background:var(--paper);',
                  '.page-home .mnav{display:block;position:absolute;inset-inline:0;top:100%;background:var(--ns-surface-raised);')

hdr = '''/* Homepage page CSS, lifted out of src/pages/index.astro (S2).
   Scoped to .page-home, the body class on / only, so none of these element
   selectors can reach /store/*. Every colour is a direction-D token from
   src/styles/tokens.css. Geometry is unchanged; S3 rebuilds layout.
   Regenerate with scripts/s2-home-css.py. */

'''
open(OUT, 'w', encoding='utf-8').write(hdr + out.strip() + '\n')

bad = []
for rule in re.finditer(r'(?m)^([^@{}\n][^{}\n]*)\{', out):
    for s in [x.strip() for x in rule.group(1).split(',')]:
        if not (s.startswith('.page-home') or s.startswith('html') or s.startswith('@')):
            bad.append(s)
print('rules:', len(re.findall(r'\{', out)))
print('unscoped:', bad[:10] or 'none')
print('hex left:', sorted(set(re.findall(r'#[0-9a-fA-F]{3,6}\b', out))) or 'none')
print('Tajawal left:', out.count('Tajawal'))
print('800-weight left:', out.count('font-weight:800'))
