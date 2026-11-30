/* أذكاري الصغيرة: يضبط وقت اليوم (dawn|day|dusk|night) على <html> فقط ليتلوّن القسم بسكينته.
   لا يقرأ ولا يكتب أي تخزين، ولا يلمس نصًّا ولا صوتًا. ?t=morning|day|evening|night يتجاوز الساعة (للمعاينة). */
(function(){
  "use strict";
  var MAP = {morning:"dawn", day:"day", evening:"dusk", night:"night"};
  function period(){
    var t = ""; try{ t = new URLSearchParams(location.search).get("t") || ""; }catch(e){}
    if(MAP[t]) return MAP[t];
    var h = new Date().getHours();
    if(h >= 4 && h < 9) return "dawn";
    if(h >= 9 && h < 16) return "day";
    if(h >= 16 && h < 19) return "dusk";
    return "night";
  }
  function apply(){ document.documentElement.setAttribute("data-adk-time", period()); }
  apply();
  setInterval(apply, 300000);
})();
