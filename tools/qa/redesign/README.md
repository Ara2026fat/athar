# شبكة أمان إعادة تصميم «أثر»

سكربت واحد يتحقق من عدم الانحدار: `regress.js`. يشغّل خادمًا ثابتًا بنفسه (لا حاجة لـ `http.server`) وChromium عبر Playwright.
خط الأساس (نتائج `main` قبل إعادة التصميم) في `baseline/baseline.json`. الجرد الكامل للشاشات والمفاتيح في `inventory.md`.

## التشغيل

```bash
cd <جذر المستودع>
export NODE_PATH=$(npm root -g)

# 1) على النسخة المدمجة: قارن بخط الأساس (يفشل فقط عند انحدار جديد)
node tools/qa/redesign/regress.js --compare tools/qa/redesign/baseline/baseline.json

# 2) تشغيل مطلق بلا مقارنة (يعدّ كل FAIL)
node tools/qa/redesign/regress.js

# مجموعات محددة / مقاسات / لقطات / فرع آخر
node tools/qa/redesign/regress.js --only sections,home --vp 390x844 --shots /tmp/shots
node tools/qa/redesign/regress.js --root /path/to/other/worktree --compare tools/qa/redesign/baseline/baseline.json
```

المدة التقريبية: 8–12 دقيقة كاملًا (أبطأ جزء: `sections` ×3 مقاسات و`pwa`). كود الخروج 0 نجاح، 1 فشل/انحدار، 2 خطأ تشغيل.
الخيارات: `--only static,sections,home,migration,motion,pwa` · `--vp 360x740,390x844,768x1024` · `--jobs N` · `--out file.json`.

لتجديد خط الأساس (على `main` الأصلي فقط، لا على نسخة معاد تصميمها):
`node tools/qa/redesign/regress.js --write-baseline`

## ما يفحصه

| المجموعة | الفحص |
|---|---|
| `static` | `CORE_ASSETS` كلها موجودة؛ كل ملف تطبيق مرجوع من `index.html`/CSS/JS داخل `CORE_ASSETS`؛ رفع `CACHE_VERSION` إن تغيّر ملف مخزَّن؛ لا موارد خارجية جديدة؛ لا مفتاح تخزين اختفى/أُعيدت تسميته؛ ملفات القرآن/الصوت/`sp_*.bin` لم تتغير (بصمات) |
| `sections` | كل قسم يفتح وتعمل وظيفته (حفظ: سور/آيات/تشغيل/تالي/تكرار، نورانية، أرقام ٦ تبويبات، مكتبة ١٠ أقسام، مسابقات، ذكاء، أذكار + ورقة الذكر، نجوم، لوحة الأهل كاملة + الرمز + التكرار، الوادي، المصحف) |
| `layout` | لا تمرير أفقي عند 360 / 390 / 768 |
| `touch48` | كل عنصر تفاعلي مرئي ≥ 48px في أصغر بُعد (مع احتساب ::before/::after الممتدة) |
| `console` / `http-local` | لا أخطاء console ولا 404 محلية في كل شاشة |
| `copy` | لا عبارة «يعمل دون اتصال» وأخواتها |
| `text-sacred` / `text-drift` | كلمات مشكّلة (قرآن/ذكر/حديث) اختفت من الشاشة = فشل؛ بقية الكلمات المفقودة = تنبيه |
| `home` | مسار المستخدم الحقيقي بالتسميات (لا بالمعرّفات): النقر على كل باب في الرئيسية + صفحة «ادخل» → الشاشة الصحيحة؛ شريط النجوم؛ الصوت؛ أثر؛ بوابة الأهل بالضغط المطوّل |
| `migration` | يزرع حالة قديمة كاملة (ملفا طفلين، تقدّم، إعدادات برمز، نورانية، أذكار، نجوم، وادٍ…) ثم يفتح ويزور الأقسام: الواجهة تعكس التقدّم، الرمز القديم يفتح اللوحة، كل مفتاح مزروع باقٍ بقيمته، والبيانات التالفة لا تُسقط الرئيسية |
| `motion` | تحت `prefers-reduced-motion` لا حركات CSS لانهائية جارية |
| `pwa` | العامل يسجَّل، `CORE_ASSETS` كلها في الكاش فعلًا، ثم بلا شبكة: كل قسم + المصحف + الوادي يعمل بلا طلبات محلية فاشلة |

## عقد الروابط (hooks) التي يعتمد عليها السكربت

