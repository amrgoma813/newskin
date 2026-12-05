import json, sys, numpy as np
from PIL import Image

rects = json.load(open(sys.argv[1]))
cols = {'h1': (250, 246, 236), 'lede': (220, 231, 222), 'foot': (198, 213, 201), 'pill': (242, 230, 187)}


def lum(px):
    r, g, b = px[..., 0] / 255, px[..., 1] / 255, px[..., 2] / 255
    f = lambda c: np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def contrast(a, b):
    hi, lo = max(a, b), min(a, b)
    return (hi + 0.05) / (lo + 0.05)


for d, vps in rects.items():
    for vp, r in vps.items():
        im = np.asarray(Image.open(f'/tmp/bg-{d}-{vp}.png').convert('RGB'), dtype=float)
        for k, (x, y, w, h) in r.items():
            reg = im[max(0, y):y + h, max(0, x):x + w]
            L = lum(reg)
            Lc = lum(np.array(cols.get(k, (250, 246, 236)), dtype=float))
            print(f'{d:7s} {vp:8s} {k:5s} mean={contrast(Lc, L.mean()):.2f} p95={contrast(Lc, np.percentile(L, 95)):.2f}')
