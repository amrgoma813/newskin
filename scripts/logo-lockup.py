from PIL import Image
import numpy as np, os

SRC='assets/logo-source.jpg'; OUT='assets/exports'; PUB='public/brand'
BG=245.0
im=Image.open(SRC).convert('RGB')
a=np.asarray(im).astype(np.float32)
lum=a[:,:,0]*0.299+a[:,:,1]*0.587+a[:,:,2]*0.114
alpha=np.clip((226.0-lum)/16.0,0,1); alpha[alpha<0.06]=0
af=np.clip(alpha,1e-3,1)[...,None]
rgb=np.clip((a-BG*(1-af))/af,0,255)
full=Image.fromarray(np.dstack([rgb,alpha*255]).astype(np.uint8),'RGBA')

def trim(img): return img.crop(img.split()[3].getbbox())
MARK=(745,467,1303,1041)
REG_TOP=1085
BANDS={'word':(1085,1288),'arab':(1288,1505),'tag':(1535,1592)}
X0,X1=548,1500
mark=trim(full.crop(MARK))
print('mark',mark.size)
ar=np.asarray(full.crop((548,1288,1500,1505))).astype(np.int32)
mask=ar[:,:,3]>200
green=tuple(int(np.median(ar[:,:,c][mask])) for c in range(3))
print('brand green',green)

def fill(img,color,opacity=1.0):
    r,g,b,al=img.split()
    if opacity<1: al=al.point(lambda v:int(v*opacity))
    solid=Image.new('RGBA',img.size,color+(255,)); solid.putalpha(al)
    return solid

def band(name,color,opacity=1.0):
    y0,y1=BANDS[name]
    return fill(full.crop((X0,y0,X1,y1)),color,opacity)

def block(colors):
    h=BANDS['tag'][1]-REG_TOP
    canvas=Image.new('RGBA',(X1-X0,h),(0,0,0,0))
    for name,(col,op) in colors.items():
        y0,_=BANDS[name]
        canvas.alpha_composite(band(name,col,op),(0,y0-REG_TOP))
    return trim(canvas)

WHITE=(255,255,255); IVORY=(250,246,236)
cfg_white={'word':(WHITE,1),'arab':(WHITE,1),'tag':(IVORY,0.8)}
cfg_green={'word':(WHITE,1),'arab':(green,1),'tag':(IVORY,0.8)}
blk_w=block(cfg_white); blk_g=block(cfg_green)
print('block white',blk_w.size,'green',blk_g.size)

def hlock(blk,mark_h,gap_ratio=0.26):
    m=mark.resize((round(mark.width*mark_h/mark.height),mark_h),Image.LANCZOS)
    bh=round(blk.height*mark_h/mark.height)
    b=blk.resize((round(blk.width*bh/blk.height),bh),Image.LANCZOS)
    gap=round(mark_h*gap_ratio)
    out=Image.new('RGBA',(b.width+gap+m.width,mark_h),(0,0,0,0))
    out.alpha_composite(b,(0,(mark_h-b.height)//2))
    out.alpha_composite(m,(b.width+gap,0))
    return out

def header_block(colors):
    return block({k:v for k,v in colors.items() if k in ('word','arab')})

hdr_w=hlock(header_block(cfg_white),192)
hdr_g=hlock(header_block(cfg_green),192)
hdr_w.save(f'{PUB}/header-lockup.png')
hdr_w.save(f'{OUT}/header-lockup-white-arabic.png')
hdr_g.save(f'{OUT}/header-lockup-green-arabic.png')
foot=hlock(blk_w,260,0.30)
foot.save(f'{PUB}/footer-lockup.png'); foot.save(f'{OUT}/footer-lockup-white-arabic.png')

fullw=Image.new('RGBA',(X1-X0,BANDS['tag'][1]-MARK[1]),(0,0,0,0))
mk=mark; fullw.alpha_composite(mk,((fullw.width-mk.width)//2,0))
fb=block(cfg_white)
fullw.alpha_composite(fb,((fullw.width-fb.width)//2,MARK[3]-MARK[1]+40))
fullw=trim(fullw); fullw.save(f'{OUT}/newskin-logo-full-white.png')

def save_w(img,name,widths):
    for w in widths:
        img.resize((w,round(img.height*w/img.width)),Image.LANCZOS).save(f'{OUT}/{name}-{w}.png')

fullv=trim(full.crop((X0,MARK[1]-10,X1,BANDS['tag'][1]+10)))
fullv.save(f'{OUT}/newskin-logo-full-master.png')
save_w(fullv,'newskin-logo-full',(1024,512,256,128))
mark.save(f'{OUT}/newskin-mark-master.png')
for w in (1024,512,256,128): mark.resize((w,round(mark.height*w/mark.width)),Image.LANCZOS).save(f'{OUT}/newskin-mark-{w}.png')
print('exports done')

def strip(img,bgcolor,h_pad=26,w=1500):
    c=Image.new('RGB',(w,h_pad*2+img.height),bgcolor); c.paste(img,(40,h_pad),img); return c
hdr_show_w=hdr_w.resize((round(hdr_w.width*48/hdr_w.height),48),Image.LANCZOS)
hdr_show_g=hdr_g.resize((round(hdr_g.width*48/hdr_g.height),48),Image.LANCZOS)
rows=[strip(hdr_show_w,(6,26,15)),strip(hdr_show_g,(6,26,15)),strip(hdr_show_w,(11,36,23)),strip(hdr_show_g,(11,36,23))]
sheet=Image.new('RGB',(1500,sum(r.height for r in rows)+10*len(rows)),(255,255,255))
y=0
for r in rows: sheet.paste(r,(0,y)); y+=r.height+10
sheet.save(f'{OUT}/sheet-header-size.png')
print('sheet done')
