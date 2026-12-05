import numpy as np
from PIL import Image, ImageFilter

ROOM='assets/stock3/cat-furniture-12277013.jpg'
ART='public/img/designs/gold-lake.jpg'
OUT='public/img/hero/hero-room.jpg'
W_OUT=2400

R=Image.open(ROOM).convert('RGB').transpose(Image.FLIP_LEFT_RIGHT)
R=R.resize((W_OUT, round(R.size[1]*W_OUT/R.size[0])), Image.LANCZOS)
W,H=R.size
x0,x1=int(W*0.245),int(W*0.515)
y0,y1=int(H*0.02),int(H*0.86)
bw,bh=x1-x0,y1-y0

# wall mask inside the panel rect: keep pixels close to the wall's median colour
reg=np.asarray(R.crop((x0,y0,x1,y1)),dtype=np.float32)
med=np.median(reg.reshape(-1,3),axis=0)
dist=np.abs(reg-med).max(axis=2)
mask=(dist<26).astype(np.float32)
m=Image.fromarray((mask*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.6))
mask=np.asarray(m,dtype=np.float32)/255.0

A=Image.open(ART).convert('RGB')
aw,ah=A.size
target=bw/bh
if aw/ah>target:
    cw=int(round(ah*target)); A2=A.crop(((aw-cw)//2,0,(aw-cw)//2+cw,ah))
else:
    ch=int(round(aw/target)); A2=A.crop((0,(ah-ch)//2,aw,(ah-ch)//2+ch))
patch=np.asarray(A2.resize((bw,bh),Image.LANCZOS),dtype=np.float32)
lum=np.asarray(R.crop((x0,y0,x1,y1)).convert('L').filter(ImageFilter.GaussianBlur(12)),dtype=np.float32)
patch*= (0.9+0.16*(lum/255.0))[...,None]
patch*= np.linspace(1.02,0.9,bh,dtype=np.float32)[:,None,None]

base=np.asarray(R,dtype=np.float32)
out=base.copy()
region=base[y0:y1,x0:x1]
mk=mask[...,None]
out[y0:y1,x0:x1]=region*(1-mk)+patch*mk

# soft contact shadow at the panel's bottom edge
yy=np.arange(bh)[:,None]
sh=np.clip((yy-(bh*0.97))/(bh*0.03),0,1)*0.35*mask[:, :1]
out[y0:y1,x0:x1]*= (1-sh[...,None])
Image.fromarray(np.clip(out,0,255).astype(np.uint8)).save(OUT,'JPEG',quality=92,optimize=True,progressive=True)
print('out',W,H,'panel',bw,bh,'mask keep %.2f'%mask.mean())
