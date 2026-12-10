import sys
from playwright.sync_api import sync_playwright
S='/tmp/claude-0/-home-claude/78e3717a-6d9b-5d2e-9454-97afddc6ed13/scratchpad'
NF=S+'/fonts/node_modules/@fontsource/noto-naskh-arabic/files'
scale=int(sys.argv[1]);which=sys.argv[2];out=sys.argv[3]
NAVY='#0B2766'
def ar(n):return str(n).translate(str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩'))
CH=[('١ صَبَاحِي الْجَمِيلُ',7,[('حِينَ أَسْتَيْقِظُ',8),('قَبْلَ دُخُولِ الْخَلَاءِ',9),('بَعْدَ الْخُرُوجِ مِنَ الْخَلَاءِ',10),('قَبْلَ الْوُضُوءِ',11),('بَعْدَ الْوُضُوءِ',12),('حِينَ أَلْبَسُ ثَوْبِي وَأَخْلَعُهُ',13),('حِينَ أَلْبَسُ ثَوْبًا جَدِيدًا',14),('بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ',15),('رَضِيتُ بِاللَّهِ رَبًّا',16),('الْمُعَوِّذَاتُ',17)]),
('٢ أَخْرُجُ وَأَعُودُ',18,[('حِينَ أَخْرُجُ مِنْ بَيْتِي',19),('حِينَ أَدْخُلُ بَيْتِي',20),('حِينَ أَرْكَبُ',21),('حِينَ أَصْعَدُ وَحِينَ أَنْزِلُ',22),('حِينَ أَنْزِلُ فِي مَكَانٍ',23)]),
('٣ فِي بَيْتِ اللَّهِ',24,[('دُخُولُ الْمَسْجِدِ',25),('الْخُرُوجُ مِنَ الْمَسْجِدِ',26),('حِينَ أَسْمَعُ الْأَذَانَ',27),('بَعْدَ الْأَذَانِ',28)]),
('٤ عَلَى الْمَائِدَةِ',29,[('قَبْلَ الْأَكْلِ',30),('أَدَبُ الْأَكْلِ',31),('بَعْدَ الْأَكْلِ',32),('لِمَنْ أَطْعَمَنِي',33)]),
('٥ مَعَ النَّاسِ',34,[('السَّلَامُ',35),('الْعُطَاسُ',36),('زِيَارَةُ الْمَرِيضِ',37),('كَفَّارَةُ الْمَجْلِسِ',38),('دُعَائِي لِأُمِّي وَأَبِي',39)])]
def blk(c):
    t,p,items=c
    h=f'<div class=ch><span>{t}</span><i></i><b>{ar(p)}</b></div>'
    return h+''.join(f'<div class=it><span>{a}</span><i></i><b>{ar(b)}</b></div>' for a,b in items)
CSS=f'''
@font-face{{font-family:NN;src:url(file://{NF}/noto-naskh-arabic-arabic-400-normal.woff2);font-weight:400}}
@font-face{{font-family:NN;src:url(file://{NF}/noto-naskh-arabic-arabic-700-normal.woff2);font-weight:700}}
html,body{{margin:0}}
.pg{{position:relative;width:1024px;height:1024px;overflow:hidden;direction:rtl;font-family:NN,sans-serif;color:{NAVY};
background:radial-gradient(ellipse at 50% 38%,#FFF8EA 0%,#FBF0DA 60%,#F3E2BE 100%)}}
.fr{{position:absolute;left:46px;right:46px;top:46px;bottom:46px;border:3px solid #D2AE6B;border-radius:22px}}
.fr2{{position:absolute;left:58px;right:58px;top:58px;bottom:58px;border:1.5px solid #E3C88F;border-radius:16px}}
.tt{{position:absolute;left:0;right:0;top:100px;text-align:center;font:700 66px/1.3 NN}}
.dv{{position:absolute;left:400px;right:400px;top:196px;height:3px;background:#D2AE6B;border-radius:2px}}
'''
if which=='index':
    L,R=130,70  # odd page: spine on the left
    body=f'''<div class=tt>فِهْرِسُ الْأَذْكَارِ</div><div class=dv></div>
<div class=col style="right:{R}px;left:530px;top:236px">{blk(CH[0])}{blk(CH[1])}</div>
<div class=col style="left:{L}px;right:520px;top:236px">{blk(CH[2])}{blk(CH[3])}{blk(CH[4])}</div>'''
    css=CSS+'''.col{position:absolute}
.ch{display:flex;align-items:baseline;gap:8px;font:700 29px/1.7 NN;margin-top:14px}
.ch:first-child{margin-top:0}
.it{display:flex;align-items:baseline;gap:8px;font:400 25px/1.62 NN;padding-right:14px}
i{flex:1;border-bottom:2px dotted #C9A965;transform:translateY(-6px);opacity:.8}
b{font-weight:700}'''
else:
    L,R=70,130  # even page: spine on the right
    body=f'''<div class=tt style="right:{R}px;left:{L}px">الْمَصَادِرُ</div><div class=dv></div>
<div class=sl style="right:{R}px;left:{L}px">
<div>الْقُرْآنُ الْكَرِيمُ</div><div>صَحِيحُ الْبُخَارِيِّ</div><div>صَحِيحُ مُسْلِمٍ</div><div>سُنَنُ أَبِي دَاوُدَ</div><div>سُنَنُ التِّرْمِذِيِّ</div><div>سُنَنُ ابْنِ مَاجَهْ</div>
<p>وَمِمَّا اسْتَأْنَسْنَا بِهِ فِي اخْتِيَارِ الْأَذْكَارِ:<br>«حِصْنُ الْمُسْلِمِ مِنْ أَذْكَارِ الْكِتَابِ وَالسُّنَّةِ»<br>لِلشَّيْخِ سَعِيدِ بْنِ عَلِيِّ بْنِ وَهْفٍ الْقَحْطَانِيِّ، رَحِمَهُ اللَّهُ.</p></div>'''
    css=CSS+'''.sl{position:absolute;top:226px;text-align:center}
.sl div{font:700 42px/1.9 NN}
.sl p{margin:22px 0 0;font:400 31px/1.85 NN;opacity:.9}'''
html=f'<!doctype html><meta charset=utf-8><style>{css}</style><div class=pg><div class=fr></div><div class=fr2></div>{body}</div>'
open(S+'/_ix.html','w',encoding='utf8').write(html)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1024,'height':1024},device_scale_factor=scale)
    pg.goto('file://'+S+'/_ix.html');pg.wait_for_timeout(600);pg.screenshot(path=out);b.close()
