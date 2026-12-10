import sys
from playwright.sync_api import sync_playwright
S='/tmp/claude-0/-home-claude/78e3717a-6d9b-5d2e-9454-97afddc6ed13/scratchpad'
NF=S+'/fonts/node_modules/@fontsource/noto-naskh-arabic/files'
scale=int(sys.argv[1]);out=sys.argv[2]
names=['صَبَاحِي الْجَمِيلُ','أَخْرُجُ وَأَعُودُ','فِي بَيْتِ اللَّهِ','عَلَى الْمَائِدَةِ','مَعَ النَّاسِ']
pos=[(800,380),(512,470),(224,380),(330,740),(694,740)]
D=230
st=''
for i,((x,y),n) in enumerate(zip(pos,names),1):
    st+=f'<div class=ring style="left:{x-D//2}px;top:{y-D//2}px;background:url(file://{S}/thumb{i}.png) center/cover"></div><div class=bd style="left:{x+D//2-44}px;top:{y-D//2-6}px">{"١٢٣٤٥"[i-1]}</div><div class=lb style="left:{x-130}px;top:{y+D//2+10}px">{n}</div>'
path='M800 380 C 700 330, 610 470, 512 470 C 420 470, 320 330, 224 380 C 130 440, 200 640, 330 740 C 450 800, 560 800, 694 740'
html=f'''<!doctype html><meta charset=utf-8><style>
@font-face{{font-family:NN;src:url(file://{NF}/noto-naskh-arabic-arabic-400-normal.woff2);font-weight:400}}
@font-face{{font-family:NN;src:url(file://{NF}/noto-naskh-arabic-arabic-700-normal.woff2);font-weight:700}}
html,body{{margin:0}}
.pg{{position:relative;width:1024px;height:1024px;overflow:hidden;direction:rtl;font-family:NN,sans-serif;color:#0B2766;
background:linear-gradient(180deg,#CFE6F7 0%,#EAF3F2 22%,#FBF0DA 55%,#F3E2BE 100%)}}
.fr{{position:absolute;left:46px;right:46px;top:46px;bottom:46px;border:3px solid #D2AE6B;border-radius:22px}}
.fr2{{position:absolute;left:58px;right:58px;top:58px;bottom:58px;border:1.5px solid #E3C88F;border-radius:16px}}
.t{{position:absolute;left:0;right:0;top:100px;text-align:center;font:700 58px/1.3 NN}}
svg{{position:absolute;left:0;top:0}}
.ring{{position:absolute;width:{D}px;height:{D}px;border-radius:50%;border:8px solid #D2AE6B;box-shadow:0 6px 14px rgba(80,50,10,.28);box-sizing:border-box}}
.bd{{position:absolute;width:52px;height:52px;border-radius:50%;background:#F1D9A8;border:3px solid #D2AE6B;font:700 30px/48px NN;text-align:center;color:#0B2766}}
.lb{{position:absolute;width:260px;text-align:center;font:700 31px/1.3 NN}}
</style><div class=pg><div class=fr></div><div class=fr2></div>
<div class=t>هَذَا يَوْمِي مَعَ ذِكْرِ اللَّهِ.</div>
<svg width=1024 height=1024><path d="{path}" fill=none stroke="#D2AE6B" stroke-width=10 stroke-dasharray="2 22" stroke-linecap=round /></svg>
{st}</div>'''
open(S+'/map.html','w',encoding='utf8').write(html)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1024,'height':1024},device_scale_factor=scale)
    pg.goto('file://'+S+'/map.html');pg.wait_for_timeout(900);pg.screenshot(path=S+'/'+out);b.close()
