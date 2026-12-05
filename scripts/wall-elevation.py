#!/usr/bin/env python3
"""Honest wall elevation for a repeating design: a straight-on empty room, the
true tile tiled exactly at 60 cm from ceiling line to skirting, the room's own
light on it, floor and skirting left as photographed.

No furniture in front of the wall, so nothing is masked and nothing can tear.
"""
import os
import sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/img/mockups')
UNIT_CM = 60.0
WALL_CM = 300.0            # wall width across the frame, a normal living room run
REPEATS = WALL_CM / UNIT_CM

JOBS = [
    ('NS-MRB-0003', 'marble-black.jpg', '/downloads/elev-mrb.png'),
    ('NS-TRZ-0002', 'terrazzo-warm.jpg', '/downloads/elev-trz.png'),
    ('NS-ARB-0002', 'emerald-damask.jpg', '/downloads/elev-arb.png'),
    ('NS-GEO-0002', 'terracotta-geo.jpg', '/downloads/elev-geo.png'),
]


def find_lines(a):
    """Ceiling line and top of the skirting, as the two strongest horizontal
    colour changes in the top and lower parts of a straight-on empty room."""
    H, W, _ = a.shape
    d = np.sqrt(((a[1:] - a[:-1]) ** 2).sum(axis=2)).mean(axis=1)
    y_top = int(np.argmax(d[: int(H * 0.32)])) + 1
    lo, hi = int(H * 0.55), int(H * 0.92)
    y_skirt = int(np.argmax(d[lo:hi])) + lo + 1
    return y_top, y_skirt


def tile(art, bw, bh):
    aw, ah = art.size
    uw = bw / REPEATS
    uh = uw * ah / aw
    unit = np.asarray(art.resize((max(1, int(round(uw))), max(1, int(round(uh)))), Image.LANCZOS), dtype=np.float32)
    rows = int(np.ceil(bh / unit.shape[0]))
    cols = int(np.ceil(bw / unit.shape[1]))
    canvas = np.tile(unit, (rows, cols, 1))
    return canvas[:bh, :bw]


for code, art_name, room_path in JOBS:
    if not os.path.exists(room_path):
        print('SKIP', code, 'no room', room_path)
        continue
    R = Image.open(room_path).convert('RGB')
    W, H = R.size
    a = np.asarray(R).astype(np.float32)
    y_top, y_skirt = find_lines(a)
    bh = y_skirt - y_top
    art = Image.open(os.path.join(ROOT, 'public/img/designs', art_name)).convert('RGB')
    patch = tile(art, W, bh)

    lum = np.asarray(R.convert('L').filter(ImageFilter.GaussianBlur(26)), dtype=np.float32)[y_top:y_skirt, :]
    light = lum / max(1.0, float(lum.mean()))
    light = np.clip(light, 0.82, 1.12)
    patch *= light[..., None]
    # the room's own shadow at the ceiling line and where the paper meets the skirting
    k = min(30, bh // 6)
    patch[:k] *= np.linspace(0.90, 1.0, k, dtype=np.float32)[:, None, None]
    patch[-k:] *= np.linspace(1.0, 0.90, k, dtype=np.float32)[:, None, None]

    out = a.copy()
    # paper stops at the top of the skirting board, as it is actually hung
    sk = max(16, int(round(bh * 0.030)))
    y_sk0 = y_skirt - sk
    out[y_top:y_sk0, :] = patch[: bh - sk]
    trim = np.median(a[: max(8, y_top // 2)].reshape(-1, 3), axis=0).astype(np.float32)
    board = np.tile(trim, (sk, W, 1))
    board *= np.linspace(1.0, 0.90, sk, dtype=np.float32)[:, None, None]
    out[y_sk0:y_skirt, :] = board
    out[y_sk0:y_sk0 + 3, :] *= 0.84          # shadow the paper edge throws on the board
    out[y_skirt:y_skirt + 5, :] *= 0.93      # the board's own shadow on the floor
    img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    img.save(os.path.join(OUT, f'{code}-wall.jpg'), 'JPEG', quality=90, optimize=True, progressive=True)
    img.save(os.path.join(OUT, f'{code}-wall.webp'), 'WEBP', quality=82, method=6)
    print(code, 'ceiling', y_top, 'skirting', y_skirt, 'wall px', bh, 'repeats', REPEATS, img.size)
