/* أثر — الرئيسية: «درب النور» (الوكيل 2).
   صينية سفلية تجمع رحلة الطفل وإنجازه: رحلتي اليوم، قنديل الأيام، سماء النور، وأنشطة أخرى.
   لا تُنشئ بيانات: تنقل بطاقات التطبيق الأصلية (#misCard #lanternCard #skyCard) كما هي إلى الصينية،
   فتبقى ملكية app.js لها (render*) وتبقى أزرارها مربوطة بالوظائف الأصلية. الأنشطة الإضافية تنقر الأزرار الأصلية نفسها. */
(function(){
"use strict";
var D=document,W=window,view=D.getElementById("view-home");
if(!view||D.getElementById("hsHandle"))return;
var RM=W.matchMedia&&W.matchMedia("(prefers-reduced-motion:reduce)").matches;
function $(i){return D.getElementById(i)}
var world=$("homeWorld");
if(!world){var tries=0,iv=setInterval(function(){world=$("homeWorld");if(world||++tries>60){clearInterval(iv);if(world)boot()}},100);return}
boot();

function boot(){
if($("hsHandle"))return;
var HANDLE=56,GAP=16;                       /* ارتفاع المقبض + المسافة السفلية */
var open=false,lastFocus=null;

/* مقبض مطوي: فانوس يمتلئ بالنور بقدر ما أُنجز اليوم + نقاط المهام */
var handle=D.createElement("button");
handle.type="button";handle.id="hsHandle";handle.className="hs-handle";
handle.setAttribute("aria-haspopup","dialog");handle.setAttribute("aria-expanded","false");handle.setAttribute("aria-controls","hsSheet");
handle.innerHTML=
'<svg class="hs-ln" viewBox="0 0 40 52" aria-hidden="true"><defs><clipPath id="hsClip"><rect id="hsFill" x="0" y="41" width="40" height="0"/></clipPath>'+
'<radialGradient id="hsGlow" cx="50%" cy="60%" r="60%"><stop offset="0" stop-color="#FFF6B0"/><stop offset=".6" stop-color="#FFC93C"/><stop offset="1" stop-color="#FF9A1F"/></radialGradient></defs>'+
'<path d="M20 2v6" stroke="#b98a1e" stroke-width="2.4" stroke-linecap="round"/><path d="M13 11h14l4 6H9z" fill="#e0a526"/>'+
'<path d="M9 17Q3 31 11 41H29Q37 31 31 17z" fill="rgba(31,42,68,.10)"/><g clip-path="url(#hsClip)"><path d="M9 17Q3 31 11 41H29Q37 31 31 17z" fill="url(#hsGlow)"/></g>'+
'<path d="M9 17Q3 31 11 41H29Q37 31 31 17z" fill="none" stroke="#b98a1e" stroke-width="2.2" stroke-linejoin="round"/>'+
'<rect x="11" y="41" width="18" height="5" rx="2.5" fill="#e0a526"/></svg>'+
'<span class="hs-tx"><b>رحلتي اليوم</b><small id="hsSub"></small></span>'+
'<span class="hs-dots" id="hsDots" aria-hidden="true"></span>'+
'<svg class="hs-up" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

var scrim=D.createElement("div");scrim.className="hs-scrim";scrim.hidden=true;

var sheet=D.createElement("section");
sheet.id="hsSheet";sheet.className="hs-sheet";sheet.hidden=true;
sheet.setAttribute("role","dialog");sheet.setAttribute("aria-modal","true");sheet.setAttribute("aria-labelledby","hsT");
sheet.innerHTML=
'<div class="hs-top"><i class="hs-grab" aria-hidden="true"></i>'+
'<h2 id="hsT">رحلتي اليوم</h2>'+
'<button type="button" class="hs-x" aria-label="إغلاق"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button></div>'+
'<div class="hs-body" id="hsBody"><div class="hs-more" id="hsMore"><h3>أنشطة أخرى</h3><div class="hs-gates" id="hsGates"></div></div></div>';

/* أرضية تمتدّ تحت المقبض بنفس صورة اللوحة الحالية (تُنسخ من متغيّر #wMap) فلا يظهر شريط سماء أسفل المشهد */
var ground=D.createElement("i");ground.className="hs-ground";ground.setAttribute("aria-hidden","true");
world.appendChild(ground);
var wm=$("wMap");
function copyMap(){if(!wm)return;var v=wm.style.getPropertyValue("--mapimg");if(v)world.style.setProperty("--hs-map",v)}
if(wm){new MutationObserver(copyMap).observe(wm,{attributes:true,attributeFilter:["style"]});copyMap()}
world.appendChild(scrim);world.appendChild(sheet);world.appendChild(handle);
world.classList.add("hs-on");

/* نقل بطاقات التطبيق الأصلية بكامل مستمعيها وعناصرها */
/* لا ننقل البطاقات قبل أن يُنشئ التطبيق أبوابه الأصلية (setupDoors يُدرجها قبل #lanternCard)؛
   وإن تسلّلت أبواب إلى الصينية تُعاد إلى الرئيسية فورًا لأن عالم أثر ينقر عليها (#doorHifz …). */
var body=$("hsBody"),more=$("hsMore"),moved=false;
function mountCards(){
 if(moved)return;moved=true;
 ["misCard","lanternCard","skyCard"].forEach(function(id){var n=$(id);if(n){n.hidden=false;body.insertBefore(n,more)}});
 syncHandle();
}
(function(){var n=0,t=setInterval(function(){if($("doorHifz")||++n>40){clearInterval(t);mountCards()}},100)})();
new MutationObserver(function(){
 var s=body.querySelectorAll(".choice-tile.door");
 if(s.length)Array.prototype.forEach.call(s,function(d){view.appendChild(d)});
}).observe(body,{childList:true});

/* أنشطة أخرى: نفس أزرار التطبيق الأصلية تُنقر كما هي */
var GATES=[
 {src:"choiceAyq",k:"ayq",glyph:"؟"},
 {src:"choiceLetters",k:"letters",glyph:"بَ"}
];
var gates=$("hsGates");
GATES.forEach(function(g){
 var b=D.createElement("button");b.type="button";b.className="hs-gate";b.dataset.k=g.k;b.dataset.src=g.src;
 b.innerHTML='<span class="hs-gi" aria-hidden="true">'+g.glyph+'</span><span class="hs-gt"><b></b><small></small></span>'+
 '<svg class="hs-gc" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 b.addEventListener("click",function(){
  var o=$(g.src);if(!o)return;
  close(true);
  setTimeout(function(){try{o.click()}catch(e){}},RM?0:120);
 });
 gates.appendChild(b);
});
function gateText(){
 Array.prototype.forEach.call(gates.children,function(b){
  var o=$(b.dataset.src);if(!o)return;
  var t1=o.querySelector(".ct1"),t2=o.querySelector(".ct2");
  if(t1)b.querySelector("b").textContent=t1.textContent;
  if(t2)b.querySelector("small").textContent=t2.textContent;
 });
}

/* مزامنة المقبض مع بيانات اليوم الحقيقية (تُقرأ من قائمة المهام التي يرسمها التطبيق) */
var fill=$("hsFill"),sub=$("hsSub"),dots=$("hsDots");
function nm(n){var en=false;try{en=localStorage.getItem("athar_num_fmt")==="en"}catch(e){}return en?String(n):String(n).replace(/\d/g,function(d){return "٠١٢٣٤٥٦٧٨٩"[d]})}
function syncHandle(){
 var its=$("misList")?$("misList").querySelectorAll(".mis-it"):[],n=its.length,done=0,i,h="";
 for(i=0;i<n;i++){var d=its[i].classList.contains("done");if(d)done++;h+='<i class="'+(d?"on":"")+'"></i>'}
 dots.innerHTML=h;
 var wd=$("wDate"),sp=wd?wd.querySelectorAll("span"):[],dt=sp.length>1?sp[0].textContent+" "+sp[1].textContent:(sp[0]?sp[0].textContent:"");
 sub.textContent=dt||(n?(nm(done)+" من "+nm(n)+" مهام"):"");
 sub.hidden=!sub.textContent;
 var f=24*(n?done/n:0);
 fill.setAttribute("y",String(41-f));fill.setAttribute("height",String(f+(done?1:0)));
 handle.setAttribute("aria-label","رحلتي اليوم"+(n?"، "+nm(done)+" من "+nm(n)+" مهام":""));
}
var ml=$("misList");
if(ml)new MutationObserver(syncHandle).observe(ml,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
var wdo=$("wDate");if(wdo)new MutationObserver(syncHandle).observe(wdo,{childList:true,subtree:true,characterData:true});
syncHandle();gateText();

function reserve(){return HANDLE+GAP+6}
W.AtharHomeTray={reserve:reserve,open:function(){doOpen()},close:function(){close(true)},isOpen:function(){return open}};

function relayout(){try{W.AtharWorld&&W.AtharWorld.refresh()}catch(e){}}
function doOpen(){
 if(open)return;open=true;lastFocus=D.activeElement;
 syncHandle();gateText();
 scrim.hidden=false;sheet.hidden=false;
 void sheet.offsetWidth;
 world.classList.add("hs-open");handle.setAttribute("aria-expanded","true");
 sheet.scrollTop=0;body.scrollTop=0;
 setTimeout(function(){var x=sheet.querySelector(".hs-x");if(x)x.focus({preventScroll:true})},RM?0:60);
}
function close(quiet){
 if(!open)return;open=false;
 world.classList.remove("hs-open");handle.setAttribute("aria-expanded","false");
 var done=function(){if(!open){sheet.hidden=true;scrim.hidden=true}};
 if(RM)done();else setTimeout(done,340);
 if(!quiet){try{(lastFocus&&lastFocus.focus?lastFocus:handle).focus({preventScroll:true})}catch(e){}}
}
handle.addEventListener("click",function(){open?close():doOpen()});
scrim.addEventListener("click",function(){close()});
sheet.querySelector(".hs-x").addEventListener("click",function(){close()});
D.addEventListener("keydown",function(e){
 if(!open)return;
 if(e.key==="Escape"){e.preventDefault();close();return}
 if(e.key==="Tab"){
  var a=[].filter.call(sheet.querySelectorAll("button"),function(x){return x.offsetParent!==null});if(!a.length)return;
  var first=a[0],last=a[a.length-1];
  if(e.shiftKey&&D.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&D.activeElement===last){e.preventDefault();first.focus()}
 }
});

/* سحب الرأس للأسفل يغلق الصينية */
(function(){var top=sheet.querySelector(".hs-top"),y0=0,dy=0,on=false;
 top.addEventListener("pointerdown",function(e){if(e.target.closest(".hs-x"))return;on=true;y0=e.clientY;dy=0;try{top.setPointerCapture(e.pointerId)}catch(_){}sheet.style.transition="none"});
 top.addEventListener("pointermove",function(e){if(!on)return;dy=Math.max(0,e.clientY-y0);sheet.style.transform="translateY("+dy+"px)"});
 function end(){if(!on)return;on=false;sheet.style.transition="";sheet.style.transform="";if(dy>70)close();dy=0}
 top.addEventListener("pointerup",end);top.addEventListener("pointercancel",end)})();

/* مغادرة الرئيسية (مهمة، باب…) تغلق الصينية؛ والعودة تحدّث المقبض */
new MutationObserver(function(){
 if(!view.classList.contains("active")){
  if(open){open=false;world.classList.remove("hs-open");handle.setAttribute("aria-expanded","false");sheet.hidden=true;scrim.hidden=true}
 }else{syncHandle();gateText()}
}).observe(view,{attributes:true,attributeFilter:["class"]});

relayout();
setTimeout(relayout,300);
}
})();

