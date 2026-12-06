import json,sys
from PIL import Image
def lin(c):
    c=c/255
    return c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4
def L(rgb): return 0.2126*lin(rgb[0])+0.7152*lin(rgb[1])+0.0722*lin(rgb[2])
def hexrgb(h):
    h=h.strip()
    if h.startswith('rgb'):
        parts=h[h.index('(')+1:h.index(')')].split(',')
        return tuple(int(float(p)) for p in parts[:3])
    h=h.lstrip('#')
    if len(h)==3: h=''.join(c*2 for c in h)
    return tuple(int(h[i:i+2],16) for i in (0,2,4))
data=json.load(open('/tmp/heroboxes.json'))
for name in ('desk','phone'):
    d=data[name]; boxes=d['boxes']; dsf=d['dsf']
    bg=Image.open(f'/tmp/hero-bg-{name}.png').convert('RGB')
    px=bg.load()
    print('==',name,'bg',bg.size)
    for k in ('kicker','h1','em','lede'):
        if k not in boxes: continue
        b=boxes[k]; fg=hexrgb(b['color'])
        Lf=L(fg)
        ratios=[]
        for y in range(b['y']*dsf, min(bg.height,(b['y']+b['h'])*dsf), 2):
            for x in range(b['x']*dsf, min(bg.width,(b['x']+b['w'])*dsf), 2):
                Lb=L(px[x,y]); hi,lo=(Lf,Lb) if Lf>Lb else (Lb,Lf)
                ratios.append((hi+0.05)/(lo+0.05))
        ratios.sort()
        n=len(ratios)
        print(f'  {k:7s} color={b["color"]:18s} median {ratios[n//2]:.2f}  worst {ratios[0]:.2f}  p05 {ratios[n//20]:.2f}')
