import re,os,json,collections
def vn(t):
    t=t.replace('ﷺ','صلى الله عليه وسلم');t=re.sub('[\u064B-\u065F\u0670\u0640]','',t);t=re.sub('[أإآ]','ا',t);t=t.replace('ى','ي')
    t=re.sub('[!؟?.,،:؛]+',' ',t);t=re.sub(r'\s+',' ',t);return t.strip(' ')
def vh(t):
    x=5381
    for ch in vn(t):x=(((x<<5)+x)^ord(ch))&0xFFFFFFFF
    return format(x,'x')
si=json.load(open('story-index.json'));P=si['packs']
known=json.load(open('../audit/maintxt.json'))['m']
need={}
for h,(pi,off,ln) in si['e'].items():
    p=P[pi]
    if p.startswith(('sp_libfix','sp_rev')):continue
    if f'{pi}|{off}|{ln}' not in known:need[h]=p
print('unknown',len(need))
found={}
lit=re.compile(r'"((?:[^"\\\n]|\\.){4,})"|\'((?:[^\'\\\n]|\\.){4,})\'|`([^`]{4,})`')
files=[]
for r,d,f in os.walk('.'):
    if any(x in r for x in ('node_modules','.git','/valley/audio','/preview')):continue
    for n in f:
        if n.endswith(('.js','.html','.json','.md','.txt','.py')):files.append(os.path.join(r,n))
def cands(s):
    s=s.replace('\\n','\n').replace('\\"','"').replace("\\'","'")
    yield s
    for line in s.split('\n'):
        yield line
        for sen in re.split(r'[.!؟?]+\s+',line):yield sen
for f in files:
    try:
        if os.path.getsize(f)>8e6:continue
        s=open(f,encoding='utf8',errors='ignore').read()
    except:continue
    if not re.search('[\u0600-\u06FF]',s):continue
    for m in lit.finditer(s):
        t=next(g for g in m.groups() if g)
        if not re.search('[\u0600-\u06FF]',t):continue
        for c in cands(t):
            if len(c)<3:continue
            h=vh(c)
            if h in need and h not in found:found[h]=(c,f)
print('found',len(found))
by=collections.Counter(need[h] for h in need);fb=collections.Counter(need[h] for h in found)
for p,n in by.most_common():print(p,n,fb[p])
json.dump({h:{'t':c,'f':f,'p':need[h]} for h,(c,f) in found.items()},open('../audit/brute.json','w'),ensure_ascii=False)
