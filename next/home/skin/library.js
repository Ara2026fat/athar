/* مكتبة الطفل المسلم — طبقة الواجهة (الوكيل 7)
   تُزيّن DOM الذي يرسمه app.js دون تغيير بياناته أو مفاتيح التخزين أو آلية التقدّم:
   - على كل غلاف: نقش هندسي (خطوط فقط) + نقاط التقدّم المقروءة من نص الغلاف نفسه.
   - على غلاف الكتاب: ميدالية بالنقش نفسه وألوان الكتاب.
   لا أشخاص ولا حيوانات: أشكال هندسية فقط. */
(function(){
  "use strict";
  var body = document.getElementById("libBody");
  if(!body) return;

  var W = "#fff", G = "#ffe9a8";
  function s(p, o){ return '<g fill="none" style="stroke:' + W + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"' + (o || "") + '>' + p + '</g>'; }
  function circ(cx, cy, r, f){ return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"' + (f ? ' fill="' + f + '" style="stroke:none"' : '') + '/>'; }

  var M = {
    star8: function(){ return s('<rect x="17" y="17" width="30" height="30" rx="2"/><rect x="17" y="17" width="30" height="30" rx="2" transform="rotate(45 32 32)"/>') + circ(32, 32, 5, G); },
    rosette: function(){
      var out = "", i, a;
      for(i = 0; i < 8; i++){ a = i * Math.PI / 4; out += circ((32 + Math.cos(a) * 11).toFixed(1), (32 + Math.sin(a) * 11).toFixed(1), 11); }
      return s(out, ' opacity=".95"') + circ(32, 32, 4, G);
    },
    crescent: function(){ return '<path d="M42 10a23 23 0 1 0 0 44a18 18 0 1 1 0-44z" fill="' + W + '"/><path d="M50 22l2.5 5.5 5.5 2.5-5.5 2.5L50 38l-2.5-5.5L42 30l5.5-2.5z" fill="' + G + '"/>'; },
    lantern: function(){ return s('<path d="M32 6v7"/><path d="M24 20h16l4 7H20z"/><rect x="20" y="27" width="24" height="24" rx="6"/><path d="M24 57h16l-3-6H27z"/>') + circ(32, 39, 6, G); },
    book: function(){ return s('<path d="M32 20C25 14 15 14 8 17v31c7-3 17-3 24 3 7-6 17-6 24-3V17c-7-3-17-3-24 3z"/><path d="M32 20v31"/>') + circ(32, 11, 3.5, G); },
    arches: function(){ return s('<path d="M12 54V30a20 20 0 0 1 40 0v24"/><path d="M21 54V32a11 11 0 0 1 22 0v22"/><path d="M8 54h48"/>') + circ(32, 38, 3.5, G); },
    mountains: function(){ return s('<path d="M5 52l19-30 11 16 7-10 17 24z"/><path d="M5 52h54"/>') + circ(47, 14, 6, G); },
    waves: function(){ return s('<path d="M6 24c6-6 11-6 17 0s11 6 17 0 11-6 18 0"/><path d="M6 36c6-6 11-6 17 0s11 6 17 0 11-6 18 0"/><path d="M6 48c6-6 11-6 17 0s11 6 17 0 11-6 18 0"/>') + circ(32, 11, 5, G); },
    leaf: function(){ return s('<path d="M32 58V14"/><path d="M32 46c-12 0-17-8-17-16 11 0 17 5 17 16z"/><path d="M32 34c10 0 15-7 15-14-10 0-15 5-15 14z"/><path d="M32 24c-8 0-11-5-11-10 8 0 11 3 11 10z"/>') + circ(32, 9, 4, G); },
    sun: function(){
      var out = "", i, a;
      for(i = 0; i < 12; i++){ a = i * Math.PI / 6; out += '<path d="M' + (32 + Math.cos(a) * 18).toFixed(1) + ' ' + (32 + Math.sin(a) * 18).toFixed(1) + 'L' + (32 + Math.cos(a) * 26).toFixed(1) + ' ' + (32 + Math.sin(a) * 26).toFixed(1) + '"/>'; }
      return s(out) + circ(32, 32, 11, G);
    },
    drop: function(){ return s('<path d="M32 8C22 22 16 30 16 40a16 16 0 0 0 32 0c0-10-6-18-16-32z"/>') + '<path d="M24 41a8 8 0 0 0 8 8" fill="none" style="stroke:' + G + '" stroke-width="3" stroke-linecap="round"/>'; },
    shield: function(){ return s('<path d="M32 7l20 7v16c0 14-9 23-20 27C21 53 12 44 12 30V14z"/>') + '<path d="M23 31l7 7 12-14" fill="none" style="stroke:' + G + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'; },
    gem: function(){ return s('<path d="M18 14h28l10 14-24 28L8 28z"/><path d="M8 28h48M24 14l-4 14 12 28 12-28-4-14"/>'); }
  };
  var DEF = ["star8", "rosette", "gem", "sun", "arches"];
  var RULES = [
    [/ليل|نوم|رمضان|الإسراء|الصيام/, "crescent"],
    [/نوح|يونس|فرعون/, "waves"],
    [/سورة|القرآن|العلم|إدريس|أسئلتي|الأنبياء في/, "book"],
    [/الأصول|الإحسان|مراقبة|زكريا|ذكر/, "lantern"],
    [/كهف|الغار|الهجرة|صالح|إلياس|ذو القرنين|الفيل|أيوب|الكبار/, "mountains"],
    [/وضوء|الطهارة|النظافة|طهارتي|جسمي/, "drop"],
    [/صلاة|صلاتي|المساجد|الأذان|الجمعة|الزكاة|أركان الإسلام|قيام/, "arches"],
    [/الدعاء|توبة|الاستغفار|التوكل|حسن الظن|أسماء الله/, "rosette"],
    [/الرحمة|رفق|الصبر|القناعة|الأمل|جنة|الجنة|الكلمة|الصدقة|التعاون|العمل|الأخوّة/, "leaf"],
    [/أمان|احفظ|الأمانة|العدل|الحياء/, "shield"],
    [/أيام|الوقت|ألوان|التفكر|الكون/, "sun"],
    [/إيمان|الأخلاق|أخلاق|الصدق|الإخلاص/, "gem"]
  ];
  function hash(t){ var h = 0, i; for(i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; }
  function pick(title){
    var i; for(i = 0; i < RULES.length; i++) if(RULES[i][0].test(title)) return RULES[i][1];
    return DEF[hash(title) % DEF.length];
  }
  function medal(title){
    var kind = pick(title);
    return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="30" fill="rgba(18,26,65,.36)" style="stroke:' + G + '" stroke-width="1.8"/><g transform="translate(9.6 9.6) scale(.7)">' + M[kind]() + '</g></svg>';
  }
  function mk(cls, html, tag){ var e = document.createElement(tag || "span"); e.className = cls; e.innerHTML = html; return e; }
  function digits(t){ return parseInt(String(t).replace(/[٠-٩]/g, function(d){ return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }), 10) || 0; }

  /* ---------- أغلفة الرف ---------- */
  function decorBook(bk){
    if(bk.getAttribute("data-lbx")) return; bk.setAttribute("data-lbx", "1");
    var b = bk.querySelector("b"), sm = bk.querySelector("small"), title = b ? b.textContent : "";
    var med = mk("lbx-medal", medal(title));
    var plate = mk("lbx-plate", "");
    if(b) plate.appendChild(b);
    if(sm) plate.appendChild(sm);
    var m = sm && sm.textContent.match(/^(?:أنهيتَ|أُضيء|جمعتَ)\s+([٠-٩]+)\s+من\s+([٠-٩]+)/);
    if(m){
      var n = digits(m[1]), tot = digits(m[2]);
      if(tot > 0 && tot <= 12){
        var dots = mk("lbx-dots", "", "i"), k;
        dots.setAttribute("aria-hidden", "true");
        for(k = 0; k < tot; k++) dots.appendChild(mk(k < n ? "on" : "", "", "i"));
        plate.appendChild(dots);
        if(n >= tot){
          bk.classList.add("lbx-done");
          med.appendChild(mk("lbx-seal", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l3 6.3 6.9.9-5 4.8 1.3 6.8L12 17l-6.2 3.3 1.3-6.8-5-4.8 6.9-.9z" fill="#ffd23f" style="stroke:#7a4b00" stroke-width="1.4" stroke-linejoin="round"/></svg>'));
        }
      }
    }
    bk.appendChild(med);
    bk.appendChild(plate);
  }

  /* ---------- غلاف الكتاب (قائمة الفصول) ---------- */
  var last = { a: "", b: "" };
  body.addEventListener("click", function(e){
    var bk = e.target.closest && e.target.closest(".lib-book");
    if(bk){ last.a = bk.style.getPropertyValue("--a"); last.b = bk.style.getPropertyValue("--b"); }
  }, true);

  function decorCover(cv){
    if(cv.getAttribute("data-lbx")) return; cv.setAttribute("data-lbx", "1");
    var lans = cv.querySelectorAll(".us-lan");
    var a = last.a || (lans[0] && lans[0].style.getPropertyValue("--a")) || "";
    var b = last.b || (lans[lans.length - 1] && lans[lans.length - 1].style.getPropertyValue("--b")) || "";
    if(a) cv.style.setProperty("--a0", a);
    if(b) cv.style.setProperty("--b0", b);
    var tb = cv.querySelector(".us-title b"), title = tb ? tb.textContent : "";
    var hero = mk("lbx-hero", "", "div");
    hero.appendChild(mk("lbx-medal", medal(title)));
    cv.insertBefore(hero, cv.firstChild);
  }

  var busy = false;
  function run(){
    if(busy) return; busy = true;
    try{
      var i, l = body.querySelectorAll(".lib-book:not([data-lbx])");
      for(i = 0; i < l.length; i++) decorBook(l[i]);
      var c = body.querySelectorAll(".us-cover:not([data-lbx])");
      for(i = 0; i < c.length; i++) decorCover(c[i]);
    }catch(e){}
    busy = false;
  }
  try{
    new MutationObserver(function(){ run(); }).observe(body, { childList: true, subtree: true });
  }catch(e){}
  run();
})();
