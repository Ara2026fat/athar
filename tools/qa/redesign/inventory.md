# جرد «أثر | القرآن» على `main` (قبل إعادة التصميم)

مصدر هذا الجرد: قراءة `index.html` و`next/home/*.js` و`next/shared/*.js` و`valley/index.html` و`mushaf.html` + تشغيل فعلي بـ Playwright (390×844). كل بند مربوط بفحص في `regress.js` إن أمكن (عمود «فحص»).
الغاية: يعرف كل وكيل تصميم ما لا يجوز كسره. **لا يُحذف شيء ولا يُغيَّر سلوكه ولا مفتاح تخزينه.**

## ١) نقاط الدخول ومعاملات الرابط

| الملف | الدور |
|---|---|
| `index.html` | التطبيق الرئيسي (SPA بـ `.view` واحدة نشطة). يحمّل `next/home/app.js` (مولَّد وضخم، منطق كل الأقسام) ثم طبقة الرئيسية الحية `journey.js` → `world.js` + `sky.js` + `audio.js` + `scene.js` + `screens.js` + `fx.js` + `pathline.js` + `next/shared/{reward,nav}.js` |
| `valley/index.html` | «الوادي» تطبيق مستقل بعامل خدمة خاص (`valley/sw.js`، نطاق `/valley/`)؛ الرئيسية تنتقل إليه بـ `location.href="valley/"` |
| `mushaf.html` | صفحة المصحف المضمَّنة (iframe `#mushafFrame` داخل شاشة السورة) `?from=&to=&page=&surah=&embed=1`؛ تعمل مستقلة أيضًا |
| `sw.js` | عامل الخدمة الرئيسي: `CACHE_VERSION='v144'`، `CORE_ASSETS` (≈476 ملفًا)، لا يعترض `/valley/` |
| `manifest.json` | PWA: standalone، rtl، ar |

معاملات `index.html` المفيدة للاختبار: `t=day|morning|evening|night` (وقت اليوم)، `first=0|1` (تخطي/إظهار شاشة الترحيب)، `nl=1` (لا صفحة «ادخل» بعد النقر على باب)، `w=old|dock` (رئيسية بديلة)، `walk=1` (مشي أثر)، `preview=1`.

## ٢) الشاشات (`.view`) وكيف تُفتح

الرئيسية الحية (`#view-home` + `#homeWorld` من world.js) تضع الأبواب كأزرار `#wb-<k>`؛ كل نقر يستدعي زر الباب الأصلي المخفي `#door…` الذي يفتح الشاشة. صفحة التعريف `#jrLand` («ادخل»/«رجوع») تتوسط النقر ما لم يكن `nl=1`.

