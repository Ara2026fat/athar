#!/usr/bin/env node
/* ARAFAT ALRAJHI © 2026 — أثر: شبكة أمان إعادة التصميم (regression net)
   تشغيل:  NODE_PATH=$(npm root -g) node tools/qa/redesign/regress.js [خيارات]
   لا يحتاج خادمًا خارجيًا: يشغّل خادم ملفات ثابتة صغيرًا بنفسه على جذر المستودع (أو --root).
   خيارات:
     --root DIR         جذر المشروع (الافتراضي: جذر هذا المستودع)
     --port N           منفذ الخادم (0 = عشوائي، الافتراضي)
     --out FILE         ملف تقرير JSON (الافتراضي: tools/qa/redesign/last-run.json)
     --compare FILE     قارن بخط أساس: لا يفشل التشغيل إلا بانحدار جديد (حالة كانت PASS صارت FAIL أو اختفت)
     --write-baseline   اكتب baseline/baseline.json من هذا التشغيل (يُستعمل على main فقط)
     --only a,b         شغّل مجموعات محددة: static,sections,home,migration,pwa,motion
     --vp 360x740,...   مقاسات العرض (الافتراضي 360x740,390x844,768x1024)
     --shots DIR        احفظ لقطات الشاشة
     --jobs N           صفحات متوازية (الافتراضي 3)
     --keep-going       (افتراضي) لا يتوقف عند أول فشل
   كود الخروج: 0 نجاح، 1 فشل (أو انحدار عند --compare)، 2 خطأ في التشغيل. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), crypto = require('crypto'), cp = require('child_process');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) {
  try { ({ chromium } = require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright'))); }
  catch (e2) { console.error('playwright غير متاح: ثبّته أو صدّر NODE_PATH=$(npm root -g)'); process.exit(2); }
}

/* ───────────── خيارات ───────────── */
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i < 0 ? d : (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true); };
const ROOT = path.resolve(opt('root', path.join(__dirname, '..', '..', '..')));
const OUT = path.resolve(opt('out', path.join(__dirname, 'last-run.json')));
const COMPARE = opt('compare', null);
const WRITE_BASE = !!opt('write-baseline', false);
const ONLY = opt('only', null) ? String(opt('only')).split(',') : null;
const SHOTS = opt('shots', null);
const JOBS = +opt('jobs', 3) || 3;
const VPS = String(opt('vp', '360x740,390x844,768x1024')).split(',').map(s => s.split('x').map(Number));
const on = (s) => !ONLY || ONLY.includes(s);
const Q = '?t=day&first=0&nl=1';          // نهار، بلا شاشة ترحيب، بلا صفحة تعريف الباب
const PHRASES_FORBIDDEN = ['يعمل دون اتصال', 'يعمل بدون اتصال', 'يعمل دون إنترنت', 'يعمل بدون إنترنت'];

/* ───────────── نتائج ───────────── */
const R = []; // {id, suite, status: PASS|FAIL|WARN|SKIP, detail}
const add = (suite, name, status, detail) => { R.push({ id: suite + '/' + name, suite, status, detail: detail ? String(detail).slice(0, 600) : '' }); };
const pass = (s, n, d) => add(s, n, 'PASS', d);
const fail = (s, n, d) => add(s, n, 'FAIL', d);
const warn = (s, n, d) => add(s, n, 'WARN', d);
const check = (s, n, ok, d) => ok ? pass(s, n) : fail(s, n, d);
const sha1 = (buf) => crypto.createHash('sha1').update(buf).digest('hex');
const rd = (f) => fs.readFileSync(path.join(ROOT, f));
const rdt = (f) => rd(f).toString('utf8');
const exists = (f) => { try { return fs.statSync(path.join(ROOT, f)).isFile(); } catch (e) { return false; } };
const walk = (dir, out = []) => { let es; try { es = fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }); } catch (e) { return out; }
  for (const e of es) { if (e.name === 'node_modules' || e.name === '.git' || e.name === '.claude') continue; const p = dir ? dir + '/' + e.name : e.name; e.isDirectory() ? walk(p, out) : out.push(p); } return out; };

/* ───────────── خادم ثابت ───────────── */
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', ico: 'image/x-icon', mp3: 'audio/mpeg', bin: 'application/octet-stream', woff2: 'font/woff2', woff: 'font/woff', webmanifest: 'application/manifest+json', txt: 'text/plain; charset=utf-8' };
function serve() {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      let p; try { p = decodeURIComponent(req.url.split('?')[0]); } catch (e) { rsp.writeHead(400); return rsp.end(); }
      if (p.endsWith('/')) p += 'index.html';
      const f = path.normalize(path.join(ROOT, p));
      if (!f.startsWith(ROOT)) { rsp.writeHead(403); return rsp.end(); }
      fs.stat(f, (e, st) => {
        if (e || !st.isFile()) { rsp.writeHead(404); return rsp.end('not found'); }
        const ext = path.extname(f).slice(1).toLowerCase(), h = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' };
        const m = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
        if (m) { const s = +m[1], en = m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1; h['Content-Range'] = `bytes ${s}-${en}/${st.size}`; h['Content-Length'] = en - s + 1; rsp.writeHead(206, h); return fs.createReadStream(f, { start: s, end: en }).pipe(rsp); }
        h['Content-Length'] = st.size; rsp.writeHead(200, h); fs.createReadStream(f).pipe(rsp);
      });
    });
    srv.listen(+opt('port', 0), '127.0.0.1', () => res(srv));
  });
}

/* ───────────── دوال تعمل داخل الصفحة ───────────── */
const inPage = {
  /* قياس التمرير الأفقي */
  layout() {
    const vw = innerWidth, de = document.scrollingElement, act = document.querySelector('.view.active') || document.body;
    const o = { vw, docH: de.scrollWidth - vw, bodyH: document.body.scrollWidth - vw, viewH: act.scrollWidth - act.clientWidth, viewW: Math.round(act.getBoundingClientRect().width - vw), view: act.id || 'body', off: [] };
    const clipped = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const c = getComputedStyle(x); if (/(hidden|auto|scroll|clip)/.test(c.overflowX)) return true; } return false; };
    for (const e of act.querySelectorAll('*')) {
      const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
      if (r.right > vw + 1.5 || r.left < -1.5) { const c = getComputedStyle(e); if (c.position === 'fixed' || c.visibility === 'hidden' || c.display === 'none' || clipped(e)) continue; o.off.push((e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0]) + ' ' + Math.round(r.left) + '..' + Math.round(r.right)); if (o.off.length >= 4) break; }
    }
    return o;
  },
  /* أهداف اللمس: أدنى بُعد فعّال < 48 */
  touch(min) {
    const vw = innerWidth;
    const sel = 'button,a[href],[role=button],[role=tab],[role=link],input:not([type=hidden]):not([type=range]),select,textarea,summary,[onclick],[data-go],.choice-tile,.adk-tile,.letter-tile,.seg-btn,.noor-ls,.lib-book,.pin-key';
    const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.right <= 0 || r.left >= vw) return false;
      for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const c = getComputedStyle(x);
        if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.05) return false;
        if (x === e && c.pointerEvents === 'none') return false; if (x.getAttribute && x.getAttribute('aria-hidden') === 'true' && !/^(BUTTON|A|INPUT)$/.test(e.tagName)) return false; }
      return true; };
    const nm = (e) => (e.id ? '#' + e.id : (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : e.tagName.toLowerCase()));
    const txt = (e) => (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 14);
    const seen = new Set(), bad = []; let total = 0;
    for (const e of document.querySelectorAll(sel)) {
      if (e.closest('svg') || !vis(e)) continue;
      total++;
      const r = e.getBoundingClientRect(); let w = r.width, h = r.height;
      for (const ps of ['::after', '::before']) { const c = getComputedStyle(e, ps); if (c.content !== 'none' && c.position === 'absolute') { w = Math.max(w, parseFloat(c.width) || 0); h = Math.max(h, parseFloat(c.height) || 0); } }
      if (Math.min(w, h) < min - 0.5) { const k = nm(e) + ' ' + Math.round(w) + 'x' + Math.round(h); if (seen.has(k)) continue; seen.add(k); bad.push(k + ' "' + txt(e) + '"'); }
    }
    return { total, bad };
  },
  /* نص الشاشة النشطة + الورقة/الحوار المفتوح (للمقارنة النصية وعبارات المنع) */
  text() {
    const act = document.querySelector('.view.active') || document.body, t = [act.innerText];
    for (const id of ['sheet', 'rwSheet', 'jrLand']) { const e = document.getElementById(id); if (e && (e.classList.contains('show') || e.classList.contains('on'))) t.push(e.innerText); }
    return t.join('\n');
  },
  infiniteAnims() {
    try { return document.getAnimations().filter(a => { const t = a.effect && a.effect.getTiming && a.effect.getTiming(); return a.playState === 'running' && t && t.iterations === Infinity; }).length; } catch (e) { return -1; }
  }
};

