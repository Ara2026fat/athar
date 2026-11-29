# تدقيق واجهة «أثر» (قبل إعادة التصميم)

مبني على فحص `index.html` و`next/home/*` و`next/shared/nav.js` وتشغيل التطبيق بـ Playwright (390×800).

## 1) البنية والتنقل
- تطبيق صفحة واحدة: `index.html` (≈61KB) فيه 18 قسمًا `<section class="view">` يُفعَّل واحد منها بالصنف `active`: `view-home, surahs, ayahs, surah, letters, numbers, adhkar, ayq, brain, prophets, door, review, quiz, noor, library, pin, packs, dashboard`.
- المنطق كله في `next/home/app.js` (≈1.7MB مولَّد، لا يُعدَّل). فوقه طبقات: `world.js/css` (المشهد الرئيسي: أبواب، فوانيس، الوادي)، `sky.js` (سماء النور)، `journey.js` (رحلتي)، `screens.js/css` (شاشات داخلية)، `fx.js`، `pathline.js`، `shared/reward.*`.
- الرجوع: `next/shared/nav.js` يدفع مدخل history واحدًا ويضغط أزرار `.back-btn / #btnBackHome / [data-go='home']`. أي تغيير في تصميم أزرار الرجوع يجب أن يُبقي هذه المعرّفات والأصناف.
- الوادي (`next/valley/`) تطبيق مستقل بنظامه (`#scene #panel`) ولا يشارك CSS الرئيسية.
- الواجهة تُحمَّل: `app.css` ثم `world/sky/journey/scene/screens/pathlan` بترتيب في آخر `index.html`. أي ملف skin جديد يُضاف بعد `pathlan.css` ليغلب بالترتيب.

## 2) التخزين (يجب ألا يتغيّر شيء منه)
ملف الطفل `pid` يدخل في اسم معظم المفاتيح. المفاتيح الموجودة في الشيفرة:
`athar_profiles_v1`, `athar.profile.v1`, `athar_quran_progress_v1[_pid]`, `athar_quran_srs_v1`, `athar_quran_settings_v1`, `athar_days_v1_`, `athar_mis_v1_` (رحلتي)، `athar_noor_v1_` و`athar_noor_all_` (سماء النور)، `athar_adhkar_v1_`, `athar_ayq_v1_`, `athar_pstory_v1_`, `athar_world_v2_` و`athar.world.v2`, `athar_home_w_v1_` (حالة المشهد: `seen`)، `athar.rw.v1` (مكافآت)، `athar_brain_v1`, `athar_voices`, `athar_home_snd`, `athar_home_greet`, `athar_last_place`, `athar_map_n`, `athar_num_fmt`, `athar_set_tab`, `athar_install_dismissed`, `athar_last_error`, `athar_recov` (session), `sc_lamp_v1`, `athar_pk_t`، وكاش `athar-audio-v1`, `athar-packs-v1`.
القاعدة: الواجهة تقرأ ولا تغيّر الأسماء ولا الصيغ.

## 3) نقاط الضعف (مرتبة بالأثر)
1. **ثلاث لغات بصرية لا تلتقي.** `app.css` أخضر/رملي (`--forest #28522F`, `--gold #C9974C`)، `world.css` كريمي/كحلي، وأزرار الألعاب بألوان أساسية مشبعة ثلاثية الأبعاد (`#22A04B #8B5CF6 #E09A00 #14B8A6`). لا يوجد جامع.
2. **تشتّت التوكنز.** ~206 تعريف `border-radius` بقيم مختلفة، و`box-shadow` مكرر ٣٠+ مرة بصيغ متعددة، و٣٠ حجم خط مختلف (12 إلى 30)، وعدد كبير منها 12–13px.
3. **شاشة الاختيار القديمة (`choice-tile`)**: سبع بطاقات متطابقة الشكل بألوان مختلفة، تعمل قائمةً لا عالمًا. الأيقونات إيموجي (📿 📚 🕯️) فتختلف حسب الجهاز وتكسر الهوية.
4. **الشاشات الداخلية بلا شخصية**: خلفية خضراء باهتة وشريط علوي واحد؛ شاشة المكتبة والآيات تبدو فارغة قبل التحميل، وشاشة الحفظ تضع الآية في صندوق مستطيل عام بلا خصوصية للنص القرآني.
5. **أهداف اللمس**: زر الرجوع/الإعدادات 44–48، أزرار التكرار `rep-b` 30px، `repeat-dot` صغيرة؛ لا تحقق الحد 56/48 للطفل.
6. **النص الصغير والتباين**: كثير من الشروح 12–13px؛ الذهب `#C9974C` على الأبيض ≈2.8:1؛ حالة `w-first` تُبهت المشهد (opacity .4) فتبدو الشاشة معطّلة (موثّق في `docs/home-redesign.md`).
7. **الحركة**: 30 قاعدة `prefers-reduced-motion` فقط وبعض الملفات (journey، sky، world) بلا أي معالجة؛ لا إيقاع حركة موحّد.
8. **منطقة الأمان**: `env(safe-area-inset-*)` مستعمل في مكانين فقط رغم `viewport-fit=cover`.
9. **التباعد**: ارتفاعات ثابتة (`height:700px` ×7) تجعل الشاشات الصغيرة تُقصّ أو تتمرّر.

## 4) ما يصلح أن يبقى
الخطوط (Baloo Bhaijan 2 / Tajawal / Amiri Quran) ممتازة وتعمل دون إنترنت؛ مشهد الوادي والأبواب أصل بصري قوي؛ القنديل والنجمة موجودان أصلًا في المحتوى («قنديل الأيام»، «سماء النور») فاعتُمدا شكلين توقيعيين.

## 5) القرار
بناء طبقة `skin` فوق الموجود بلا إعادة بناء: `tokens.css` + `components.css` بأصناف `at-*` وبدائل احتياطية، ويلتزم بها بقية الوكلاء. التفاصيل في `DESIGN_LANGUAGE.md`.
