import re,json,collections
MK='[ً-ٰٟ]';FIN='[ً-ِ]'  # tanween/short vowels
bare=lambda w:re.sub('[أإآٱ]','ا',re.sub(MK,'',w)).replace('ى','ي')
lex=json.load(open('audit/lex.json',encoding='utf8'));rel=set(json.load(open('audit/rel_idx.json')))
G=json.load(open('audit/gen30.json',encoding='utf8'));L=[t for v in G.values() for t in v]
man={}
for pr in open('audit/vow_rel.txt',encoding='utf8').read().split():
    if '=' in pr:k,v=pr.split('=',1);man[bare(k)]=v
tok=re.compile(r'[ء-يٱ](?:[ء-يٱ]|'+MK+r')*')
def pick(b):
    f={k:v for k,v in lex[b].items() if re.search('[\u064B-\u0650]',k)}
    if not f:return None
    best=max(f,key=f.get)
    # i'rab ambiguity: variants that differ only by last mark -> pausal
    stems=collections.Counter()
    for form,c in f.items():stems[re.sub(r'('+FIN+r')(?!.*[ء-ي])','',form) if False else re.sub(FIN+r'$','',form)]+=c
    if len(stems)<len(f) or (len(f)>1 and len(set(re.sub(FIN+r'$','',x) for x in f))==1):
        return re.sub(FIN+r'$','',best)
    return best
KEEP=set('كهمنيوتا')
def pausal(form):
    base=re.sub(MK,'',form)
    if not base or base[-1] in KEEP:return form
    return re.sub('['+'\u064B-\u0650'+']$','',form)
def transplant(orig,form):
    form=pausal(form)
    fl=[(m.group(0)) for m in re.finditer(r'[ء-يٱ]'+MK+'*',form)]
    ol=re.findall(r'[ء-يٱ]',orig)
    if len(fl)!=len(ol):return None
    return ''.join(o+re.sub(r'^[ء-يٱ]','',f) for o,f in zip(ol,fl))
PREP={'من','الي','علي','عن','في','ب','ل'}
def allah(prev,w):
    b=bare(w)
    if b not in('الله','والله','فالله','بالله','لله','تالله','ولله'):return None
    core=re.sub(MK,'',w)
    k='ِ' if b in('بالله','لله','ولله','تالله') else None
    return k
out=[]
miss=collections.Counter();relmiss=0
LET='[\u0621-\u064A\u0671]'
def marks_of(w):
    r=[];
    for m in re.finditer('('+LET+')('+MK+'*)',w):r.append(set(m.group(2)))
    return r
def compat(old,new):
    a,b=marks_of(old),marks_of(new)
    return len(a)==len(b) and all(x<=y for x,y in zip(a,b))
TRANS={'حمد','احمد','اذكر','ذكر','يحب','يري','اعبد','نحمد','يحمد','نذكر','تذكر','يذكر','اشكر','نشكر','لعل','ان','سمع','ادع','يدعو','نسال','اسال','اعوذ','سال','يعلم','تعلم','يرضي'}
PREPS={'من','الي','علي','عن','في','بسم','رسول','عبد','اسم','عند','لدي','قبل','بعد','حب','كتاب','ذكر','نبي','ملائكة','عباد','دين','رحمة','طاعة','معصية','حق','حقوق','صفات','ايمان','خشية','رضا','عبادة'}
def vow_allah(prev,w):
    b=bare(w)
    if b!='الله' :return None
    pre=''
    pb=bare(prev) if prev else ''
    if pb in PREPS or pb.endswith('ك') and False:v='ِ'
    elif pb in TRANS:v='َ'
    else:v='ُ'
    return 'اللَّهِ'.replace('ِ',v) if False else ('ال'+'ل'+'ه'+v) if False else 'الله'+v
for i,t in enumerate(L):
    toks=[(m.start(),m.end(),m.group(0)) for m in tok.finditer(t)]
    res=[];prev=None;nxt=None
    for k,(s0,e0,w) in enumerate(toks):
        b=bare(w);r=w
        if len(b)>=2:
            if b=='الله' and not re.search(MK,w):
                r=vow_allah(prev,w)
            elif b=='من':
                nb=bare(toks[k+1][2]) if k+1<len(toks) else ''
                r='مَنْ' if (nb.startswith(('ي','ت')) and not nb.startswith('ال')) else ('مِنَ' if nb.startswith('ال') else 'مِنْ')
                r=transplant(w,r) or w
            else:
                f=man.get(b) if b in man else (pick(b) if b in lex else None)
                if f is None:miss[b]+=1
                else:
                    tr=transplant(w,f)
                    if tr and (not re.search(MK,w) or compat(w,tr)):r=tr
        res.append((s0,e0,r));prev=w
    o=[];p=0
    for s0,e0,r in res:o.append(t[p:s0]);o.append(r);p=e0
    o.append(t[p:]);out.append(''.join(o))
# check normalization
def vn(t):
    t=re.sub(MK,'',t);t=re.sub('[أإآ]','ا',t).replace('ى','ي');t=re.sub('[!؟?.,،:؛]+',' ',t);return re.sub(r'\s+',' ',t).strip()
bad=[i for i in range(len(L)) if vn(out[i])!=vn(L[i])];print('norm mismatch',len(bad))
mi=0
for i in rel:
    for w in tok.findall(out[i]):
        if len(bare(w))>1 and not re.search(MK,w) and bare(w)!='الله':mi+=1
print('rel lines unvoweled words left',mi,'| all unknown distinct',len(miss))
json.dump(out,open('audit/draft30.json','w'),ensure_ascii=False)
for i in (61,64,262,475,601,847):print(out[i])

left=collections.OrderedDict()
for i in rel:
    for w in tok.findall(out[i]):
        if len(bare(w))>1 and not re.search(MK,w) and bare(w)!='الله':left.setdefault(bare(w),w)
print(' '.join(left.values()))
