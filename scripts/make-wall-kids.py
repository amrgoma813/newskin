#!/usr/bin/env python3
"""Wall-scale mockups for the kids murals: paint the art onto the blank wall of
the generated kids room, then lay the room's broad daylight over it.

The room photo has hard window-pane light shapes on the wall. Those are filled
by a per-column span of the wall mask, and the light is applied from a heavily
blurred luminance field, so the falloff reads as soft sunlight across the mural
instead of a white pane stamped on the art.
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/img/mockups')
TAG = (255, 0, 255)

ROOM = '/downloads/room-kids.png'
THRESH = 26
JOBS = [
    ('kids-clouds.jpg', 'NS-KID-0001'),
    ('kids-manga.jpg', 'NS-KID-0002'),
    ('kids-reef.jpg', 'NS-KID-0003'),
    ('kids-blueprint.jpg', 'NS-KID-0004'),
    ('kids-night.jpg', 'NS-KID-0005'),
    ('kids-impasto.jpg', 'NS-KID-0006'),
    ('kids-splatter.jpg', 'NS-KID-0007'),
    ('kids-astronaut.jpg', 'NS-KID-0008'),
    ('kids-safari.jpg', 'NS-KID-0009'),
    ('kids-castle.jpg', 'NS-KID-0010'),
]

R = Image.open(ROOM).convert('RGB')
W, H = R.size
m = R.copy()
for x in np.linspace(0.08, 0.92, 7):
    for y in np.linspace(0.04, 0.62, 6):
        try:
            ImageDraw.floodfill(m, (int(W * x), int(H * y)), TAG, thresh=THRESH)
        except Exception:
            pass
arr = np.asarray(m)
mask = ((arr[:, :, 0] == TAG[0]) & (arr[:, :, 1] == 0) & (arr[:, :, 2] == TAG[2]))
print('raw coverage', round(float(mask.mean()), 3))

# per-column span fill: the wall is one surface, so fill the gaps the window
# light left inside it (bright patches stopped the flood fill).
solid = np.zeros_like(mask)
for cx in range(W):
    col = np.where(mask[:, cx])[0]
    if col.size > 10:
        solid[col.min():col.max() + 1, cx] = True
print('solid coverage', round(float(solid.mean()), 3))

ys, xs = np.where(solid)
y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
bw, bh = x1 - x0, y1 - y0
print('box', (bw, bh), 'y', (y0, y1))

# broad light field only: blur far past the pane shapes so what is left is the
# room's overall daylight, not the window outline.
light = np.asarray(
    R.convert('L').filter(ImageFilter.GaussianBlur(70)), dtype=np.float32
)[y0:y1, x0:x1]
light = 0.5 + 0.5 * (light - light.min()) / max(1.0, float(light.max() - light.min()))

for art, code in JOBS:
    A = Image.open(os.path.join(ROOT, 'public/img/designs/' + art)).convert('RGB')
    aw, ah = A.size
    if aw / ah > bw / bh:
        cw = int(round(ah * bw / bh))
        A2 = A.crop(((aw - cw) // 2, 0, (aw - cw) // 2 + cw, ah))
    else:
        ch = int(round(aw * bh / bw))
        A2 = A.crop((0, (ah - ch) // 2, aw, (ah - ch) // 2 + ch))
    A2 = A2.resize((bw, bh), Image.LANCZOS)
    patch = np.asarray(A2).astype(np.float32)
    patch *= (0.80 + 0.34 * light)[..., None]
    patch *= np.linspace(1.0, 0.96, bh, dtype=np.float32)[:, None, None]
    a = np.asarray(
        Image.fromarray((solid[y0:y1, x0:x1] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.4)),
        dtype=np.float32,
    )[..., None] / 255.0
    base = np.asarray(R).astype(np.float32)
    out = R.copy()
    out.paste(
        Image.fromarray(np.clip(patch * a + base[y0:y1, x0:x1] * (1 - a), 0, 255).astype(np.uint8)),
        (x0, y0),
    )
    out.save(os.path.join(OUT, f'{code}-wall.jpg'), 'JPEG', quality=90, optimize=True, progressive=True)
    out.save(os.path.join(OUT, f'{code}-wall.webp'), 'WEBP', quality=82, method=6)
    print('made', code, out.size)
