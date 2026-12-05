from PIL import Image
CHARCOAL=(75,78,75); GREEN=(37,137,83); WHITE=(255,255,255)
m=Image.open('assets/exports/newskin-logo-full-1024.png').convert('RGBA')
mark=m.crop((216,0,809,609))
latin=m.crop((0,680,1021,873))
arabic=m.crop((4,892,1019,1123))
W,H=2240,768
def prep(img,w,color):
    h=round(img.size[1]*w/img.size[0])
    im=img.resize((w,h),Image.LANCZOS)
    px=im.load()
    for y in range(im.size[1]):
        for x in range(im.size[0]):
            r,g,b,a=px[x,y]
            if a: px[x,y]=(color[0],color[1],color[2],a)
    return im
def build(latin_color,arabic_color,out):
    c=Image.new('RGBA',(W,H),(0,0,0,0))
    c.alpha_composite(prep(latin,1284,latin_color),(0,104))
    c.alpha_composite(prep(arabic,1284,arabic_color),(0,372))
    c.alpha_composite(mark.resize((748,760),Image.LANCZOS),(1492,4))
    c.save(out); print(out,c.size)
    for tall in (192,):
        w=round(W*tall/H)
        d=c.resize((w,tall),Image.LANCZOS); return d
d=build(WHITE,WHITE,'public/brand/lockup-dark-4x.png')
d.save('public/brand/header-lockup.png'); print('header-lockup.png',d.size)
c=build(CHARCOAL,GREEN,'public/brand/lockup-cream-4x.png')
c.save('public/brand/lockup-cream.png'); print('lockup-cream.png',c.size)
