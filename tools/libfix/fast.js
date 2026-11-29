/* وضع المراجعة السريعة ⚡ — أدوات مراجعة الكتب (16…24)
   يُحمَّل بعد سكربت الصفحة: <script src="fast.js"></script>
   لا يعدّل LINES/DRAFT/BOOKS ولا منطق التوليد؛ يستعمل دوال الصفحة: one, row, est, save, tts(عبر one), inB, SK, REJ, curB */
(function(){
"use strict";
if(window.__fast)return;
try{if(typeof L==="undefined"||typeof one!=="function"||typeof row!=="function"||typeof BOOKS==="undefined")return}catch(e){return}

const $=id=>document.getElementById(id);
const AR=n=>typeof nAr==="function"?nAr(n):String(n);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const RATES=[1,1.25,1.5,1.75,2];
const KEY="athar-fast-set";
const cfg={rate:1,gap:.8,open:true};
try{Object.assign(cfg,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
cfg.rate=RATES.includes(+cfg.rate)?+cfg.rate:1;
cfg.gap=Math.min(2,Math.max(.3,+cfg.gap||.8));
const saveCfg=()=>{try{localStorage.setItem(KEY,JSON.stringify({rate:cfg.rate,gap:cfg.gap,open:cfg.open}))}catch(e){}};
const dec=x=>AR(String(x)).replace(".","٫");

/* ===== الحالة ===== */
const S={st:"idle",ph:null,paused:false,q:[],pos:-1,i:-1,book:0,run:0,timer:null,gapEnd:0,gapLeft:0,
 durs:{},failed:new Set(),genFail:new Set(),stale:[],lastBad:0,url:null,tok:0,errDone:-1,errRun:0,
 genTotal:0,genDone:0,fatal:false,msg:"",wl:null,open:true,lastMark:"",reason:"",noGenBtn:false,flashT:null};

/* ===== العنصر الصوتي الوحيد (يُفتح بنقرة المستخدم ثم يُعاد استعماله) ===== */
const a=new Audio();a.preload="auto";
try{a.preservesPitch=true;a.webkitPreservesPitch=true;a.mozPreservesPitch=true}catch(e){}
const setRate=()=>{try{a.defaultPlaybackRate=cfg.rate;a.playbackRate=cfg.rate}catch(e){}};
function silentUrl(){const n=800,b=new Uint8Array(44+n),dv=new DataView(b.buffer),w=(o,s)=>{for(let k=0;k<s.length;k++)b[o+k]=s.charCodeAt(k)};
 w(0,"RIFF");dv.setUint32(4,36+n,true);w(8,"WAVE");w(12,"fmt ");dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,8000,true);dv.setUint32(28,8000,true);dv.setUint16(32,1,true);dv.setUint16(34,8,true);w(36,"data");dv.setUint32(40,n,true);b.fill(128,44);
 return URL.createObjectURL(new Blob([b],{type:"audio/wav"}))}
let SIL=null;
function unlock(){try{if(!SIL)SIL=silentUrl();a.src=SIL;setRate();const p=a.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}

/* ===== واجهة ===== */
const css=document.createElement("style");
css.textContent=`
#fx{position:sticky;top:0;z-index:9000;background:var(--p);margin:-16px -16px 0;padding:6px 16px 8px;border-bottom:2px solid var(--line);box-shadow:0 4px 14px rgba(0,0,0,.08)}
#fxB{background:#fff9ea;border:1px solid var(--line);border-radius:14px;padding:4px 12px 12px;margin:10px 0 12px}
#fx *,#fxB *{box-sizing:border-box}
#fx button,#fxB button{width:auto;font:inherit;font-weight:700;border:0;border-radius:12px;background:var(--g);color:#fff;min-height:48px;padding:6px 14px;cursor:pointer}
#fx button.s,#fxB button.s{background:#fff;color:var(--g);border:1px solid var(--g)}
#fx button:disabled,#fxB button:disabled{opacity:.45}
#fx button.stop,#fxB button.stop{background:var(--r)}
#fxHd{display:flex;align-items:center;gap:10px;min-height:52px}
#fxT{flex:0 0 auto;min-width:52px}
#fxSt{flex:1 1 auto;min-width:0;font-size:14px;line-height:1.45;color:var(--ink)}
#fxSt b{display:block;font-size:15px;color:var(--g)}
#fxPb{height:6px;background:#eee4c8;border-radius:4px;overflow:hidden;margin-top:4px}#fxPb i{display:block;height:100%;width:0;background:var(--g);transition:width .25s}
#fxB label{font-weight:700;display:block;margin:8px 0 4px;font-size:16px}
#fxRates{display:flex;gap:6px}#fxRates button{flex:1 1 0;min-width:0;padding:6px 2px;font-size:16px}
#fxGap{width:100%;height:48px;padding:0;margin:0;accent-color:var(--g);background:transparent;border:0}
#fxInfo{font-size:14px;color:var(--m);margin:6px 0;line-height:1.6}
#fxNg{min-height:48px}
#fxGo{width:100%!important;min-height:56px;font-size:19px}
#fxMsg{color:var(--r);font-weight:700;font-size:15px;margin-top:6px;min-height:0}
#fxSum{margin-top:8px;font-size:16px;line-height:1.7}
#fxSum .box{background:#fff;border:1px solid var(--line);border-radius:14px;padding:10px 12px}
#fxSum .acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}#fxSum .acts button{flex:1 1 140px}
#fxR{position:fixed;left:0;right:0;bottom:0;z-index:9500;background:var(--p);border-top:2px solid var(--line);padding:6px 12px calc(8px + env(safe-area-inset-bottom));box-shadow:0 -6px 18px rgba(0,0,0,.14);display:none}
#fxR .in{max-width:720px;margin:0 auto}
#fxR button{width:auto;font:inherit;font-weight:700;border:0;border-radius:14px;background:var(--g);color:#fff;cursor:pointer;padding:2px}
#fxLast{font-size:13px;color:var(--m);min-height:20px;line-height:20px;text-align:center}
#fxCtl{display:flex;gap:6px;margin-bottom:8px}
#fxCtl button{flex:1 1 0;min-width:0;min-height:56px;background:#fff;color:var(--g);border:1px solid var(--g);display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15}
#fxCtl button .ic{font-size:21px}#fxCtl button .lb{font-size:12px}
#fxCtl button:disabled{opacity:.4}
#fxCtl #fxStop{color:var(--r);border-color:var(--r)}
#fxAct{display:flex;gap:8px}
#fxOk{flex:2 1 0;min-width:0;min-height:84px;font-size:34px;background:#1f8a4c!important;color:#fff!important}
#fxOk:disabled{opacity:.4}
#fxBad{flex:1 1 0;min-width:0;min-height:84px;font-size:24px;background:var(--r)!important;color:#fff!important;letter-spacing:.5px}
#fxBad:active,#fxOk:active{filter:brightness(.88)}
body.fx-run{padding-bottom:220px}
body.fx-run #toastBk{top:auto!important;bottom:215px!important}
.ln.fx-cur{outline:4px solid #e0a800;outline-offset:-2px;background:#fff4bf!important;border-radius:12px;padding-inline:8px}
.ln.fx-cur .tx{font-size:30px;line-height:1.9;font-weight:700;color:#111}
@media (max-width:420px){#fxRates button{font-size:15px}#fxCtl button .lb{font-size:11px}}
`;
document.head.appendChild(css);

const root=document.createElement("div");root.id="fx";root.dir="rtl";
root.innerHTML=`
<div id="fxHd"><button id="fxT" type="button" aria-expanded="true" aria-controls="fxB">⚡ ▾</button>
 <div id="fxSt" aria-live="polite"><b id="fxS1">⚡ المراجعة السريعة</b><span id="fxS2"></span></div></div>
<div id="fxPb" hidden><i id="fxPi"></i></div>`;
const panel=document.createElement("div");panel.id="fxB";panel.dir="rtl";
panel.innerHTML=`
 <label>سرعة التشغيل</label><div id="fxRates"></div>
 <div id="fxInfo"></div>
 <button id="fxGo" type="button">ابدأ المراجعة السريعة لهذا الكتاب</button>
 <div id="fxMsg" role="status"></div>
 <button id="fxNg" type="button" class="s" hidden style="margin-top:8px;width:100%">راجع المولَّد فقط (بدون توليد الناقص)</button>
 <div id="fxSum"></div>`;
document.body.insertBefore(root,document.body.firstChild);root.after(panel);

const bar=document.createElement("div");bar.id="fxR";bar.dir="rtl";
bar.innerHTML=`<div class="in"><div id="fxLast"></div>
<div id="fxCtl">
 <button id="fxPrev" type="button"><span class="ic">↶</span><span class="lb">السابقة</span></button>
 <button id="fxPause" type="button"><span class="ic">⏸</span><span class="lb">إيقاف مؤقت</span></button>
 <button id="fxSkip" type="button"><span class="ic">⏭</span><span class="lb">تخطّي</span></button>
 <button id="fxRep" type="button"><span class="ic">⟲</span><span class="lb">إعادة</span></button>
 <button id="fxStop" type="button"><span class="ic">⏹</span><span class="lb">إنهاء</span></button>
</div>
<div id="fxAct"><button id="fxOk" type="button" disabled>✓ صح</button><button id="fxBad" type="button">✗ خطأ</button></div></div>`;
document.body.appendChild(bar);

const rb=$("fxRates");
RATES.forEach(r=>{const b=document.createElement("button");b.type="button";b.dataset.r=r;b.textContent=dec(r)+"×";b.onclick=()=>{cfg.rate=r;saveCfg();setRate();paint();ui()};rb.appendChild(b)});
function paint(){[...rb.children].forEach(b=>{const on=+b.dataset.r===cfg.rate;b.className=on?"":"s";b.setAttribute("aria-pressed",on)})}
paint();

/* ===== أدوات ===== */
const elig=i=>inB(i)&&!REJ.includes(i)&&!SK.includes(i)&&!!L[i].blob;
const stale=i=>L[i].sent!=null&&L[i].sent!==sentOf(i);
const dur=i=>S.durs[i]||(L[i].bytes?L[i].bytes.length*8/128000:sentOf(i).length/13);
const fmtT=s=>{s=Math.round(s);if(s<45)return"أقل من دقيقة";const m=Math.round(s/60);if(m<60)return AR(m)+" د";return AR(Math.floor(m/60))+" س "+AR(m%60)+" د"};
function buildQ(){const q=[],st=[];for(let i=0;i<L.length;i++){if(!inB(i)||REJ.includes(i)||SK.includes(i))continue;const l=L[i];if(!l.blob||l.mark==="ok"||l.mark==="bad")continue;if(stale(i)){st.push(i);continue}q.push(i)}S.stale=st;return q}
function cnt(){let ok=0,bad=0,left=0,tl=0;S.q.forEach((i,p)=>{const m=L[i].mark;if(m==="ok")ok++;else if(m==="bad")bad++;
 else if(p>=S.pos&&elig(i)){left++;tl+=(p===S.pos&&S.ph==="play"&&a.duration>0?Math.max(0,a.duration-a.currentTime):dur(i))/cfg.rate+cfg.gap}});return{ok,bad,left,tl}}
function flash(t){S.lastMark=t;$("fxLast").textContent=t}

/* ===== شاشة التمييز والتمرير ===== */
function scrollRow(r){const hdr=root.offsetHeight;const y=r.getBoundingClientRect().top+window.pageYOffset-hdr-10;window.scrollTo({top:Math.max(0,y),behavior:"auto"})}
function hl(i,doScroll){const r=$("r"+i);if(!r)return;r.hidden=false;r.classList.add("fx-cur");if(doScroll)scrollRow(r)}
function leave(i){if(i<0)return;const r=$("r"+i);if(r)r.classList.remove("fx-cur");try{row(i)}catch(e){}}

/* ===== حفظ الاعتماد ===== */
function commit(i){const l=L[i];if(l.mark==null){l.mark="ok";l.note="";save(i)}try{row(i);est()}catch(e){}}

/* ===== المشغّل ===== */
/* تشغيل مرتبط برمز الجملة: خطأ وعدٍ قديم لا يمسّ جملة لاحقة */
function playNow(){const t=S.tok;const p=a.play();if(p&&p.catch)p.catch(e=>{if(t===S.tok)onPlayErr(e)})}
function setMedia(i){try{if(!navigator.mediaSession)return;navigator.mediaSession.metadata=new MediaMetadata({title:"الجملة "+AR(i+1),artist:BOOKS[S.book][0],album:"أثر — مراجعة سريعة"});navigator.mediaSession.playbackState=S.paused?"paused":"playing"}catch(e){}}
function showLine(pos,auto){
 S.pos=pos;const i=S.q[pos];S.i=i;S.ph="play";S.tok++;clearTimeout(S.timer);
 try{if(typeof cur!=="undefined"&&cur)cur.pause()}catch(e){}
 const old=S.url,u=URL.createObjectURL(L[i].blob);S.url=u;a.src=u;setRate();
 if(old){try{URL.revokeObjectURL(old)}catch(e){}}
 hl(i,false);ui();hl(i,true);setMedia(i);
 if(auto&&!S.paused)playNow()
}
function advance(){
 if(S.i>=0)leave(S.i);
 if(curB!==S.book){finish("book");return}
 let p=S.pos+1;while(p<S.q.length&&(L[S.q[p]].mark!=null||!elig(S.q[p])))p++;
 if(p>=S.q.length){finish("done");return}
 showLine(p,true);
}
/* الاعتماد بيد المستخدم فقط: بعد انتهاء الصوت ننتظر ضغطة «صح» */
function approve(){
 if(S.st!=="run"||S.ph!=="gap"||S.i<0||S.paused)return;
 const now=Date.now();if(now-(S.lastOk||0)<350)return;S.lastOk=now;
 S.errRun=0;try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}
 clearTimeout(S.timer);commit(S.i);advance()}
function lineFailed(msg){
 if(S.st!=="run"||S.errDone===S.tok)return;S.errDone=S.tok;
 S.failed.add(S.i);S.errRun++;S.msg=msg||"تعذّر تشغيل الصوت لهذه الجملة (لم تُعتمد)";
 try{a.pause()}catch(e){}
 if(S.errRun>=3){finish("err");return}
 advance();
}
function onPlayErr(e){
 if(!e||e.name==="AbortError")return;
 if(S.st!=="run")return;
 if(e.name==="NotAllowedError"){S.paused=true;S.msg="المتصفح منع التشغيل التلقائي — اضغط «متابعة»";ui();return}
 lineFailed();
}
a.addEventListener("ended",()=>{
 if(S.st!=="run"||S.ph!=="play"||a.src!==S.url)return;
 if(!(a.duration>.05)){lineFailed();return}
 S.durs[S.i]=a.duration;S.ph="gap";
 ui();
});
a.addEventListener("error",()=>{if(S.st==="run"&&a.src===S.url)lineFailed()});
a.addEventListener("loadedmetadata",setRate);a.addEventListener("playing",setRate);
/* مقاطعة من النظام (مكالمة، سماعة…): لا اعتماد، ونتوقف بأمان حتى «متابعة» */
a.addEventListener("pause",()=>{setTimeout(()=>{
 if(S.st==="run"&&!S.paused&&S.ph==="play"&&a.paused&&!a.ended&&a.src===S.url){S.paused=true;S.msg="توقّف الصوت (مقاطعة من النظام) — اضغط «متابعة»";ui()}},120)});

function pause(){if(S.st!=="run"||S.paused)return;S.paused=true;if(S.ph==="play"){try{a.pause()}catch(e){}}else{clearTimeout(S.timer)}ui();setMedia(S.i)}
function resume(){if(S.st!=="run"||!S.paused)return;S.paused=false;S.msg="";
 if(S.ph==="play"){const t=S.tok,p=a.play();if(p&&p.catch)p.catch(e=>{if(t!==S.tok)return;if(e&&e.name==="NotAllowedError")onPlayErr(e);else{try{a.currentTime=0}catch(x){}playNow()}})}
 
 ui();setMedia(S.i)}
function replay(){if(S.st!=="run")return;clearTimeout(S.timer);S.ph="play";S.tok++;S.errDone=-1;try{a.currentTime=0}catch(e){}if(!S.paused)playNow();ui()}
function prev(){if(S.st!=="run"||S.pos<=0)return;clearTimeout(S.timer);
 try{a.pause()}catch(e){}
 leave(S.i);showLine(S.pos-1,true)}
function skip(){if(S.st!=="run")return;clearTimeout(S.timer);
 try{a.pause()}catch(e){}
 advance()}
function markBad(){
 if(S.st!=="run"||S.i<0)return;const now=Date.now();if(now-S.lastBad<500)return;S.lastBad=now;
 const i=S.i,l=L[i];
 try{navigator.vibrate&&navigator.vibrate(35)}catch(e){}
 if(l.mark==="bad"){l.mark=null;save(i);try{row(i);est()}catch(e){}hl(i,false);flash("↺ أُلغي تعليم الجملة "+AR(i+1));ui();return}
 l.mark="bad";save(i);flash("✗ علّمتَ الجملة "+AR(i+1)+" خطأ");
 clearTimeout(S.timer);try{a.pause()}catch(e){}
 try{est()}catch(e){}
 advance();
}

/* ===== التوليد الحذر (٣ طلبات كحد أقصى) ===== */
async function ensureGen(tok){
 const need=[];for(let i=0;i<L.length;i++){if(inB(i)&&!REJ.includes(i)&&!SK.includes(i)&&!L[i].blob&&L[i].mark!=="ok")need.push(i)}
 S.genTotal=need.length;S.genDone=0;S.genFail=new Set();if(!need.length)return;
 if(typeof busy!=="undefined"&&busy){S.fatal=true;S.msg="يوجد توليد جارٍ من الأزرار الأخرى؛ انتظر انتهاءه ثم أعد المحاولة";return}
 try{busy=true}catch(e){}
 let idx=0,cc=3,active=0,consec=0;const tries={};
 try{await new Promise(res=>{
  const stopped=()=>S.run!==tok||S.fatal;
  const pump=()=>{
   while(active<cc&&idx<need.length&&!stopped()){const i=need[idx++];active++;work(i)}
   if(active===0&&(idx>=need.length||stopped()))res();
  };
  const work=async i=>{
   try{await one(i,false);S.genDone++;consec=0}
   catch(e){
    if(typeof Fatal!=="undefined"&&e instanceof Fatal){S.fatal=true;S.msg=e.message}
    else if(/ازدحام/.test(e&&e.message||"")&&(tries[i]=(tries[i]||0)+1)<=2){cc=Math.max(1,cc-1);need.push(i);S.genTotal=need.length;await sleep(2500)}
    else{S.genFail.add(i);if(++consec>=4){S.fatal=true;S.msg="تكرّر فشل التوليد: "+(e&&e.message||"")}}
   }
   active--;ui();pump();
  };
  pump();
 })}finally{try{busy=false}catch(e){}}
}

/* ===== التشغيل الرئيسي ===== */
async function start(opts){
 if(S.st!=="idle")return;
 const tok=++S.run;S.book=curB;S.fatal=false;S.msg="";S.failed=new Set();S.genFail=new Set();S.stale=[];S.q=[];S.pos=-1;S.i=-1;S.paused=false;S.errRun=0;S.errDone=-1;S.noGenBtn=false;
 $("fxSum").innerHTML="";flash("");
 unlock();lockScreen();mediaHandlers();
 S.st="gen";setOpen(true);ui();
 if(!(opts&&opts.noGen))await ensureGen(tok);
 if(S.run!==tok)return;
 if(S.fatal){S.st="idle";S.noGenBtn=true;releaseLock();ui();return}
 S.q=buildQ();
 if(!S.q.length){finish("empty");return}
 S.st="run";setOpen(false);document.body.classList.add("fx-run");bar.style.display="block";
 S.pos=-1;S.i=-1;
 let p=0;showLine(p,true);
}
function stop(){
 if(S.st==="gen"){S.run++;S.st="idle";S.msg="أُوقف التوليد (الطلبات الجارية تكتمل وتُحفظ)";releaseLock();ui();return}
 if(S.st==="run")finish("stopped");
}
function finish(reason){
 S.run++;clearTimeout(S.timer);try{a.pause()}catch(e){}
 const wasRun=S.st==="run";
 if(wasRun&&S.i>=0)leave(S.i);
 S.st="idle";S.paused=false;S.ph=null;S.reason=reason;
 releaseLock();clearMedia();bar.style.display="none";document.body.classList.remove("fx-run");
 try{est()}catch(e){}
 summary(reason);setOpen(true);ui();idleInfo();
 try{if(typeof _bkCheck==="function")_bkCheck()}catch(e){}
 root.scrollIntoView&&window.scrollTo({top:0,behavior:"auto"});
}

/* ===== الملخّص ===== */
function btn(txt,cls,fn){const b=document.createElement("button");b.type="button";b.textContent=txt;if(cls)b.className=cls;b.onclick=fn;return b}
function openBad(){try{if(typeof showBad!=="undefined"&&!showBad)$("tgb").click()}catch(e){}
 setTimeout(()=>{const k=L.findIndex((l,i)=>inB(i)&&l.mark==="bad");const r=k>=0&&$("r"+k);if(r){r.hidden=false;scrollRow(r)}},60)}
function nextBook(){for(let d=1;d<BOOKS.length;d++){const k=(curB+d)%BOOKS.length,b=BOOKS[k];for(let i=b[1];i<b[2];i++){if(!REJ.includes(i)&&!SK.includes(i)&&L[i].mark!=="ok"&&L[i].mark!=="bad")return k}}return -1}
function summary(reason){
 const okN=S.q.filter(i=>L[i].mark==="ok").length,badN=S.q.filter(i=>L[i].mark==="bad").length,left=S.q.filter(i=>L[i].mark==null).length;
 const badBook=L.filter((l,i)=>inB(i)&&l.mark==="bad").length;
 const T={done:"اكتملت المراجعة ✓",stopped:"أُوقفت المراجعة",book:"أُوقفت لأنك بدّلت الكتاب",empty:"لا توجد جمل جاهزة للمراجعة في هذا الكتاب",err:"توقّفت المراجعة لتكرار أخطاء تحميل الصوت"}[reason]||"انتهت";
 const box=document.createElement("div");box.className="box";
 const ln=[];ln.push("<b>"+T+"</b> — "+BOOKS[S.book][0]);
 ln.push("اعتُمدت: <b>"+AR(okN)+"</b> · الخاطئة: <b style=\"color:var(--r)\">"+AR(badN)+"</b>"+(badBook!==badN?" (في الكتاب كله "+AR(badBook)+")":"")+" · لم تُراجَع: <b>"+AR(left)+"</b>");
 if(S.failed.size)ln.push("تعذّر تشغيل الصوت: "+AR(S.failed.size)+" (لم تُعتمد)");
 if(S.genFail.size)ln.push("تعذّر توليد: "+AR(S.genFail.size)+" جملة");
 if(S.stale.length)ln.push("نصّها أو إعداداتها تغيّرت بعد التوليد فلم تدخل المراجعة: "+AR(S.stale.length));
 if(S.msg&&!/^تعذّر تشغيل/.test(S.msg))ln.push("<span style=\"color:var(--r)\">"+S.msg.replace(/[<>&]/g,"")+"</span>");
 box.innerHTML=ln.join("<br>");
 const acts=document.createElement("div");acts.className="acts";
 if(badBook>0)acts.appendChild(btn("اعرض الخاطئة ("+AR(badBook)+")","",openBad));
 const redo=$("redo");if(badBook>0&&redo)acts.appendChild(btn("ولّد الخاطئة من جديد","s",()=>{if(!redo.disabled)redo.click()}));
 if(badBook>0&&$("cp"))acts.appendChild(btn("انسخ تقرير الأخطاء","s",()=>{const c=$("cp");if(!c.disabled)c.click()}));
 if(S.stale.length&&typeof runMany==="function"){const sl=S.stale.slice();acts.appendChild(btn("أعد توليد المتغيّرة ("+AR(sl.length)+")","s",()=>runMany(sl)))}
 if(left>0||S.stale.length===0&&S.failed.size>0)acts.appendChild(btn("تابع المراجعة السريعة","",()=>start()));
 const nb=nextBook();if(nb>=0)acts.appendChild(btn("الكتاب التالي: "+BOOKS[nb][0],"s",()=>{const t=$("tabs").children[nb];if(t)t.click();start()}));
 if($("dl1")&&!$("dl1").disabled)acts.appendChild(btn("نزّل هذا الكتاب وحده","s",()=>{const d=$("dl1");if(!d.disabled)d.click()}));
 $("fxSum").innerHTML="";$("fxSum").appendChild(box);$("fxSum").appendChild(acts);
}

/* ===== شاشة مضاءة وجلسة وسائط ===== */
async function lockScreen(){try{if(navigator.wakeLock&&!S.wl&&(S.st==="run"||S.st==="gen")){S.wl=await navigator.wakeLock.request("screen");S.wl.addEventListener("release",()=>{S.wl=null})}}catch(e){S.wl=null}}
function releaseLock(){try{if(S.wl){S.wl.release();S.wl=null}}catch(e){S.wl=null}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&(S.st==="run"||S.st==="gen")&&!S.wl)lockScreen()});
function mediaHandlers(){try{const m=navigator.mediaSession;if(!m)return;m.setActionHandler("play",resume);m.setActionHandler("pause",pause);m.setActionHandler("previoustrack",prev);m.setActionHandler("nexttrack",skip)}catch(e){}}
function clearMedia(){try{const m=navigator.mediaSession;if(!m)return;["play","pause","previoustrack","nexttrack"].forEach(k=>{try{m.setActionHandler(k,null)}catch(e){}});m.metadata=null;m.playbackState="none"}catch(e){}}

/* ===== رسم الواجهة ===== */
function setOpen(v){S.open=v;$("fxB").hidden=!v;const t=$("fxT");t.textContent=v?"⚡ ▴":"⚡ ▾";t.setAttribute("aria-expanded",v)}
function ui(){
 const run=S.st==="run",gen=S.st==="gen";
 let s1="⚡ المراجعة السريعة",s2="",pct=0,showPb=false;
 if(gen){s1="⏳ توليد الجمل الناقصة";s2=AR(S.genDone)+" من "+AR(S.genTotal)+(S.genFail.size?" · تعذّر "+AR(S.genFail.size):"");pct=S.genTotal?100*S.genDone/S.genTotal:0;showPb=true}
 else if(run){const c=cnt();s1=(S.paused?"⏸ متوقّف مؤقتًا":S.ph==="gap"?"👆 اضغط «صح» أو «خطأ»":"🔊 يقرأ")+" · الجملة "+AR(S.pos+1)+" من "+AR(S.q.length);
  s2="✓ "+AR(c.ok)+" · ✗ "+AR(c.bad)+" · متبقٍ "+AR(c.left)+" · ≈ "+fmtT(c.tl);pct=S.q.length?100*(c.ok+c.bad)/S.q.length:0;showPb=true}
 $("fxS1").textContent=s1;$("fxS2").textContent=s2;$("fxPb").hidden=!showPb;$("fxPi").style.width=pct+"%";
 const go=$("fxGo");
 if(gen){go.textContent="إيقاف التوليد";go.className="stop";go.disabled=false}
 else if(run){go.textContent="المراجعة السريعة تعمل — استعمل الأزرار السفلية";go.className="s";go.disabled=true}
 else{go.textContent="ابدأ المراجعة السريعة لهذا الكتاب";go.className="";go.disabled=false}
 $("fxMsg").textContent=S.msg||"";$("fxNg").hidden=!(S.noGenBtn&&S.st==="idle");
 if(run){
  $("fxPrev").disabled=S.pos<=0;
  const pz=$("fxPause");pz.querySelector(".ic").textContent=S.paused?"▶":"⏸";pz.querySelector(".lb").textContent=S.paused?"متابعة":"إيقاف مؤقت";
  $("fxOk").disabled=!(S.ph==="gap"&&!S.paused&&S.i>=0&&L[S.i].mark==null);
  const un=S.i>=0&&L[S.i].mark==="bad";$("fxBad").textContent=un?"↺ إلغاء التعليم":"✗ خطأ";
 }
}
function idleInfo(){
 if(S.st==="gen"||S.st==="run")return;
 let n=0,ng=0,sl=0,tt=0;const b=BOOKS[curB];
 for(let i=b[1];i<b[2];i++){if(REJ.includes(i)||SK.includes(i))continue;const l=L[i];if(l.mark==="ok"||l.mark==="bad")continue;
  if(!l.blob){ng++;n++;tt+=sentOf(i).length/13}else if(stale(i)){sl++}else{n++;tt+=dur(i)}}
 $("fxInfo").textContent="الكتاب: "+b[0]+" · للمراجعة: "+AR(n)+" جملة"+(ng?" (منها "+AR(ng)+" ستُولَّد أولًا)":"")+(sl?" · متغيّرة بعد التوليد: "+AR(sl):"")+(n?" · ≈ "+fmtT(tt/cfg.rate+n*cfg.gap):"");
}
setInterval(idleInfo,1200);

/* ===== ربط الأزرار والاختصارات ===== */
$("fxT").onclick=()=>{if(S.st==="gen")return;setOpen(!S.open);if(S.st==="idle"){cfg.open=S.open;saveCfg()}};
$("fxGo").onclick=()=>{if(S.st==="gen")stop();else start()};
$("fxNg").onclick=()=>start({noGen:true});$("fxBad").onclick=markBad;$("fxOk").onclick=approve;$("fxPrev").onclick=prev;$("fxSkip").onclick=skip;$("fxRep").onclick=replay;$("fxStop").onclick=stop;
$("fxPause").onclick=()=>{S.paused?resume():pause()};
bar.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button");if(b)b.blur()});
panel.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button");if(b)b.blur()});
root.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button");if(b)b.blur()});
const typing=t=>{if(!t||!t.tagName)return false;const g=t.tagName;if(g==="TEXTAREA"||g==="SELECT"||t.isContentEditable)return true;if(g==="INPUT"){const ty=(t.type||"").toLowerCase();return!(ty==="range"||ty==="checkbox"||ty==="radio"||ty==="button")}return false};
document.addEventListener("keydown",e=>{
 if(S.st!=="run"||e.ctrlKey||e.metaKey||e.altKey||typing(e.target))return;
 const c=e.code;
 if(c==="Space"){e.preventDefault();if(!e.repeat)S.paused?resume():pause()}
 else if(c==="Enter"||c==="NumpadEnter"||c==="KeyC"){e.preventDefault();if(!e.repeat)approve()}
 else if(c==="KeyX"||c==="Backspace"){e.preventDefault();if(!e.repeat)markBad()}
 else if(c==="KeyR"){e.preventDefault();if(!e.repeat)replay()}
 else if(c==="KeyN"){e.preventDefault();if(!e.repeat)skip()}
 else if(c==="KeyB"){e.preventDefault();if(!e.repeat)prev()}
},true);
document.addEventListener("keyup",e=>{if(S.st==="run"&&e.code==="Space"&&!typing(e.target))e.preventDefault()},true);

setOpen(cfg.open!==false);ui();
window.__fast={approve,S,cfg,start,stop,pause,resume,prev,skip,replay,markBad,audio:a,idleInfo};
setTimeout(idleInfo,400);
})();