| شاشة | كيف تُفتح (عقد برمجي) | العناصر والأزرار الأساسية | الوظيفة الأساسية | فحص |
|---|---|---|---|---|
| `view-home` | الافتراضية | `#btnParent`(48×48، ضغط مطوّل ١٫٢ث) · `#wSnd`(الصوت) · `#wAthar`(أثر، نقرة=قفزة) · `#rwChip`(نجومي) · أبواب `#wb-valley/hifz/noor/math/lib/quiz/adhkar` · القناديل `#wLanterns` (قنديل الأيام) · السماء `#wSky` (سماء النور) · `#wPeek` فقاعة الباب | بوابة الأقسام + قنديل الأيام + سماء النور + حصة اليوم | `home`, `sections/home` |
| `view-door` | `#doorHifz` | `.back-btn` · `#choiceSurah` حفظ سورة · `#choiceAyah` حفظ آيات · `#choiceReview` راجع ما حفظت | اختيار طريقة الحفظ | `sections/hifz-door` |
| `view-surahs` | `#choiceSurah` | تبويبا `data-go=surahs/ayahs` · `#startCard`(ابدأ بسورة قصيرة: الكوثر) · `#surahGrid` (سور جزء عمّ 78–114، 6 بطاقات/صفحة) · `#surahPager`(→ ←) · البطاقة: `.surah-stamp`(سورة متمّة) / `.surah-progress-dot.some` | اختيار سورة | `sections/hifz-surahs`, `migration/ui-surah-*` |
| `view-ayahs` | `#choiceAyah` | `#ayahSurahStrip` `#ayahPickSurahName` `#btnPickAll` `#ayahPickGrid` `#ayahPager` `#ayahPickSummary` `#btnAyahStart` | اختيار آيات محددة | `sections/hifz-ayahs` |
| `view-surah` | بطاقة سورة / `#startCard` / `#btnAyahStart` | `#btnBackHome` `#surahTitle` `#mushafFrame`(iframe) `#ayahBadge` `#btnRepToggle` (لوحة `#repPanel`: `#rangeFromInput #rangeToInput #btnRangeReset #repPicker #rpAm… #repeatTrack`) `#voiceBar` `#btnPrev #btnPlay #btnNext` `#orbWrap #ringSegs #ringProg` `#statusLine` `#btnRepeatAyah #btnWord #btnStory #btnPRec #btnRec` `#surahComplete #btnCompleteHome` `#ayahAudio` | الاستماع والتكرار والحفظ آيةً آية، حالة الآية (new→trained→memorized→review) | `sections/hifz-surah-open` |
| `view-review` | `#choiceReview` | `#rvBack` + بطاقة المراجعة المتباعدة (`#rvgo`… من app.js) | مراجعة الآيات المحفوظة (فواصل ١/٣/٧ أيام) | `sections/hifz-review` |
| `view-letters` | `#choiceLetters` (ومن تبويب «حروف» في المسابقات) | `#lettersTabLearn #lettersTabQuiz #lettersTabBalloon #lettersTabRead` · `#lettersBody` | تعرّف/اختبار/بالونات/أقرأ | `sections/letters` |
| `view-noor` | `#doorLang` | `#noorSub`(أنجزتَ x من 105) · `#noorBody`: زر «ابدأ/أكمل» + 7 مراحل `.noor-ls` ثم دروسها (قفل تسلسلي ما لم `athar_noor_all_<pid>=1`) | القاعدة النورانية 105 درسًا بنجوم ١–٣ | `sections/noor*`, `migration/ui-noor-*` |
| `view-numbers` | `#doorMath` | تبويبات `#numTabDigits #numTabAdd #numTabSub #numTabMul #numTabMeasure #numTabPlay` · `#numbersBody` · زر الشكل ١٢٣/123 | أرقام، جمع، طرح، ضرب، قياس ونقود، ألعاب | `sections/numbers` |
| `view-library` | `#doorLib` | 10 أقسام `.choice-tile`: العقيدة والإيمان · العبادات · القرآن والعلم · السيرة والصحابة · قصص الطفل المسلم · قصص الأنبياء · عِبَر من القرآن · حياتي اليومية · الأخلاق والقيم · الآداب والحقوق؛ داخل القسم `.lib-book` + `زر «← كل الأقسام»` + تصفّح `.pgr-b` | كتب/قصص صوتية مع علامة القراءة (`athar_<book>_v1_<pid>`) | `sections/library*` |
| `view-prophets` | من قسم «قصص الأنبياء» | `#prophetsBody` | قصص الأنبياء | (غير مغطى مستقلًا) |
| `view-quiz` | `#doorQuiz` | `#quizSeg` 6 تبويبات: قرآن · حروف · أرقام · قصص · ذكاء · ديني؛ `#quizSub #quizBody` + بطاقات الأنشطة (`.choice-tile`) | مدخل كل المسابقات | `sections/quiz` |
| `view-ayq` | أول بطاقة في تبويب «قرآن» (أو `#choiceAyq`) | `#ayqBody`: «اسألني في الآيات» ١٠٠ سؤال في ١٠ مراحل (`athar_ayq_v1_<pid>` = أفضل نتيجة لكل مرحلة) | مسابقة الآيات | `sections/quiz-ayq` |
| `view-brain` | تبويب «ذكاء» ← بطاقة | `#brainBody`: ذاكرة الفوانيس · أزواج متطابقة · من لا يشبه الباقي · طريق الكنز؛ زر «خروج» | ألعاب الدماغ (`athar_brain_v1`) | `sections/quiz-brain` |
| `view-adhkar` | `#doorAdhkar` | `#adkTabList #adkTabQuiz` · `.adk-hero`(ذكر اليوم) · 13 `.adk-tile`: أستيقظ، أنام، قبل الأكل، بعد الأكل، دخول الخلاء، دخول المسجد، ألقى أحدًا، أعطس، يعطس أحد، لأمي وأبي، أغضب، ينزل المطر، أُسبّح الله · ورقة `#sheet` (`#sheetX`، «اسمعها»، «قلتُها معك»، «التالي ←»، «→ السابق») | قراءة/سماع الذكر وعدّاد «قلتُها» | `sections/adhkar` |
| `view-pin` | `#btnParent` (ضغط مطوّل في الرئيسية) | `#pinTitle #pinSub #pinDots #pinPad(.pin-key ×12) #btnPinBack #pinHint #btnForgot(+#forgotBox #forgotQ #forgotAns #forgotOk)` | لا رمز محفوظ ⇒ إنشاء ثم تأكيد؛ وإلا إدخال (٣ أخطاء ⇒ قفل ٢٠ث) | `sections/parent-dashboard`, `migration/old-pin-*` |
| `view-dashboard` | بعد الرمز | `#btnDashBack` · `#setTabs [data-g]`: **الطفل** (التكرار `#repeatOptions #customRepeatInput #btnApplyCustomRepeat` · الجلسة · خيارات · العرض `#digitsCard`) / **الصوت** (`#plusSound #voicesCard` سرعة/مستوى/تسجيلات) / **التقدّم** (النمو `#growthClip…` · السور `#progressList #surahDetailCard #ayahStatusGrid` · «تصفير المكافآت») / **الجهاز** (`#installCard #btnInstallApp`, `#offlineCard`) / **ولي الأمر** (الرمز `#newPinInput #btnSavePin` · الملفات `#profilesCard` إضافة/حذف/تسمية · الخصوصية `#plusData` · المراجع `#refCard` · دعم `#supCard #supErr #supClr` · «تصفير تقدّم هذا الطفل») | كل وظائف الأهل | `sections/parent-dashboard`, `migration/dashboard-*` |
| `view-packs` | بانر `#packBanner` (مخفي إلا عند الحاجة) / مركز التحميل | `#btnPacksBack #packsCard` | تنزيل خطوط/صفحات المصحف للعمل دون إنترنت | (غير مغطى: يحتاج شبكة) |
| أوراق/طبقات | — | `#sheet`(ذكر/كتاب) · `#rwSheet`(نجومي: تبويبات المصباح/الألبوم/هدايا، `.rw-x`) · `#jrLand`(ادخل/رجوع) · `#leaveDlg`(`#leaveGo #leaveStay`) · `#endOverlay`(`#btnEndHome`) · `#bedtimeVeil` · `#toast` · بانر التحديث/التثبيت | — | `sections/rewards`, `sections/adhkar` |
| `valley/index.html` | رابط `valley/` | بوابة: `#enter`(ادخل عالمك) `#myv`(بيتي) `#sett`(إعدادات) `#snd` `#vhome`(الرئيسية)؛ لوحات: `#intro #valley #daily #nextup #parent #settings`؛ لوحة الأهل `#sParent #pgin #pgbtn #pweek #pmastery #pshare #presetGo…`؛ مراجعة `#rvgo #rvmore #rvdo #rvskip`؛ صوت `#kbox #kremote #ktest` | حصة اليوم، خريطة التجارب، أفعال واقعية، مراجعة متباعدة | `sections/valley`, `pwa/offline-valley` |
| `mushaf.html` | iframe/مستقل | `#musSurah #musPageNo #musTone #musAwake #musMarkBtn #musResume #musMarks #musWird #musSheet #musPage #musHint #musJump #musDlFonts #musDlProg` | عرض صفحات المصحف (خط QCF من الشبكة/الحزم) | `sections/mushaf`, `pwa/offline-mushaf` |