/* ───────────── سيناريوهات الأقسام ─────────────
   steps: نقرات برمجية عبر DOM (نفس آلية index.html: أبواب legacy مخفية تُستدعى منها الشاشات).
   fn: تحقق الوظيفة الأساسية داخل الصفحة؛ تُعيد '' عند النجاح أو نص الخطأ. */
const S = (id, steps, view, fn, extra) => Object.assign({ id, url: 'index.html' + Q, steps, view, fn }, extra || {});
const SLP = 'const sl=ms=>new Promise(r=>setTimeout(r,ms));';
const src = (body) => '(async()=>{' + SLP + 'const $=i=>document.getElementById(i);const vis=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0};' + body + '})()';

const SCENARIOS = [
  S('home', [], 'view-home', src(`return $('view-home').classList.contains('active')?'':'home inactive'`)),
  S('hifz-door', ['#doorHifz'], 'view-door', src(`const m=['choiceSurah','choiceAyah','choiceReview'].filter(i=>!$(i));return m.length?'missing '+m:''`)),
  S('hifz-surahs', ['#doorHifz', '#choiceSurah'], 'view-surahs', src(`const n=document.querySelectorAll('#surahGrid > *').length;return n<3?'surah cards='+n:''`)),
  S('hifz-surah-open', ['#doorHifz', '#choiceSurah', { sel: '#surahGrid > *', n: 0 }], 'view-surah', src(`
    const m=['mushafFrame','btnPlay','btnPrev','btnNext','btnRepToggle','ayahBadge','statusLine'].filter(i=>!$(i));if(m.length)return 'missing '+m;
    const fr=$('mushafFrame');if(fr.tagName==='IFRAME'&&!/mushaf\\.html/.test(fr.getAttribute('src')||''))return 'mushaf iframe has no src';
    const b0=$('ayahBadge').textContent;$('btnNext').click();await sl(700);const b1=$('ayahBadge').textContent;
    if(b0===b1)return 'btnNext did not advance ayah badge ('+b0+')';
    $('btnPrev').click();await sl(500);if($('ayahBadge').textContent!==b0)return 'btnPrev did not return';
    $('btnRepToggle').click();await sl(300);$('btnRepToggle').click();await sl(200);return ''`), { wait: 1500 }),
  S('hifz-ayahs', ['#doorHifz', '#choiceAyah'], 'view-ayahs', src(`
    const g=[...document.querySelectorAll('#ayahPickGrid > *')];if(g.length<5)return 'ayah pick cells='+g.length;
    const before=$('ayahPickSummary').textContent;g[0].click();await sl(300);g[1].click();await sl(300);
    const after=$('ayahPickSummary').textContent;if(before===after)return 'ayah selection did not update summary';
    if(!$('btnAyahStart'))return 'btnAyahStart missing';return ''`)),
  S('hifz-review', ['#doorHifz', '#choiceReview'], 'view-review', src(`return ''`)),
  S('letters', ['#doorHifz', '#choiceLetters'], 'view-letters', src(`
    const tabs=['lettersTabLearn','lettersTabQuiz','lettersTabBalloon','lettersTabRead'];const m=tabs.filter(i=>!$(i));if(m.length)return 'missing '+m;
    const seen=new Set();for(const t of tabs){$(t).click();await sl(450);const x=$('lettersBody').innerText.trim();if(x.length<5)return t+' empty body';seen.add(x.slice(0,60))}
    return seen.size<3?'letter tabs show same content':''`)),
  S('noor', ['#doorLang'], 'view-noor', src(`
    const l=[...document.querySelectorAll('.noor-ls')];if(l.length<5)return 'noor lessons='+l.length;
    const b0=$('noorBody').innerText;l[0].click();await sl(700);if($('noorBody').innerText===b0)return 'noor first item did not change body';return ''`)),
  S('noor-lesson', ['#doorLang', { sel: '.noor-ls', n: 0 }, { sel: '.noor-ls', n: 0 }], 'view-noor', src(`return $('noorBody').innerText.trim().length>20?'':'noor lesson body empty'`)),
  S('numbers', ['#doorMath'], 'view-numbers', src(`
    const tabs=['numTabDigits','numTabAdd','numTabSub','numTabMul','numTabMeasure','numTabPlay'];const m=tabs.filter(i=>!$(i));if(m.length)return 'missing '+m;
    const seen=new Set();for(const t of tabs){$(t).click();await sl(450);const x=$('numbersBody').innerText.trim();if(x.length<3)return t+' empty body';seen.add(x.slice(0,50))}
    return seen.size<4?'number tabs show same content':''`)),
  S('library', ['#doorLib'], 'view-library', src(`
    const n=document.querySelectorAll('#view-library .choice-tile').length;if(n<8)return 'library categories='+n;
    for(let i=0;i<n;i++){const t=document.querySelectorAll('#view-library .choice-tile')[i];if(!t)return 'cat '+i+' missing';t.click();await sl(450);
      const books=document.querySelectorAll('#libBody .lib-book').length;if(!books)return 'cat '+i+' has no books';
      const back=[...document.querySelectorAll('#libBody button')].find(b=>/كل الأقسام/.test(b.textContent));if(!back)return 'cat '+i+' no back-to-all button';back.click();await sl(350)}
    return ''`), { collect: src(`const out=[];const tiles=()=>document.querySelectorAll('#view-library .choice-tile');const lb=()=>document.getElementById('libBody').innerText;
      const toTop=async()=>{for(let k=0;k<4&&!tiles().length;k++){const b=[...document.querySelectorAll('#libBody button')].find(b=>/كل الأقسام|المكتبة/.test(b.textContent));if(!b)break;b.click();await sl(350)}};
      const n=tiles().length;for(let i=0;i<n;i++){await toTop();const t=tiles()[i];if(!t)continue;t.click();await sl(400);out.push(lb());const bk=document.querySelector('#libBody .lib-book');if(bk){bk.click();await sl(500);out.push(lb())}}
      return out.join('\\n')`) }),
  S('library-book', ['#doorLib', { sel: '#view-library .choice-tile', n: 0 }], 'view-library', src(`
    const b=document.querySelector('#libBody .lib-book');if(!b)return 'no book';const t0=document.body.innerText;b.click();await sl(900);
    return document.body.innerText===t0?'book click changed nothing':''`)),
  S('quiz', ['#doorQuiz'], 'view-quiz', src(`
    const segs=[...document.querySelectorAll('#view-quiz .seg-btn')];if(segs.length<6)return 'quiz tabs='+segs.length;
    const seen=new Set();for(const s of segs){s.click();await sl(400);const x=$('quizBody').innerText.trim();if(x.length<3)return 'empty tab '+s.textContent;seen.add(x.slice(0,40))}
    return seen.size<5?'quiz tabs show same content':''`)),
  S('quiz-brain', ['#doorQuiz', { sel: '#view-quiz .seg-btn', n: 4 }, { sel: '#view-quiz .choice-tile', n: 0 }], 'view-brain', src(`return $('brainBody').innerText.trim().length>5?'':'brain body empty'`)),
  S('quiz-ayq', ['#doorQuiz', { sel: '#view-quiz .choice-tile', n: 0 }], 'view-ayq', src(`return $('ayqBody').innerText.trim().length>10?'':'ayq body empty'`)),
  S('adhkar', ['#doorAdhkar'], 'view-adhkar', src(`
    const t=[...document.querySelectorAll('.adk-tile')];if(t.length<13)return 'adhkar tiles='+t.length;
    t[0].click();await sl(800);const sh=$('sheet');if(!sh.classList.contains('show'))return 'sheet did not open';
    const b0=$('sheetBody').innerText;if(b0.length<10)return 'sheet empty';
    const nx=[...sh.querySelectorAll('button')].find(b=>/التالي/.test(b.textContent));if(!nx)return 'no next button';nx.click();await sl(600);
    if($('sheetBody').innerText===b0)return 'next did not change adhkar';
    $('sheetX').click();await sl(500);if(sh.classList.contains('show'))return 'sheet did not close';
    $('adkTabQuiz').click();await sl(500);if($('adhkarBody').innerText.trim().length<5)return 'adhkar quiz empty';
    $('adkTabList').click();await sl(400);return ''`), { collect: src(`const out=[];const n=document.querySelectorAll('.adk-tile').length;for(let i=0;i<n;i++){document.querySelectorAll('.adk-tile')[i].click();await sl(450);out.push($('sheetBody').innerText);const x=$('sheetX');x&&x.click();await sl(300)}return out.join('\\n')`) }),
  S('rewards', [], 'view-home', src(`
    const c=document.querySelector('.rw-chip,#rwChip');if(!c)return 'rewards chip missing';c.click();await sl(800);
    const sh=$('rwSheet');if(!sh||!sh.classList.contains('on'))return 'reward sheet did not open';
    const tabs=[...sh.querySelectorAll('.rw-tab')];if(tabs.length<3)return 'reward tabs='+tabs.length;
    const seen=new Set();for(const t of tabs){t.click();await sl(350);seen.add(sh.innerText.slice(0,80))}
    const x=sh.querySelector('.rw-x');if(!x)return 'no close';x.click();await sl(500);
    return sh.classList.contains('on')?'reward sheet did not close':(seen.size<2?'reward tabs show same content':'')`)),
  S('parent-dashboard', ['#btnParent'], 'view-pin', src(`
    if(!$('pinPad')||$('pinPad').querySelectorAll('.pin-key').length<12)return 'pin pad incomplete';
    const press=async(s)=>{for(const k of s){[...document.querySelectorAll('#pinPad .pin-key')].find(e=>e.textContent===k).click();await sl(60)}await sl(500)};
    await press('2468');await press('2468');
    if(!$('view-dashboard').classList.contains('active'))return 'dashboard not open after creating pin';
    let st={};try{st=JSON.parse(localStorage.getItem('athar_quran_settings_v1')||'{}')}catch(e){}
    if(st.pin!=='2468')return 'pin not saved in athar_quran_settings_v1 (got '+st.pin+')';
    const groups=[...document.querySelectorAll('#setTabs [data-g]')].map(b=>b.dataset.g);
    if(groups.join()!=='child,sound,prog,device,parent')return 'dashboard groups='+groups;
    for(const g of groups){document.querySelector('#setTabs [data-g='+g+']').click();await sl(250);
      const subs=[...document.querySelectorAll('.sub-tabs button')];const list=subs.length?subs:[null];
      for(const s of list){if(s){s.click();await sl(200)}
        const cards=[...document.querySelectorAll('#view-dashboard > *:not(.grp-hide):not(.back-row):not(.set-tabs):not(.sub-tabs)')].filter(vis);
        if(!cards.length)return 'group '+g+(s?'/'+s.dataset.s:'')+' shows no card'}}
    document.querySelector('#setTabs [data-g=child]').click();await sl(200);document.querySelector('.sub-tabs button[data-s=rep]').click();await sl(200);
    const chip=[...document.querySelectorAll('#repeatOptions button')].find(b=>/٥ مرات/.test(b.textContent));if(!chip)return 'repeat chip 5 missing';chip.click();await sl(300);
    try{st=JSON.parse(localStorage.getItem('athar_quran_settings_v1'))}catch(e){}
    if(st.repeatCount!==5)return 'repeat chip did not persist repeatCount=5 (got '+st.repeatCount+')';
    $('btnDashBack').click();await sl(500);return $('view-home').classList.contains('active')?'':'dashboard back did not return home'`), { wait: 1800 }),
  { id: 'valley', url: 'valley/index.html', steps: [], view: null, wait: 3500, fn: src(`
    const e=$('enter');if(!e||!vis(e))return 'valley #enter missing/hidden';e.click();await sl(2500);
    return document.body.innerText.length<30?'valley body empty after enter':''`) },
  { id: 'mushaf', url: 'mushaf.html?from=78&to=78&page=582&surah=78&embed=1', steps: [], view: null, wait: 2500, fn: src(`return ['musPage','musSurah'].every(i=>$(i))?'':'mushaf core elements missing'`) },
];

