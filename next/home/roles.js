/* طرق الاستخدام (المرحلة ١): اختيار الطريقة + «جولة اليوم» للأم. يتعامل مع التطبيق عبر DOM وlocalStorage و.click() فقط. */
(function(){
"use strict";
var D=document,W=window;
function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lset(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function jget(k){try{var o=JSON.parse(ls(k));return o&&typeof o==="object"?o:{}}catch(e){return {}}}
function pid(){var p=jget("athar_profiles_v1");return typeof p.active==="string"?p.active:"p1"}
var RK="athar_role_v1",PK=function(){return "athar_path_v1_"+pid()};
var STEPS=[
{k:"hifz",t:"أحفظ القرآن",n:"اقرؤوا معًا، وكرّروا الآية التي أعجبت الطفل."},
{k:"noor",t:"القاعدة النورانية",n:"اسمعوا الحرف ورددوه معًا، وتكفي ثلاثة حروف."},
{k:"math",t:"عالم الأرقام",n:"عدّوا معًا بصوت عالٍ، ثم عدّوا ما حولكم في البيت."},
{k:"valley",t:"الوادي",n:"اسمعوا الذكر أو القيمة معًا، ثم تحدثوا عنها دقيقة."},
{k:"quiz",t:"المسابقات",n:"اجعلوها لعبة ختامية؛ التشجيع أهم من الإجابة الصحيحة."}];
function today(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function path(){var p=jget(PK());if(p.d!==today())p={d:today(),i:0,go:0};if(typeof p.i!=="number")p.i=0;return p}
function save(p){lset(PK(),JSON.stringify(p))}
function role(){return ls(RK)}
var view,card,chip,pick,wel;
function hold(e,ms,fn){var tm=0,on=false;e.style.setProperty("--hd",ms+"ms");
 function s(ev){if(on)return;on=true;e.classList.add("holding");tm=setTimeout(function(){on=false;e.classList.remove("holding");fn()},ms)}
 function c(){on=false;clearTimeout(tm);e.classList.remove("holding")}
 e.addEventListener("pointerdown",s);["pointerup","pointerleave","pointercancel"].forEach(function(n){e.addEventListener(n,c)});
 e.addEventListener("contextmenu",function(ev){ev.preventDefault()});
 e.addEventListener("keydown",function(ev){if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();fn()}});
}
function el(tag,id,cls){var e=D.createElement(tag);if(id)e.id=id;if(cls)e.className=cls;return e}
function door(k){return D.getElementById("wb-"+k)}
function clearNext(){var a=D.querySelectorAll(".rl-next");for(var i=0;i<a.length;i++)a[i].classList.remove("rl-next")}
function homeOn(){return !!(view&&view.classList.contains("active"))}
function settle(){
 var p=path();
 if(p.go&&p.i<STEPS.length){
  if(Date.now()-p.go>=25000){p.i++;p.go=0;save(p)}else{p.go=0;save(p)}
 }
}
function render(){
 if(!card)return;
 var r=role();
 chip.hidden=!(homeOn()&&r&&r!=="mother");
 if(r!=="mother"||!homeOn()){card.hidden=true;clearNext();return}
 var p=path(),done=p.i>=STEPS.length,html="",i;
 var dots="";for(i=0;i<STEPS.length;i++)dots+='<i class="'+(i<p.i?"on":i===p.i?"cur":"")+'"></i>';
 if(done){
  html='<div class="rl-h"><span class="rl-ttl">أحسنتم! أتممتم جولة اليوم</span><span class="rl-dots">'+dots+'</span></div><div class="rl-n">نلتقي غدًا بإذن الله. والأبواب كلها مفتوحة إن أردتم المزيد.</div>';
  clearNext();
 }else{
  var s=STEPS[p.i];
  html='<div class="rl-h"><span class="rl-ttl">جولة اليوم: '+s.t+'</span><span class="rl-dots">'+dots+'</span></div><div class="rl-n">'+s.n+'</div><button type="button" class="rl-go" id="rlGo">'+(p.i?"تابع":"ابدأ")+'</button>';
  clearNext();var d=door(s.k);if(d)d.classList.add("rl-next");
 }
 html+='<button type="button" class="rl-x" id="rlX">للكبار: تغيير الطريقة (اضغط مطوّلًا)</button>';
 card.innerHTML=html;card.hidden=false;
 var g=D.getElementById("rlGo");if(g)g.onclick=function(){var s2=STEPS[path().i],pp=path(),d2=door(s2.k);pp.go=Date.now();save(pp);if(d2)d2.click()};
 hold(D.getElementById("rlX"),1500,openPick);
}

var AC=null,VA=null,VD=0;
function ctx(){try{AC=AC||new(W.AudioContext||W.webkitAudioContext)();if(AC.state==="suspended")AC.resume()}catch(e){}return AC}
function tone(f,t0,d,v){var a=ctx();if(!a)return;var o=a.createOscillator(),g=a.createGain();o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(0.0001,a.currentTime+t0);g.gain.exponentialRampToValueAtTime(v||.18,a.currentTime+t0+.02);g.gain.exponentialRampToValueAtTime(0.0001,a.currentTime+t0+d);o.connect(g);g.connect(a.destination);o.start(a.currentTime+t0);o.stop(a.currentTime+t0+d+.05)}
function ding(){tone(880,0,.5,.2);tone(1318.5,.09,.6,.16)}
function giggle(){[620,760,900,760,980].forEach(function(f,i){tone(f,i*.085,.12,.13)})}
function joy(){var im=D.getElementById("rlAth");if(!im||im.classList.contains("joy"))return;im.classList.add("joy");im.src="next/home/img/joy.webp";giggle();try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}setTimeout(function(){im.src="next/home/img/hello.webp";im.classList.remove("joy")},1300)}
function voice(){if(VD)return;VD=1;try{VA=new Audio("next/home/voice/welcome.m4a");VA.volume=1;var p=VA.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}
function hi(){var n="";try{var p=jget("athar_profiles_v1"),l=p&&p.list||[];for(var i=0;i<l.length;i++)if(l[i].id===pid()){n=String(l[i].name||"");break}}catch(e){}var e=D.getElementById("rlHi");if(!e)return;e.textContent=(n&&n!=="طفلي")?"أهلًا يا "+n:"أهلًا يا بطل";var h=new Date().getHours();wel.className=(h>=5&&h<10?"w-m":h>=10&&h<16?"w-d":h>=16&&h<18.5?"w-a":"w-n")}
function openPick(){try{navigator.vibrate&&navigator.vibrate(35)}catch(e){}wel.hidden=true;pick.hidden=false}
function choose(r){lset(RK,r);pick.hidden=true;wel.hidden=true;if(r==="teacher")note();render()}
function note(){var n=el("div");n.style.cssText="position:fixed;left:12px;right:12px;bottom:18px;z-index:100001;background:#1f6b57;color:#fff;padding:12px 14px;border-radius:16px;font-size:14px;text-align:center;direction:rtl";n.textContent="وضع المعلمة قيد التجهيز. الأبواب كلها مفتوحة الآن.";D.body.appendChild(n);setTimeout(function(){n.remove()},4200)}
function build(){
 view=D.getElementById("view-home");if(!view)return false;
 card=el("div","rlCard");card.hidden=true;D.body.appendChild(card);
 chip=el("button","rlChip");chip.type="button";chip.setAttribute("aria-label","طريقة الاستخدام");chip.textContent="☰";hold(chip,1500,openPick);chip.hidden=true;D.body.appendChild(chip);
 pick=el("div","rlPick");pick.hidden=true;
 pick.innerHTML='<div class="rl-bar" role="dialog" aria-modal="true" aria-label="طريقة الاستخدام"><div class="rl-q">كيف تستخدمون أثر؟</div><div class="rl-row">'+
 '<button type="button" class="rl-lan" data-r="mother"><svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M4 15L16 5l12 10v13H4z" fill="#fff" opacity=".95"/><rect x="13" y="19" width="6" height="9" rx="1.5" fill="#c98a16"/></svg><b>مع أمي وأبي</b></button>'+
 '<button type="button" class="rl-lan" data-r="teacher"><svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><rect x="3" y="6" width="26" height="17" rx="2.5" fill="#fff" opacity=".95"/><path d="M8 12h10M8 17h14" stroke="#2a9d78" stroke-width="2.2" stroke-linecap="round"/><path d="M9 28h14" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg><b>في الصف</b></button>'+
 '<button type="button" class="rl-lan" data-r="child"><svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M16 3l3.9 8.2 9 1.2-6.6 6.2 1.7 8.9L16 22.9 8 27.5l1.7-8.9L3 12.4l9-1.2z" fill="#fff" opacity=".97"/></svg><b>أنا وحدي</b></button></div><button type="button" class="rl-cl" id="rlCl" aria-label="إغلاق">×</button></div>';
 D.body.appendChild(pick);
 wel=el('div','rlWel');wel.hidden=true;
 wel.innerHTML='<div class="rl-fl" aria-hidden="true"><i style="left:8%;--d:0.0s;--t:9s;--s:6px"></i><i style="left:22%;--d:2.2s;--t:11s;--s:4px"></i><i style="left:36%;--d:5.1s;--t:8s;--s:7px"></i><i style="left:50%;--d:1.3s;--t:12s;--s:5px"></i><i style="left:63%;--d:3.7s;--t:10s;--s:6px"></i><i style="left:77%;--d:6.2s;--t:9s;--s:4px"></i><i style="left:90%;--d:0.8s;--t:11s;--s:7px"></i><i style="left:15%;--d:7.5s;--t:13s;--s:5px"></i><i style="left:70%;--d:9.0s;--t:10s;--s:5px"></i></div><div class="rl-hi" id="rlHi"></div><img src="next/home/img/hello.webp" alt="" class="rl-ath" id="rlAth"><button type="button" class="rl-play" id="rlPlay" aria-label="ابدأ"><svg viewBox="0 0 64 64" width="56" height="56"><path d="M22 12l32 20-32 20z" fill="#fff"/></svg></button><button type="button" class="rl-adult" id="rlAdult" aria-label="للوالدين والمعلمات: اضغط مطولا"><span class="g-wrap"><svg class="g-glow" viewBox="0 0 84 104" width="78" height="98" aria-hidden="true"><defs><radialGradient id="rlL" cx="50%" cy="62%" r="62%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffd66b"/><stop offset="1" stop-color="#e0891a"/></radialGradient><linearGradient id="rlW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f8f75"/><stop offset=".5" stop-color="#1f6b57"/><stop offset="1" stop-color="#174f41"/></linearGradient><linearGradient id="rlF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".45" stop-color="#e3a935"/><stop offset="1" stop-color="#9a6410"/></linearGradient><clipPath id="rlC"><path d="M14 96V42a28 28 0 0 1 56 0v54z"/></clipPath></defs><path d="M14 96V42a28 28 0 0 1 56 0v54z" fill="url(#rlL)"/></svg><svg class="g-leaf l" viewBox="0 0 84 104" width="78" height="98" aria-hidden="true"><g clip-path="url(#rlC)"><rect x="14" y="10" width="56" height="90" fill="url(#rlW)"/><path d="M42 20l4.6 9.2 9.2-4.6-3.4 9.6 9.6 4.6-9.6 3.4 3.4 9.6-9.2-4.6-4.6 9.2-4.6-9.2-9.2 4.6 3.4-9.6-9.6-3.4 9.6-4.6-3.4-9.6 9.2 4.6z" fill="#3aa386" opacity=".35" transform="translate(0 4)"/><path d="M21 14v84M28 14v84M35 14v84M49 14v84M56 14v84M63 14v84" stroke="#0f3f31" stroke-width=".7" opacity=".35"/><circle cx="22" cy="34" r="1.8" fill="#ffd66b"/><circle cx="22" cy="60" r="1.8" fill="#ffd66b"/><circle cx="22" cy="86" r="1.8" fill="#ffd66b"/><circle cx="62" cy="34" r="1.8" fill="#ffd66b"/><circle cx="62" cy="60" r="1.8" fill="#ffd66b"/><circle cx="62" cy="86" r="1.8" fill="#ffd66b"/></g><circle cx="38" cy="64" r="4.2" fill="none" stroke="#ffd66b" stroke-width="2.2"/><circle cx="38" cy="64" r="4.2" fill="none" stroke="#8a5f12" stroke-width=".6"/></svg><svg class="g-leaf r" viewBox="0 0 84 104" width="78" height="98" aria-hidden="true"><g clip-path="url(#rlC)"><rect x="14" y="10" width="56" height="90" fill="url(#rlW)"/><path d="M42 20l4.6 9.2 9.2-4.6-3.4 9.6 9.6 4.6-9.6 3.4 3.4 9.6-9.2-4.6-4.6 9.2-4.6-9.2-9.2 4.6 3.4-9.6-9.6-3.4 9.6-4.6-3.4-9.6 9.2 4.6z" fill="#3aa386" opacity=".35" transform="translate(0 4)"/><path d="M21 14v84M28 14v84M35 14v84M49 14v84M56 14v84M63 14v84" stroke="#0f3f31" stroke-width=".7" opacity=".35"/><circle cx="22" cy="34" r="1.8" fill="#ffd66b"/><circle cx="22" cy="60" r="1.8" fill="#ffd66b"/><circle cx="22" cy="86" r="1.8" fill="#ffd66b"/><circle cx="62" cy="34" r="1.8" fill="#ffd66b"/><circle cx="62" cy="60" r="1.8" fill="#ffd66b"/><circle cx="62" cy="86" r="1.8" fill="#ffd66b"/></g><circle cx="46" cy="64" r="4.2" fill="none" stroke="#ffd66b" stroke-width="2.2"/><circle cx="46" cy="64" r="4.2" fill="none" stroke="#8a5f12" stroke-width=".6"/></svg><svg class="g-frame" viewBox="0 0 84 104" width="78" height="98" aria-hidden="true"><path fill-rule="evenodd" d="M5 101V40a37 37 0 0 1 74 0v61zM14 96V42a28 28 0 0 1 56 0v54z" fill="url(#rlF)"/><path d="M14 96V42a28 28 0 0 1 56 0v54" fill="none" stroke="#6f4a0c" stroke-width="1.4" opacity=".7"/><path d="M5.8 100V40a36.2 36.2 0 0 1 72.4 0v60" fill="none" stroke="#fff6cf" stroke-width="1" opacity=".75"/><path d="M2 101h80v3.5H2z" fill="#8a5f12"/><path d="M2 101h80v1.2H2z" fill="#ffe08a"/><path d="M42 1.5l2.4 4.3 4.8.7-3.5 3.4.8 4.8L42 12.4l-4.3 2.3.8-4.8-3.5-3.4 4.8-.7z" fill="#fff3bf" stroke="#8a5f12" stroke-width="1"/></svg><span class="g-spk s1"></span><span class="g-spk s2"></span><span class="g-spk s3"></span><span class="g-spk s4"></span><span class="g-shine"></span></span><span class="rl-plate"><b>للوالدين والمعلمات</b><small>اضغط مطوّلًا لفتح الباب</small></span></button>';
 D.body.appendChild(wel);
 D.getElementById('rlPlay').onclick=function(){ding();try{navigator.vibrate&&navigator.vibrate(20)}catch(e){}setTimeout(function(){choose('child')},180)};D.getElementById('rlAth').onclick=function(){joy()};wel.addEventListener('pointerdown',voice,{once:true});hold(D.getElementById('rlAdult'),1800,openPick);
 pick.onclick=function(e){var b=e.target.closest&&e.target.closest('[data-r]');if(b)choose(b.getAttribute('data-r'));else if(e.target.closest&&e.target.closest('#rlCl')&&role())pick.hidden=true};
 return true;
}
function ready(){var w=D.getElementById("homeWorld");return !!(w&&!w.classList.contains("w-first")&&homeOn())}
function boot(){
 if(!build())return;
 settle();
 var n=0,t=setInterval(function(){
  n++;
  if(!role()&&ready()&&pick.hidden&&wel.hidden){hi();wel.hidden=false;setTimeout(function(){if(!wel.hidden&&!VD)voice()},700)}
  settle();render();
  if(n>4000)clearInterval(t);
 },900);
 D.addEventListener("visibilitychange",function(){if(!D.hidden){settle();render()}});
 W.addEventListener("pageshow",function(){settle();render()});
 var q=new URLSearchParams(location.search).get("role");
 if(q==="reset"){try{localStorage.removeItem(RK)}catch(e){}}
 else if(q==="mother"||q==="teacher"||q==="child")lset(RK,q);
}
if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",boot);else boot();
})();
