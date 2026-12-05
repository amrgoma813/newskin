import numpy as np
from PIL import Image, ImageDraw, ImageFilter
TAG=(255,0,255)
def wall_mask(R,th,ymax):
    W,H=R.size; m=R.copy()
    for x in np.linspace(0.10,0.90,9):
        for y in np.linspace(0.03,min(0.55,ymax-0.05),7):
            try: ImageDraw.floodfill(m,(int(W*x),int(H*y)),TAG,thresh=th)
            except Exception: pass
    a=np.asarray(m); mk=((a[:,:,0]==TAG[0])&(a[:,:,1]==0)&(a[:,:,2]==TAG[2]))
    mk[int(ymax*H):,:]=False
    return mk
ROOM='room-classic.png'; YMAX=0.675; TH=60
R=Image.open('/downloads/'+ROOM).convert('RGB'); W,H=R.size
mk=wall_mask(R,TH,YMAX)
# per-column span fill so the wall is one solid block, no ragged edges
solid=np.zeros_like(mk)
for cx in range(W):
    col=np.where(mk[:,cx])[0]
    if col.size>10: solid[col.min():col.max()+1, cx]=True
print('coverage', round(float(solid.mean()),3))
y0=0; y1=int(YMAX*H)
for art,code in [('toile-town.jpg','NS-TOL-0001'),('toile-floral.jpg','NS-TOL-0002')]:
    A=Image.open('/downloads/newskin/public/img/designs/'+art).convert('RGB'); aw,ah=A.size
    bw,bh=W,y1-y0
    if aw/ah>bw/bh:
        cw=int(round(ah*bw/bh)); A2=A.crop(((aw-cw)//2,0,(aw-cw)//2+cw,ah))
    else:
        ch=int(round(aw*bh/bw)); A2=A.crop((0,(ah-ch)//2,aw,(ah-ch)//2+ch))
    patch=np.asarray(A2.resize((bw,bh),Image.LANCZOS)).astype(np.float32)
    lum=np.asarray(R.convert('L').filter(ImageFilter.GaussianBlur(14)),dtype=np.float32)[y0:y1]
    patch*=(0.88+0.18*(lum/255.0))[...,None]
    base=np.asarray(R).astype(np.float32); out=base.copy()
    m=solid[y0:y1]
    out[y0:y1][m]=patch[m]
    Image.fromarray(np.clip(out,0,255).astype(np.uint8)).save(f'/downloads/mock-{code}-new.jpg','JPEG',quality=90,optimize=True,progressive=True)
    print('made',code)