عناصر قديمة موجودة في DOM لكنها **صفر المقاس** في الرئيسية الحية (تبقى لأن منطق `app.js` يرجع إليها؛ لا تحذفها): `#misCard`(رحلتي اليوم) `#lanternCard`(قنديل الأيام التقليدي) `#skyCard`(سماء النور) `#btnCert`(شهادة القنديل) `#profileBar` `#packBanner` وأبواب `#door*` و`#choice*`. الوظائف المرئية المقابلة الآن: القناديل والسماء داخل `#homeWorld`، و«رحلتي اليوم» تظهر عبر `#rwChip` (نجوم اليوم من ٣) وحصة الوادي.

## ٣) مسارات التنقل

```
الرئيسية ──(باب)──▶ [صفحة ادخل] ──▶ الشاشة
  أحفظ القرآن ▶ view-door ▶ سور ▶ view-surahs ▶ view-surah ◀▶ view-ayahs ◀▶ view-surahs
                         ▶ آيات ▶ view-ayahs ▶ view-surah
                         ▶ مراجعة ▶ view-review
  القاعدة النورانية ▶ view-noor ▶ درس     عالم الأرقام ▶ view-numbers (6 تبويبات)
  مكتبتي ▶ view-library ▶ قسم ▶ كتاب (#sheet)   أذكاري ▶ view-adhkar ▶ ورقة ذكر | اختبار الأذكار
  المسابقات ▶ view-quiz ▶ (ayq | brain | letters | numbers/stories/deen games | noor)
  الوادي ▶ valley/ (صفحة مستقلة) ▶ #vhome يعود للرئيسية
  نجومي ▶ #rwSheet     ضغط مطوّل على الترس ▶ view-pin ▶ view-dashboard ▶ #btnDashBack ▶ الرئيسية
كل شاشة داخلية: .back-btn[data-go=home] أو زر خلفي مخصص (#btnBackHome #btnPinBack #btnPacksBack #btnDashBack)
زر/إيماءة رجوع المتصفح: next/shared/nav.js يقشر طبقة واحدة (ورقة/حوار/شاشة) ثم يعيد للرئيسية.
```

