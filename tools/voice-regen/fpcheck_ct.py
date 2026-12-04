import sys,json,glob,os,re,numpy as np
sys.path.insert(0,'/home/claude/athar/tools/voice-regen')
import voicefp as V
R='/home/claude/athar/';V.B=R
from multiprocessing import Pool
si=json.load(open(R+'story-index.json'));P=si['packs']
REF=['sp_libfix24.bin','sp_libfix25.bin','sp_libfix23.bin','sp_libfix22.bin']
import random;rnd=random.Random(1)
jobs=[]
for h,(pi,off,ln) in si['e'].items():
    if P[pi] in REF:jobs.append(('ref',P[pi],off,ln))
vi=json.load(open(R+'valley/audio/index.json'))
for h,(pi,off,ln) in vi['e'].items():
    if vi['packs'][pi]=='sp_rev28.bin':jobs.append(('ref','valley/audio/sp_rev28.bin',off,ln))
rnd.shuffle(jobs);ref=jobs[:400]
tg=[('c',os.path.basename(f),0,os.path.getsize(f)) for f in sorted(glob.glob(R+'c0*.mp3'))]+[('t',os.path.basename(f),0,os.path.getsize(f)) for f in sorted(glob.glob(R+'t0*.mp3'))]
def run(j):return V.feat((j[1] if '/' in j[1] or j[1].startswith('sp_') else j[1],j[2],j[3]))
with Pool(4) as p:
    fr=p.map(run,ref,chunksize=10);ft=p.map(run,tg,chunksize=5)
X=np.array([f for f in fr if f],float);mu=X[:,:22].mean(0);sd=X[:,:22].std(0)+1e-9
def dist(f):return float(np.sqrt((((np.array(f[:20])-mu[:20])/sd[:20])**2).mean()))
dr=np.array([dist(f) for f in fr if f]);thr=np.percentile(dr,95)
f0r=np.nanmedian([f[22] for f in fr if f]);print('ref n',len(dr),'p95',round(thr,2),'median',round(np.median(dr),2),'f0',round(f0r))
rows=[]
for j,f in zip(tg,ft):
    if f:rows.append((j[1],dist(f),f[22],f[20],f[23]))
    else:rows.append((j[1],None,None,None,None))
json.dump({'thr':thr,'rows':rows},open('/home/claude/work/fpcheck.json','w'))
out=[r for r in rows if r[1] is not None]
for k in ('c','t'):
    S=[r for r in out if r[0].startswith(k)];d=np.array([r[1] for r in S])
    print(k,len(S),'median dist',round(np.median(d),2),'share>p95',round((d>thr).mean()*100),'%','f0 med',round(np.nanmedian([r[2] for r in S])))
