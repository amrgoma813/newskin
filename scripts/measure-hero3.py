import json, sys, numpy as np
from PIL import Image

rects = json.load(open(sys.argv[1]))
cols = {
    'h1': (250, 246, 236),
    'em': (232, 198, 90),
    'lede': (211, 224, 213),
    'kicker': (232, 198, 90),
    'pb': (244, 230, 189),
    'ps': (168, 188, 174),
}


def lum(px):
    r, g, b = px[..., 0] / 255, px[..., 1] / 255, px[..., 2] / 255
    f = lambda c: np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def contrast(a, b):
    hi, lo = max(a, b), min(a, b)
    return (hi + 0.05) / (lo + 0.05)


for vp, r in rects.items():
    im = np.asarray(Image.open(f'/tmp/bg-hn-{vp}.png').convert('RGB'), dtype=float)
    for k, box in r.items():
        if not box:
            continue
        x, y, w, h = box
        reg = im[max(0, y):y + h, max(0, x):x + w]
        if reg.size == 0:
            continue
        L = lum(reg)
        Lc = lum(np.array(cols[k], dtype=float))
        print(f'{vp:8s} {k:7s} mean={contrast(Lc, L.mean()):.2f} p95={contrast(Lc, np.percentile(L, 95)):.2f}')