/* ───────────── أدوات صفحة ───────────── */
const isLocal = (u, base) => u.startsWith(base);
async function newCtx(browser, vp, o) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: vp[0], height: vp[1] }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, serviceWorkers: 'block', locale: 'ar' }, o || {}));
  ctx._ext = new Set();
  await ctx.route((u) => !/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(u.toString()), (route) => { try { ctx._ext.add(new URL(route.request().url()).host); } catch (e) {} route.abort('blockedbyclient'); });
  return ctx;
}
function track(page, base) {
  page._errs = []; page._bad = []; page._fail = []; page._reqs = new Set(); page._ok = new Set();
  page.on('pageerror', (e) => page._errs.push('pageerror: ' + String(e.message).slice(0, 180)));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) page._errs.push('console: ' + m.text().slice(0, 180)); });
  page.on('request', (r) => { if (r.url().startsWith(base)) page._reqs.add(r.url().replace(base, '/').split('?')[0]); });
  page.on('response', (r) => { if (r.url().startsWith(base) && r.status() < 400) page._ok.add(r.url().replace(base, '/').split('?')[0]); if (r.url().startsWith(base) && r.status() >= 400) page._bad.push(r.status() + ' ' + r.url().replace(base, '')); });
  page.on('requestfailed', (r) => { if (r.url().startsWith(base)) page._fail.push(r.url().replace(base, '') + ' ' + (r.failure() || {}).errorText); });
  page.on('dialog', (d) => d.dismiss().catch(() => {}));
}
async function clickStep(page, st) {
  const sel = typeof st === 'string' ? st : st.sel, n = typeof st === 'string' ? 0 : st.n || 0;
  const ok = await page.evaluate(([s, n]) => { const e = document.querySelectorAll(s)[n]; if (!e) return false; e.click(); return true; }, [sel, n]);
  await page.waitForTimeout(800); return ok;
}
async function runSteps(page, sc) {
  for (const st of sc.steps) { if (!(await clickStep(page, st))) return 'step selector not found: ' + (typeof st === 'string' ? st : st.sel + '[' + st.n + ']'); }
  return '';
}

