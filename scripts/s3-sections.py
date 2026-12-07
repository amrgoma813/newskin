"""S3 part 2: the rest of the comp's homepage sections, in the comp's order.

Builds: how-it-works steps, ideas gallery (honest caption), a data-driven
before/after block that renders nothing without entries, and the materials row
with Amr's exact prices. Reorders the body to hero, categories, featured,
steps, ideas, before/after, studio, materials, trust, conversion.
Sets CONVERSION = 'sand' and adds a call action beside WhatsApp on design pages.
"""
import json
import re

p = 'src/pages/index.astro'
s = open(p, encoding='utf-8').read()

# --- frontmatter: variant, data, ideas ------------------------------------
s = s.replace("const CONVERSION = 'forest';", "const CONVERSION = 'sand';")
if "before-after.json" not in s:
    s = s.replace("const CONVERSION = 'sand';",
"""const CONVERSION = 'sand';
// Real matched before/after pairs only. Empty file = the section renders nothing.
import beforeAfter from '../data/before-after.json';
const WA = 'https://wa.me/201021738940';
const WA_ASK = WA + '?text=' + encodeURIComponent('السلام عليكم، عايز أعرف سعر الخامة والمقاس.');
const CALL = 'tel:+201021738940';
// Illustrative places, not NewSkin jobs. The caption under the grid says so.
const ideas = [
  { src: '/img/places/living.webp', alt: 'صالون بأثاث خشبي وحيطة سادة' },
  { src: '/img/places/kitchens.webp', alt: 'مطبخ بدواليب خشب وجزيرة' },
  { src: '/img/places/kids.webp', alt: 'غرفة أطفال بإضاءة هادية' },
  { src: '/img/places/walls.webp', alt: 'حيطة عليها نقشة' },
  { src: '/img/places/furniture.webp', alt: 'وحدة أثاث خشبية على حيطة' },
  { src: '/img/places/appliances.webp', alt: 'تلاجة وغسالة في مطبخ' },
];""")

# --- new sections ---------------------------------------------------------
STEPS = '''
<section class="steps-sec">
  <div class="wrap">
    <div class="head" data-rv>
      <div>
        <div class="eyebrow">إزاي بنشتغل</div>
        <h2>أربع خطوات من الصورة للتركيب<span class="rule"></span></h2>
      </div>
    </div>
    <ol class="steps">
      <li data-rv><i>01</i><b>ابعت صورة المكان</b><p>وحدّد المقاسات على واتساب.</p></li>
      <li data-rv><i>02</i><b>تصميم ومعاينة</b><p>نعملك التصميم ونعدّل براحتك.</p></li>
      <li data-rv><i>03</i><b>نعتمد الخامة والسعر</b><p>قبل أي تنفيذ.</p></li>
      <li data-rv><i>04</i><b>التنفيذ والتركيب</b><p>التركيب منفصل عن سعر المتر.</p></li>
    </ol>
  </div>
</section>
'''

IDEAS = '''
<section class="ideas">
  <div class="wrap">
    <div class="head" data-rv>
      <div>
        <h2>أفكار تنفيذ<span class="rule"></span></h2>
      </div>
      <a class="more" href="/store/try/">جرّب تصميمك على صورتك</a>
    </div>
    <div class="gal">
      {ideas.map((g) => (
        <img loading="lazy" decoding="async" src={g.src} alt={g.alt} width="800" height="640" data-rv />
      ))}
    </div>
    <p class="gnote">صور توضيحية لأماكن ممكن ننفّذ فيها. مش مشاريع عملاء ومش شغلنا.</p>
  </div>
</section>
'''

BA = '''
{beforeAfter.length > 0 && (
  <section class="ba-sec">
    <div class="wrap">
      <div class="head" data-rv>
        <div>
          <div class="eyebrow">قبل وبعد</div>
          <h2>نفس المكان، بعد التنفيذ<span class="rule"></span></h2>
        </div>
      </div>
      <div class="bagrid">
        {beforeAfter.map((pair) => (
          <figure class="bapair" data-rv>
            <img src={pair.before} alt={pair.alt} loading="lazy" decoding="async" width="800" height="600" />
            <figcaption>{pair.caption}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  </section>
)}
'''

