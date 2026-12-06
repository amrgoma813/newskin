from PIL import Image, ImageDraw, ImageFont
W,H=1200,630
PANEL='#061a0f'; CREAM='#f7f1e1'; GOLD='#d8b34a'
photo=Image.open('public/img/hero-kitchen.webp').convert('RGB')
# cover-crop the photo into the left column
pw=664
s=max(pw/photo.width, H/photo.height)
ph=photo.resize((max(pw,round(photo.width*s)), max(H,round(photo.height*s))), Image.LANCZOS)
left=ph.crop(((ph.width-pw)//2,(ph.height-H)//2,(ph.width-pw)//2+pw,(ph.height-H)//2+H))
og=Image.new('RGB',(W,H),PANEL)
og.paste(left,(0,0))
d=ImageDraw.Draw(og)
d.rectangle([pw,0,W,H],fill=PANEL)
d.rectangle([pw,0,pw+2,H],fill=GOLD)
def F(sz,w='Bold'):
    f=ImageFont.truetype('fonts/Cairo.ttf',sz)
    f.set_variation_by_name(w)
    return f
logo=Image.open('public/brand/footer-lockup-cream.png').convert('RGBA')
lw=286; lh=round(logo.height*lw/logo.width)
logo=logo.resize((lw,lh),Image.LANCZOS)
RX=W-54
f_h=F(62); f_e=F(42); f_s=F(24,'Medium')
head='أجدد شكل بيتك'; em='من غير تكسير'
sub=['تصميمات فينيل وورق حائط','دمياط · تصميم وتنفيذ وتركيب']
def h_of(f,t): return d.textbbox((0,0),t,font=f,direction='rtl',language='ar')[3]
hg=h_of(f_h,head); eg=h_of(f_e,em); sg=h_of(f_s,sub[0])
gap1,gap2,gap3,gap4=64,4,26,28
total=lh+gap1+hg+gap2+eg+gap3+4+gap4+sg*2+14
y=max(40,(H-total)//2)
og.paste(logo,(RX-lw,y),logo); y+=lh+gap1
d.text((RX,y),head,font=f_h,fill='#ffffff',anchor='ra',direction='rtl',language='ar'); y+=hg+gap2
d.text((RX,y),em,font=f_e,fill=GOLD,anchor='ra',direction='rtl',language='ar'); y+=eg+gap3
d.rectangle([RX-70,y,RX,y+4],fill=GOLD); y+=4+gap4
for i,line in enumerate(sub):
    d.text((RX,y+i*(sg+14)),line,font=f_s,fill=CREAM,anchor='ra',direction='rtl',language='ar')
og.save('public/img/og-home.jpg','JPEG',quality=87,optimize=True,progressive=True)
import os;print('bytes',os.path.getsize('public/img/og-home.jpg'))
