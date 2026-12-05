#!/usr/bin/env python3
"""Wall previews for repeating designs: the pattern tiled across a whole bare
wall, ceiling to skirting, behind low furniture, in the room's own light.

A range design is sold as a whole wall of paper, so there is no corner swatch
and no floating square: the wall is one continuous run of the repeat at real
scale (one repeat unit = 60 cm, the same scale the catalog uses).
"""
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/img/mockups')
TAG = (255, 0, 255)
UNIT_CM = 60.0

ROOMS = {
    'modern': ('/downloads/room-modern-light2.png', 24, 340),
    'terra': ('/downloads/room-terracotta2.png', 24, 340),
    'warmdark': ('/downloads/room2-warmdark.png', 24, 360),
    'classic': ('/downloads/room-classic.png', 60, 380),
    'stone': ('/downloads/room2-stone.png', 22, 360),
    'kids': ('/downloads/room-kids.png', 26, 340),
}

JOBS = [
    ('NS-MRB-0003', 'marble-black.jpg', 'modern'),
    ('NS-TRZ-0002', 'terrazzo-warm.jpg', 'warmdark'),
    ('NS-GEO-0002', 'terracotta-geo.jpg', 'terra'),
    ('NS-ARB-0002', 'emerald-damask.jpg', 'modern'),
]


def median_smooth(vals, k=41):
    """Rolling median over the wall's top/bottom boundary, ignoring columns the
    flood fill never reached. Keeps the boundary where the wall really ends and
    drops the thin spikes where the fill slipped into a shadow gap."""
    out = vals.copy()
    half = k // 2
    n = len(vals)
    for i in range(n):
        lo, hi = max(0, i - half), min(n, i + half + 1)
        win = vals[lo:hi]
        win = win[win >= 0]
        if win.size:
            out[i] = float(np.median(win))
    return out