MATERIALS = '''
<section class="mats">
  <div class="wrap">
    <div class="head" data-rv>
      <div>
        <div class="eyebrow">الخامات والأسعار</div>
        <h2>السعر للمتر المربع<span class="rule"></span></h2>
      </div>
      <a class="more" href={WA_ASK}>اسأل عن مقاسك على واتساب</a>
    </div>
    <ul class="matlist">
      <li data-rv>
        <span>فينيل بالسلوفان<em>أسمك ومقاوم للماء</em></span>
        <b>300 <i>جنيه / م²</i></b>
      </li>
      <li data-rv>
        <span>فينيل من غير سلوفان</span>
        <b>من 250 <i>جنيه / م²</i></b>
      </li>
      <li data-rv>
        <span>بنر<em>يُثبّت بالغراء</em></span>
        <b>150 <i>جنيه / م²</i></b>
      </li>
    </ul>
    <div class="matnote">
      <p>التركيب غير مشمول في سعر المتر.</p>
      <p>الشحن يُحسب حسب المحافظة.</p>
      <p class="bulk">في أسعار خاصة للكميات الكبيرة، كلّمنا</p>
    </div>
  </div>
</section>
'''

# --- reorder the body sections -------------------------------------------
first = s.index('<section class="hero"')
last_end = s.rindex('</section>') + len('</section>')
region = s[first:last_end]

blocks, i = [], 0
while True:
    j = region.find('<section', i)
    if j < 0:
        break
    k = region.index('</section>', j) + len('</section>')
    blocks.append(region[j:k])
    i = k
print('found sections:', len(blocks))

def key(b):
    for name in ('hero', 'places', 'two', 'trust', 'latest'):
        if b.startswith('<section class="%s"' % name):
            return name
    if b.startswith("<section class:list={['close'"):
        return 'close'
    return '?'

named = {key(b): b for b in blocks}
print('keys:', list(named))
assert set(named) == {'hero', 'places', 'two', 'trust', 'latest', 'close'}, named.keys()

# the parked before/after comment is replaced by the data-driven block
named['two'] = re.sub(r'\s*\{/\* The قبل/بعد block is parked.*?\*/\}', '', named['two'], flags=re.S)

new_region = (named['hero'] + '\n' + named['places'] + '\n' + named['latest'] + '\n'
              + STEPS + IDEAS + BA + named['two'] + '\n' + MATERIALS + '\n'
              + named['trust'] + '\n' + named['close'])
s = s[:first] + new_region + s[last_end:]
open(p, 'w', encoding='utf-8').write(s)
print('index.astro rebuilt, sections now:', [key(b) for b in blocks][0], '->', 'reordered')

# --- empty before/after data file ----------------------------------------
with open('src/data/before-after.json', 'w', encoding='utf-8') as f:
    json.dump([], f)
print('before-after.json = []')

# --- call action beside WhatsApp on design pages --------------------------
p2 = 'src/pages/store/design/[code].astro'
d = open(p2, encoding='utf-8').read()
CALL_BTN = ('<a href="tel:+201021738940" class="mt-3 inline-flex items-center gap-2 rounded-full border '
            'border-forest-900/45 px-5 py-2.5 text-sm font-bold text-forest-900">'
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" '
            'stroke-linejoin="round" class="h-4 w-4"><path d="M6.4 3.5h3.1l1.4 3.9-2 1.4a12.4 12.4 0 0 0 6.3 6.3l1.4-2 '
            '3.9 1.4v3.1a2 2 0 0 1-2.2 2A17.2 17.2 0 0 1 4.4 5.7a2 2 0 0 1 2-2.2z"/></svg>'
            '<span dir="ltr">01021738940</span></a>')
n = d.count('href={WA}')
print('WA links on design page:', n)
if 'tel:+201021738940' not in d:
    d = re.sub(r'(<a href=\{WA\}[^>]*>[^<]*</a>)', r'\1' + CALL_BTN.replace('\\', '\\\\'), d)
    open(p2, 'w', encoding='utf-8').write(d)
print('tel links on design page:', d.count('tel:+201021738940'))
