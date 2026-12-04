from rembg import remove
from PIL import Image
import sys
def stats(p):
    im = Image.open(p).convert('RGBA')
    a = im.getchannel('A')
    px = list(a.getdata())
    opaque = sum(1 for v in px if v > 30)
    return f"{p}: {im.size} opaque={opaque*100//len(px)}%"
for name, box in [('studio', (55, 420, 470, 605)), ('fridge', (1100, 295, 1258, 412))]:
    im = Image.open('/downloads/image-af4a2e22.jpg').crop(box)
    im.save(f'tmp/in-{name}.png')
    out = remove(im)
    out.save(f'tmp/out-{name}.png')
    print(stats(f'tmp/out-{name}.png'))
