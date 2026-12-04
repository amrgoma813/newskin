from PIL import Image
import numpy as np, os

SRC='assets/logo-source.jpg'
OUT='assets/exports'
PUB='public/brand'
BG=245.0

im=Image.open(SRC).convert('RGB')
a=np.asarray(im).astype(np.float32)
lum=a[:,:,0]*0.299+a[:,:,1]*0.587+a[:,:,2]*0.114
alpha=np.clip((226.0-lum)/16.0,0,1)
alpha[alpha<0.06]=0

# unblend colour from the light background so edges don't fringe on dark
af=np.clip(alpha,1e-3,1)[...,None]
rgb=np.clip((a-BG*(1-af))/af,0,255)

rgba=np.dstack([rgb,alpha*255]).astype(np.uint8)
full=Image.fromarray(rgba,'RGBA')

def crop(box):
    return full.crop(box)

# content boxes (x0,y0,x1,y1)
MARK=(745,467,1303,1041)
WORD=(550,1085,1497,1285)
ARAB=(550,1288,1497,1505)
TAG =(550,1535,1497,1582)
FULL=(548,460,1500,1592)

mark=crop(MARK)
word=crop(WORD)
arab=crop(ARAB)
tag =crop(TAG)
fullv=crop(FULL)

def trim(img):
    bb=img.split()[3].getbbox()
    return img.crop(bb)

mark=trim(mark); word=trim(word); arab=trim(arab); tag=trim(tag); fullv=trim(fullv)
print('mark',mark.size,'word',word.size,'arab',arab.size,'tag',tag.size,'full',fullv.size)

def recolor(img,rgb):
    r,g,b,al=img.split()
    solid=Image.new('RGBA',img.size,rgb+(255,))
    solid.putalpha(al)
    return solid

def white(img): return recolor(img,(255,255,255))
def green(img): return img
def lightgray(img): return recolor(img,(214,214,214))

def hstack(items,gap):
    w=sum(i.width for i in items)+gap*(len(items)-1)
    h=max(i.height for i in items)
    out=Image.new('RGBA',(w,h),(0,0,0,0))
    x=0
    for i in items:
        out.alpha_composite(i,(x,(h-i.height)//2)); x+=i.width+gap
    return out

def resize_w(img,w):
    h=round(img.height*w/img.width)
    return img.resize((w,h),Image.LANCZOS)

# ---------- exports: light-background originals ----------
os.makedirs(OUT,exist_ok=True)
fullv.save(f'{OUT}/newskin-logo-full-2048.png')          # native master
for w in (512,256,128):
    resize_w(fullv,w).save(f'{OUT}/newskin-logo-full-{w}.png')
mark.save(f'{OUT}/newskin-mark-2048.png')
mark.resize((2048,2048),Image.LANCZOS).save(f'{OUT}/newskin-mark-upscaled-2048.png')
for w in (512,256,128):
    mark.resize((w,w),Image.LANCZOS).save(f'{OUT}/newskin-mark-{w}.png')

# ---------- dark header variants ----------
# option 1: mark only
mark.save(f'{OUT}/option1-mark-only.png')

# option 2: mark + white wordmark lockup (mark right, text left, RTL)
MW=176
m2=mark.resize((round(mark.width*MW/mark.height),MW),Image.LANCZOS)
w2=white(word); w2=resize_w(w2,round(w2.width*96/w2.height))
a2=arab; a2=resize_w(a2,round(a2.width*74/a2.height))
t2=lightgray(tag); t2=resize_w(t2,round(t2.width*22/t2.height))
block=Image.new('RGBA',(max(w2.width,a2.width,t2.width),96+74+22+16),(0,0,0,0))
y=0
for item in (w2,a2,t2):
    block.alpha_composite(item,((block.width-item.width)//2,y)); y+=item.height+8
lock=hstack([block,m2],36)
lock.save(f'{OUT}/option2-mark-white-wordmark.png')

# header-only lockup: white wordmark + mark (no arabic, no tagline)
head=hstack([resize_w(white(word),round(word.width*96/word.height)), m2],34)
head.save(f'{OUT}/header-lockup-white.png')
head.save(f'{PUB}/header-lockup-white.png')

# footer lockup: full three lines + mark
foot=hstack([block,m2],40)
foot.save(f'{PUB}/footer-lockup-white.png')

# header lockup, light/ivory variant for light backgrounds
headl=hstack([resize_w(word,round(word.width*96/word.height)), m2],34)
headl.save(f'{OUT}/header-lockup-color.png')

# ---------- review sheet ----------
def on_bg(img,bgcolor,pad=40):
    c=Image.new('RGB',(img.width+pad*2,img.height+pad*2),bgcolor)
    c.paste(img,(pad,pad),img)
    return c
sheet_w=1700
rows=[]
r1=on_bg(resize_w(fullv,520),(242,242,242))
r2=on_bg(resize_w(fullv,520),(6,26,15))
r3=on_bg(resize_w(lock,700),(6,26,15))
r4=on_bg(m2,(6,26,15))
rows=[r1,r2]
sheet_h=sum(r.height for r in rows)
sheet=Image.new('RGB',(max(r.width for r in rows)*2+30, max(r.height for r in rows)+40),(255,255,255))
x=0
for r in rows:
    sheet.paste(r,(x,0)); x+=r.width+30
sheet.save(f'{OUT}/sheet-vertical.png')

s2=Image.new('RGB',(r3.width+r4.width+30, max(r3.height,r4.height)),(255,255,255))
s2.paste(r4,(0,0)); s2.paste(r3,(r4.width+30,0))
s2.save(f'{OUT}/sheet-options.png')
print('done')
