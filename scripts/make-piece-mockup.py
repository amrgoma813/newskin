"""Mockup for the stove splashback piece: the panel installed on the wall
behind the burners, flush, its bottom edge disappearing behind the range, width
matching the stove opening, no shadow and no border.
"""
import os
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/img/mockups')
ROOM = '/downloads/room-stove2.png'
ART = os.path.join(ROOT, 'public/img/designs/kit-stove-lemon.jpg')
UNIT_CM = 60.0
PIECE_CM = 80.0

R = Image.open(ROOM).convert('RGB')
W, H = R.size
base = np.asarray(R).astype(np.float32)

x0, x1 = int(W * 0.235), int(W * 0.775)      # stove opening
bw = x1 - x0
bh = int(round(bw / (PIECE_CM / 50.0)))       # 80 x 50 cm piece keeps its ratio
y1 = int(H * 0.672)                            # counter line behind the range
y0 = y1 - bh

art = Image.open(ART).convert('RGB')
aw, ah = art.size
reps = PIECE_CM / UNIT_CM
uw = bw / reps
uh = uw * ah / aw
unit = art.resize((max(1, int(round(uw))), max(1, int(round(uh)))), Image.LANCZOS)
uw_px, uh_px = unit.size
rows = int(np.ceil(bh / uh_px))
cols = int(np.ceil(bw / uw_px))
patch = np.tile(np.asarray(unit, dtype=np.float32), (rows, cols, 1))[:bh, :bw]

light = base[y0:y1, x0:x1].mean(axis=2)[..., None] / 255.0
patch *= (0.84 + 0.32 * light)
# match the wall around the piece so the panel reads flush, not pasted on
wall_mean = float(base[max(0, y0 - 40):y0, x0:x1].mean())
piece_mean = float(patch.mean())
if piece_mean > 1:
    patch *= min(1.06, wall_mean / piece_mean)
# the wall darkens slightly toward the worktop shadow line
patch *= np.linspace(1.0, 0.94, bh, dtype=np.float32)[:, None, None]

out = base.copy()
out[y0:y1, x0:x1] = patch
img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
img.save(os.path.join(OUT, 'NS-KIT-0006-stove.jpg'), 'JPEG', quality=88, optimize=True, progressive=True)
img.save(os.path.join(OUT, 'NS-KIT-0006-stove.webp'), 'WEBP', quality=82, method=6)
print('piece box', (x0, y0, x1, y1), 'ratio', round(bw / bh, 3), img.size)
