from PIL import Image
CHARCOAL=(75,78,75); GREEN=(37,137,83)

def mark_x0(im):
    W,H=im.size; px=im.load(); xs=[]
    for y in range(0,H,2):
        for x in range(0,W,2):
            r,g,b,a=px[x,y]
            if a>60:
                mx,mn=max(r,g,b),min(r,g,b)
                if mx>0 and (mx-mn)/mx>0.18: xs.append(x)
    return min(xs) if xs else W

def bands(im,xlim):
    W,H=im.size; px=im.load(); rows=[]
    for y in range(H):
        c=0
        for x in range(0,xlim):
            r,g,b,a=px[x,y]
            if a>40 and min(r,g,b)>200: c+=1
        rows.append(c)
    out=[];cur=None
    for y,c in enumerate(rows):
        if c>0:
            cur=[y,y] if cur is None else [cur[0],y]
        else:
            if cur: out.append(tuple(cur)); cur=None
    if cur: out.append(tuple(cur))
    merged=[]
    for g in out:
        if merged and g[0]-merged[-1][1]<=3: merged[-1]=(merged[-1][0],g[1])
        else: merged.append(g)
    return merged

def recolor(src,dst,map_):
    im=Image.open(src).convert('RGBA'); W,H=im.size; px=im.load()
    xl=mark_x0(im); bs=bands(im,xl)
    print(src,W,H,'mark_x0',xl,'bands',bs)
    for y in range(H):
        target=None
        for i,(a,b) in enumerate(bs):
            if a-1<=y<=b+1: target=map_[min(i,len(map_)-1)]; break
        if target is None: continue
        for x in range(xl):
            r,g,b,a=px[x,y]
            if a>25 and min(r,g,b)>170:
                px[x,y]=(target[0],target[1],target[2],a)
    im.save(dst); print('->',dst)

def small(src,dst,h):
    im=Image.open(src); w=round(im.size[0]*h/im.size[1])
    im.resize((w,h),Image.LANCZOS).save(dst); print('->',dst,w,h)

recolor('public/brand/header-lockup.png','public/brand/lockup-cream.png',[CHARCOAL,GREEN])
recolor('public/brand/footer-lockup.png','public/brand/footer-lockup-cream.png',[CHARCOAL,GREEN,CHARCOAL])
small('public/brand/header-lockup.png','public/brand/header-lockup-64.png',64)
small('public/brand/lockup-cream.png','public/brand/lockup-cream-64.png',64)
