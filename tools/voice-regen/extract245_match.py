import json,re,itertools
def vn(t):
    t=t.replace('ﷺ','صلى الله عليه وسلم');t=re.sub('[ً-ٰٟـ]','',t);t=re.sub('[أإآ]','ا',t);t=t.replace('ى','ي')
    t=re.sub('[!؟?.,،:؛]+',' ',t);t=re.sub(r'\s+',' ',t);return t.strip(' ')
def vh(t):
    x=5381
    for ch in vn(t):x=(((x<<5)+x)^ord(ch))&0xFFFFFFFF
    return format(x,'x')
s=json.load(open('state1.json'));need=s['need'];found=s['found']
C=set(json.load(open('cands.json')))|set(json.load(open('lits.json')))
heavy=["الحجر","الطوب","الكتب","الحقيبة","السيارة","الأريكة"];light=["القلم","الورقة","البالون","الورقة الخضراء","الخيط","الطائرة الورقية"]
things=["الحلوى","البسكويت","العصير","الدفتر","القلم","علبة العصير"]
for n in heavy+light:
    C|={n+' أثقل',n+' أخفّ','أم '+n,'أم '+n+'؟','أيّهما أثقل '+n}
for n in things:C|={'ثمن '+n,'ثمن '+n+' '}
C|={'هذا أطول','هذا أقصر','نعم يكفي','لا يكفي'}
NW=json.load(open('cands.json'))
for c in list(C):
    for p in ('أين الرقم ','الباقي ','معك ','أم ','ثمن '):C.add(p+c)
for c in C:
    h=vh(c)
    if h in need and h not in found:found[h]=c
rem={h:p for h,p in need.items() if h not in found}
print(len(found),len(rem))
import collections;print(collections.Counter(rem.values()))
json.dump({'need':need,'found':found,'rem':rem},open('state2.json','w'),ensure_ascii=False)
print('--- pass3')
NW=[]
for c in json.load(open('cands.json')):
    NW.append(c)
words=['في','يساوي','زائد','ناقص','ضرب','يساوي كم','نجمة','جدول']
C3=set()
import itertools
nums=[c for c in NW if len(c.split())<=3 and not c.startswith(('أين','الباقي','معك','الساعة'))]
for c in nums:
    C3.add('جدول '+c)
for w in words:C3.add(w)
for c in C3:
    h=vh(c)
    if h in need and h not in found:found[h]=c
rem={h:p for h,p in need.items() if h not in found}
print(len(found),len(rem),collections.Counter(rem.values()))
json.dump({'need':need,'found':found,'rem':rem},open('state2.json','w'),ensure_ascii=False)