/* ===== خلفية مرسومة بالشريطين (عمودية فقط): الشريطان جزء من الصورة، والواجهة تُوضع فوق لوحَي الرق ===== */
(function(){
 var D=document,W=window,$=function(i){return D.getElementById(i)},world=$("homeWorld");
 if(!world)return;
 var app=$("app"),hd=D.querySelector("header");if(!app||!hd)return;
 var pt=D.createElement("div");pt.id="wPaint";pt.setAttribute("aria-hidden","true");world.insertBefore(pt,world.firstChild);
 function fit(){
  var W=world.clientWidth,H=world.clientHeight;if(!W||!H)return;
  var on=W/H<=.62;
  world.classList.toggle("w-paint",on);app.classList.toggle("hw-paint",on);
  if(!on)return;
  var wr=world.getBoundingClientRect(),s=Math.max(W/1456,H/2580),iw=1456*s,ox=(W-iw)/2,ih=2580*s;/* cover، أعلى الصورة ملتصق بأعلى العالم */
  var oy=0;
  function X(x){return ox+x*s}function Y(y){return oy+y*s}
  var st=world.style;
  st.setProperty("--pt",Math.round(wr.top+Y(40))+"px");st.setProperty("--ph",Math.round((165-40)*s)+"px");
  st.setProperty("--pl",Math.max(0,Math.round(X(205)))+"px");st.setProperty("--pw",Math.round((1270-205)*s)+"px");
  st.setProperty("--bt",Math.round(Y(2412))+"px");st.setProperty("--bh",Math.round((2528-2412)*s)+"px");
  app.style.setProperty("--fb",Math.round(wr.bottom>0?(D.documentElement.clientHeight-(wr.top+Y(2370)))+3:10)+"px");app.style.setProperty("--pt",Math.round(wr.top+Y(40))+"px");app.style.setProperty("--ph",Math.round((165-40)*s)+"px");
  app.style.setProperty("--pl",Math.max(0,Math.round(X(205)))+"px");app.style.setProperty("--pw",Math.round((1270-205)*s)+"px");
 }
 W.addEventListener("resize",fit);W.addEventListener("orientationchange",fit);
 if(W.ResizeObserver)new ResizeObserver(fit).observe(world);
 fit();setTimeout(fit,400);setTimeout(fit,1500);
})();
