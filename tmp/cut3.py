from rembg import remove, new_session
from PIL import Image

def stat(p):
    im = Image.open(p).convert('RGBA'); a = im.getchannel('A')
    px = list(a.get_flattened_data()) if hasattr(a, 'get_flattened_data') else list(a.getdata())
    return f"{p}: {im.size} opaque={sum(1 for v in px if v>30)*100//len(px)}%"

im = Image.open('tmp/in-fridge.png')
for model in ['u2net', 'isnet-general-use']:
    s = new_session(model)
    out = remove(im, session=s)
    p = f'tmp/fridge-{model}.png'
    out.save(p); print(stat(p))
