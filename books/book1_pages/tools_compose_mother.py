import sys
from playwright.sync_api import sync_playwright
S='/tmp/claude-0/-home-claude/78e3717a-6d9b-5d2e-9454-97afddc6ed13/scratchpad'
NF=S+'/fonts/node_modules/@fontsource/noto-naskh-arabic/files'
scale=int(sys.argv[1]);which=sys.argv[2];out=sys.argv[3]
NAVY='#0B2766'
if which=='p3':
    pad='left:130px;right:76px'
    body='''<div class=h>إِلَى الْأُمِّ وَالْمُعَلِّمَةِ</div><div class=dv></div>
<p>هَذَا الْكِتَابُ يُرَافِقُ يَوْمَ طِفْلِكِ، مِنْ لَحْظَةِ اسْتِيقَاظِهِ إِلَى لِقَائِهِ النَّاسَ.</p>
<p>فِي كُلِّ مَوْقِفٍ ذِكْرٌ ثَابِتٌ مِنَ الْقُرْآنِ الْكَرِيمِ أَوْ مِنْ سُنَّةِ النَّبِيِّ <span style="white-space:nowrap">صلى الله عليه وسلم</span>، بِلَفْظِهِ كَمَا وَرَدَ، وَمَعَهُ مَصْدَرُهُ.</p>
<p>لَمْ نُغَيِّرْ لَفْظَ أَيِّ ذِكْرٍ لِتَسْهِيلِهِ. وَمَا احْتَاجَ إِلَى شَرْحٍ كَتَبْنَاهُ لَكِ فِي صَفْحَتِكِ آخِرَ كُلِّ فَصْلٍ.</p>
<p>الطِّفْلُ يَتَعَلَّمُ بِالتَّكْرَارِ فِي الْمَوْقِفِ نَفْسِهِ: قُولِي الذِّكْرَ أَمَامَهُ فِي وَقْتِهِ، وَدَعِيهِ يُرَدِّدُهُ مَعَكِ.</p>
<p>لَا يُطْلَبُ مِنْهُ حِفْظُ الْكِتَابِ كُلِّهِ؛ يَكْفِي أَنْ يَرْتَبِطَ كُلُّ مَوْقِفٍ مِنْ يَوْمِهِ بِذِكْرِهِ.</p>'''
else:
    pad='right:130px;left:76px'
    items=['اخْتَارِي ذِكْرًا جَدِيدًا كُلَّ يَوْمَيْنِ أَوْ ثَلَاثَةٍ، وَقُولِيهِ مَعَ طِفْلِكِ فِي مَوْقِفِهِ الْحَقِيقِيِّ.',
    'اقْرَئِي الذِّكْرَ بِصَوْتٍ هَادِئٍ وَاضِحٍ، وَدَعِيهِ يُرَدِّدُهُ بَعْدَكِ.',
    'رَاجِعِي الذِّكْرَ بَعْدَ يَوْمٍ، ثُمَّ ٣ أَيَّامٍ، ثُمَّ أُسْبُوعٍ، ثُمَّ ٣ أَسَابِيعَ، ثُمَّ شَهْرَيْنِ. وَجَدْوَلُ الْمُرَاجَعَةِ فِي آخِرِ الْكِتَابِ.',
    'فِي آخِرِ كُلِّ فَصْلٍ صَفْحَةٌ لَكِ، فِيهَا مَا يُعِينُكِ عَلَى الشَّرْحِ.']
    lis=''.join(f'<div class=it><span class=n>{n}</span><span class=tx>{t}</span></div>' for n,t in zip('١٢٣٤',items))
    body=f'<div class=h>طَرِيقَةُ الِاسْتِعْمَالِ</div><div class=dv></div>{lis}'
html=f'''<!doctype html><meta charset=utf-8><style>
@font-face{{font-family:NN;src:url(file://{NF}/noto-naskh-arabic-arabic-400-normal.woff2);font-weight:400}}
@font-face{{font-family:NN;src:url(file://{NF}/noto-naskh-arabic-arabic-700-normal.woff2);font-weight:700}}
html,body{{margin:0}}
.pg{{position:relative;width:1024px;height:1024px;overflow:hidden;direction:rtl;font-family:NN,sans-serif;color:{NAVY};
background:radial-gradient(ellipse at 50% 38%,#FFF8EA 0%,#FBF0DA 60%,#F3E2BE 100%)}}
.fr{{position:absolute;left:46px;right:46px;top:46px;bottom:46px;border:3px solid #D2AE6B;border-radius:22px}}
.fr2{{position:absolute;left:58px;right:58px;top:58px;bottom:58px;border:1.5px solid #E3C88F;border-radius:16px}}
.c{{position:absolute;{pad};top:110px;bottom:110px}}
.h{{text-align:center;font:700 62px/1.3 NN}}
.dv{{width:300px;height:3px;background:#D2AE6B;border-radius:2px;margin:18px auto 40px}}
p{{margin:0 0 22px;font:400 34px/1.8 NN}}
.it{{display:flex;gap:26px;align-items:flex-start;margin-bottom:40px}}
.n{{flex:none;width:62px;height:62px;border-radius:50%;background:#F1D9A8;border:2.5px solid #D2AE6B;font:700 34px/58px NN;text-align:center}}
.tx{{font:400 36px/1.85 NN}}
</style><div class=pg><div class=fr></div><div class=fr2></div><div class=c>{body}</div></div>'''
open(S+f'/mother_{which}.html','w',encoding='utf8').write(html)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1024,'height':1024},device_scale_factor=scale)
    pg.goto('file://'+S+f'/mother_{which}.html');pg.wait_for_timeout(900);pg.screenshot(path=S+'/'+out);b.close()
