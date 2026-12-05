"""Two small fixes on the wall mockups.

1. Toile murals: the paper stopped dead at the door casing. Carry it into the
   narrow door reveal (the ~14px jamb face between the casing highlight and the
   dark passage) so the pattern wraps around the opening the way a real install
   does. Only that sliver changes; the approved art placement is untouched.
2. Lemon and olive stove piece: a real mockup behind a stove instead of a tall
   panel beside the fridge, since the piece is sold for behind the stove.
"""
import io
import os
import subprocess
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/img/mockups')

# ---------------------------------------------------------------- 1. reveal
R = Image.open('/downloads/room-classic.png').convert('RGB')
room = np.asarray(R).astype(np.float32)
H, W = room.shape[:2]
RX0, RX1 = int(W * 0.9625), int(W * 0.9765)   # reveal face
RY0, RY1 = int(H * 0.030), int(H * 0.845)     # doorway height
SRC0, SRC1 = int(W * 0.876), int(W * 0.899)   # last 23px of the wall's paper

for code in ('NS-TOL-0001', 'NS-TOL-0002'):
    raw = subprocess.run(['git', 'show', f'HEAD:public/img/mockups/{code}-wall.jpg'],
                         cwd=ROOT, capture_output=True, check=True).stdout
    base = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')).astype(np.float32)
    out = base.copy()
    sliver = base[RY0:RY1, SRC0:SRC1]
    squeezed = np.asarray(
        Image.fromarray(sliver.astype(np.uint8)).resize((RX1 - RX0, RY1 - RY0), Image.LANCZOS),
        dtype=np.float32,
    )
    h = RY1 - RY0
    # the reveal sits in shadow and darkens slightly toward the passage
    shade = np.linspace(0.94, 0.80, h, dtype=np.float32)[:, None, None]
    squeezed = squeezed * shade
    # keep the room's own vertical light on the jamb
    light = room[RY0:RY1, RX0:RX1].mean(axis=2)[..., None] / 255.0
    squeezed *= (0.75 + 0.5 * light)
    # feather both vertical edges so it reads as a turn, not a sticker
    w = RX1 - RX0
    mask = np.ones((h, w), dtype=np.float32)
    mask[:, :2] = 0.45
    mask[:, -2:] = 0.75
    m = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))
    mask = np.asarray(m, dtype=np.float32)[..., None] / 255.0
    out[RY0:RY1, RX0:RX1] = squeezed * mask + room[RY0:RY1, RX0:RX1] * (1 - mask)
    img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    img.save(os.path.join(OUT, f'{code}-wall.jpg'), 'JPEG', quality=90, optimize=True, progressive=True)
    img.save(os.path.join(OUT, f'{code}-wall.webp'), 'WEBP', quality=82, method=6)
    print('reveal', code, 'band', (RX0, RX1, RY0, RY1))

# ------------------------------------------------------- 2. stove piece mockup
S = Image.open('/downloads/room2-stove.png').convert('RGB')
W2, H2 = S.size
sbase = np.asarray(S).astype(np.float32)
art = Image.open(os.path.join(ROOT, 'public/img/designs/kit-stove-lemon.jpg')).convert('RGB')
# 80 x 50 cm piece, centred over the stove, sitting on the counter
x0, x1 = int(W2 * 0.285), int(W2 * 0.715)
y1 = int(H2 * 0.640)
y0 = int(y1 - (x1 - x0) * 50 / 80)
piece = np.asarray(art.resize((x1 - x0, y1 - y0), Image.LANCZOS), dtype=np.float32)
light = sbase[y0:y1, x0:x1].mean(axis=2)[..., None] / 255.0
piece *= (0.82 + 0.36 * light)
edge = Image.new('L', (x1 - x0, y1 - y0), 255)
d = Image.new('L', (x1 - x0, y1 - y0), 0)
from PIL import ImageDraw
ImageDraw.Draw(d).rectangle([1, 1, x1 - x0 - 2, y1 - y0 - 2], fill=255)
alpha = np.asarray(d.filter(ImageFilter.GaussianBlur(1.2)), dtype=np.float32)[..., None] / 255.0
out2 = sbase.copy()
out2[y0:y1, x0:x1] = piece * alpha + sbase[y0:y1, x0:x1] * (1 - alpha)
img2 = Image.fromarray(np.clip(out2, 0, 255).astype(np.uint8))
img2.save(os.path.join(OUT, 'NS-KIT-0006-stove.jpg'), 'JPEG', quality=88, optimize=True, progressive=True)
img2.save(os.path.join(OUT, 'NS-KIT-0006-stove.webp'), 'WEBP', quality=82, method=6)
print('stove piece', (x0, y0, x1, y1), img2.size)