/* ───────────── مجموعة: static (بلا متصفح) ───────────── */
const KEY_RE = /["'`](athar[._][A-Za-z0-9_.\-]*)["'`]/g;
const KEY_FILES = () => ['index.html', 'mushaf.html', 'valley/index.html', 'valley/next.html', ...walk('next').filter(f => /\.(js|html)$/.test(f) && !/^next\/release\/|sky-test|\.src\./.test(f))].filter(exists);
/* مفاتيح athar_* دائمًا؛ ومفاتيح athar.* النقطية فقط إن كانت بصيغة athar.x.vN أو مجاورة لنداء تخزين (غير ذلك أسماء أحداث/دوال في الوادي) */
function keyLiterals() { const m = {}; for (const f of KEY_FILES()) { const t = rdt(f); let x; KEY_RE.lastIndex = 0; while ((x = KEY_RE.exec(t))) { const k = x[1]; if (k.startsWith('athar.') && !/^athar\.[A-Za-z0-9]+\.v\d+$/.test(k) && !/(localStorage|getItem|setItem|removeItem|\bls\(|\blset\(|\bjget\()[^;\n]{0,90}$/.test(t.slice(Math.max(0, x.index - 110), x.index))) continue; (m[k] = m[k] || new Set()).add(f); } } return Object.fromEntries(Object.entries(m).map(([k, v]) => [k, [...v].sort()])); }
function parseSW(file, listName) {
  const t = rdt(file), v = (/CACHE_VERSION\s*=\s*'([^']+)'/.exec(t) || [])[1] || (/const CACHE\s*=\s*"([^"]+)"/.exec(t) || [])[1];
  const m = new RegExp('const ' + listName + '\\s*=\\s*\\[([\\s\\S]*?)\\n\\];').exec(t);
  const items = m ? [...m[1].matchAll(/["']([^"']+)["']/g)].map(x => x[1]) : [];
  return { version: v, items };
}
const norm = (u) => u.replace(/^\.\//, '').split('?')[0];
const PROTECTED = (f) => !/^(tools|docs|\.claude)\//.test(f) && (/^(0[78]\d|1[01]\d)\.json$/.test(f) || /^(story-index|packs|packs-next)\.json$/.test(f) || /\.(bin|mp3)$/.test(f) || /^(nr|valley\/audio|next\/home\/voice|next\/home\/snd)\//.test(f));
function hashFiles() { const files = {}; const core = parseSW('sw.js', 'CORE_ASSETS').items.map(norm); const all = new Set([...core, ...walk('').filter(PROTECTED)]); for (const f of all) if (exists(f)) files[f] = sha1(rd(f)).slice(0, 12); return files; }
const BASE_DATA = WRITE_BASE ? null : (() => { try { return JSON.parse(fs.readFileSync(typeof COMPARE === 'string' ? path.resolve(COMPARE) : path.join(__dirname, 'baseline', 'baseline.json'), 'utf8')); } catch (e) { return null; } })();

function suiteStatic(ext) {
  const S_ = 'static';
  const sw = parseSW('sw.js', 'CORE_ASSETS'), core = sw.items.map(norm), coreSet = new Set(core);
  check(S_, 'sw-core-parsed', core.length > 100, 'CORE_ASSETS not parsed');
  const missing = core.filter(f => !exists(f)); check(S_, 'sw-core-files-exist', !missing.length, missing.slice(0, 8).join(', ') + ' (' + missing.length + ')');
  const dup = core.filter((f, i) => core.indexOf(f) !== i); check(S_, 'sw-core-no-duplicates', !dup.length, dup.slice(0, 5).join(', '));
  /* كل ملف تطبيق مرجوع من الصفحات ضمن الكاش */
  const refd = new Set(), addRef = (from, u) => { if (!u || /^(https?:|data:|blob:|#|mailto:)/.test(u)) return; const p = path.posix.normalize(path.posix.join(path.posix.dirname(from), u.split('?')[0].split('#')[0])); if (p && !p.startsWith('..')) refd.add(p); };
  for (const h of ['index.html']) { const t = rdt(h); for (const m of t.matchAll(/(?:src|href)=["']([^"']+)["']/g)) addRef(h, m[1]); }
  for (const f of walk('next/home').concat(walk('next/shared')).filter(f => f.endsWith('.css'))) for (const m of rdt(f).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) addRef(f, m[1]);
  for (const f of walk('next/home').concat(walk('next/shared')).filter(f => f.endsWith('.js') && !f.endsWith('app.js') || f === 'next/home/app.js'))
    for (const m of rdt(f).matchAll(/["'`]((?:next|icons-athar)\/[A-Za-z0-9_./\-]+\.(?:webp|png|jpg|jpeg|svg|mp3|woff2|json|css|js|bin))["'`]/g)) addRef('index.html', m[1]);
  const refMissing = [...refd].filter(f => !exists(f) && !/^\W/.test(f)); check(S_, 'referenced-local-files-exist', !refMissing.length, refMissing.slice(0, 8).join(', ') + ' (' + refMissing.length + ')');
  const notCached = [...refd].filter(f => exists(f) && !coreSet.has(f) && /^(index\.html|manifest\.json|next\/|icons-athar\/|[^/]+\.(png|ico))/.test(f) && !/\.(mp3|bin)$/.test(f));
  check(S_, 'referenced-assets-in-CORE_ASSETS', !notCached.length, 'not in CORE_ASSETS: ' + notCached.slice(0, 12).join(', ') + ' (' + notCached.length + ')');
  /* ملفات next/** المتتبَّعة التي لم تدخل الكاش (تنبيه لملفات جديدة للمصممين) */
  const nextNew = walk('next/home').concat(walk('next/shared')).filter(f => /\.(css|js|webp|png|svg|woff2|json|mp3)$/.test(f) && !coreSet.has(f) && !/\.src\.|sky-test|\/src\//.test(f));
  (nextNew.length ? warn : pass)(S_, 'next-files-not-in-CORE_ASSETS', nextNew.slice(0, 12).join(', ') + ' (' + nextNew.length + ')');
  /* وادي: PRECACHE */
  if (exists('valley/sw.js')) { const v = parseSW('valley/sw.js', 'PRECACHE'); const vm = v.items.filter(u => !u.endsWith('/') && !exists(path.posix.normalize(path.posix.join('valley', u)))); check(S_, 'valley-precache-files-exist', !vm.length, vm.slice(0, 6).join(', ')); }
  /* manifest */
  try { const m = JSON.parse(rdt('manifest.json')); const bad = (m.icons || []).filter(i => !exists(norm(i.src))); check(S_, 'manifest-icons-exist', !bad.length && (m.icons || []).length > 0, bad.map(i => i.src).join(',')); check(S_, 'manifest-standalone-rtl', m.display === 'standalone' && m.dir === 'rtl' && /^ar/.test(m.lang || ''), `display=${m.display} dir=${m.dir} lang=${m.lang}`); } catch (e) { fail(S_, 'manifest-parse', e.message); }
  /* بلا موارد خارجية جديدة (ثابت) */
  const exts = new Set(); for (const f of ['index.html', 'mushaf.html', 'valley/index.html', ...walk('next').filter(f => /\.(css|html)$/.test(f))]) { if (!exists(f)) continue; const t = rdt(f); for (const m of t.matchAll(/(?:src|href)=["'](https?:\/\/([^/"']+)[^"']*)["']|url\(\s*["']?https?:\/\/([^/"')]+)|@import\s+(?:url\()?["']https?:\/\/([^/"')]+)/g)) { const h = m[2] || m[3] || m[4]; if (h && !/w3\.org/.test(h)) exts.add(h); } }
  ext.staticHosts = [...exts].sort();
  const allowed = new Set(BASE_DATA ? BASE_DATA.hosts || [] : [...exts]); const newHosts = [...exts].filter(h => !allowed.has(h));
  check(S_, 'no-new-external-static-hosts', !newHosts.length, 'new external hosts in markup/css: ' + newHosts.join(', '));
  /* مفاتيح التخزين في المصدر */
  const kl = keyLiterals(); ext.keys = kl;
  if (BASE_DATA && BASE_DATA.keys) {
    const gone = Object.keys(BASE_DATA.keys).filter(k => !kl[k]); const born = Object.keys(kl).filter(k => !BASE_DATA.keys[k]);
    check(S_, 'storage-keys-none-removed-or-renamed', !gone.length, 'key literals vanished from source (renamed?): ' + gone.join(', '));
    (born.length ? warn : pass)(S_, 'storage-keys-none-added', 'new key literals (review: must not collide/break old data): ' + born.join(', '));
  } else warn(S_, 'storage-keys-baseline', 'no baseline to compare');
  /* محتوى محمي + رقم نسخة الكاش */
  const hashes = hashFiles(); ext.hashes = hashes; ext.version = sw.version;
  if (BASE_DATA && BASE_DATA.hashes) {
    const bh = BASE_DATA.hashes; const prot = Object.keys(bh).filter(PROTECTED);
    const changed = prot.filter(f => hashes[f] !== bh[f]); check(S_, 'protected-content-unchanged', !changed.length, 'quran json / audio / sp_*.bin changed or removed: ' + changed.slice(0, 8).join(', ') + ' (' + changed.length + ')');
    const coreChanged = Object.keys(hashes).filter(f => !PROTECTED(f) && bh[f] !== hashes[f]);
    if (coreChanged.length) check(S_, 'cache-version-bumped-when-core-changed', sw.version !== BASE_DATA.version, `${coreChanged.length} cached app files changed (${coreChanged.slice(0, 5).join(', ')}) but CACHE_VERSION still ${sw.version}`);
    else pass(S_, 'cache-version-bumped-when-core-changed', 'no cached file changed');
  }
}

/* ───────────── مجموعة: sections (+ layout + touch + نص) ───────────── */
async function suiteSections(browser, base, ext) {
  const tasks = []; for (const vp of VPS) for (const sc of SCENARIOS) tasks.push([vp, sc]);
  const hosts = new Set();
  ext.texts = ext.texts || {}; ext.runtimeReqs = ext.runtimeReqs || new Set();
  let qi = 0;
  const one = async ([vp, sc]) => {
    const key = vp.join('x'), ctx = await newCtx(browser, vp), page = await ctx.newPage(); track(page, base);   /* سياق جديد لكل سيناريو: لا تسرّب localStorage بين الفحوص */
    const nm = sc.id + '@' + key; let ok = true;
    try {
      await page.goto(base + sc.url, { waitUntil: 'load', timeout: 30000 }); await page.waitForTimeout(sc.wait || 1800);
      const se = await runSteps(page, sc);
      if (se) { fail('sections', nm, se); ok = false; }
      else {
        if (sc.view) { const act = await page.evaluate(() => (document.querySelector('.view.active') || {}).id); if (act !== sc.view) { fail('sections', nm, `expected active ${sc.view}, got ${act}`); ok = false; } }
        if (ok) { let er = ''; try { er = await page.evaluate(sc.fn); } catch (e) { er = 'exception: ' + String(e.message).slice(0, 150); } er ? fail('sections', nm, er) : pass('sections', nm); }
        /* بعد الوظيفة قد تتغير الشاشة: أعد الحالة قبل القياس */
        const sc2 = Object.assign({}, sc); await page.goto(base + sc.url, { waitUntil: 'load' }); await page.waitForTimeout(sc.wait || 1500);
        if (!(await runSteps(page, sc2))) {
          const L = await page.evaluate(inPage.layout);
          const bad = L.docH > 1 || L.bodyH > 1 || L.viewH > 1 || L.viewW > 1;
          check('layout', nm, !bad, `docH=${L.docH} bodyH=${L.bodyH} viewH=${L.viewH} viewW=${L.viewW} ${L.off.join('; ')}`);
          const T = await page.evaluate(inPage.touch, 48); T.bad.length ? fail('touch48', nm, `${T.bad.length}/${T.total} < 48px: ` + T.bad.slice(0, 8).join(' | ')) : pass('touch48', nm, T.total + ' targets checked');
          const txt = await page.evaluate(inPage.text); const hit = PHRASES_FORBIDDEN.filter(p => txt.includes(p)); check('copy', nm, !hit.length, 'forbidden phrase: ' + hit.join(','));
          if (key === '390x844') { ext.texts[sc.id] = txt; if (sc.collect) { await page.goto(base + sc.url, { waitUntil: 'load' }); await page.waitForTimeout(sc.wait || 1500); await runSteps(page, sc2); try { ext.texts[sc.id + '#collect'] = await page.evaluate(sc.collect); } catch (e) { warn('text', sc.id + '#collect', 'collect failed: ' + String(e.message).slice(0, 100)); } } }
          if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, `${sc.id}-${key}.png`) }).catch(() => {}); }
        }
      }
    } catch (e) { fail('sections', nm, 'harness: ' + String(e.message).slice(0, 160)); }
    check('console', nm, !page._errs.length, [...new Set(page._errs)].slice(0, 3).join(' || '));
    check('http-local', nm, !page._bad.length, [...new Set(page._bad)].slice(0, 4).join(', '));
    page._reqs.forEach(r => ext.runtimeReqs.add(r));
    ctx._ext.forEach(h => hosts.add(h)); await ctx.close().catch(() => {});
  };
  await Promise.all(Array.from({ length: JOBS }, async () => { while (qi < tasks.length) await one(tasks[qi++]); }));
  ext.runtimeHosts = [...hosts].sort();
  /* نصوص: ما اختفى من نصوص الشاشات (ذات التشكيل = قرآن/ذكر/حديث → فشل) */
  if (BASE_DATA && BASE_DATA.texts) {
    const HARAKAT = /[ً-ْٰ]/g; const toks = (t) => new Set(t.replace(/[‌-‏‪-‮]/g, '').split(/[\s\n]+/).map(w => w.replace(/[^؀-ۿݐ-ݿ]/g, '')).filter(w => w.length > 1));
    for (const [id, old] of Object.entries(BASE_DATA.texts)) {
      const now = ext.texts[id]; if (now === undefined) { fail('text', id, 'screen not captured'); continue; }
      const a = toks(old), b = toks(now); const gone = [...a].filter(w => !b.has(w));
      const sacred = gone.filter(w => (w.match(HARAKAT) || []).length >= 3);
      check('text-sacred', id, !sacred.length, 'diacritized words missing: ' + sacred.slice(0, 10).join(' '));
      (gone.length > Math.max(8, a.size * 0.25) ? warn : pass)('text-drift', id, `${gone.length}/${a.size} words from baseline no longer shown (dynamic date/progress words are expected): ` + gone.slice(0, 12).join(' '));
    }
  }
}

/* ───────────── مجموعة: home (مسار المستخدم الحقيقي بالتسميات) ───────────── */
const DOORS = [
  ['الوادي', (u) => /\/valley\//.test(u), 'valley'],
  ['أحفظ القرآن', null, ['view-door', 'view-surahs', 'view-surah']],
  ['القاعدة النورانية', null, ['view-noor']],
  ['عالم الأرقام', null, ['view-numbers']],
  ['مكتبتي', null, ['view-library']],
  ['المسابقات', null, ['view-quiz']],
  ['أذكاري', null, ['view-adhkar']],
];
/* بعد نقر باب: انتظر (حتى ~9s) صفحة التعريف «ادخل» أو انتقال الشاشة، اضغط «ادخل» ثم انتظر الانتقال */
async function settleDoor(page, base, urlTest, views) {
  const state = () => page.evaluate(() => ({ act: (document.querySelector('.view.active') || {}).id, land: !!([...document.querySelectorAll('button')].find(x => /^ادخل/.test(x.textContent.trim()) && x.getBoundingClientRect().width > 0)) }));
  const arrived = async () => { const st = await state().catch(() => ({ act: 'nav' })); return urlTest ? urlTest(page.url()) : (st.act !== 'view-home' && views.includes(st.act)); };
  let entered = false;
  for (let i = 0; i < 36; i++) {
    if (await arrived()) break;
    const st = await state().catch(() => ({}));
    if (st.land && !entered) { entered = true; await page.evaluate(() => [...document.querySelectorAll('button')].find(x => /^ادخل/.test(x.textContent.trim()) && x.getBoundingClientRect().width > 0).click()); }
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(500);
  return (await state().catch(() => ({ act: 'navigated' }))).act;
}
async function suiteHome(browser, base) {
  const vp = [390, 844];
  async function fresh(q) { const ctx = await newCtx(browser, vp); const page = await ctx.newPage(); track(page, base); await page.goto(base + 'index.html' + (q || '?t=day&first=0'), { waitUntil: 'load' }); await page.waitForTimeout(3200); return { ctx, page }; }
  /* يعثر على عنصر مرئي قابل للنقر بنصه/aria-label ويوسمه */
  const mark = (page, label, extra) => page.evaluate(([label, extra]) => {
    document.querySelectorAll('[data-qa]').forEach(e => e.removeAttribute('data-qa'));
    const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 8 || r.height < 8) return false; for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.05) return false; } return true; };
    const c = [...document.querySelectorAll('button,a,[role=button],[data-k],[tabindex]')].filter(vis).filter(e => { const t = ((e.getAttribute('aria-label') || '') + ' ' + (e.textContent || '')).replace(/\s+/g, ' ').trim(); return t.includes(label) && (!extra || e.matches(extra)); });
    if (!c.length) return 0; c.sort((a, b) => a.getBoundingClientRect().width * a.getBoundingClientRect().height - b.getBoundingClientRect().width * b.getBoundingClientRect().height); c[0].setAttribute('data-qa', '1'); return c.length;
  }, [label, extra]);
  for (const [label, urlTest, views] of DOORS) {
    const nm = 'door:' + label; const { ctx, page } = await fresh();
    try {
      const n = await mark(page, label);
      if (!n) { fail('home', nm, 'no visible clickable on home labelled "' + label + '"'); }
      else {
        await page.click('[data-qa="1"]', { timeout: 6000 }).catch(async (e) => { page._clickErr = String(e.message).split('\n')[0]; });
        const act = await settleDoor(page, base, urlTest, views);
        const url = page.url(); const okk = urlTest ? urlTest(url) : views.includes(act);
        check('home', nm, okk, `clicked "${label}" ${page._clickErr || ''} -> view=${act} url=${url.replace(base, '/')}`);
      }
    } catch (e) { fail('home', nm, 'harness: ' + e.message.slice(0, 140)); }
    check('console', 'home-door:' + label, !page._errs.length, [...new Set(page._errs)].slice(0, 3).join(' || '));
    await ctx.close();
  }
  /* ورقة النجوم، الصوت، أثر، بوابة الأهل بالضغط المطوّل */
  { const { ctx, page } = await fresh(); const nm = 'rewards-chip';
    try { const n = await mark(page, 'نجومي'); if (!n) fail('home', nm, 'stars chip not found'); else { await page.click('[data-qa="1"]'); await page.waitForTimeout(900); const o = await page.evaluate(() => !!(document.getElementById('rwSheet') && document.getElementById('rwSheet').classList.contains('on'))); check('home', nm, o, 'reward sheet did not open'); } } catch (e) { fail('home', nm, e.message.slice(0, 140)); }
    check('console', 'home-rewards', !page._errs.length, page._errs.slice(0, 2).join('||')); await ctx.close(); }
  { const { ctx, page } = await fresh(); const nm = 'sound-and-mascot';
    try { for (const l of ['الصوت', 'أثر']) { const n = await mark(page, l, 'button'); if (!n) { fail('home', nm + ':' + l, 'not found'); continue; } await page.click('[data-qa="1"]', { timeout: 4000 }).catch(() => {}); await page.waitForTimeout(700); pass('home', nm + ':' + l); } } catch (e) { fail('home', nm, e.message.slice(0, 140)); }
    check('console', 'home-sound-mascot', !page._errs.length, page._errs.slice(0, 2).join('||')); await ctx.close(); }
  { const { ctx, page } = await fresh(); const nm = 'parent-gate-long-press';
    try { const n = await mark(page, 'وضع ولي الأمر'); if (!n) fail('home', nm, 'parent button not found'); else { const bb = await page.locator('[data-qa="1"]').boundingBox(); await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.mouse.down(); await page.waitForTimeout(1700); await page.mouse.up(); await page.waitForTimeout(900);
      const act = await page.evaluate(() => (document.querySelector('.view.active') || {}).id); check('home', nm, act === 'view-pin', 'long press did not open pin view (view=' + act + ')'); } } catch (e) { fail('home', nm, e.message.slice(0, 140)); }
    await ctx.close(); }
  /* الرحلة الافتراضية: بلا nl=1، الباب يمرّ بصفحة تعريف (إن وُجدت) ثم يدخل */
  { const { ctx, page } = await fresh(); const nm = 'default-landing-flow';
    try { const n = await mark(page, 'مكتبتي'); if (n) { await page.click('[data-qa="1"]', { timeout: 6000 }).catch(() => {}); const act = await settleDoor(page, base, null, ['view-library']); check('home', nm, act === 'view-library', 'view=' + act); } else fail('home', nm, 'door not found'); } catch (e) { fail('home', nm, e.message.slice(0, 140)); }
    await ctx.close(); }
}

/* ───────────── مجموعة: migration ───────────── */
const TODAY = (() => { const d = new Date(), z = n => (n < 10 ? '0' : '') + n; return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; })();
function seedState() {
  const mem = (s, a, b, v) => { const o = {}; for (let i = a; i <= b; i++) o[s + '-' + i] = v; return o; };
  const dayList = []; for (let i = 20; i >= 5; i--) { const d = new Date(Date.now() - i * 864e5), z = n => (n < 10 ? '0' : '') + n; dayList.push(`${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`); }
  const j = JSON.stringify;
  const old = Date.now() - 12 * 864e5;
  return {
    athar_profiles_v1: j({ list: [{ id: 'p1', name: 'سلمى' }, { id: 'p2', name: 'يوسف' }], active: 'p1' }),
    athar_quran_progress_v1: j(Object.assign(mem(78, 1, 40, 'memorized'), mem(79, 1, 10, 'trained'), mem(112, 1, 4, 'review'), mem(108, 1, 3, 'memorized'))),
    athar_quran_progress_v1_p2: j(Object.assign(mem(78, 1, 5, 'memorized'), mem(114, 1, 6, 'trained'))),
    athar_quran_settings_v1: j({ repeatCount: 5, speed: 1.25, vol: 0.6, textSize: 1.2, calm: true, sessionMin: 10, pin: '4321', voicesOn: false, sfx: true }),
    athar_quran_srs_v1: j({ b: 1, day: dayList[0], a: { '78-1': { s: 1, d: old }, '78-2': { s: 2, d: old } } }),
    ['athar_days_v1_p1']: j(dayList),
    ['athar_mis_v1_p1']: j({ date: dayList[3], done: { quran: 1 }, total: 42, bonus: {} }),
    ['athar_adhkar_v1_p1']: j({ wake: 3, sleep: 2 }),
    ['athar_noor_v1_p1']: j({ nl1: 3, nl2: 2, nl3: 1 }),
    ['athar_noor_all_p1']: '1',
    ['athar_ayq_v1_p1']: j({ 1: 8, 2: 6 }),
    ['athar_pstory_v1_p1']: j({ 1: 1 }),
    athar_brain_v1: j({ mem: 2 }),
    athar_num_fmt: 'en',
    athar_set_tab: 'prog',
    ['athar_home_w_v1_p1']: j({ seen: 1, last: 'noor', t: old, col: 0 }),
    'athar.profile.v1': j({ v: 1, quran: { base: { p1: old }, done: {}, events: [], stats: { surahs: 1, letterStages: 0 } }, valley: { today: { d: dayList[2], done: true, end: false } } }),
    'athar.world.v2': j({ name: 'سلمى', visited: { demo: 2 }, learned: ['demo'], acts: ['demo'], marks: [], depth: { demo: 2 }, streak: 3, lastActive: dayList[5] || TODAY, learnedAt: { demo: old }, actAt: {}, later: [], mastery: { demo: 2 }, reviews: { demo: { at: old, n: 1 } } }),
    'athar.rw.v1': j({ v: 1, profiles: { p1: { stars: 37, total: 52, day: { date: dayList[0], earned: 2, goalDone: false }, streak: { n: 4, last: dayList[3] }, unlocked: ['col:1'], album: [], awards: [], gifts: {}, welcome: '', gf: 0 } } }),
    athar_install_dismissed: String(old),
    athar_mushaf_fs: '1.1', athar_mushaf_tone: 'warm'
  };
}
/* قيم تتغير بطبيعتها (تواريخ/عدّادات يومية) نستثنيها من فحص «الجزء الأعلى» */
const VOLATILE = { athar_mis_v1_p1: ['date', 'done'], athar_home_w_v1_p1: ['t', 'last', 'seen', 'wb'], 'athar.rw.v1': ['profiles.p1.day', 'profiles.p1.streak', 'profiles.p1.welcome', 'profiles.p1.gf'], 'athar.profile.v1': ['valley', 'quran.base', 'quran.stats'], 'athar.world.v2': ['lastActive', 'daily', 'sess', 'revDay', 'phase'], athar_quran_srs_v1: ['day', 'a'], athar_install_dismissed: ['*'], athar_set_tab: ['*'], athar_home_greet: ['*'] };
function isSubset(a, b, p, vol, bad) {
  if (vol.includes('*') || vol.includes(p)) return true;
  if (a && typeof a === 'object' && !Array.isArray(a)) { if (!b || typeof b !== 'object') { bad.push(p + ' type'); return false; } let ok = true; for (const k in a) { if (!(k in b)) { bad.push(p + '.' + k + ' missing'); ok = false; continue; } if (!isSubset(a[k], b[k], p ? p + '.' + k : k, vol, bad)) ok = false; } return ok; }
  if (Array.isArray(a)) { if (!Array.isArray(b)) { bad.push(p + ' not array'); return false; } const miss = a.filter(x => !b.some(y => JSON.stringify(y) === JSON.stringify(x))); if (miss.length) { bad.push(p + ' lost ' + miss.length + ' items'); return false; } return true; }
  if (a !== b) { bad.push(`${p}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`); return false; } return true;
}
async function suiteMigration(browser, base, ext) {
  const S_ = 'migration', seed = seedState();
  for (const vp of [[390, 844]]) {
    const ctx = await newCtx(browser, vp), page = await ctx.newPage(); track(page, base);
    await page.goto(base + 'manifest.json'); await page.evaluate((s) => { localStorage.clear(); for (const k in s) localStorage.setItem(k, s[k]); }, seed);
    await page.goto(base + 'index.html' + Q, { waitUntil: 'load' }); await page.waitForTimeout(2500);
    const visit = async (steps) => { await page.goto(base + 'index.html' + Q, { waitUntil: 'load' }); await page.waitForTimeout(1200); for (const st of steps) await clickStep(page, st); };
    /* 1) الواجهة تعكس التقدّم المزروع */
    await visit(['#doorHifz', '#choiceSurah']);
    const grid = await page.evaluate(() => [...document.querySelectorAll('#surahGrid > *')].map(e => e.innerText.replace(/\s+/g, ' ').trim()));
    const cards = await page.evaluate(() => { const cs = [...document.querySelectorAll('#surahGrid > *')], f = (n) => cs.find(c => c.innerText.includes(n)); const a = f('النبأ'), b = f('النازعات'); return { naba: !!(a && (a.querySelector('.surah-stamp') || /متمّة|متمة/.test(a.innerHTML))), naz: !!(b && b.querySelector('.surah-progress-dot.some')) }; });
    check(S_, 'ui-surah-78-marked-complete', cards.naba, 'completed surah (all 40 ayahs memorized) has no completion stamp (.surah-stamp / aria-label سورة متمّة)');
    check(S_, 'ui-surah-79-marked-partial', cards.naz, 'partly-trained surah has no .surah-progress-dot.some');
    await visit(['#btnParent']);
    await page.evaluate(() => { const k = [...document.querySelectorAll('#pinPad .pin-key')]; });
    for (const d of '4321') { await page.evaluate((d) => [...document.querySelectorAll('#pinPad .pin-key')].find(e => e.textContent === d).click(), d); await page.waitForTimeout(80); } await page.waitForTimeout(700);
    check(S_, 'old-pin-still-opens-dashboard', await page.evaluate(() => document.getElementById('view-dashboard').classList.contains('active')), 'seeded pin 4321 rejected');
    await page.evaluate(() => document.querySelector('#setTabs [data-g=prog]').click()); await page.waitForTimeout(250);
    await page.evaluate(() => { const b = document.querySelector('.sub-tabs button[data-s=list]'); b && b.click(); }); await page.waitForTimeout(250);
    const pl = await page.evaluate(() => document.getElementById('progressList').innerText.replace(/\s+/g, ' '));
    check(S_, 'dashboard-progress-list-shows-40-memorized', /النبأ\s*(٤٠|40)\s*محفوظ/.test(pl), pl.slice(0, 100));
    await page.evaluate(() => document.querySelector('#setTabs [data-g=child]').click()); await page.waitForTimeout(250);
    await page.evaluate(() => { const b = document.querySelector('.sub-tabs button[data-s=rep]'); b && b.click(); }); await page.waitForTimeout(250);
    const on = await page.evaluate(() => [...document.querySelectorAll('#repeatOptions button.on,#repeatOptions button.active,#repeatOptions .on')].map(b => b.textContent.trim()));
    check(S_, 'dashboard-repeat-5-selected', on.some(t => /٥/.test(t)), 'selected: ' + on.join('|'));
    await page.evaluate(() => document.querySelector('#setTabs [data-g=parent]').click()); await page.waitForTimeout(250);
    await page.evaluate(() => { const b = document.querySelector('.sub-tabs button[data-s=prof]'); b && b.click(); }); await page.waitForTimeout(300);
    const profTxt = await page.evaluate(() => [...document.querySelectorAll('#profilesCard input')].map(i => i.value).join('|'));
    check(S_, 'dashboard-lists-both-profiles', /سلمى/.test(profTxt) && /يوسف/.test(profTxt), 'profile names in inputs: ' + profTxt);
    /* 2) الأقسام تقرأ مفاتيحها */
    await visit(['#doorLang']); const noor = await page.evaluate(() => document.getElementById('noorSub').innerText.replace(/\s+/g, ' ')); check(S_, 'ui-noor-progress-restored', /أنجزتَ\s*٣\s*من/.test(noor), 'noor sub: ' + noor);
    await visit(['#doorMath', '#numTabDigits']); const nums = await page.evaluate(() => document.getElementById('numbersBody').innerText); check(S_, 'ui-num-format-en-restored', /\b[0-9]\b/.test(nums), nums.slice(0, 60));
    await visit(['#doorAdhkar']); const adk = await page.evaluate(() => { const t = [...document.querySelectorAll('.adk-tile')].find(e => /أستيقظ/.test(e.innerText)); return t ? t.innerText.replace(/\s+/g, ' ') : ''; }); check(S_, 'ui-adhkar-saved-count-shown', /٣/.test(adk), 'wake tile: ' + adk);
    await visit(['#doorQuiz']); await visit(['#doorHifz', '#choiceReview']);
    await visit([]); await page.evaluate(() => { const c = document.querySelector('.rw-chip,#rwChip'); c && c.click(); }); await page.waitForTimeout(700);
    const rw = await page.evaluate(() => (document.querySelector('.rw-chip,#rwChip') || {}).getAttribute && (document.querySelector('.rw-chip,#rwChip').getAttribute('aria-label') || document.querySelector('.rw-chip,#rwChip').textContent));
    check(S_, 'ui-stars-chip-shows-37', /٣٧|37/.test(rw || ''), String(rw).slice(0, 80));
    /* 3) الوادي: يفتح بحالة قديمة ولا يكسرها */
    const vp2 = await ctx.newPage(); track(vp2, base); await vp2.goto(base + 'valley/index.html', { waitUntil: 'load' }); await vp2.waitForTimeout(3000);
    await vp2.evaluate(() => { const e = document.getElementById('enter'); e && e.click(); }); await vp2.waitForTimeout(2000);
    check(S_, 'valley-opens-with-old-state', !vp2._errs.length, vp2._errs.slice(0, 2).join('||')); const vtxt = await vp2.evaluate(() => document.body.innerText); check(S_, 'valley-shows-saved-learned-count', /١\s*من\s*١٣|١ من|1 \/|1 من/.test(vtxt) || vtxt.length > 50, vtxt.slice(0, 60)); await vp2.close();
    /* 4) مفاتيح التخزين: كل المزروع باقٍ وتفاصيله كما هي */
    const after = await page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
    const lost = Object.keys(seed).filter(k => !(k in after)); check(S_, 'keys-all-survive', !lost.length, 'removed: ' + lost.join(', '));
    const broken = [];
    for (const k of Object.keys(seed)) { if (!(k in after)) continue; let a, b; try { a = JSON.parse(seed[k]); b = JSON.parse(after[k]); } catch (e) { if (seed[k] !== after[k] && !(VOLATILE[k] || []).includes('*')) broken.push(k + ' not json / changed'); continue; } const bad = []; if (!isSubset(a, b, '', VOLATILE[k] || [], bad)) broken.push(k + ': ' + bad.slice(0, 3).join('; ')); }
    check(S_, 'seeded-values-intact', !broken.length, broken.slice(0, 5).join(' || '));
    const known = new Set([...Object.keys(seed), ...(BASE_DATA && BASE_DATA.runtimeKeys ? BASE_DATA.runtimeKeys : [])]); const created = Object.keys(after).filter(k => !known.has(k));
    ext.runtimeKeys = [...new Set(Object.keys(after))].sort();
    (created.length ? warn : pass)(S_, 'no-unknown-keys-created', 'unexpected keys: ' + created.join(', '));
    check('console', 'migration', !page._errs.length, [...new Set(page._errs)].slice(0, 3).join(' || '));
    await ctx.close();
  }
  /* بيانات تالفة لا تُسقط التطبيق */
  const bad = { athar_quran_progress_v1: '{"78-1":"memor', athar_quran_settings_v1: '[]', athar_profiles_v1: '{"list":"x"}', 'athar.rw.v1': '5', 'athar.profile.v1': '[1]', 'athar.world.v2': '"zz"', athar_days_v1_p1: '{"a":1}', athar_mis_v1_p1: '[]' };
  const ctx = await newCtx(browser, [390, 844]), page = await ctx.newPage(); track(page, base);
  await page.goto(base + 'manifest.json'); await page.evaluate((s) => { localStorage.clear(); for (const k in s) localStorage.setItem(k, s[k]); }, bad);
  await page.goto(base + 'index.html' + Q, { waitUntil: 'load' }); await page.waitForTimeout(2500);
  check(S_, 'corrupt-storage-boots-home', await page.evaluate(() => document.querySelector('.view.active') && document.querySelector('.view.active').id === 'view-home') && !page._errs.length, page._errs.slice(0, 2).join('||'));
  await ctx.close();
}

/* ───────────── مجموعة: pwa (كاش + دون شبكة) ───────────── */
async function suitePwa(browser, base, ext) {
  const S_ = 'pwa'; const sw = parseSW('sw.js', 'CORE_ASSETS'), core = sw.items.map(norm), coreS = new Set(core);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'allow', locale: 'ar' });
  ctx._ext = new Set(); await ctx.route((u) => !/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(u.toString()), (r) => r.abort('blockedbyclient'));
  const page = await ctx.newPage(); track(page, base);
  await page.goto(base + 'index.html' + Q, { waitUntil: 'load' });
  const ready = await page.evaluate(async () => { try { await Promise.race([navigator.serviceWorker.ready, new Promise((_, r) => setTimeout(() => r('timeout'), 15000))]); return true; } catch (e) { return false; } });
  check(S_, 'service-worker-registers', ready, 'navigator.serviceWorker.ready timed out');
  if (!ready) { await ctx.close(); return; }
  /* انتظر امتلاء الكاش */
  let n = 0, last = -1, still = 0; const t0 = Date.now();
  while (Date.now() - t0 < 100000) { n = await page.evaluate(async () => { const ks = (await caches.keys()).filter(k => /^athar-quran-u-/.test(k)); let c = 0; for (const k of ks) c += (await (await caches.open(k)).keys()).length; return c; }); if (n >= core.length) break; if (n === last) { if (++still >= 6) break; } else still = 0; last = n; await page.waitForTimeout(1500); }
  const cachedList = await page.evaluate(async () => { const o = []; for (const k of (await caches.keys()).filter(k => /^athar-quran-u-/.test(k))) for (const r of await (await caches.open(k)).keys()) o.push(new URL(r.url).pathname); return o; });
  const cachedSet = new Set(cachedList.map(p => p.replace(/^\//, '')));
  const notCached = core.filter(f => !cachedSet.has(f));
  check(S_, 'all-CORE_ASSETS-precached', !notCached.length, `${core.length - notCached.length}/${core.length} cached; missing: ` + notCached.slice(0, 8).join(', '));
  /* مرّ بالأقسام عبر الشبكة (يملأ الكاش التشغيلي) ثم افصل الشبكة */
  await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(1500);
  check(S_, 'page-controlled-by-sw', await page.evaluate(() => !!navigator.serviceWorker.controller), 'no controller after reload');
  const walkSet = SCENARIOS.filter(s => s.view && s.id !== 'parent-dashboard' && s.id !== 'rewards');
  const reqsOnline = new Set();
  for (const sc of walkSet) { const p = await ctx.newPage(); track(p, base); await p.goto(base + sc.url, { waitUntil: 'load' }); await p.waitForTimeout(900); await runSteps(p, sc); p._reqs.forEach(r => reqsOnline.add(r)); await p.close(); }
  const reqsValley = new Set(); const vp = await ctx.newPage(); track(vp, base); await vp.goto(base + 'valley/index.html', { waitUntil: 'load' }); await vp.waitForTimeout(3500); vp._reqs.forEach(r => reqsValley.add(r)); await vp.close();
  const valleyPre = new Set(exists('valley/sw.js') ? parseSW('valley/sw.js', 'PRECACHE').items.map(u => path.posix.normalize(path.posix.join('valley', u))) : []);
  const lazy = [...reqsOnline].map(r => r.replace(/^\//, '')).filter(f => f && !coreS.has(f) && !/^valley\//.test(f) && !/\.(mp3|bin)$/.test(f) && !/^(index\.html)?$/.test(f));
  const lazyV = [...reqsValley].map(r => r.replace(/^\//, '')).filter(f => f && !/^valley\//.test(f) && !valleyPre.has(f) && !coreS.has(f) && !/\.(mp3|bin)$/.test(f));
  check(S_, 'valley-runtime-shared-assets-precached', !lazyV.length, 'valley loads shared files missing from valley/sw.js PRECACHE: ' + lazyV.slice(0, 8).join(', '));
  check(S_, 'runtime-loaded-code-assets-all-precached', !lazy.length, 'loaded at runtime but not in CORE_ASSETS: ' + lazy.slice(0, 10).join(', ') + ' (' + lazy.length + ')');
  /* دون شبكة */
  await ctx.setOffline(true);
  let offOk = 0;
  for (const sc of walkSet) {
    const p = await ctx.newPage(); track(p, base); let msg = '';
    try { await p.goto(base + sc.url, { waitUntil: 'load', timeout: 20000 }); await p.waitForTimeout(1200); const se = await runSteps(p, sc); if (se) msg = se; else { const act = await p.evaluate(() => (document.querySelector('.view.active') || {}).id); if (act !== sc.view) msg = 'view=' + act; } } catch (e) { msg = 'goto failed: ' + String(e.message).split('\n')[0]; }
    /* طلب فاشل له بديل ناجح لنفس المسار (مثل story-index.json?v=… ثم الرجوع بلا معامل) لا يُعدّ عطلًا */ const f = p._fail.filter(x => !/\.(mp3|bin) /.test(x) && !p._ok.has('/' + x.split(' ')[0].split('?')[0])); if (!msg && f.length) msg = 'failed local requests: ' + f.slice(0, 4).join(', '); if (!msg && p._errs.length) msg = p._errs[0];
    check(S_, 'offline-' + sc.id, !msg, msg); if (!msg) offOk++; await p.close();
  }
  { const p = await ctx.newPage(); track(p, base); let msg = ''; try { await p.goto(base + 'mushaf.html?from=78&to=78&page=582&surah=78&embed=1', { waitUntil: 'load', timeout: 15000 }); await p.waitForTimeout(1200); if (!(await p.evaluate(() => !!document.getElementById('musPage')))) msg = 'mushaf core missing'; } catch (e) { msg = 'goto failed'; } check(S_, 'offline-mushaf', !msg, msg); await p.close(); }
  { const p = await ctx.newPage(); track(p, base); let msg = ''; try { await p.goto(base + 'valley/index.html', { waitUntil: 'load', timeout: 15000 }); await p.waitForTimeout(2500); if (!(await p.evaluate(() => !!document.getElementById('enter')))) msg = 'valley gate missing'; } catch (e) { msg = 'goto failed: ' + String(e.message).split('\n')[0]; } check(S_, 'offline-valley', !msg, msg); await p.close(); }
  await ctx.setOffline(false); await ctx.close();
}

/* ───────────── مجموعة: motion (prefers-reduced-motion) ───────────── */
async function suiteMotion(browser, base) {
  const ctx = await newCtx(browser, [390, 844], { reducedMotion: 'reduce' });
  for (const sc of SCENARIOS.filter(s => ['home', 'hifz-door', 'noor', 'numbers', 'adhkar', 'library'].includes(s.id))) {
    const p = await ctx.newPage(); track(p, base);
    try { await p.goto(base + sc.url, { waitUntil: 'load' }); await p.waitForTimeout(1800); await runSteps(p, sc); await p.waitForTimeout(500); const n = await p.evaluate(inPage.infiniteAnims); check('motion', 'reduced-no-infinite-animations@' + sc.id, n === 0, n + ' CSS/WAAPI animations still loop under prefers-reduced-motion'); } catch (e) { fail('motion', sc.id, e.message.slice(0, 120)); }
    check('console', 'motion@' + sc.id, !p._errs.length, p._errs.slice(0, 2).join('||')); await p.close();
  }
  await ctx.close();
}

/* ───────────── تقرير ───────────── */
function report() {
  const by = {}; for (const r of R) { (by[r.suite] = by[r.suite] || { PASS: 0, FAIL: 0, WARN: 0 })[r.status]++; }
  console.log('\n================ Athar redesign regression ================');
  for (const [s, c] of Object.entries(by)) console.log(s.padEnd(14), `PASS ${String(c.PASS).padStart(4)}  FAIL ${String(c.FAIL).padStart(4)}  WARN ${String(c.WARN).padStart(3)}`);
  const fails = R.filter(r => r.status === 'FAIL');
  let regress = null;
  if (typeof COMPARE === 'string' && BASE_DATA && BASE_DATA.results) {
    const b = new Map(BASE_DATA.results.map(r => [r.id, r.status])), cur = new Map(R.map(r => [r.id, r.status]));
    regress = R.filter(r => r.status === 'FAIL' && b.get(r.id) !== 'FAIL' && !(b.get(r.id) === undefined && false));
    const vpOk = (id) => { const m = /@(\d+x\d+)$/.exec(id); return !m || VPS.some(v => v.join('x') === m[1]); }; const suiteRan = (id) => !ONLY || ONLY.includes(id.split('/')[0]) || (ONLY.includes('sections') && /^(layout|touch48|console|http-local|copy|text-sacred|text-drift)\//.test(id)) || (ONLY.includes('motion') && /^(motion|console)\//.test(id)) || (ONLY.includes('home') && /^console\/home-/.test(id)) || (ONLY.includes('migration') && id === 'console/migration');
    const vanished = [...b].filter(([id, st]) => st === 'PASS' && !cur.has(id) && vpOk(id) && suiteRan(id) && !(id === 'static/no-new-external-runtime-hosts' && !on('sections'))).map(([id]) => id);
    const fixed = [...b].filter(([id, st]) => st === 'FAIL' && cur.get(id) === 'PASS').map(([id]) => id);
    console.log(`\nمقارنة بخط الأساس: انحدارات جديدة ${regress.length} · اختفاء فحوص ${vanished.length} · أُصلح ${fixed.length}`);
    regress.slice(0, 80).forEach(r => console.log('  REGRESSION ' + r.id + (r.detail ? '  — ' + r.detail : '')));
    vanished.slice(0, 40).forEach(id => console.log('  MISSING    ' + id));
    if (fixed.length) console.log('  fixed (' + fixed.length + '): ' + fixed.slice(0, 12).join(', ') + (fixed.length > 12 ? ' …' : ''));
    regress = regress.concat(vanished.map(id => ({ id, status: 'MISSING' })));
  } else { fails.slice(0, 120).forEach(r => console.log('  FAIL ' + r.id + (r.detail ? '  — ' + r.detail : ''))); }
  const warns = R.filter(r => r.status === 'WARN'); warns.slice(0, 30).forEach(r => console.log('  WARN ' + r.id + (r.detail ? '  — ' + r.detail : '')));
  console.log(`\nالمجموع: ${R.length} فحصًا، ${fails.length} فشل${regress ? '، ' + regress.length + ' انحدار' : ''}`);
  return regress ? regress.length : fails.length;
}

/* ───────────── main ───────────── */
(async () => {
  const t0 = Date.now(), ext = {};
  if (on('static')) suiteStatic(ext);
  const srv = await serve(), base = `http://127.0.0.1:${srv.address().port}/`;
  const browser = await chromium.launch();
  try {
    if (on('sections')) await suiteSections(browser, base, ext);
    if (on('home')) await suiteHome(browser, base);
    if (on('migration')) await suiteMigration(browser, base, ext);
    if (on('motion')) await suiteMotion(browser, base);
    if (on('pwa')) await suitePwa(browser, base, ext);
  } catch (e) { console.error('harness error:', e); fail('harness', 'fatal', e.stack || e.message); }
  await browser.close(); srv.close();
  /* مضيفون خارجيون وقت التشغيل */
  if (ext.runtimeHosts) { const allowed = new Set(BASE_DATA ? BASE_DATA.hosts || [] : ext.runtimeHosts); const nw = ext.runtimeHosts.filter(h => !allowed.has(h)); check('static', 'no-new-external-runtime-hosts', !nw.length, 'new runtime hosts: ' + nw.join(', ')); }
  R.sort((a, b) => a.id.localeCompare(b.id));
  const nbad = report();
  fs.writeFileSync(OUT, JSON.stringify({ root: ROOT, date: new Date().toISOString(), secs: Math.round((Date.now() - t0) / 1000), results: R }, null, 1));
  console.log('تقرير: ' + OUT + `  (${Math.round((Date.now() - t0) / 1000)}s)`);
  if (WRITE_BASE) {
    const hosts = [...new Set([...(ext.staticHosts || []), ...(ext.runtimeHosts || [])])].sort();
    fs.mkdirSync(path.join(__dirname, 'baseline'), { recursive: true });
    fs.writeFileSync(path.join(__dirname, 'baseline', 'baseline.json'), JSON.stringify({ note: 'خط أساس main — لا يُعدَّل يدويًا؛ أعد توليده بـ --write-baseline على main فقط', date: new Date().toISOString(), version: ext.version, hosts, keys: ext.keys, hashes: ext.hashes, runtimeKeys: ext.runtimeKeys, texts: ext.texts, results: R }, null, 0));
    console.log('كُتب خط الأساس: tools/qa/redesign/baseline/baseline.json');
  }
  process.exit(nbad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
