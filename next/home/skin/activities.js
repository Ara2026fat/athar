/* أثر — إعادة التصميم · الوكيل 8. تعديل بصري فقط في القاعدة النورانية:
   مرحلة «الحركات» تأتي أيقونتها إيموجي نغمة (🎵) من بيانات app.js، والمشروع يمنع الموسيقى،
   فنستبدلها برمز بصري للحركات (فتحة وضمة وكسرة). لا نص ولا منطق ولا تخزين. */
(function(){
  "use strict";
  var NOTE = 'path[d^="M9 17V6l10-2v11"]';
  function fix(root){
    try{
      var hits = root.querySelectorAll("#noorBody " + NOTE);
      for(var i = 0; i < hits.length; i++){
        var ie = hits[i].closest(".sc-ie");
        if(ie && !ie.querySelector(".a8-hk")){ ie.innerHTML = '<svg class="a8-hk" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#1f2a44" stroke-width="2.6" stroke-linecap="round"><path d="M4 18h16"/><path d="M7 8l10-3"/></svg>'; }
      }
    }catch(e){}
  }
  function start(){
    var body = document.getElementById("noorBody"); if(!body) return;
    fix(document);
    var q = 0;
    try{
      new MutationObserver(function(){ if(q) return; q = requestAnimationFrame(function(){ q = 0; fix(document); }); })
        .observe(body, {childList:true, subtree:true});
    }catch(e){}
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
