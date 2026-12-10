import sys
from playwright.sync_api import sync_playwright
S='/tmp/claude-0/-home-claude/78e3717a-6d9b-5d2e-9454-97afddc6ed13/scratchpad'
NF=S+'/fonts/node_modules/@fontsource/noto-naskh-arabic/files'
scale=int(sys.argv[1]);out=sys.argv[2]
NAVY='#0B2766'
html=f'''<!doctype html><meta charset=utf-8><style>
@font-face{{font-family:NN;src:url(file://{NF}/noto-naskh-arabic-arabic-400-normal.woff2);font-weight:400}}
@font-face{{font-family:NN;src:url(file://{NF}/noto-naskh-arabic-arabic-700-normal.woff2);font-weight:700}}
html,body{{margin:0}}
.pg{{position:relative;width:1024px;height:1024px;overflow:hidden;direction:rtl;text-align:center;font-family:NN,sans-serif;color:{NAVY};
background:radial-gradient(ellipse at 50% 38%,#FFF8EA 0%,#FBF0DA 60%,#F3E2BE 100%)}}
.fr{{position:absolute;left:46px;right:46px;top:46px;bottom:46px;border:3px solid #D2AE6B;border-radius:22px}}
.fr2{{position:absolute;left:58px;right:58px;top:58px;bottom:58px;border:1.5px solid #E3C88F;border-radius:16px}}
.c{{position:absolute;left:70px;right:130px;}}
.ser{{top:96px;font:400 30px/1.3 NN;opacity:.85}}
.tt{{top:140px;font:700 104px/1.25 NN}}
.st{{top:272px;font:400 38px/1.4 NN}}
.ag{{top:332px;font:400 26px/1.4 NN;opacity:.85}}
.dv{{position:absolute;left:300px;right:360px;top:388px;height:3px;background:#D2AE6B;border-radius:2px}}
.lg{{position:absolute;left:0;right:60px;top:408px;height:132px;background:url(file://{S}/logo_badge_clean.png) center/contain no-repeat}}
.pn{{top:548px;font:700 31px/1.3 NN}}
.pe{{top:588px;font:400 19px/1.3 sans-serif;direction:ltr;opacity:.85}}
.rb{{top:628px;font:400 22px/1.6 NN}}
.ph{{top:866px;font:400 22px/1.7 NN;opacity:.75}}
</style><div class=pg><div class=fr></div><div class=fr2></div>
<div class="c ser">سِلْسِلَةُ أَثَر التَّعْلِيمِيَّة</div>
<div class="c tt">أَذْكَارِي ١</div>
<div class="c st">يَوْمِي مِنَ الصَّبَاحِ إِلَى الْمَسْجِدِ وَالْمَائِدَةِ</div>
<div class="c ag">لِلْأَطْفَالِ مِنْ ٣ سَنَوَاتٍ فَمَا فَوْقُ</div>
<div class=dv></div><div class=lg></div>
<div class="c pn">شهب السحاب للوسائل التعليمية</div>
<div class="c pe">SHOHB ALSAHAB Educational Resources</div>
<div class="c rb">© 2026 شهب السحاب للوسائل التعليمية. جميع الحقوق محفوظة.<br>
لا يجوز نسخ هذا الكتاب أو تصويره أو تخزينه أو نقله، كليًا أو جزئيًا،<br>بأي وسيلة، دون إذن كتابي من الناشر.<br>
الطبعة الأولى ٢٠٢٦م<br>
نصوص الأذكار من القرآن الكريم وكتب السنة، مع مصدر كل ذكر.</div>
<div class="c ph">رقم الإيداع: ________ &nbsp;·&nbsp; ردمك: ________<br>رقم الفسح: ________ &nbsp;·&nbsp; المراجعة الشرعية: ________</div>
</div>'''
open(S+'/title.html','w',encoding='utf8').write(html)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1024,'height':1024},device_scale_factor=scale)
    pg.goto('file://'+S+'/title.html');pg.wait_for_timeout(900);pg.screenshot(path=S+'/'+out);b.close()
