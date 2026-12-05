import numpy as np
from PIL import Image, ImageDraw, ImageFilter
TAG=(255,0,255)
def wall_mask(R,th):
    W,H=R.size; m=R.copy()
    for x in np.linspace(0.08,0.92,7):
        for y in np.linspace(0.04,0.62,6):
            try: ImageDraw.floodfill(m,(int(W*x),int(H*y)),TAG,thresh=th)
            except Exception: pass
    a=np.asarray(m); return ((a[:,:,0]==TAG[0])&(a[:,:,1]==0)&(a[:,:,2]==TAG[2]))
for room,art,code in [('room2-warmdark.png','gold-lake.jpg','NS-GLD-0001'),('room2-warmdark.png','gold-botanical.jpg','NS-GLD-0002')]:
    R=Image.open('/downloads/'+room).convert('RGB'); W,H=R.size
    mask=wall_mask(R,24)
    ys,xs=np.where(mask); x0,x1,y0=int(xs.min()),int(xs.max())+1,int(ys.min())
    strip=mask[:, int(W*0.02):int(W*0.06)]
    yb=int(np.where(strip.any(axis=1))[0].max())+1
    bw,bh=x1-x0,yb-y0
    A=Image.open('/downloads/newskin/public/img/designs/'+art).convert('RGB'); aw,ah=A.size
    if aw/ah>bw/bh:
        cw=int(round(ah*bw/bh)); A2=A.crop(((aw-cw)//2,0,(aw-cw)//2+cw,ah))
    else:
        ch=int(round(aw*bh/bw)); A2=A.crop((0,(ah-ch)//2,aw,(ah-ch)//2+ch))
    patch=np.asarray(A2.resize((bw,bh),Image.LANCZOS)).astype(np.float32)
    lum=np.asarray(R.convert('L').filter(ImageFilter.GaussianBlur(14)),dtype=np.float32)[y0:yb,x0:x1]
    patch*=(0.86+0.20*(lum/255.0))[...,None]
    patch*=np.linspace(1.0,0.93,bh,dtype=np.float32)[:,None,None]
    base=np.asarray(R).astype(np.float32)
    out=base.copy(); out[y0:yb,x0:x1]=patch
    reg=base[y0:yb,x0:x1]
    Rr,Gg,Bb=reg[:,:,0],reg[:,:,1],reg[:,:,2]
    bench=((Rr-Bb)>18)&((Rr-Gg)>5)&(Rr>50)
    # per-column span fill: bench is one solid object, take top..bottom of brown per column
    bm=np.zeros_like(bench)
    for cx in range(bench.shape[1]):
        col=np.where(bench[:,cx])[0]
        if col.size>2: bm[col.min():col.max()+1, cx]=True
    bmi=Image.fromarray((bm*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.2))
    bmf=np.asarray(bmi,dtype=np.float32)[...,None]/255.0
    out[y0:yb,x0:x1]=reg*bmf+out[y0:yb,x0:x1]*(1-bmf)
    Image.fromarray(np.clip(out,0,255).astype(np.uint8)).save(f'/downloads/mock-{code}-new.jpg','JPEG',quality=90,optimize=True,progressive=True)
    print(code,'bench cols filled',int(bm.sum()))