## ٤) التخزين

### localStorage (الاسم والصيغة؛ `<pid>` = معرّف الطفل، `p1` الافتراضي)

| المفتاح | المالك | الصيغة |
|---|---|---|
| `athar_profiles_v1` | app.js (يقرؤه الجميع) | `{list:[{id:/[A-Za-z0-9_-]{1,24}/, name≤18}], active:"p1"}` |
| `athar_quran_progress_v1` (للطفل p1) / `athar_quran_progress_v1_<pid>` | app.js, world.js | `{"<سورة>-<آية>": "new"\|"trained"\|"memorized"\|"review"}` |
| `athar_quran_settings_v1` | app.js, fx.js, screens.js | `{repeatCount, speed 0.5–2, vol 0–1, textSize, calm, surahRepeat, gapMult, sessionMin, bedtime, sfx, wordHL, childLock, voiceRec, voicesOn, voice, autoDl, voices:[{id,name}], pin:"NNNN"}` (لا رمز افتراضي) |
| `athar_quran_srs_v1` / `…_<pid>` | app.js | `{b:0\|1, day:"YYYY-MM-DD", a:{"s-a":{s:0..3, d:ms}}}` |
| `athar_days_v1_<pid>` | app.js, world.js, sky.js, reward.js | `["YYYY-MM-DD", …]` أيام النشاط (تغذّي قنديل الأيام) |
| `athar_mis_v1_<pid>` | app.js, world.js, screens.js | رحلتي اليوم: `{date, done:{quran,lang,math,story,adhkar}, total:n, bonus:{}}` |
| `athar_adhkar_v1_<pid>` | app.js, reward.js | `{<dhikrId>:count}` (wake, sleep, eat1, …) |
| `athar_noor_v1_<pid>` | app.js, world.js | `{<lessonId nl#/nq#…>: 1..3 نجوم}` |
| `athar_noor_all_<pid>` | app.js | `"1"` يفتح كل الدروس |
| `athar_ayq_v1_<pid>` | app.js, world.js | `{<مرحلة 1..10>: أفضل نتيجة}` |
| `athar_pstory_v1_<pid>` | app.js | `{<storyId>:1}` |
| `athar_<bookKey>_v1_<pid>` | app.js (`usKey`) | `{<id>:1}` لكل كتاب مكتبة (usul, iman, qa, kibar, salah, akhlaq, arkan, sira, asma, wudu, shukr, sahaba, fadail, sq*…، `qzmix`) |
| `athar_brain_v1` | app.js | حالة ألعاب الدماغ (كائن) |
| `athar_num_fmt` | index.html, app.js | `"ar"\|"en"` |
| `athar_set_tab` | index.html | آخر مجموعة في لوحة الأهل `child\|sound\|prog\|device\|parent` |
| `athar_home_w_v1_<pid>` | world.js, reward.js | `{seen:1, last:"<باب>", t:ms, col:0..4, wb:"YYYY-MM-DD"}` |
| `athar_home_snd` `athar_home_greet` | audio.js | `"1"/"0"` · `Date.toDateString()` |
| `athar_pk_t` `athar_map_n` | world.js | ms (إخفاء بانر الحزم أسبوعًا) · رقم خلفية الخريطة |
| `athar_install_dismissed` | app.js | ms |
| `athar_last_error` | index.html | `{t,s,l,m}` سجل آخر خطأ (يعرضه «دعم») |
| `athar.profile.v1` | app.js, reward, valley | ملف الطفل المشترك `{v:1,quran:{base,done,events,stats},valley:{today:{d,done,end}},valleyBy:{<pid>:…}}` |
| `athar.rw.v1` | reward.js | نجومي `{v:1,profiles:{<pid>:{stars,total,day:{date,earned,goalDone},streak:{n,last},unlocked:["col:i"],album,awards,gifts,welcome,gf}}}` |
| `athar.world.v2` (مالك الوادي) / `athar_world_v2_<pid>` | valley, app.js | حالة الوادي: `name, visited, learned, acts, marks, depth, daily, phase, learnedAt, actAt, streak, lastActive, later, sess, quotaOff, mastery, reviews, revDay` |
| `athar_mushaf_{fs,tone,hint,marks,page,pages,resume}` | mushaf.html | تفضيلات وعلامات وآخر صفحة |
| `athar.tts` `athar.tts.kind` `athar.remote` `athar_reader` `athar.r3` `athar.seq` `athar.installOff` | valley | تفضيلات وتجريب |

