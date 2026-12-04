import json,re,collections
G=json.load(open('audit/gen30.json',encoding='utf8'));vt=json.load(open('audit/vtxt.json',encoding='utf8'))
role={}
for k,(t,v) in vt.items():role.setdefault(t,set()).add(v)
L=[];grp=[]
for g,v in G.items():
    for t in v:L.append(t);grp.append(g)
HAD=re.compile(r'«|»|ﷺ\s*(?:قال|يقول)|قال رسول|قال النبي|يقول النبي|عن [^ ]+ (?:بن [^ ]+ )?رضي الله')
DUA=re.compile(r'اللهم|ربَّنا|ربنا|رب اغفر|بسم الله|سبحان الله|الحمد لله|أستغفر الله|أعوذ بالله|لا إله إلا الله|الله أكبر|جزاك الله|فقل:|فقولوا|نقول:|قل:|ندعو الله|نذكر الله|هيّا نذكر')
AYA=re.compile(r'سورة|آية|الآية|القرآن|الفاتحة|الإخلاص|الفلق|الناس|الكوثر')
PRAISE=re.compile(r'^(هيّا|هيا|ما شاء الله|أحسنت|مرحبًا|مرحبا|أهلًا|أهلا|بارك الله|وفّقك|وفقك|رائع|عمل جميل|ممتاز|جميل|تمام)')
Q=re.compile(r'[؟?]\s*$|^(رتّب|رتب|اختر|اختار|أكمل|ما |ماذا|كم |هل |أين|متى|لماذا|كيف)')
CAT=[]
for i,t in enumerate(L):
    g=grp[i];r=role.get(t,set());t2=t.strip()
    if g=='التطبيق: أسئلة وأرقام':c='q'
    elif g=='التطبيق: القصص':c='story'
    elif g=='التطبيق: المكتبة':c='lib'
    elif HAD.search(t2):c='hadith'
    elif PRAISE.search(t2) and len(t2)<=38:c='praise'
    elif g=='التطبيق: أذكار وأصول وكتب':c='dua' if DUA.search(t2) else 'lib'
    elif DUA.search(t2):c='dua'
    elif AYA.search(t2) and not Q.search(t2):c='aya'
    elif Q.search(t2):c='q'
    elif r=={'athar'} or ('athar' in r and 'narrator' not in r):c='scene'
    else:c='teach'
    CAT.append(c)
LAB={'dua':['ذكر ودعاء',3],'hadith':['حديث نبوي',3],'aya':['آيات وسور',3],'teach':['تعليمات وشرح',2],'q':['سؤال وتحدٍّ',2],'scene':['مشهد وسرد (صوت أثر)',1],'story':['قصة',3],'lib':['كتب ومكتبة',3],'praise':['تشجيع وترحيب (طفولي)',4]}
c=collections.Counter(CAT);print({LAB[k][0]:v for k,v in c.items()})
import random;random.seed(5)
for k in LAB:
    xs=[L[i] for i in range(len(L)) if CAT[i]==k];print('--',LAB[k][0],len(xs))
    for x in random.sample(xs,min(3,len(xs))):print('   ',x[:80])
json.dump({'cat':CAT,'lab':LAB},open('audit/cat30.json','w'),ensure_ascii=False)
