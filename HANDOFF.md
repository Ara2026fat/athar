# HANDOFF — الوكيل 1: نظام التصميم والتدقيق (rd/01-design-system)

## أُنجز
- `docs/redesign/AUDIT.md`: بنية، مفاتيح التخزين، نقاط الضعف.
- `next/home/skin/tokens.css`: كل متغيّرات `--at-*` المتفق عليها + امتدادات (ألوان، خطوط، سلّم خط، مسافات، لمس، حركة) + `.at-night-scope`.
- `next/home/skin/components.css`: `at-btn` (+gold/night/block/lg)، `at-btn-2` (+quiet/night/round)، `at-progress`، `at-lamp`، `at-head`، `at-chip`، `at-badge`، `at-surface/arch/sheet/path-dots`، `at-divider` (+arches/stars)، حركات `at-anim-*`، احترام `prefers-reduced-motion`.
- `docs/redesign/DESIGN_LANGUAGE.md` و`docs/redesign/preview.html`.
- لقطات: `docs/redesign/shots/preview-{360,390,768}.png`.

## طلبات الربط (لا أعدّل index.html)
أضف في `index.html` **قبل** ملفات القسم (أي قبل `world.css` ليستطيع الجميع استعمال المتغيّرات)، ويفضّل بعد `app.css`:
```html
<link rel="stylesheet" href="next/home/skin/tokens.css">
<link rel="stylesheet" href="next/home/skin/components.css">
```
ملفات جديدة للكاش في `sw.js`: `next/home/skin/tokens.css`, `next/home/skin/components.css` (و`docs/redesign/*` لا تُخزَّن).
ملاحظة: كل أصنافي بادئتها `at-` ولا قواعد على عناصر HTML، فلا تغيّر شيئًا في الموجود قبل أن يستعملها أحد.

## المخاطر
- `color-mix()` يُستعمل في خلفية الزر وزجاج القنديل: مدعوم في Chrome 111+/Safari 16.2+. على متصفح أقدم تسقط الخلفية (يبقى لون النص)؛ إن كان الدعم الأقدم مطلوبًا أبلغني لأضيف احتياطًا.
- `mask` للنجمة يحتاج `-webkit-mask` (مضاف).
- `at-progress` يعتمد خاصية `--p` المضبوطة inline؛ الصيغة `style="--p:0"` تخفي رأس النجمة.

## الاختبار
خادم محلي + Playwright: المعاينة على 360/390/768 بلا تمرير أفقي ولا أخطاء console؛ ارتفاع الزر الرئيسي 56 والثانوي والشريحة 48 (مقيسة)؛ الخطوط الثلاثة تُحمَّل من `next/assets/fonts`. فُحصت التباينات حسابيًا (مذكورة في DESIGN_LANGUAGE). فُحص التطبيق الأصلي ولم يتغيّر (لم أربط الملفات به). لم أختبر: Safari/iOS الحقيقي، `prefers-reduced-motion` بصريًا، RTL مقابل LTR للفواصل.

## لم يُنجز
- لم تُطبَّق الهوية على أي شاشة (دور الوكلاء الآخرين).
- لا أيقونات SVG جاهزة للأنشطة (كل وكيل يرسم أيقونات قسمه بأشكال هندسية).