مفاتيح أخرى: `sessionStorage.athar_last_place` `{s,a}` و`athar_recov`؛ IndexedDB `athar_voices` (تسجيلات الأهل — لا تُمسّ)؛ Cache Storage: `athar-quran-u-v144` (يُمسح عند رفع النسخة) · `athar-audio-v1` · `athar-packs-v1` (لا تُمسح) · وادي: `athar-shell-v12-r8` `athar-assets-v2` `athar-kid-v1`.

### ملفات محمية (بصمات في خط الأساس؛ أي تغيير = فشل)
`078.json…114.json` (نصوص السور) · `story-index.json` · `packs*.json` · `sp_*.bin` · كل `*.mp3` (`c###`, `t###`, `nr/`, `next/home/snd`, `next/home/voice`, `valley/audio`).

## ٥) ما يؤثر على الوظائف ولا يظهر في الواجهة
- `world.js` يقرأ تقدّم القرآن/النورانية/الأذكار/المسابقات ليكتب الشارات على الأبواب (`n/١٠٥`، `n/١٣`، `n/١٠`).
- `reward.js` يلتقط الإتمام من DOM/localStorage (يراقب `setItem` على `athar_adhkar_v1_`) — لا تغيّر مفاتيحها.
- `nav.js` يعتمد على `#jrLand.on #sheet.show #rwSheet.on .view.active` و`.back-btn,#btnBackHome,#btnPinBack,#btnPacksBack,#btnDashBack,[data-go='home']`.
- `screens.js` يحقن `.sc-title` في `.browse-head` لكل شاشة من `TITLES`، وأشرطة تقدّم لـ letters/numbers/adhkar/noor.
- الرئيسية: الضغط المطوّل على `#btnParent` يمرّ عبر `pointerdown` ثم `.click()` برمجي (`detail===0`) — إن غُيّر زر الأهل يجب أن يبقى `id="btnParent"`.