def local_std(a, k=5):
    """Rough local texture strength, used to tell flat wall from furniture."""
    g = a.mean(axis=2)
    m = np.pad(g, k // 2, mode='edge')
    c = np.cumsum(np.cumsum(m, 0), 1)
    c = np.pad(c, ((1, 0), (1, 0)))
    s = np.pad(g * g, k // 2, mode='edge')
    s = np.cumsum(np.cumsum(s, 0), 1)
    s = np.pad(s, ((1, 0), (1, 0)))
    n = k * k
    mean = (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / n
    sq = (s[k:, k:] - s[:-k, k:] - s[k:, :-k] + s[:-k, :-k]) / n
    return np.sqrt(np.maximum(sq - mean * mean, 0))


def wall_mask(R, th, extend=True):
    W, H = R.size
    a0 = np.asarray(R).astype(np.float32)
    m = R.copy()
    for x in np.linspace(0.08, 0.92, 7):
        for y in np.linspace(0.04, 0.62, 6):
            try:
                ImageDraw.floodfill(m, (int(W * x), int(H * y)), TAG, thresh=th)
            except Exception:
                pass
    a = np.asarray(m)
    mk = (a[:, :, 0] == TAG[0]) & (a[:, :, 1] == 0) & (a[:, :, 2] == TAG[2])

    # Per-row wall colour, taken from the rows the flood fill covers broadly.
    ref = np.zeros((H, 3), dtype=np.float32)
    known = np.zeros(H, dtype=bool)
    for y in range(H):
        xs = np.where(mk[y])[0]
        if xs.size > W * 0.15:
            ref[y] = np.median(a0[y, xs], axis=0)
            known[y] = True
    if not known.any():
        ref[:] = np.median(a0[0:max(1, H // 8)].reshape(-1, 3), axis=0)
        known[:] = True
    idx = np.where(known)[0]
    for y in range(H):
        if not known[y]:
            j = int(np.argmin(np.abs(idx - y)))
            ref[y] = ref[idx[j]]

    top = np.full(W, -1.0)
    bot = np.full(W, -1.0)
    for cx in range(W):
        col = np.where(mk[:, cx])[0]
        if col.size > 10:
            top[cx] = col.min()
            bot[cx] = col.max()
    top = median_smooth(top)
    bot = median_smooth(bot, 31)
    tv = top[top >= 0]
    if tv.size:
        top[:] = float(np.median(tv))
    bv = bot[bot >= 0]
    if bv.size:
        # a column that never reached the wall line is a shadow gap, not the edge
        bot[(bot < 0) | (bot > np.percentile(bv, 92))] = np.percentile(bv, 92)
        bot = median_smooth(bot, 61)

    solid = np.zeros((H, W), dtype=bool)
    for cx in range(W):
        if bot[cx] < 0:
            continue
        solid[max(0, int(top[cx])):max(0, int(bot[cx])), cx] = True

    # Flat wall below the furniture line (the strip between bench legs) is still
    # wall, so carry the paper down to the skirting. Wood, shadows and anything
    # with texture stay as they are.
    skirt = int(np.max(bot)) if bot.size else H
    if skirt > 0 and extend:
        std = local_std(a0, 5)
        band = np.zeros((H, W), dtype=bool)
        band[skirt - int(H * 0.16):skirt, :] = True
        flat = band & (std < 6.0)
        if flat.any():
            dado = np.median(a0[flat], axis=0)
            dado_lum = float(dado.mean())
            extra = (band & (std < 6.0) & (np.sqrt(((a0 - dado) ** 2).sum(axis=2)) < 30.0)
                     & (a0.mean(axis=2) > 0.6 * dado_lum))
            for cx in range(W):
                ys = np.where(extra[:, cx])[0]
                if ys.size:
                    solid[ys.min():ys.max() + 1, cx] |= extra[ys.min():ys.max() + 1, cx]
    return solid


cache = {}
for key, (path, th, cm) in ROOMS.items():
    if not os.path.exists(path):
        continue
    R = Image.open(path).convert('RGB')
    solid = wall_mask(R, th, extend=(key in ('warmdark', 'terra')))
    ys, xs = np.where(solid)
    cache[key] = (R, solid, (ys.min(), ys.max() + 1, xs.min(), xs.max() + 1), cm)
    print('room', key, R.size, 'coverage', round(float(solid.mean()), 3))


def tile_pattern(art, bw, bh, wall_cm):
    aw, ah = art.size
    n = max(1, int(round(wall_cm / UNIT_CM)))
    uw = bw / n
    uh = uw * ah / aw
    unit = np.asarray(art.resize((max(1, int(round(uw))), max(1, int(round(uh)))), Image.LANCZOS), dtype=np.float32)
    rows = int(np.ceil(bh / unit.shape[0]))
    cols = n + 1
    canvas = np.tile(unit, (rows, cols, 1))
    return canvas[:bh, :bw]


for code, art_name, room_key in JOBS:
    if room_key not in cache:
        print('SKIP', code, 'room missing', room_key)
        continue
    R, solid, (y0, y1, x0, x1), wall_cm = cache[room_key]
    bw, bh = x1 - x0, y1 - y0
    art = Image.open(os.path.join(ROOT, 'public/img/designs', art_name)).convert('RGB')
    patch = tile_pattern(art, bw, bh, wall_cm)
    lum = np.asarray(R.convert('L').filter(ImageFilter.GaussianBlur(18)), dtype=np.float32)[y0:y1, x0:x1]
    patch *= (0.84 + 0.24 * (lum / 255.0))[..., None]
    patch *= np.linspace(1.0, 0.94, bh, dtype=np.float32)[:, None, None]
    a = np.asarray(
        Image.fromarray((solid[y0:y1, x0:x1] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.3)),
        dtype=np.float32,
    )[..., None] / 255.0
    base = np.asarray(R).astype(np.float32)
    out = R.copy()
    out.paste(Image.fromarray(np.clip(patch * a + base[y0:y1, x0:x1] * (1 - a), 0, 255).astype(np.uint8)), (x0, y0))
    out.save(os.path.join(OUT, f'{code}-wall.jpg'), 'JPEG', quality=90, optimize=True, progressive=True)
    out.save(os.path.join(OUT, f'{code}-wall.webp'), 'WEBP', quality=82, method=6)
    print('made', code, 'on', room_key, 'repeats', round(wall_cm / UNIT_CM, 2), out.size)
