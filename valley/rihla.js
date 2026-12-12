/* الرحلات — نسخة تجريبية للوادي.
   تُفعَّل بالرابط ?rihlat=1 (وتُلغى بـ ?rihlat=0)، ولا تمسّ المسار القديم حين تكون مطفأة.
   الفكرة: الرحلة = ٣ دروس في ٣ أيام (درس واحد كل يوم)، وشاشتها مشهد «واحة الوادي» يمشي فيه أثر
   ويترك بصمات على الطريق. تعتمد على محرّك المسار الموجود (App.plan): كل يوم درس واحد، فاستيفاء الحصة يعني «غدًا». */
(function (root) {
  "use strict";
  var on = false;
  try {
    var m = /[?&]rihlat=([01])/.exec(location.search);
    if (m) localStorage.setItem("athar.rihlat", m[1]);
    /* اختيارك الصريح لنسخة الرحلات (?rihlat=1) يبقى فعّالًا حتى تطفئه بـ ?rihlat=0، ويتقدّم على خيار «المسار القديم» المحفوظ */
    on = localStorage.getItem("athar.rihlat") === "1" && !/[?&]legacy=1/.test(location.search);
  } catch (e) {}
  var R = root.ATHAR_RIHLAT, App = root.App, State = root.State;
  if (!on || !R || !App || !State) return;

  /* شارة صغيرة تؤكّد أنك داخل نسخة الرحلات (على شاشة الدخول وشاشة الرحلة فقط، لا داخل الدرس) */
  var BADGE_CSS = "font:600 11px/1.5 system-ui,sans-serif;color:#fff;background:rgba(20,60,40,.82);padding:3px 10px;border-radius:10px;text-decoration:none;direction:rtl;white-space:nowrap";
  try {
    var gate = document.getElementById("gate");
    if (gate) {
      var bd = document.createElement("a");
      bd.href = "?rihlat=0"; bd.textContent = "نسخة الرحلات التجريبية · للعودة إلى القديمة اضغط هنا";
      bd.style.cssText = BADGE_CSS + ";position:absolute;left:8px;top:calc(10px + env(safe-area-inset-top,0px));z-index:5";
      gate.appendChild(bd);
    }
  } catch (e) {}

  var PLACE = { home: "البيت", road: "الطريق", spring: "النبع", hill: "التلّة", masjid: "المسجد" };
  var AR = function (n) { return Number(n).toLocaleString("ar-EG"); };
  var txt = function (v) { return v == null ? "" : (typeof v === "string" ? v : (v.ar || "")); };

  /* ── بناء المسار من الرحلات (يحلّ محلّ الأيام القديمة ويُبقي بقية المحرّك) ── */
  var origInit = App.initSeq;
  App.initSeq = function (data) {
    origInit.call(this, data);
    if (!this.seq) return;
    var self = this, days = [], dayOf = {}, rihlat = [], n = 0;
    R.rihlat.forEach(function (r, ri) {
      var ls = (r.lessons || []).filter(function (id) { return self.exps[id]; });
      if (!ls.length) return;
      ls.forEach(function (id, k) {
        var pl = self.places.find(function (p) { return (p.exps || []).indexOf(id) >= 0; });
        var place = pl ? pl.place : "home", exp = self.exps[id];
        n++;
        days.push({ day: n, place: place, stage: exp.stage, lessons: [id], titles: [txt(exp.title)],
          est_seconds: 200, entry: { kind: "arrive", audio: "tr.arrive." + place },
          between: "tr.next", exit: { kind: "tomorrow_here", audio: "tr.here" }, rihla: rihlat.length, k: k });
        dayOf[id] = days.length - 1;
      });
      rihlat.push({ name: r.name, level: r.level, count: ls.length });
    });
    this.seq = { days: days, dayOf: dayOf, rihlat: rihlat };
  };
  /* مفاهيم المرحلة القديمة و«أثر اليوم» الحرّ لا مكان لها هنا: المستويات والرحلات تحلّ محلّها */
  App.stageUp = function () {};
  App.offerDaily = function () {};
  var origIntro = App.intro;
  App.intro = function (i) { origIntro.call(this, i); if (i >= 3) setTimeout(function () { show(); }, 700); };
  App.enter = function () {
    root.AtharAudio.unlock();
    document.getElementById("gate").classList.add("off");
    var self = this;
    setTimeout(function () {
      if (!State.data.intro) { self.intro(0); return; }
      self.paint(); show();
    }, 900);
  };
  App.showNext = function () { show(); };
  App.showTomorrow = function () { show(); };
  /* الإرشاد القديم (سهم يدلّ على مكان في الخريطة) لا معنى له فوق شاشة الرحلة */
  if (root.Guide) { root.Guide.watch = function () {}; }
  /* الدروس داخل الواحة نفسها: خلفية كل مكان = مشهد الواحة مقرَّبًا إلى محطته (لا غرف البيت والمسجد القديمة).
     الإحداثيات على صورة الواحة (١٢٠٠×٢١٥٠)؛ المقياس ١ = الصورة كاملة. */
  var OASIS = "img/rihla/oasis_l1.webp";
  var FOCUS = { home: [900, 1650, 1], road: [700, 1010, 1.55], spring: [330, 640, 1.65], hill: [950, 820, 1.6], masjid: [380, 1150, 1.4] };
  var VW = 400, VH = 720, TGT = [230, 262], sOasis = false;
  function oasisApply(place) {
    var f = FOCUS[place] || FOCUS.home, s = f[2];
    var fx = f[0] * VW / 1200, fy = f[1] * VH / 2150;
    var tx = Math.min(0, Math.max(VW * (1 - s), TGT[0] - s * fx));
    var ty = Math.min(0, Math.max(VH * (1 - s), TGT[1] - s * fy));
    if (s === 1) { tx = 0; ty = 0; }
    ["pbBl", "pbA", "pbB"].forEach(function (id) { var e = document.getElementById(id); if (e) e.setAttribute("href", OASIS); });
    ["pbA", "pbB"].forEach(function (id) { var e = document.getElementById(id); if (e) e.style.opacity = 1; });
    /* التقريب على صورتَي الخلفية نفسيهما (لا على pbG: سكربت «نقطة الارتكاز» القديم يكتب فيه) */
    ["pbA", "pbB"].forEach(function (id) { var e = document.getElementById(id); if (e) e.setAttribute("transform", "translate(" + tx.toFixed(1) + " " + ty.toFixed(1) + ") scale(" + s + ")"); });
  }
  /* تعريف World.stage يأتي من سكربت الخلفيات اللاحق في الصفحة، فنلفّه بعد اكتمال التحميل */
  function patchStage() {
    var World = root.World;
    if (!World || !World.stage || World.stage.__rh) return;
    var stage0 = World.stage, unstage0 = World.unstage, phase0 = World.phase, curPl = "home";
    World.stage = function (place) { stage0.call(World, place); sOasis = true; curPl = place; var ap = document.getElementById("app"); if (ap) ap.classList.add("rh-oasis"); oasisApply(place); };
    World.stage.__rh = 1;
    var st = document.createElement("style"); st.textContent = "#app.rh-oasis #pbG{transform:none!important;transition:none!important;-webkit-mask-image:none!important;mask-image:none!important}#app.rh-oasis #placeBg image{transition:opacity .6s ease,transform 1.1s cubic-bezier(.34,.02,.32,1.04)}"; document.head.appendChild(st);
    World.unstage = function () { sOasis = false; var ap = document.getElementById("app"); if (ap) ap.classList.remove("rh-oasis"); return unstage0.apply(World, arguments); };
    World.phase = function () { var r = phase0.apply(World, arguments); if (sOasis) oasisApply(curPl); return r; };
  }
  if (document.readyState === "complete") setTimeout(patchStage, 0); else root.addEventListener("load", function () { setTimeout(patchStage, 0); });
  /* درسٌ أُغلق بلا إتمام («لاحقًا»): نعود إلى شاشة الرحلة لا إلى الخريطة */
  var runO = root.Director.run;
  root.Director.run = function (exp, cb) {
    return runO.call(this, exp, function (done) {
      if (cb) cb(done);
      if (!done) setTimeout(show, 900);
    });
  };

  /* ── مشهد الواحة: إحداثيات على الصورة (١٢٠٠×٢١٥٠) ── */
  var W = 1200, H = 2150, K = W / H;
  var PATH = [[560, 1450], [740, 1335], [815, 1245], [800, 1150], [765, 1070], [700, 1010], [640, 950],
    [520, 870], [400, 815], [330, 760], [360, 700], [480, 650], [600, 610]];
  var CUM = [0];
  for (var i = 1; i < PATH.length; i++)
    CUM.push(CUM[i - 1] + Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]));
  var TOTAL = CUM[CUM.length - 1];
  /* المحطات على الطريق بحسب عدد أيام الرحلة: ٣ (البيت · الجسر · النبع) أو ٢ (البيت · النبع) */
  function stopLens(n) { return n >= 3 ? [0, CUM[5], TOTAL] : n === 2 ? [0, TOTAL] : [TOTAL]; }
  function at(len) {
    for (var j = 1; j < PATH.length; j++) if (len <= CUM[j] + 0.001) {
      var t = (len - CUM[j - 1]) / ((CUM[j] - CUM[j - 1]) || 1);
      return [PATH[j - 1][0] + (PATH[j][0] - PATH[j - 1][0]) * t, PATH[j - 1][1] + (PATH[j][1] - PATH[j - 1][1]) * t,
        Math.atan2(PATH[j][0] - PATH[j - 1][0], -(PATH[j][1] - PATH[j - 1][1])) * 180 / Math.PI];
    }
    var L = PATH.length - 1;
    return [PATH[L][0], PATH[L][1], 0];
  }

  var FOOT = '<svg viewBox="0 0 18 26"><ellipse cx="9" cy="17" rx="6" ry="8"/><circle cx="4" cy="6" r="2.3"/>' +
    '<circle cx="8" cy="3.5" r="2.3"/><circle cx="12.5" cy="4" r="2.3"/><circle cx="15.5" cy="7.5" r="2"/></svg>';
  var HOME = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M2.8 11.6L12 3.6l9.2 8" fill="none" ' +
    'stroke="#7A4A22" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.4 10.4V20h13.2v-9.600" ' +
    'fill="none" stroke="#7A4A22" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var GEAR = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#7A4A22" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">' +
    '<line x1="3" y1="7" x2="21" y2="7"/><circle cx="15" cy="7" r="2.3" fill="#FFF8E8"/><line x1="3" y1="17" x2="21" y2="17"/><circle cx="9" cy="17" r="2.3" fill="#FFF8E8"/></svg>';

  var CSS = '#rihla{position:absolute;inset:0;z-index:18;overflow:hidden;background:#cfeee6;display:none;opacity:0;transition:opacity .35s ease;' +
    '--u:1;font-family:inherit;color:#2B2A28}#rihla.on{display:block}#rihla.vis{opacity:1}' +
    '#rihla .rh-rst{position:absolute}#rihla .rh-rst>img.rh-bg{position:absolute;inset:0;width:100%;height:100%;display:block;user-select:none;-webkit-user-drag:none}' +
    '#rihla .rh-abs{position:absolute}' +
    '#rihla .rh-rtop{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));inset-inline:12px;display:flex;justify-content:space-between;align-items:center;z-index:5}' +
    '#rihla .rh-rb{width:42px;height:42px;border-radius:50%;background:rgba(255,248,232,.94);border:2px solid #7A4A22;display:grid;place-items:center;' +
    'box-shadow:0 2px 0 rgba(122,74,34,.35);cursor:pointer;padding:0;text-decoration:none}' +
    '#rihla .rh-lv{display:inline-block;background:#1E6F5C;color:#fff;border-radius:999px;padding:4px 13px;font-size:12.5px;font-weight:600;box-shadow:0 2px 0 rgba(0,0,0,.2)}' +
    '#rihla .rh-ring{position:absolute;z-index:3;width:calc(92px*var(--u));height:calc(30px*var(--u));border-radius:50%;border:3px solid #F0A93B;' +
    'background:radial-gradient(ellipse,rgba(240,169,59,.55),rgba(240,169,59,.1) 70%);transform:translate(-50%,-50%);box-shadow:0 0 18px 5px rgba(240,169,59,.7)}' +
    '#rihla .rh-ath{position:absolute;z-index:6;transform:translate(-50%,-100%);filter:drop-shadow(0 6px 4px rgba(0,0,0,.25));pointer-events:none}' +
    '#rihla .rh-fp{position:absolute;z-index:2;width:calc(26px*var(--u));height:calc(38px*var(--u));filter:drop-shadow(0 0 5px #ffc94d)}' +
    '#rihla .rh-fp svg{width:100%;height:100%}#rihla .rh-fp svg *{fill:#FFE08A;stroke:#B86B00;stroke-width:1.1}' +
    '#rihla .rh-fp.rh-nw{animation:rfp .4s ease-out both}@keyframes rfp{from{opacity:0;transform:var(--r) scale(.3)}to{opacity:1;transform:var(--r) scale(1)}}' +
    '#rihla .rh-ck,#rihla .rh-q{position:absolute;z-index:4;width:calc(32px*var(--u));height:calc(32px*var(--u));border-radius:50%;display:grid;place-items:center;' +
    'font-weight:700;transform:translate(-50%,-50%);font-size:calc(16px*var(--u))}' +
    '#rihla .rh-ck{background:#1E6F5C;color:#fff;border:3px solid #FFF8E8}' +
    '#rihla .rh-q{background:rgba(255,248,232,.88);border:3px solid #9aa;color:#6b8}' +
    '#rihla .rh-tag{position:absolute;z-index:4;transform:translate(-50%,0);background:#FFF8E8;border:2px solid #7A4A22;border-radius:12px;padding:2px 9px;' +
    'font-size:calc(12px*var(--u));font-weight:700;white-space:nowrap;box-shadow:0 2px 0 rgba(122,74,34,.35)}' +
    '#rihla .rh-tag.rh-now{background:#F0A93B;color:#4b2c00}#rihla .rh-tag.rh-dim{opacity:.78}#rihla .rh-tag.rh-up{transform:translate(-50%,-100%)}' +
    '#rihla .rh-sheet{position:absolute;inset-inline:12px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:7;max-width:440px;margin-inline:auto;' +
    'background:#FFF8E8;border:3px solid #7A4A22;border-radius:22px;padding:9px 12px 11px;text-align:center;' +
    'box-shadow:0 4px 0 rgba(122,74,34,.4),0 10px 18px rgba(0,0,0,.16)}' +
    '#rihla h1{font-size:18px;margin:0;font-weight:700;line-height:1.35}#rihla .rh-sub{font-size:12.5px;color:#5b5a55;margin-top:1px;line-height:1.5}' +
    '#rihla .rh-sub b{color:#1E6F5C}' +
    '#rihla .rh-go{display:block;width:100%;margin-top:8px;padding:9px;border:0;border-radius:15px;background:#F28C28;color:#fff;font:inherit;font-weight:700;' +
    'font-size:18px;box-shadow:0 4px 0 #b8631a;cursor:pointer;text-decoration:none;box-sizing:border-box}' +
    '#rihla .rh-go.rh-home{background:#1E6F5C;box-shadow:0 4px 0 #14503f}#rihla .rh-go:active{transform:translateY(4px);box-shadow:none}' +
    '@media(prefers-reduced-motion:reduce){#rihla,#rihla .rh-fp.rh-nw{transition:none;animation:none}}';

  var el = null;
  function ensure() {
    if (el) return el;
    var st = document.createElement("style"); st.id = "rihlaCSS"; st.textContent = CSS; document.head.appendChild(st);
    el = document.createElement("div"); el.id = "rihla"; el.setAttribute("dir", "rtl");
    document.getElementById("app").appendChild(el);
    addEventListener("resize", function () { if (el.classList.contains("on")) layout(); });
    return el;
  }
  function layout() {
    var app = document.getElementById("app"), vw = app.clientWidth, vh = app.clientHeight;
    var sw = Math.max(vw, vh * K), sh = sw / K, st = el.querySelector(".rh-rst"); if (!st) return;
    st.style.width = sw + "px"; st.style.height = sh + "px";
    st.style.left = (-(sw - vw) * 0.53) + "px"; st.style.top = (vh - sh) + "px";
    el.style.setProperty("--u", String(Math.max(.9, Math.min(1.3, vw / 390))));
    var a = st.querySelector(".rh-ath"); if (a) a.style.height = Math.round(vh * 0.15) + "px";
  }
  var pc = function (x, y) { return "left:" + (x / W * 100).toFixed(3) + "%;top:" + (y / H * 100).toFixed(3) + "%"; };

  /* ماذا نعرض الآن؟ */
  function state() {
    var q = App.seq, pl = App.plan(); if (!q || !pl) return null;
    var sess = State.sessToday();
    if (pl.kind === "next") {
      var d = pl.day, rec = q.rihlat[d.rihla];
      return { kind: "next", pl: pl, rec: rec, k: d.k, lit: d.k, fin: -1, cur: d.k };
    }
    if (pl.kind === "tomorrow") {
      var fi = sess ? q.days.findIndex(function (x) { return x.day === sess.day; }) : -1;
      var fd = fi >= 0 ? q.days[fi] : null, td = pl.day, fr = fd ? q.rihlat[fd.rihla] : null;
      var same = fd && td && td.rihla === fd.rihla;
      var rec2 = fr || q.rihlat[td.rihla];
      var cur = same ? td.k : (fd ? fd.k : 0);
      return { kind: "tomorrow", pl: pl, rec: rec2, fd: fd, td: td, same: same, k: cur, lit: cur, fin: fd ? fd.k : -1, cur: cur,
        from: fd ? fd.k : cur, done: fd && !same };
    }
    return { kind: "end" };
  }

  function show() {
    ensure();
    var S = state(); if (!S) return;
    var q = App.seq, html = "", sheet = "";
    var lvName = S.rec ? txt(R.levels[S.rec.level - 1]).replace(" — ", " · ") : "";
    var top = '<div class="rh-rtop"><a class="rh-rb" href="../index.html" aria-label="الرئيسية">' + HOME + '</a>' +
      (lvName ? '<span class="rh-lv">' + lvName + '</span>' : '<span></span>') +
      '<button class="rh-rb" id="rset" aria-label="الإعدادات">' + GEAR + '</button></div>';
    var stage = "";
    if (S.kind !== "end") {
      var n = S.rec.count, lens = stopLens(n), pts = lens.map(at);
      /* أيام هذه الرحلة بترتيبها */
      var days = q.days.filter(function (d) { return d.rihla === q.days[S.kind === "next" ? q.days.indexOf(S.pl.day) : q.days.indexOf(S.td || S.fd)].rihla; });
      var varies = days.some(function (d) { return d.place !== days[0].place; });
      var curI = S.cur, finI = S.kind === "tomorrow" ? (S.done ? n - 1 : S.fin) : -1;
      /* البصمات: من أول المسار إلى محطة اليوم؛ الجديدة (بعد الدرس) تظهر تباعًا */
      var from = S.kind === "tomorrow" ? lens[Math.max(0, Math.min(S.from, n - 1))] : lens[curI];
      var to = lens[curI], gap = 120, k = 0;
      for (var len = gap * .5; len < to; len += gap, k++) {
        var p = at(len), isNew = S.kind === "tomorrow" && len > from, side = (k % 2 ? 1 : -1) * 7;
        var rot = "rotate(" + p[2].toFixed(1) + "deg)";
        stage += '<div class="rh-fp' + (isNew ? " rh-nw" : "") + '" style="' + pc(p[0], p[1]) + ';margin-left:calc(' + side + 'px*var(--u) - 13px*var(--u));margin-top:calc(-19px*var(--u));' +
          (isNew ? 'animation-delay:' + (300 + k * 120) + 'ms;' : '') + '--r:' + rot + ';transform:' + rot + '">' + FOOT + '</div>';
      }
      days.forEach(function (d, i) {
        var pt = pts[i], pn = varies ? (PLACE[d.place] || "") : "", dn = AR(i + 1);
        var done = (S.kind === "next" && i < curI) || (S.kind === "tomorrow" && i <= finI);
        var here = i === curI;
        if (done) {
          stage += '<div class="rh-ck" style="' + pc(pt[0], pt[1]) + '">✓</div>';
          if (!here) stage += '<div class="rh-tag" style="' + pc(pt[0], pt[1]) + ';margin-top:calc(18px*var(--u))">اليوم ' + dn + ' ✓' + (pn ? ' ' + pn : '') + '</div>';
        } else if (!here) {
          stage += '<div class="rh-q" style="' + pc(pt[0], pt[1]) + '">' + dn + '</div>' +
            '<div class="rh-tag rh-dim rh-up" style="' + pc(pt[0], pt[1]) + ';margin-top:calc(-20px*var(--u))">اليوم ' + dn + (pn ? ' · ' + pn : '') + '</div>';
        }
        if (here) {
          stage += '<div class="rh-ring" style="' + pc(pt[0], pt[1]) + '"></div>' +
            '<img class="rh-ath" src="img/athar/' + (S.kind === "tomorrow" ? "joy" : "idle") + '.webp" alt="" style="' + pc(pt[0], pt[1]) + ';margin-top:4px">' +
            '<div class="rh-tag rh-now" style="' + pc(pt[0], pt[1]) + ';margin-top:calc(14px*var(--u))">' +
            (S.kind === "tomorrow" ? 'غدًا · ' : '') + 'اليوم ' + dn + (pn ? ' · ' + pn : '') + '</div>';
        }
      });
    }
    var title, sub, btn;
    if (S.kind === "next") {
      var ex = S.pl.exp;
      title = 'رحلة ' + S.rec.name;
      sub = 'اليوم ' + AR(S.k + 1) + ' من ' + AR(S.rec.count) + ' · درس اليوم: <b>' + txt(ex.title) + '</b>';
      btn = '<button class="rh-go" id="rgo">ابدأ</button>';
    } else if (S.kind === "tomorrow") {
      var td = S.td, nxtTitle = td ? td.titles[0] : "";
      if (S.done) {
        var nr = App.seq.rihlat[td.rihla];
        title = 'أحسنت! أتممتَ الرحلة';
        sub = 'نلتقي غدًا · رحلة جديدة: <b>' + (nr ? nr.name : "") + '</b>';
      } else {
        title = 'أحسنت! أتممتَ درس اليوم';
        sub = 'نلتقي غدًا · اليوم ' + AR((td ? td.k : 0) + 1) + ' في ' + (td ? PLACE[td.place] || "" : "") + ': <b>' + nxtTitle + '</b>';
      }
      btn = '<a class="rh-go rh-home" href="../index.html">إلى الرئيسية</a>';
    } else {
      title = 'أتممتَ كل الرحلات'; sub = 'وصلتَ إلى نهاية الوادي.'; btn = '<a class="rh-go rh-home" href="../index.html">إلى الرئيسية</a>';
    }
    sheet = '<div class="rh-sheet"><h1>' + title + '</h1><div class="rh-sub">' + sub + '</div>' + btn + '</div>';
    html = '<div class="rh-rst"><img class="rh-bg" src="img/rihla/oasis_l1.webp" alt="">' + stage + '</div>' + top + sheet;
    el.innerHTML = html;
    var obd = document.createElement("a");
    obd.href = "?rihlat=0"; obd.textContent = "نسخة الرحلات التجريبية · للعودة إلى القديمة اضغط هنا";
    obd.style.cssText = BADGE_CSS + ";position:absolute;left:50%;transform:translateX(-50%);top:calc(66px + env(safe-area-inset-top,0px));z-index:3;opacity:.9";
    el.appendChild(obd);
    el.classList.add("on");
    layout();
    requestAnimationFrame(function () { el.classList.add("vis"); });
    var set = el.querySelector("#rset"); if (set) set.onclick = function () { if (App.openSettings) App.openSettings(); };
    var go = el.querySelector("#rgo");
    if (go) go.onclick = function () {
      root.AtharAudio.sfx("tap");
      var pl = S.pl; hide();
      setTimeout(function () { App.open(pl.place); }, 380);
    };
  }
  function hide() {
    if (!el) return;
    el.classList.remove("vis");
    setTimeout(function () { if (!el.classList.contains("vis")) el.classList.remove("on"); }, 380);
  }
  root.Rihla = { show: show, hide: hide, state: state };
})(window);
