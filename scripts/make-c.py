import re
import os
src_css = 'design/youth.css' if os.path.exists('design/youth.css') else '/tmp/youth.css'
base_youth = open(src_css, encoding='utf-8').read()
amiri = '@font-face{font-family:\'Amiri\';font-style:normal;font-weight:700;font-display:swap;src:url(/fonts/amiri-700-arabic.woff2)format("woff2")}\n'
i = base_youth.index('body{font-family:Tajawal')
s = base_youth[:i] + amiri + base_youth[i:]

s += """
/* ---- C: Amiri display only, kitchen hero ---- */
.hero h1,.hero h1 em,h2,.cta h2{font-family:'Amiri',Cairo,system-ui,sans-serif;font-weight:700}
h2{line-height:1.44;letter-spacing:0}
.cta h2{line-height:1.38}
.hero-bg img{opacity:1;filter:none;transform:none}
.glow{display:none}
@media(min-width:821px){
.hero h1{font-size:124.3px}.hero h1 em{font-size:56.5px;margin-top:30px}h2{font-size:55px}.cta h2{font-size:46px}
.hero-bg{left:0;right:auto;width:41%}
.hero-bg img{object-position:46% 50%}
.hero-bg:after{background:linear-gradient(to right,rgba(253,252,248,0) 64%,rgba(253,252,248,.62) 86%,rgba(253,252,248,1) 100%)}
.hero-grid{display:block}
.hero-txt{max-width:min(700px,calc(60vw - 150px))}
.proof{flex-direction:row;gap:0;max-width:none;margin:38px 0 0;margin-inline-start:0;padding:24px 0 0;background:none;border-top:1px solid rgba(18,160,92,.28)}
.proof li{flex:1 1 0;padding-inline-start:18px;border-inline-start:1px solid rgba(18,160,92,.2)}
.proof li:first-child{padding-inline-start:0;border-inline-start:0}
.proof b{font-size:20px}
.proof span{font-size:12px}
}
@media(max-width:820px){
.hero h1{font-size:56.1px}.hero h1 em{font-size:27.6px;margin-top:16px}h2{font-size:36px}.cta h2{font-size:32px}
.hero-bg{inset:0 0 auto 0;height:300px;width:auto}
.hero-bg img{object-position:52% 58%}
.hero-bg:after{background:linear-gradient(to bottom,rgba(253,252,248,0) 0%,rgba(253,252,248,0) 50%,rgba(253,252,248,.82) 88%,rgba(253,252,248,1) 100%)}
.hero .wrap{padding-top:330px}
}
"""
base = open('previews/home-stage2.html', encoding='utf-8').read()
base = base.replace(
    'src="/img/hero/hero-damask.webp" alt="ورق حائط دامسك أخضر بزخارف ذهبية على حيطة صالة" width="2400" height="1297"',
    'src="/img/kitchen-work.jpg" alt="مطبخ حديث" width="1313" height="875"')
m = re.search(r'\n\s*<ul class="proof".*?</ul>', base, re.S)
proof = m.group(0)
base = base[:m.start()] + base[m.end():]
anchor = '\n      </div>\n    </div>\n  </div>\n</section>'
assert anchor in base
base = base.replace(anchor, '\n' + proof.strip('\n').replace('\n      <ul', '\n        <ul').replace('\n        <li', '\n          <li').replace('\n      </ul>', '\n        </ul>') + anchor, 1)
j = base.rindex('</style>')
open('previews/home-c.html', 'w', encoding='utf-8').write(base[:j] + s + base[j:])
print('proof inside hero-txt:', base.index('class="proof"') > base.index('class="hero-act"'))
