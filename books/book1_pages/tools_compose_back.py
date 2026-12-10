import sys
from playwright.sync_api import sync_playwright
S='/tmp/claude-0/-home-claude/78e3717a-6d9b-5d2e-9454-97afddc6ed13/scratchpad'
NF=S+'/fonts/node_modules/@fontsource/noto-naskh-arabic/files'
scale=int(sys.argv[1]);out=sys.argv[2];preview=len(sys.argv)>3
NAVY='#0B2766'
bcs="outline:2px dashed rgba(11,39,102,.35);" if preview else ""
slot="border:2px dashed rgba(11,39,102,.35);border-radius:10px;" if preview else ""
html=f'''<!doctype html><meta charset=utf-8><style>
@font-face{{font-family:NN;src:url(file://{NF}/noto-naskh-arabic-arabic-400-normal.woff2);font-weight:400}}
@font-face{{font-family:NN;src:url(file://{NF}/noto-naskh-arabic-arabic-700-normal.woff2);font-weight:700}}
html,body{{margin:0}}.pg{{position:relative;width:1024px;height:1024px;background:url(file://{S}/back2_base.png) center/cover;overflow:hidden;direction:rtl;text-align:center;font-family:NN;color:{NAVY}}}
.ov{{position:absolute;left:0;right:0;top:560px;bottom:0;background:linear-gradient(to bottom,rgba(244,226,192,0),rgba(244,226,192,.55) 70px,rgba(244,226,192,.55))}}
.t1{{position:absolute;left:0;right:0;top:632px;font:700 62px/1.2 NN}}
.t3{{position:absolute;left:0;right:0;top:712px;font:400 31px/1.2 NN;white-space:nowrap}}
.t4{{position:absolute;left:0;right:0;top:764px;font:400 28px/1.2 NN}}
.bc{{position:absolute;left:60px;top:804px;width:180px;height:118px;background:#fff;border-radius:3px;{bcs}}}
.qr{{position:absolute;left:264px;top:804px;width:125px;height:125px;{slot}}}
.qc{{position:absolute;left:264px;width:125px;top:936px;font:400 20px/1.2 NN}}
.lg{{position:absolute;right:60px;top:804px;width:125px;height:125px;background:url(file://{S}/logo_badge_clean.png) center/contain no-repeat}}
.s1{{position:absolute;left:413px;width:402px;top:828px;font:700 34px/1.2 NN}}
.s2{{position:absolute;left:413px;width:402px;top:878px;font:400 23px/1.35 NN}}
.rt{{position:absolute;left:0;right:0;top:962px;font:400 21px/1.2 NN}}
</style><div class=pg><div class=ov></div>
<div class=t1>أَذْكَارِي ١</div>
<div class=t3>أَذْكَارُ يَوْمِ الطِّفْلِ مِنَ الْقُرْآنِ وَالسُّنَّةِ الصَّحِيحَةِ، بِلَفْظِهَا وَمَصْدَرِهَا</div>
<div class=t4>لِلْأَطْفَالِ مِنْ ٣ سَنَوَاتٍ فَمَا فَوْقُ</div>
<div class=bc></div><div class=qr></div><div class=qc>تطبيق أثر</div><div class=lg></div>
<div class=s1>سِلْسِلَةُ أَثَر التَّعْلِيمِيَّة</div>
<div class=s2>مِنْ إِصْدَارَاتِ شُهُبِ السَّحَابِ لِلْوَسَائِلِ التَّعْلِيمِيَّةِ</div>
<div class=rt>© 2026 شهب السحاب للوسائل التعليمية. جميع الحقوق محفوظة.</div></div>'''
open(S+'/back2.html','w',encoding='utf8').write(html)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1024,'height':1024},device_scale_factor=scale)
    pg.goto('file://'+S+'/back2.html');pg.wait_for_timeout(900);pg.screenshot(path=S+'/'+out);b.close()
