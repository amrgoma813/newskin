"""S2 checks: palette distribution and type audit on the built pages.

Palette: classify rendered pixels against the five D values. Photos, shadows
and anti-aliased text land in "other"; the meaningful number is the split of
the pixels that ARE a flat brand colour.
"""
import sys
from collections import Counter
from PIL import Image

D = {
    'forest': (0x15, 0x3B, 0x2D, 12),
    'ivory': (0xF8, 0xF5, 0xED, 8),
    'raised': (0xFF, 0xFD, 0xF8, 5),
    'sand': (0xEA, 0xE2, 0xD2, 8),
    'gold': (0xC6, 0xA6, 0x6A, 16),
    'charcoal': (0x29, 0x2D, 0x29, 12),
}

def classify(path):
    im = Image.open(path).convert('RGB')
    im = im.resize((max(1, im.width // 4), max(1, im.height // 4)))
    c = Counter()
    for px in im.getdata():
        for name, (r, g, b, tol) in D.items():
            if abs(px[0] - r) <= tol and abs(px[1] - g) <= tol and abs(px[2] - b) <= tol:
                c[name] += 1
                break
        else:
            c['other'] += 1
    total = sum(c.values())
    flat = total - c['other']
    return c, total, flat

for path in sys.argv[1:]:
    c, total, flat = classify(path)
    order = ['ivory', 'raised', 'sand', 'forest', 'charcoal', 'gold']
    print(f'\n{path}')
    print('  share of flat brand pixels: ' + '  '.join(
        f'{k} {100*c[k]/flat:.1f}%' for k in order))
    print('  share of whole page:        ' + '  '.join(
        f'{k} {100*c[k]/total:.1f}%' for k in order))
    print(f'  flat {100*flat/total:.1f}% of page, photo/other {100*c["other"]/total:.1f}%')
