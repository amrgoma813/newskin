#!/usr/bin/env python3
"""Wire the curated Pexels photos into the store pages, and replace the
placeholder prices with indicative Egyptian market ranges (sourced)."""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

def patch(path, pairs):
    p = os.path.join(ROOT, path)
    s = open(p, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            print('MISS in', path, '::', old[:70].replace('\n', ' '))
            sys.exit(1)
        s = s.replace(old, new, 1)
    open(p, 'w', encoding='utf-8').write(s)
    print('patched', path)

# ---------- catalog.json: photo instead of generated svg ----------
cat_path = os.path.join(ROOT, 'src/data/catalog.json')
cat = json.load(open(cat_path, encoding='utf-8'))
for d in cat:
    d['img'] = d['img'].replace('/designs/', '/img/designs/').replace('.svg', '.jpg')
json.dump(cat, open(cat_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('catalog imgs ->', [d['img'] for d in cat])

# ---------- home page ----------
patch('src/pages/store.astro', [
("""const places = [
  { t: 'المطابخ', img: '/designs/marble-cream.svg' },
  { t: 'الجدران', img: '/designs/arabesque.svg' },
  { t: 'غرف الأطفال', img: '/designs/floral-ivory.svg' },
  { t: 'الأجهزة', img: '/designs/gold-geo.svg' },
  { t: 'الأثاث', img: '/designs/wood-walnut.svg' },
  { t: 'الصالونات', img: '/designs/marble-green.svg' },
];""",
"""const places = [
  { t: 'المطابخ', img: '/img/places/kitchens.jpg' },
  { t: 'الجدران', img: '/img/places/walls.jpg' },
  { t: 'غرف الأطفال', img: '/img/places/kids.jpg' },
  { t: 'الأجهزة', img: '/img/places/appliances.jpg' },
  { t: 'الأثاث', img: '/img/places/furniture.jpg' },
  { t: 'الصالونات', img: '/img/places/living.jpg' },
];"""),

("""const designs = [
  { code: 'NS-FLR-0001', t: 'زهور عاجية', img: '/designs/floral-ivory.svg' },
  { code: 'NS-GEO-0001', t: 'هندسي ذهبي', img: '/designs/gold-geo.svg' },
  { code: 'NS-MRB-0001', t: 'رخام كريمي', img: '/designs/marble-cream.svg' },
  { code: 'NS-FLR-0002', t: 'زهور على أخضر', img: '/designs/floral-green.svg' },
  { code: 'NS-TRZ-0001', t: 'تيرازو فاتح', img: '/designs/terrazzo.svg' },
  { code: 'NS-ARB-0001', t: 'أرابيسك داكن', img: '/designs/arabesque.svg' },
];""",
"""const designs = [
  { code: 'NS-FLR-0001', t: 'زهور عاجية', img: '/img/designs/floral-ivory.jpg' },
  { code: 'NS-GEO-0001', t: 'هندسي ذهبي', img: '/img/designs/gold-geo.jpg' },
  { code: 'NS-MRB-0001', t: 'رخام كريمي', img: '/img/designs/marble-cream.jpg' },
  { code: 'NS-FLR-0002', t: 'زهور على أخضر', img: '/img/designs/floral-green.jpg' },
  { code: 'NS-TRZ-0001', t: 'تيرازو فاتح', img: '/img/designs/terrazzo.jpg' },
  { code: 'NS-ARB-0001', t: 'أرابيسك داكن', img: '/img/designs/arabesque.jpg' },
];
const tiers = [
  { t: 'فينيل قياسي', r: '70 – 150' },
  { t: 'فينيل سميك', r: '150 – 300' },
  { t: 'فينيل مقاوم للماء', r: '250 – 450' },
];"""),

# hero: real kitchen photo with the text on top of it
("""  <section class="relative isolate bg-forest-950">
    <h1 class="sr-only">نيو سكين · نغير شكل أي سطح بدون تكسير</h1>
    <picture>
      <source srcset="/brand/cover-banner.webp" type="image/webp" />
      <img src="/brand/cover-banner.jpg" width="2048" height="1143" fetchpriority="high"
           alt="مطبخ قديم متقشر جنب مطبخ أخضر لامع بعد التجديد، ومكتوب عليه نغير شكل أي سطح بدون تكسير"
           class="block h-auto w-full" />
    </picture>
    <div class="border-t border-white/10">
      <div class="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-5 py-5">
        <div>
          <p class="text-sm font-bold text-stone-100">تصميمات عصرية .. جودة عالية .. لمسة فريدة</p>
          <p class="mt-1 text-[11px] leading-5 text-stone-400">الخلفيات جوه الصفحة أشكال مؤقتة من إنتاجي، مش صور شغلك. مكانها صور حقيقية من أعمالك.</p>
        </div>
        <div class="flex flex-wrap gap-3">
          <a href="#designs" class="flex items-center gap-2 rounded-full border border-gold-500 px-6 py-3 text-sm font-bold text-gold-300">
            <Icon d={paths.sparkle} cls="h-4 w-4" /> اكتشف التصميمات
            <Icon d={paths.arrowLeft} cls="h-4 w-4" />
          </a>
          <a href="#studio" class="flex items-center gap-2 rounded-full bg-forest-800 px-6 py-3 text-sm font-bold text-white ring-1 ring-white/15">
            صمّم بنفسك <Icon d={paths.upload} cls="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  </section>""",
"""  <section class="relative isolate overflow-hidden bg-forest-950">
    <picture>
      <source srcset="/img/hero-kitchen.webp" type="image/webp" />
      <img src="/img/hero-kitchen.jpg" width="1880" height="1005" fetchpriority="high"
           alt="مطبخ بدواليب خشب داكن وجزيرة رخام وإضاءة دافئة تحت الدولاب"
           class="absolute inset-0 h-full w-full object-cover" />
    </picture>
    <div class="absolute inset-0 bg-gradient-to-l from-forest-950/95 via-forest-950/70 to-forest-950/20"></div>
    <div class="relative mx-auto flex min-h-[400px] max-w-[1360px] flex-col justify-end px-5 py-10 md:min-h-[520px] md:py-14">
      <h1 class="max-w-2xl text-3xl font-extrabold leading-[1.25] text-ivory-50 md:text-5xl">نغيّر شكل أي سطح<br />بدون تكسير</h1>
      <p class="mt-4 max-w-xl text-sm leading-7 text-ivory-100/90 md:text-base">فينيل وورق حائط للجدران والمطابخ والأجهزة والأثاث. تصميمات جاهزة أو تصميم مخصص باسمك، وتركيب نظيف من غير فك ولا تكسير.</p>
      <div class="mt-7 flex flex-wrap gap-3">
        <a href="#designs" class="flex items-center gap-2 rounded-full border border-gold-500 px-6 py-3 text-sm font-bold text-gold-300">
          <Icon d={paths.sparkle} cls="h-4 w-4" /> اكتشف التصميمات
          <Icon d={paths.arrowLeft} cls="h-4 w-4" />
        </a>
        <a href="#studio" class="flex items-center gap-2 rounded-full bg-forest-800 px-6 py-3 text-sm font-bold text-white ring-1 ring-white/15">
          صمّم بنفسك <Icon d={paths.upload} cls="h-4 w-4" />
        </a>
      </div>
    </div>
    <div class="relative border-t border-white/10 bg-forest-950">
      <div class="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-5 py-4">
        <p class="text-sm font-bold text-stone-100">تصميمات عصرية .. جودة عالية .. لمسة فريدة</p>
        <p class="max-w-xl text-[11px] leading-5 text-stone-400">الصور في الصفحة استرشادية من مكتبة صور مجانية، مش صور من شغلك. بتتحول لصور أعمالك الحقيقية بعد ما تبعتها.</p>
      </div>
    </div>
  </section>"""),

# before / after
("""          <img src="/designs/marble-green.svg" alt="" class="ba-after h-[320px] w-full object-cover" />
          <img src="/designs/wood-walnut.svg" alt="" class="ba-before absolute inset-0 h-full w-full object-cover" />""",
"""          <img src="/img/ba-after.jpg" alt="" class="ba-after h-[320px] w-full object-cover" />
          <img src="/img/ba-before.jpg" alt="" class="ba-before absolute inset-0 h-full w-full object-cover" />"""),

("""        <p class="mt-3 text-[11px] leading-6 text-stone-300">الصورتين تجريبيتين لتوضيح الفكرة. بعد ما تبعت صور قبل وبعد من شغلك، بتتحط مكانهم.</p>""",
"""        <p class="mt-3 text-[11px] leading-6 text-stone-300">الصورتين استرشاديتين من مكتبة صور مجانية، ومش من شغلك. بعد ما تبعت صور قبل وبعد من أعمالك، بتتحط مكانهم.</p>"""),

# studio block: living room photo + small colour palette
("""        <img src="/designs/marble-cream.svg" alt="" class="mt-6 h-44 w-full rounded-xl object-cover" />""",
"""        <div class="relative mt-6 overflow-hidden rounded-xl">
          <img src="/img/studio.jpg" alt="صالون فاتح فيه جدار عليه لوحة كبيرة" class="h-44 w-full object-cover" />
          <div class="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-forest-950/85 px-2.5 py-1.5 ring-1 ring-white/20">
            <span class="h-4 w-4 rounded-full bg-[#c9a227]"></span>
            <span class="h-4 w-4 rounded-full bg-[#0b2417]"></span>
            <span class="h-4 w-4 rounded-full bg-[#faf6ec]"></span>
            <span class="h-4 w-4 rounded-full bg-[#8c6a4a]"></span>
            <span class="mr-1 text-[10px] font-bold text-stone-200">لوحة الألوان</span>
          </div>
        </div>"""),

# indicative price band, before the latest designs section
("""  <!-- latest designs -->""",
"""  <!-- indicative prices -->
  <section class="bg-ivory-50 pb-2 pt-10">
    <div class="mx-auto max-w-[1360px] px-5">
      <div class="rounded-2xl border border-gold-300 bg-white p-5 md:p-6">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <h2 class="text-lg font-extrabold text-forest-950 md:text-xl">أسعار استرشادية للمتر المربع</h2>
          <span class="rounded-full bg-gold-500/15 px-3 py-1 text-[11px] font-bold text-forest-900">أسعار السوق المصري · استرشادية</span>
        </div>
        <ul class="mt-4 grid gap-3 sm:grid-cols-3">
          {tiers.map((x) => (
            <li class="rounded-xl bg-ivory-100 px-4 py-3 ring-1 ring-stone-200">
              <p class="text-[12px] font-bold text-forest-900">{x.t}</p>
              <p class="mt-1 text-lg font-extrabold text-forest-950">{x.r} <span class="text-[11px] font-semibold text-stone-500">جنيه / م²</span></p>
            </li>
          ))}
        </ul>
        <p class="mt-3 text-[11px] leading-6 text-stone-600">الأسعار دي متوسطات معلنة من السوق المصري لفينيل وورق الحائط، ومش عرض سعر. التركيب بيتحسب لوحده (في حدود 20 – 40 جنيه للمتر). السعر النهائي بيتحدد بعد المقاسات ونوع الخامة وبيتبعتلك على واتساب قبل أي تنفيذ.</p>
      </div>
    </div>
  </section>

  <!-- latest designs -->"""),

# designs grid note
("""      <p class="mt-4 text-center text-[11px] text-stone-500">الخامات والأسعار بتظهر بعد اختيار التصميم والمقاس، وبتتعتمد من صاحب المشروع قبل النشر.</p>""",
"""      <p class="mt-4 text-center text-[11px] text-stone-500">الصور مقرّبات لخامات حقيقية للعرض بس، مش صور من شغلك. الخامات والأسعار بتظهر بعد اختيار التصميم والمقاس.</p>"""),

# bottom cta background
("""    <img src="/designs/arabesque.svg" alt="" class="absolute inset-0 h-full w-full object-cover opacity-30" />""",
"""    <img src="/img/designs/arabesque.jpg" alt="" class="absolute inset-0 h-full w-full object-cover opacity-30" />"""),
])

# ---------- design detail: indicative price instead of a dash ----------
patch('src/pages/store/design/[code].astro', [
("""const related = catalog.filter((x) => x.code !== d.code).slice(0, 4);""",
"""const related = catalog.filter((x) => x.code !== d.code).slice(0, 4);
// Indicative Egyptian market ranges per m² for the three vinyl grades.
// Source: published Egyptian market prices (see the store page note).
const TIERS = {
  'فينيل قياسي': [70, 150],
  'فينيل سميك': [150, 300],
  'فينيل مقاوم للماء': [250, 450],
};
const bands = d.materials.map((m) => TIERS[m]).filter(Boolean);
const lo = Math.min(...bands.map((b) => b[0]));
const hi = Math.max(...bands.map((b) => b[1]));"""),

("""            <p class="text-[12px] font-bold text-forest-900">السعر</p>
            <p class="mt-1 text-2xl font-extrabold text-forest-950">— <span class="text-sm font-semibold text-stone-500">جنيه / م²</span></p>
            <p class="mt-1 text-[11px] leading-5 text-stone-600">السعر بيتحدد بعد المقاسات ونوع الخامة، وبيتبعتلك على واتساب قبل أي تنفيذ. مفيش سعر ثابت على الموقع.</p>""",
"""            <p class="text-[12px] font-bold text-forest-900">سعر استرشادي</p>
            <p class="mt-1 text-2xl font-extrabold text-forest-950">{lo} – {hi} <span class="text-sm font-semibold text-stone-500">جنيه / م²</span></p>
            <p class="mt-1 text-[11px] leading-5 text-stone-600">النطاق مبني على أسعار معلنة من السوق المصري للفينيل وورق الحائط حسب الخامة ({d.materials.join(' / ')}). التركيب لوحده في حدود 20 – 40 جنيه للمتر. السعر النهائي بيتحدد بعد المقاسات وبيتبعتلك على واتساب قبل أي تنفيذ.</p>"""),
])

# ---------- gallery ----------
patch('src/pages/store/gallery/index.astro', [
("""const pairs = [
  { title: 'مطبخ', before: '/designs/wood-walnut.svg', after: '/designs/marble-green.svg', note: 'خشب قديم ← رخام أخضر بخطوط ذهبية' },
  { title: 'جدار صالون', before: '/designs/marble-cream.svg', after: '/designs/arabesque.svg', note: 'جدار سادة ← أرابيسك داكن' },
  { title: 'أوضة أطفال', before: '/designs/terrazzo.svg', after: '/designs/floral-green.svg', note: 'تيرازو ← زهور على أخضر' },
];""",
"""const pairs = [
  { title: 'مطبخ', before: '/img/ba-before.jpg', after: '/img/ba-after.jpg', note: 'مطبخ قديم ← مطبخ أبيض بجزيرة' },
  { title: 'جدار صالون', before: '/img/designs/marble-cream.jpg', after: '/img/designs/arabesque.jpg', note: 'رخام كريمي ← أرابيسك داكن' },
  { title: 'أوضة أطفال', before: '/img/designs/terrazzo.jpg', after: '/img/designs/floral-green.jpg', note: 'تيرازو فاتح ← زهور على أخضر' },
];"""),

("""      <p class="mt-2 text-sm text-stone-600">اسحب الفاصل في كل صورة. الصور هنا تصاميم مولّدة للعرض، وبتتحول لصور شغلك الحقيقية بعد ما تختارها.</p>""",
"""      <p class="mt-2 text-sm text-stone-600">اسحب الفاصل في كل صورة. الصور هنا استرشادية من مكتبة صور مجانية، ومش من شغلك: مطبخين مختلفين للتوضيح، وباقي الصور مقرّبات لخامات. بتتحول لصور أعمالك الحقيقية بعد ما تبعتها.</p>"""),
])

# ---------- category ----------
patch('src/pages/store/category/index.astro', [
("""      <p class="mt-5 text-center text-[11px] text-stone-500">الصور تصاميم مولّدة للعرض. الصور النهائية والخامات والأسعار بتتعتمد معاك قبل النشر.</p>""",
"""      <p class="mt-5 text-center text-[11px] text-stone-500">الصور مقرّبات لخامات حقيقية للعرض بس (مش من شغلك)، والأسعار استرشادية من السوق المصري. الصور النهائية والخامات والسعر بتتعتمد معاك قبل النشر.</p>"""),
])

# ---------- inner-page layout cta ----------
patch('src/layouts/Store.astro', [
("""    <img src="/designs/arabesque.svg" alt="" class="absolute inset-0 h-full w-full object-cover opacity-30" />""",
"""    <img src="/img/designs/arabesque.jpg" alt="" class="absolute inset-0 h-full w-full object-cover opacity-30" />"""),
])

print('done')
