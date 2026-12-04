#!/usr/bin/env python3
"""Build honest before/after pairs: one room photo, one wall, only the wall
surface changes.

For each pair we take a room photo whose wall is flat and frontal, tile the
vinyl texture at wall scale (not swatch scale), multiply it by the wall's own
luminance so the light and shadow of the room survive, and mask the wall off
the furniture and the framed art. The "before" is the untouched crop, so the
pair is literally the same room from the same angle.
"""
import os
from PIL import Image, ImageFilter, ImageChops, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'img')

# name, room file, texture file, crop box, tile width in px, wall mask rects to keep clear
PAIRS = {
    'ba-wall': dict(
        room='assets/stock3/cat-living-4846087.jpg',
        texture='public/img/designs/arabesque.jpg',
        crop=(0, 400, 1777, 1585),
        tile=620,
        keep=[],
        keep_poly=[
            [(0, 838), (150, 832), (300, 890), (430, 852), (610, 900), (700, 930), (700, 1185), (0, 1185)],
            [(300, 1080), (640, 1080), (660, 1185), (290, 1185)],
        ],
        size=(1320, 880),
    ),
}


def luminance(im):
    return im.convert('L')


def tile_texture(tex, w, h, tile):
    """Mirror-tile so the repeat has no visible seam."""
    t = tex.resize((tile, tile), Image.LANCZOS)
    flip_h = t.transpose(Image.FLIP_LEFT_RIGHT)
    flip_v = t.transpose(Image.FLIP_TOP_BOTTOM)
    flip_hv = flip_v.transpose(Image.FLIP_LEFT_RIGHT)
    block = Image.new('RGB', (tile * 2, tile * 2))
    block.paste(t, (0, 0))
    block.paste(flip_h, (tile, 0))
    block.paste(flip_v, (0, tile))
    block.paste(flip_hv, (tile, tile))
    base = Image.new('RGB', (w, h))
    for y in range(0, h, tile * 2):
        for x in range(0, w, tile * 2):
            base.paste(block, (x, y))
    return base


def build(name, cfg):
    room = Image.open(os.path.join(ROOT, cfg['room'])).convert('RGB').crop(cfg['crop'])
    tex = Image.open(os.path.join(ROOT, cfg['texture'])).convert('RGB')
    w, h = room.size

    tiled = tile_texture(tex, w, h, cfg['tile'])

    # keep the room's lighting: texture * (wall luma / wall mean luma)
    luma = luminance(room).filter(ImageFilter.GaussianBlur(6))
    hist = luma.histogram()
    total = sum(hist)
    mean = sum(i * c for i, c in enumerate(hist)) / total
    gain = Image.eval(luma, lambda v: max(0, min(255, int(255 * (v / mean) ** 0.85))))
    shaded = ImageChops.multiply(tiled, gain.convert('RGB'))

    # wall mask: everything is wall except the furniture-free zones we protect
    mask = Image.new('L', (w, h), 255)
    for r in cfg.get('keep', []):
        mask.paste(0, r)
    for poly in cfg.get('keep_poly', []):
        ImageDraw.Draw(mask).polygon(poly, fill=0)
    mask = mask.filter(ImageFilter.GaussianBlur(3))

    after = Image.composite(shaded, room, mask)

    before = room.resize(cfg['size'], Image.LANCZOS)
    after = after.resize(cfg['size'], Image.LANCZOS)
    before.save(os.path.join(OUT, name + '-before.jpg'), 'JPEG', quality=84, optimize=True, progressive=True)
    after.save(os.path.join(OUT, name + '-after.jpg'), 'JPEG', quality=84, optimize=True, progressive=True)
    before.save(os.path.join(OUT, name + '-before.webp'), 'WEBP', quality=82, method=6)
    after.save(os.path.join(OUT, name + '-after.webp'), 'WEBP', quality=82, method=6)
    print(name, 'ok', before.size)


if __name__ == '__main__':
    import sys
    want = sys.argv[1:] or list(PAIRS)
    for n in want:
        build(n, PAIRS[n])
