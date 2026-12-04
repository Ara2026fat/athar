const { chromium } = require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.resolve(process.argv[2]);const rd=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const MIME={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.mp3':'audio/mpeg','.bin':'application/octet-stream'};
(async()=>{
const src=rd('next/home/app.js'),i=src.lastIndexOf('})();');
const body=src.slice(0,i)+';window.__ST={BKS:BKS,PSTORIES:PSTORIES,NOOR:NOOR,LWORDS:LWORDS,LETTERS:LETTERS,ADHKAR:ADHKAR,vPlan:vPlan,VST:function(){return VST}};\n'+src.slice(i);
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=path.join(ROOT,u==='/'?'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.statusCode=404;return s.end()}s.setHeader('Content-Type',MIME[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(s)});
await new Promise(r=>srv.listen(0,r));const port=srv.address().port;
const b=await chromium.launch(),p=await b.newPage();
await p.route(/next\/home\/app\.js/,r=>r.fulfill({status:200,contentType:'application/javascript',body}));
await p.goto(`http://localhost:${port}/index.html?t=day&first=0&nl=1`);await p.waitForFunction(()=>window.__ST,null,{timeout:15000});await p.waitForTimeout(2500);
const out=await p.evaluate(()=>{const S=window.__ST,T=new Set();const add=t=>{if(t&&String(t).trim())T.add(String(t))};
Object.keys(S.BKS).forEach(k=>{const B=S.BKS[k];(B.ch||[]).forEach(C=>{if(C.ask&&C.ask.q)add(C.ask.q);(C.pages||[]).forEach(P=>{const g=P.game||'plain';if(g==='qa'){add(P.q);add(P.a)}else if(g==='story')add(P.t);else if(g!=='signs'&&g!=='pillars')add(P.t)});});if(B.fin)add(B.finSay||B.fin)});
S.PSTORIES.forEach(P=>(P.scenes||[]).forEach(sc=>add(sc.t)));S.NOOR.forEach(L=>{add(L.rule);(L.items||[]).forEach(it=>{if(!it.ay)add(it.say||it.t)})});
S.LETTERS.forEach(L=>add(L[1]));S.LWORDS.forEach(W=>add(W[0]));S.ADHKAR.forEach(a=>{add(a.t);add('ماذا نقول. '+a.w)});
const walk=(o,d)=>{if(d>8||o==null)return;if(typeof o==='string'){add(o);return}if(typeof o==='object')for(const k in o)walk(o[k],d+1)};walk(S.BKS,0);walk(S.PSTORIES,0);walk(S.NOOR,0);walk(S.LWORDS,0);walk(S.LETTERS,0);walk(S.ADHKAR,0);
const m={};T.forEach(t=>{S.vPlan(t).forEach(x=>{if(x.s)m[x.s.join('|')]=x.t})});return {n:T.size,m,packs:S.VST()&&S.VST().packs}});
await b.close();srv.close();fs.writeFileSync('../audit/maintxt2.json',JSON.stringify(out));console.log(out.n,Object.keys(out.m).length);
})();
