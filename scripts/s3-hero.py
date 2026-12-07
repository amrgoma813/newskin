"""S3 part 1: split hero on the homepage, image lockup in the store header."""
import re

# --- 1. import the S3 layer after the S2 homepage CSS -----------------------
p = 'src/styles.css'
s = open(p, encoding='utf-8').read()
if 'home-s3.css' not in s:
    s = s.replace('@import "./styles/home.css";', '@import "./styles/home.css";\n@import "./styles/home-s3.css";')
    open(p, 'w', encoding='utf-8').write(s)
print('styles.css imports:', re.findall(r'@import "([^"]+)"', s))

# --- 2. homepage hero: split layout, carousel moves into the photo panel ----
p = 'src/pages/index.astro'
s = open(p, encoding='utf-8').read()
old_start = s.index('<section class="hero" data-carousel>')
old_end = s.index('</section>', old_start) + len('</section>')
old = s[old_start:old_end]
assert 'hero-copy' in old and 'hero-nav' in old

new = '''<section class="hero" data-carousel>
  <div class="t">
    <div class="kicker"><span></span> تصميم + تنفيذ + تركيب</div>
    <h1>نجدد شكل بيتك<em>من غير تكسير</em></h1>
    <p class="lede">مطابخ، تلاجات وغسالات وتكييفات، ورق حائط لغرف الأطفال، وتصميمات طبيعية أو أي تصميم تحبه. بنغيّر شكل المكان بدل ما تغيّر المكان.</p>
    <div class="hero-act">
      <a class="btn btn-primary" href="/store/category/">اكتشف التصميمات</a>
      <a class="btn btn-outline" href="/store/custom/">صمّم بنفسك</a>
    </div>
    <div class="hero-nav">
      <span class="arrow" data-prev aria-label="السابق"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round"></path></svg></span>
      <span class="dots"><i class="on"></i><i></i><i></i></span>
      <span class="arrow" data-next aria-label="التالي"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" stroke-linecap="round" stroke-linejoin="round"></path></svg></span>
    </div>
  </div>
  <div class="p">
    <div class="slides">
      <div class="slide on"><img src="/img/hero-kitchen.webp" alt="مطبخ حديث بدواليب خشب وجزيرة رخام" width="1880" height="1005" fetchpriority="high"></div>
      <div class="slide"><img loading="lazy" decoding="async" src="/img/places/murals.webp" alt="صالون بجدارية ذهبية على الحيطة" width="800" height="640"></div>
      <div class="slide"><img src="/img/hero-kids.webp" alt="غرفة أطفال بورق حائط نباتي" width="1600" height="670"></div>
    </div>
  </div>
</section>'''
s = s[:old_start] + new + s[old_end:]
open(p, 'w', encoding='utf-8').write(s)
print('hero replaced; hero-copy left:', s.count('hero-copy'))

# --- 3. store header: the approved cream image lockup, not the text mark ----
p = 'src/layouts/Store.astro'
s = open(p, encoding='utf-8').read()
old = '''      <a href="/store/" class="flex items-center gap-3">
        <span class="grid h-11 w-11 place-items-center rounded-md border border-gold-500/70 text-xl font-extrabold text-gold-400">N</span>
        <span class="leading-tight">
          <span class="block text-lg font-extrabold tracking-wide">NEW SKIN</span>
          <span class="block text-[9px] font-semibold tracking-[0.18em] text-gold-300/80">CUSTOM SURFACE DESIGN &amp; DECOR</span>
        </span>
      </a>'''
assert old in s, 'store header block not found'
new = '''      <a href="/store/" class="flex items-center">
        <img src="/brand/footer-lockup-cream.webp" alt="نيو سكين NewSkin" width="520" height="178" class="h-11 w-auto" />
      </a>'''
s = s.replace(old, new)
open(p, 'w', encoding='utf-8').write(s)
print('store header image lockup:', s.count('footer-lockup-cream.webp'))
