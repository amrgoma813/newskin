"""Splashback preview: the true tile as a panel installed behind the burners.

Panel geometry: 80 x 50 cm, centred on the stove, width taken from the stove
opening, bottom edge dead on the worktop line. No border, no drop shadow; the
panel takes the wall's own light and a soft contact shadow where it meets the
counter, which is what stops it reading as a pasted rectangle.
"""
import os
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/img/mockups')
ROOM = '/downloads/room-stove2.png'
ART = os.path.join(ROOT, 'public/img/designs/kit-stove-lemon.jpg')
PIECE_CM = (80.0, 50.0)

R = Image.open(ROOM).convert('RGB')
W, H = R.size
a = np.asarray(R).astype(np.float32)

# worktop line: the wall/worktop junction, measured away from the stove
col = a[:, int(W * 0.13)].mean(axis=1)
d = np.abs(np.diff(col))
y1 = int(np.argmax(d[int(H * 0.55):int(H * 0.85)])) + int(H * 0.55) + 1

# stove opening: the dark grates in the band just above the worktop
band = a[y1 - 90:y1 - 10].mean(axis=2)
dark = band.min(axis=0) < 90
xs = np.where(dark)[0]
x0, x1 = (int(xs.min()), int(xs.max())) if xs.size else (0, 0)
if (x1 - x0) < W * 0.3:                      # guard against a stray dark column
    x0, x1 = int(W * 0.235), int(W * 0.775)

bw = x1 - x0
bh = int(round(bw * PIECE_CM[1] / PIECE_CM[0]))
y0 = y1 - bh

art = Image.open(ART).convert('RGB')
aw, ah = art.size
reps = PIECE_CM[0] / 60.0                     # one repeat unit = 60 cm
uw = bw / reps
uh = uw * ah / aw
unit = np.asarray(art.resize((max(1, int(round(uw))), max(1, int(round(uh)))), Image.LANCZOS), dtype=np.float32)
rows = int(np.ceil(bh / unit.shape[0]))
cols = int(np.ceil(bw / unit.shape[1]))
patch = np.tile(unit, (rows, cols, 1))[:bh, :bw]

# the wall's own light, so the panel sits in the room
lum = np.asarray(R.convert('L').filter(ImageFilter.GaussianBlur(22)), dtype=np.float32)[y0:y1, x0:x1]
light = np.clip(lum / max(1.0, float(lum.mean())), 0.85, 1.12)
patch *= light[..., None]

# a paper edge catches a hairline of shadow, and the counter throws a contact
# shadow across the bottom of the panel
k_top = 4
patch[:k_top] *= np.linspace(0.88, 0.985, k_top, dtype=np.float32)[:, None, None]
patch[:, :2] *= 0.96
patch[:, -2:] *= 0.96
k = 10
patch[-k:] *= np.linspace(1.0, 0.86, k, dtype=np.float32)[:, None, None]

# a little grain on the wall so the white around the panel is not a flat void
rng = np.random.default_rng(7)
out = a.copy()
wall = out.copy()
grain = rng.normal(0.0, 2.4, size=(H, W, 1)).astype(np.float32)
wall[:y1] = np.clip(wall[:y1] + grain[:y1], 0, 255)
a = wall.astype(np.float32)
out = a.copy()
out[y0:y1, x0:x1] = patch
img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
img.save(os.path.join(OUT, 'NS-KIT-0006-stove.jpg'), 'JPEG', quality=90, optimize=True, progressive=True)
img.save(os.path.join(OUT, 'NS-KIT-0006-stove.webp'), 'WEBP', quality=82, method=6)
print('worktop line', y1, 'stove opening', x0, x1, 'panel', (x0, y0, x1, y1), 'ratio', round(bw / bh, 3))
