/* أثر — قسم الحفظ: يملأ شريط «الآية س من ص» بصريًا فقط.
   يقرأ النص الظاهر في #ayahBadge ويضبط متغيّر CSS (--hp) على العنصر نفسه.
   لا يكتب في التخزين ولا يغيّر أي نص ولا يلمس منطق التشغيل. */
(function(){
  "use strict";
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function toNum(s){
    var o = "";
    for(var i = 0; i < s.length; i++){ var k = AR.indexOf(s.charAt(i)); o += k > -1 ? k : s.charAt(i); }
    return o;
  }
  function paint(el){
    try{
      var m = toNum(el.textContent || "").match(/(\d+)\D+(\d+)/);
      if(!m) return;
      var cur = +m[1], tot = +m[2];
      if(!tot) return;
      el.style.setProperty("--hp", Math.max(0, Math.min(100, Math.round(cur / tot * 100))) + "%");
    }catch(e){}
  }
  function init(){
    var el = document.getElementById("ayahBadge");
    if(!el || el._hfObs) return;
    el._hfObs = new MutationObserver(function(){ paint(el); });
    el._hfObs.observe(el, { childList:true, characterData:true, subtree:true });
    paint(el);
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
