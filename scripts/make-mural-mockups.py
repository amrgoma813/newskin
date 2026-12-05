import numpy as np
from PIL import Image, ImageDraw, ImageFilter

PAIRS = [
 ('room-stone.png','relief-waterfall.jpg','NS-MUR-0001', 26, 0.06),
 ('room-warm-dark.png','gold-lake.jpg','NS-GLD-0001', 30, 0.06),
 ('room-classic.png','toile-town.jpg','NS-TOL-0001', 55, 0.08),
 ('room-kids.png','kids-manga.jpg','NS-KID-0002', 26, 0.06),
]
TAG = (255,0,255)
for room, art, code, thresh, sy in PAIRS:
    R = Image.open('/downloads/'+room).convert('RGB')
    W,H = R.size
    m = R.copy()
    seeds = [(int(W*x), int(H*y)) for x in (0.5,0.3,0.7,0.15,0.85) for y in (sy, sy+0.10, sy+0.20)]
    for s in seeds:
        ImageDraw.floodfill(m, s, TAG, thresh=thresh)
    arr = np.asarray(m)
    mask = ((arr[:,:,0]==TAG[0])&(arr[:,:,1]==0)&(arr[:,:,2]==TAG[2])).astype(np.uint8)*255
    mi = Image.fromarray(mask)
    # close the interior gaps (shadows, gradient bands) without swallowing furniture
    mi = mi.filter(ImageFilter.MaxFilter(61)).filter(ImageFilter.MinFilter(61))
    mask = np.asarray(mi) > 127
    if mask.mean() < 0.2:
        print('SKIP', code, round(float(mask.mean()),3)); continue
    ys, xs = np.where(mask)
    y0,y1,x0,x1 = ys.min(), ys.max()+1, xs.min(), xs.max()+1
    bw, bh = x1-x0, y1-y0
    A = Image.open('/downloads/newskin/public/img/designs/'+art).convert('RGB')
    aw, ah = A.size
    if aw/ah > bw/bh:
        cw = int(round(ah*bw/bh)); A2 = A.crop(((aw-cw)//2, 0, (aw-cw)//2+cw, ah))
    else:
        ch = int(round(aw*bh/bw)); A2 = A.crop((0, (ah-ch)//2, aw, (ah-ch)//2+ch))
    A2 = A2.resize((bw,bh), Image.LANCZOS)
    patch = np.asarray(A2).astype(np.float32)
    lum = np.asarray(R.convert('L').filter(ImageFilter.GaussianBlur(12)), dtype=np.float32)[y0:y1, x0:x1]
    patch *= (0.78 + 0.28*(lum/255.0))[...,None]
    patch *= np.linspace(1.0, 0.94, bh, dtype=np.float32)[:,None,None]
    alpha = np.asarray(Image.fromarray((mask[y0:y1, x0:x1]*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5)), dtype=np.float32)[...,None]/255.0
    base = np.asarray(R).astype(np.float32)
    reg = base[y0:y1, x0:x1]
    reg = patch*alpha + reg*(1-alpha)
    out = R.copy(); out.paste(Image.fromarray(np.clip(reg,0,255).astype(np.uint8)), (x0,y0))
    out.save(f'/downloads/mock-{code}-new.jpg','JPEG',quality=90,optimize=True,progressive=True)
    print('made', code, 'box', (bw,bh), 'coverage', round(float(mask.mean()),3))
