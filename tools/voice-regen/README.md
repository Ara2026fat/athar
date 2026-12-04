# إعادة توليد الأصوات القديمة (الجولة 22)
- gen30.json: الجمل الـ2022 حسب المصدر. draft30.json: المسودة المشكّلة. cat30.json: الفئات.
- vowel30.py: تشكيل آلي من مكتبة المشروع (+vow_rel.txt يدوي للجمل الدينية). cat30.py: التصنيف.
- dumpmain2.js (استخراج نصوص التطبيق من app.js)، brute.py (مطابقة الهاش مع story-index)، maintxt*.json/brute.json نتائجهما.
- voicefp.py/fpan.py: بصمة الصوت. صفحة التوليد: tools/libfix/40.html. الدمج: tools/merge_libfix30.py <zip>.
- المتبقي: 245 جملة تطبيق (mq/nm) نصوصها غير مستخرجة، وفحص c001–c091 وt001–t096.

## الجولة 23
- extract245_*.py/js: استخراج 229 من الـ245 جملة تطبيق (sp_nm وsp_mq) بتوليد التركيبات من كود next/home/app.js (nmWord/mqRiyal/MQ_ORD/أسماء الأغراض/جدول X) ومطابقة الهاش مع story-index. الناتج followup34.json.
- المتبقي بلا نص (16): 3 مقاطع sp_nm بعد «جدول اثنا عشر» (غالبًا قديمة غير مستعملة) + 13 مقطعًا طويلًا (40–107KB: sp_book_wudu 7، sp_usul_rest 3، sp_usul_one 1، sp_lb_talut 1، sp_book_asma 1) تسجيلات قرائية طويلة، تبقى كما هي.
- build34.py → tools/libfix/34.html (قسم ١: 229 جملة صوت 2؛ قسم ٢: 91 عبارة c صوت 4). الدمج: python3 tools/merge_libfix34.py <zip> (يوزّع: c###.mp3 للعبارات، وsp_libfix34.bin للتطبيق عبر merge_libfix30.py <zip> 34).
- fpcheck_ct.py: بصمة c/t مقابل الصوت الموحّد: c (91) وt (71) كلها تختلف (f0 ~155 مقابل ~98). c متباينة الأصوات، t صوت واحد ثابت (لم تُدرج في 34).