لا يتغير سلوك التطبيق، لكن هذه المعرّفات هي واجهة الربط بين `app.js` وبقية الملفات؛ إن غيّرها التصميم الجديد يفشل الفحص (وهذا مقصود):
`#doorHifz #doorLang #doorMath #doorLib #doorQuiz #doorAdhkar` (أزرار الأبواب الأصلية، قد تبقى مخفية) · `#choiceSurah #choiceAyah #choiceReview #choiceLetters` · `#surahGrid #ayahPickGrid #ayahPickSummary #btnAyahStart` · `#btnPlay #btnPrev #btnNext #btnRepToggle #ayahBadge #mushafFrame` · `#noorBody #noorSub .noor-ls` · `#numTab* #numbersBody` · `#libBody .lib-book` · `#quizBody .seg-btn` · `.adk-tile #sheet #sheetBody #sheetX #adkTab*` · `#btnParent #pinPad .pin-key #setTabs [data-g] .sub-tabs #repeatOptions #btnDashBack` · `#rwSheet .rw-tab .rw-x`.
أما الرئيسية فيعثر عليها السكربت **بنصوص الأبواب الظاهرة** («أحفظ القرآن»، «القاعدة النورانية»، «عالم الأرقام»، «مكتبتي»، «المسابقات»، «أذكاري»، «الوادي»، «نجومي»، «الصوت»، «أثر»، «وضع ولي الأمر») فلا يقيّد شكل الرئيسية الجديدة.

## تفسير النتائج

- `FAIL` قديم في خط الأساس (مثل زر `btnRepToggle` بارتفاع 44px) لا يُعدّ انحدارًا عند `--compare`، لكن يبقى مطلوبًا إصلاحه لبلوغ ≥ 48px.
- عند الدمج: أي سطر `REGRESSION` أو `MISSING` يجب حله قبل التسليم. تنبيهات `WARN` تُراجَع يدويًا (ملف جديد خارج الكاش، مفتاح تخزين جديد، كلمات اختفت).
- ما لا يغطيه السكربت (يدوي): تباين الألوان (`tools/qa/contrast.js`)، التحقق البصري (لقطات `--shots`)، غياب صور الأشخاص/الحيوانات، جودة الصوت. لبقية فحوص المشروع القديمة: `tools/qa/all.sh --fast` (بطيء ويحاول الوصول لـ jsdelivr للخطوط؛ لم يُسجَّل له خط أساس هنا).

## خط الأساس المسجّل (main، 2026-11-30، 445 فحصًا: 429 PASS، 13 FAIL معروفة، 3 WARN)

الـ FAIL الـ13 عيوب قائمة قبل إعادة التصميم (لا تُحتسب انحدارًا عند `--compare`، ويُنتظر أن تُصلحها إعادة التصميم):

| الفحص | التفصيل |
|---|---|
| `layout/hifz-ayahs@360,390,768` | محتوى شاشة «حفظ آيات» أعرض من إطارها بـ 14px (لا تمرير للصفحة لكن مقطوع داخل الشاشة) |
| `layout/numbers@360x740` | محتوى «عالم الأرقام» أعرض بـ 6px عند 360 |
| `touch48/hifz-ayahs@360,768` | `.ayah-pick-chip` 44×44 (و47 عند 768) |
| `touch48/hifz-surah-open@*` | `#btnRepToggle` «التكرار والمدى» ارتفاعه 44px |
| `touch48/parent-dashboard@*` | `#btnForgot` «نسيت الرمز؟» ارتفاعه 44px |
| `static/referenced-local-files-exist` | `next/home/img/bg/valley-a.webp` مذكور في `journey.js` وغير موجود (يعمل بالاحتياط عبر `onerror`، فلا أثر وظيفي) |

تنبيهات WARN: ملفان صوتيان `next/home/snd/eve.mp3` و`night.mp3` خارج `CORE_ASSETS`؛ مفتاح `athar_map_n` يُنشأ عند أول فتح (طبيعي).
باقي الفحوص (console، 404 المحلية، عبارات المنع، حركة، نص، الهجرة، PWA والعمل دون شبكة) كلها PASS على main.

**تحقق من فعالية الشبكة**: نُسخت الشجرة وأُدخلت فيها أعطال متعمَّدة (إعادة تسمية مفتاح `athar_noor_v1_`، تعديل `078.json`، حذف تشكيل من ذكر، `console.error`، زر ولي الأمر 30px، ملف CSS خارج الكاش، عبارة «يعمل دون اتصال»، تعديل ملفات بلا رفع `CACHE_VERSION`) فاكتشفها السكربت كلها بمقارنة خط الأساس.

## ملاحظات تقنية
- كل سيناريو يعمل في سياق متصفح جديد (لا تسرّب localStorage بين الفحوص)، والطلبات الخارجية تُحجب ويُسجَّل مضيفوها (`jsdelivr`/`everyayah` موجودان أصلًا في main ولا يُعدّان جديدًا).
- `story-index.json?v=…` يفشل دون شبكة ثم يعيد التطبيق الطلب بلا معامل فينجح؛ لا يُحتسب عطلًا.
- بعد دمج مصمّمين يضيفون ملفات: يجب أن تظهر في `CORE_ASSETS` وأن يُرفع `CACHE_VERSION`، وإلا يفشل `static/*`.
