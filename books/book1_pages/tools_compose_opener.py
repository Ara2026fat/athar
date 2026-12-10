import sys
from playwright.sync_api import sync_playwright
S='/tmp/claude-0/-home-claude/78e3717a-6d9b-5d2e-9454-97afddc6ed13/scratchpad'
NF=S+'/fonts/node_modules/@fontsource/noto-naskh-arabic/files'
scale=int(sys.argv[1]);img=sys.argv[2];title=sys.argv[3];out=sys.argv[4]
html=f'''<!doctype html><meta charset=utf-8><style>
@font-face{{font-family:NN;src:url(file://{NF}/noto-naskh-arabic-arabic-700-normal.woff2);font-weight:700}}
html,body{{margin:0}}
.pg{{position:relative;width:1024px;height:1024px;overflow:hidden;direction:rtl;text-align:center;background:#FBF0DA}}
.im{{position:absolute;inset:0;background:url(file://{img}) center/cover}}
.fd{{position:absolute;left:0;right:0;top:0;height:250px;background:linear-gradient(to bottom,#FBF0DA 0%,#FBF0DA 50%,rgba(251,240,218,.9) 66%,rgba(251,240,218,0) 100%)}}
.t{{position:absolute;left:70px;right:70px;top:78px;font:700 76px/1.3 NN;color:#0B2766}}
</style><div class=pg><div class=im></div><div class=fd></div><div class=t>{title}</div></div>'''
open(S+'/_op.html','w',encoding='utf8').write(html)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1024,'height':1024},device_scale_factor=scale)
    pg.goto('file://'+S+'/_op.html');pg.wait_for_timeout(600);pg.screenshot(path=out);b.close()
