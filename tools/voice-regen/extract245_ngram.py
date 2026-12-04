import json,re,collections
exec(open('match2.py').read().split("s=json.load")[0])
s=json.load(open('state2.json'));need=s['need'];found=s['found']
lits=json.load(open('lits.json'))+json.load(open('cands.json'))
G=set()
for t in lits:
    w=t.split()
    for i in range(len(w)):
        for j in range(i+1,min(len(w),i+8)+1):G.add(' '.join(w[i:j]))
base=['أيّهما أثقل','أيّهما أخفّ','أيهما أثقل','أيهما أخف','أيّهما أثقل؟','هذا أثقل','هذا أخفّ','هذا أخف','الأثقل','الأخفّ','أثقل','أخفّ']
G|=set(base)
for c in list(G):
    for p in ('جدول ','أيّهما ','هذا '):G.add(p+c)
for c in G:
    h=vh(c)
    if h in need and h not in found:found[h]=c
rem={h:p for h,p in need.items() if h not in found}
print(len(found),len(rem),collections.Counter(rem.values()))
for h in found:
    pass
json.dump({'need':need,'found':found,'rem':rem},open('state3.json','w'),ensure_ascii=False)
