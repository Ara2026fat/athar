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
function openPick(){wel.hidden=true;pick.hidden=false}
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
 wel.innerHTML='<img src="next/home/img/hello.webp" alt="" class="rl-ath"><button type="button" class="rl-play" id="rlPlay" aria-label="ابدأ"><svg viewBox="0 0 64 64" width="56" height="56"><path d="M22 12l32 20-32 20z" fill="#fff"/></svg></button><button type="button" class="rl-adult" id="rlAdult">للوالدين والمعلمات<small>اضغط مطوّلًا لإعداد التطبيق</small></button>';
 D.body.appendChild(wel);
 D.getElementById('rlPlay').onclick=function(){choose('child')};hold(D.getElementById('rlAdult'),1800,openPick);
 pick.onclick=function(e){var b=e.target.closest&&e.target.closest('[data-r]');if(b)choose(b.getAttribute('data-r'));else if(e.target.closest&&e.target.closest('#rlCl')&&role())pick.hidden=true};
 return true;
}
function ready(){var w=D.getElementById("homeWorld");return !!(w&&!w.classList.contains("w-first")&&homeOn())}
function boot(){
 if(!build())return;
 settle();
 var n=0,t=setInterval(function(){
  n++;
  if(!role()&&ready()&&pick.hidden&&wel.hidden){wel.hidden=false}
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
