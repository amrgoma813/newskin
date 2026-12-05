#!/usr/bin/env python3
"""Composite each library design onto three real room surfaces so the design
page shows wall / kitchen / appliance previews instead of repeating the swatch.

Warp: perspective homography from the design's repeat unit onto a quad measured
in the source photo. Shading: the photo's own blurred luminance is multiplied
into the design, so it sits in the room's light instead of floating on top.
"""
import json, os
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/img/mockups')
os.makedirs(OUT, exist_ok=True)

PHOTOS = {
    'wall': os.path.join(ROOT, 'public/img/places/living.jpg'),
    'kitchen': os.path.join(ROOT, 'public/img/kitchen-work.jpg'),
    'appliance': os.path.join(ROOT, 'public/img/places/appliances.jpg'),
}

# quads in normalized photo coordinates, TL TR BR BL
QUADS = {
    'wall': [(0.818, 0.090), (0.997, 0.106), (0.997, 0.414), (0.818, 0.414)],
    'kitchen': [(0.232, 0.262), (0.668, 0.262), (0.668, 0.500), (0.232, 0.500)],
    'appliance': [(0.727, 0.259), (0.906, 0.247), (0.906, 0.973), (0.727, 0.986)],
}

# real width of the surface in cm, used to set the repeat count at 60 cm per unit
WIDTH_CM = {'wall': 150, 'kitchen': 220, 'appliance': 90}
UNIT_CM = 60


def homography(src, dst):
    A, b = [], []
    for (x, y), (X, Y) in zip(src, dst):
        A.append([x, y, 1, 0, 0, 0, -X * x, -X * y]); b.append(X)
        A.append([0, 0, 0, x, y, 1, -Y * x, -Y * y]); b.append(Y)
    h = np.linalg.solve(np.array(A, float), np.array(b, float))
    return np.append(h, 1.0).reshape(3, 3)


def composite(photo, design, quad, width_cm):
    W, H = photo.size
    pts = [(x * W, y * H) for x, y in quad]
    reps = max(1.0, width_cm / UNIT_CM)
    src = [(0, 0), (reps, 0), (reps, reps * design.height / design.width), (0, reps * design.height / design.width)]
    Hm = homography(src, pts)
    Hi = np.linalg.inv(Hm)

    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    x0, x1 = max(0, int(min(xs)) - 1), min(W, int(max(xs)) + 2)
    y0, y1 = max(0, int(min(ys)) - 1), min(H, int(max(ys)) + 2)
    gx, gy = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1))
    ones = np.ones_like(gx, dtype=float)
    den = Hi[2, 0] * gx + Hi[2, 1] * gy + Hi[2, 2]
    u = (Hi[0, 0] * gx + Hi[0, 1] * gy + Hi[0, 2]) / den
    v = (Hi[1, 0] * gx + Hi[1, 1] * gy + Hi[1, 2]) / den

    dw, dh = design.size
    dx = (np.mod(u, 1.0) * (dw - 1)).astype(int)
    dy = (np.mod(v, 1.0) * (dh - 1)).astype(int)
    patch = np.asarray(design)[dy, dx].astype(np.float32)

    lum = np.asarray(photo.convert('L').filter(ImageFilter.GaussianBlur(7)), dtype=np.float32)[y0:y1, x0:x1]
    shade = (0.34 + 0.74 * (lum / 255.0))[..., None]
    patch = np.clip(patch * shade, 0, 255).astype(np.uint8)

    out = photo.copy()
    out.paste(Image.fromarray(patch), (x0, y0))
    return out


def main():
    catalog = json.load(open(os.path.join(ROOT, 'src/data/catalog.json'), encoding='utf-8'))
    made = 0
    for item in catalog:
        if item.get('tall'):
            continue  # murals have their own wall-scale mockups
        code = item['code']
        src = os.path.join(ROOT, 'public' + item['img'])
        design = Image.open(src).convert('RGB')
        for kind, path in PHOTOS.items():
            photo = Image.open(path).convert('RGB')
            img = composite(photo, design, QUADS[kind], WIDTH_CM[kind])
            out = os.path.join(OUT, f'{code}-{kind}.jpg')
            img.save(out, 'JPEG', quality=86, optimize=True, progressive=True)
            made += 1
    print('mockups written:', made)


if __name__ == '__main__':
    main()
