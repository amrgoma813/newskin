import os, glob
from PIL import Image
def variants(path, widths, quality=78):
    base, ext = os.path.splitext(path)
    im = Image.open(path); made=[]
    for w in widths:
        if w >= im.width: continue
        out = f'{base}-{w}{ext}'
        if os.path.exists(out): made.append(out); continue
        r = im.copy(); r.thumbnail((w, 10**6), Image.LANCZOS)
        r.save(out, 'WEBP', quality=quality, method=6)
        made.append(out)
    return made
n=0
for f in glob.glob('public/img/designs/*-1500.webp'):
    n += len(variants(f,[480,768,1024]))
for f in glob.glob('public/img/designs/*-card.webp'):
    n += len(variants(f,[240,400]))
for f in glob.glob('public/img/mockups/*-wall.webp') + glob.glob('public/img/mockups/*-elevation.webp'):
    n += len(variants(f,[640,1024]))
for f in glob.glob('public/img/mockups/*-stove.webp'):
    n += len(variants(f,[640,1024]))
print('variants:',n)
