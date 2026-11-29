# لغة تصميم «أثر»

## الفلسفة: ضوءٌ يترك أثرًا
اسم التطبيق «أثر»: ما يتركه الخطو. كل ما يفعله الطفل يشتعل في عالمه: يُضاء قنديل، تظهر نجمة، يمتد خط من ضوء. إذن **التقدّم ضوء**، لا نسبة مئوية ولا بطاقة.
ثلاثة أشكال توقيعية فقط، وكل شيء حولها هادئ:
1. **القوس** (محراب/باب): للشيء المهم الواحد في الشاشة (`at-arch`).
2. **النجمة الثمانية** (خاتم): عقدة التقدّم والعلامة والشارة (`at-badge`, رأس شريط التقدّم, رأس القسم).
3. **القنديل**: يمتلئ بالضوء مع التقدّم (`at-lamp`).
ممنوع: صور أشخاص/حيوانات/أوجه، موسيقى، إيموجي كأيقونات رئيسية (تختلف بين الأجهزة؛ ارسم SVG)، صف بطاقات متطابقة، أكثر من لون تمييز واحد في الشاشة.

## الألوان (استعمل `var(--at-*, القيمة)` دائمًا)
| الدور | المتغيّر |
|---|---|
| نص | `--at-ink #1f2a44`، ثانوي `--at-ink-soft #4a5470` |
| سطح | `--at-paper #fffaf0`، أعمق `--at-paper-2 #f6ecd6`، حدّ `--at-paper-3` |
| ليل | `--at-night #121a41`، سطح `--at-night-2`، نص `--at-on-night` |
| أخضر | `--at-leaf-deep #1f6f4a` (أزرار ونص)، `--at-leaf #2e8b57` (تعبئة)، `--at-leaf-soft` خلفية |
| ذهب | `--at-gold #e0a800` تعبئة/توهّج فقط؛ نص ذهبي = `--at-gold-deep #7a5a00` |
| فجر | `--at-dawn #ffd9a0` حدود وخطوط دافئة |
| سماء/وردي | `--at-sky`, `--at-rose` نادرًا |
| حالة | `--at-ok-ink` للنص، `--at-ok` للأيقونات، `--at-bad`, `--at-bad-soft` |

قاعدة التباين: نص أبيض على `--at-leaf-deep` فقط (6.1)، لا على `--at-leaf` (4.25). ذهب على ورق لا يُستعمل نصًا (2.1). `--at-ok` نصًا على الورق 4.2 فلا يُستعمل، واستعمل `--at-ok-ink`.
**قاعدة اللون الواحد**: الشاشة = ورق أو ليل + أخضر أساسي + لمسة ذهب. لا تُلوّن كل نشاط بلون مختلف؛ الفروق بين الأنشطة تأتي من الشكل والرسم لا من الطيف.

## الخط
- `--at-font-display` (Baloo Bhaijan 2): عناوين وأزرار وأرقام الشارات، أوزان 700–800.
- `--at-font-body` (Tajawal): النصوص.
- `--at-font-quran` (Amiri Quran): الآيات فقط (`.at-quran`، حجم 30 وارتفاع سطر 2.2). لا تغيّر نص الآية.
- السلّم: 13 (للكبار فقط) / 15 / 17 / 20 / 26 / 34. أدنى حجم لنص الطفل 15. ارتفاع سطر الجسم 1.7.
- العنوان المميّز بالنجمة والخط المتلاشي (`at-head`) هو شكل العنوان الوحيد؛ لا تصنع عناوين فوقية بحروف كبيرة.

## الشكل واللمس
- أنصاف الأقطار: 12 (عنصر صغير) / 20 (سطح) / 28 (زر رئيسي، درج). القوس للمهم فقط.
- زر رئيسي ≥56px بـ«حافة» تُضغط (`at-btn`)، ثانوي ≥48 (`at-btn-2`، `at-chip`)، المسافة ≥12.
- هامش الشاشة 16px. اترك لـ`env(safe-area-inset-*)` مكانًا في الأعلى والأسفل.
- مساحة بيضاء سخيّة أفضل من خطّ فاصل: استعمل `at-divider` مرة واحدة بين مجموعتين، لا بين كل عنصرين.

## الحركة
- `--at-ease`, المدد 180 (ضغطة) / 280 (فتح) / 420 (ظهور/تعبئة).
- **لحظة واحدة منسّقة لكل شاشة**: `at-anim-rise` على الحاوية، لا على كل عنصر. بقية الحركة جواب على لمسة الطفل (ضغط، نبضة نجاح `at-anim-pop`، توهّج الشارة الجديدة 3 مرات ثم يهدأ).
- لا حركة دائمة إلا الوميض الخفيف (`at-anim-twinkle`) في السماء والفانوس.
- `prefers-reduced-motion` محترم في `components.css`؛ إن كتبت `@keyframes` خاصة بك فاحترمه أنت أيضًا.

## أمثلة
```html
<link rel="stylesheet" href="next/home/skin/tokens.css">
<link rel="stylesheet" href="next/home/skin/components.css">

<header class="at-head"><h2 class="at-head__t">حفظ القرآن</h2><p class="at-head__s">اختر ما تريد سماعه</p></header>

<button class="at-btn at-btn--block"><span class="at-btn__ic"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>استمع</button>
<div class="at-btn-row"><button class="at-btn-2">كرّر</button><button class="at-btn-2 at-btn-2--quiet">التالي</button></div>

<!-- --p قيمة 0..1 تُحسب من التقدّم المحفوظ فعلًا؛ لا تضع رقمًا من عندك -->
<div class="at-progress" style="--p:.4" role="progressbar" aria-valuenow="40" aria-valuemin="0" aria-valuemax="100"><i></i></div>
<span class="at-lamp" style="--p:.5" role="img" aria-label="…"><span class="at-lamp__glass"></span></span>

<div class="at-chips"><button class="at-chip" aria-pressed="true">الكل</button></div>
<span class="at-badge is-new"><span class="at-badge__in">٣</span></span>
<div class="at-divider" role="separator"></div>  <!-- أو at-divider--arches / --stars -->
<section class="at-night-scope">…</section>      <!-- يقلب الألوان الدلالية إلى ليلي -->
```
لوح الآية: `<div class="at-arch"><p class="at-quran">…</p></div>`. المعاينة الحية: `docs/redesign/preview.html`.

## قواعد التعاون
- لا تعدّل `tokens.css` أو `components.css` من فروع الأقسام؛ اطلب إضافة في HANDOFF.md.
- أصناف قسمك تبدأ بحاوية القسم (`#view-xxx .abc`) وتستعمل المتغيّرات مع قيم احتياطية.
- لا ملفات خطوط أو صور جديدة من الإنترنت. أي ملف جديد يُذكر في HANDOFF.md للكاش.
