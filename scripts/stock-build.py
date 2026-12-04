#!/usr/bin/env python3
"""Crop + optimise the curated Pexels photos into public/img/.

Every source is a Pexels photo already downloaded under assets/stock3-5
(see the manifest.json files there for the original page URLs).
Outputs a .webp and a .jpg for each target so the pages can offer both.
"""
import json
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'img')

# name -> (source basename, target w, target h, vertical focus 0..1, crop box override)
JOBS = {
    # hero: dark wood cabinets + marble island, warm light
    'hero-kitchen': ('hero-10153053', 1880, 1005, 0.5, None),
    # category tiles
    'places/kitchens': ('cat-kitchen-8504308', 800, 640, 0.5, None),
    'places/living': ('cat-living-6920439', 800, 640, 0.45, None),
    'places/kids': ('cat-wall-8135293', 800, 640, 0.4, None),
    'places/walls': ('cat-wall2-30396988', 800, 640, 0.45, None),
    'places/appliances': ('cat-appliance-6835124', 800, 640, 0.45, None),
    'places/furniture': ('cat-furniture-12277013', 800, 640, 0.5, None),
    # custom studio block: bright living room with wall art
    'studio': ('studio-8031904', 1320, 880, 0.5, None),
    # before / after: two kitchens of the same broad shape
    'ba-before': ('ba-old-34823761', 1320, 880, 0.5, None),
    'ba-after': ('ba-new-39383478', 1320, 880, 0.5, None),
    # surface close-ups for the design library
    'designs/marble-cream': ('surf-marble2-4709427', 900, 900, 0.5, None),
    'designs/marble-green': ('surf-marble-green-35705416', 900, 900, 0.5, None),
    'designs/gold-geo': ('surf-arabesque-32820924', 900, 900, 0.5, None),
    'designs/arabesque': ('surf-damask-9099743', 900, 900, 0.5, None),
    'designs/wood-walnut': ('surf-wood-3578593', 900, 900, 0.5, None),
    'designs/terrazzo': ('surf-terrazzo-4977440', 900, 900, 0.5, None),
    'designs/floral-ivory': ('surf-floral-9099751', 900, 900, 0.5, None),
    # green foliage wall covering, cropped off the wall between the cabinets
    'designs/floral-green': ('cat-wall-8135258', 900, 900, 0.5, (430, 10, 1198, 778)),
}


def find_source(basename):
    for d in ('stock3', 'stock4', 'stock5'):
        p = os.path.join(ROOT, 'assets', d, basename + '.jpg')
        if os.path.exists(p):
            return p
    raise FileNotFoundError(basename)


def crop_to(im, tw, th, focus, box):
    if box:
        im = im.crop(box)
    w, h = im.size
    target = tw / th
    if w / h > target:  # too wide -> trim sides
        nw = int(round(h * target))
        x = (w - nw) // 2
        im = im.crop((x, 0, x + nw, h))
    else:  # too tall -> trim top/bottom around the focus line
        nh = int(round(w / target))
        y = int(round((h - nh) * focus))
        y = max(0, min(h - nh, y))
        im = im.crop((0, y, w, y + nh))
    return im.resize((tw, th), Image.LANCZOS)


def main():
    made = []
    for name, (src, tw, th, focus, box) in JOBS.items():
        path = find_source(src)
        im = Image.open(path).convert('RGB')
        im = crop_to(im, tw, th, focus, box)
        dest = os.path.join(OUT, name)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        im.save(dest + '.jpg', 'JPEG', quality=84, optimize=True, progressive=True)
        im.save(dest + '.webp', 'WEBP', quality=82, method=6)
        made.append((name, tw, th, src, os.path.getsize(dest + '.jpg'), os.path.getsize(dest + '.webp')))
    total_j = sum(m[4] for m in made)
    total_w = sum(m[5] for m in made)
    for m in made:
        print(f'{m[0]:28s} {m[1]}x{m[2]}  {m[3]:26s} jpg {m[4]//1024:5d}KB  webp {m[5]//1024:5d}KB')
    print(f'total jpg {total_j//1024}KB webp {total_w//1024}KB')
    json.dump({m[0]: {'w': m[1], 'h': m[2], 'source': m[3]} for m in made},
              open(os.path.join(OUT, 'sources.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
