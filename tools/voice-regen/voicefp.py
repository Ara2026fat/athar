import json,subprocess,sys,os,random,collections,numpy as np
from multiprocessing import Pool
from scipy.fftpack import dct
B='/tmp/claude-0/-home-claude/78e3717a-6d9b-5d2e-9454-97afddc6ed13/scratchpad/basewt/'
SR=22050;N=1024;H=256
def mel(f):return 2595*np.log10(1+f/700)
def imel(m):return 700*(10**(m/2595)-1)
def fb(nm=40):
    pts=imel(np.linspace(mel(50),mel(8000),nm+2));bins=np.floor((N+1)*pts/SR).astype(int)
    M=np.zeros((nm,N//2+1))
    for i in range(nm):
        l,c,r=bins[i],bins[i+1],bins[i+2]
        for k in range(l,c):M[i,k]=(k-l)/max(1,c-l)
        for k in range(c,r):M[i,k]=(r-k)/max(1,r-c)
    return M
FB=fb();WIN=np.hanning(N)
def feat(job):
    url,off,ln=job
    try:
        with open(B+url,'rb') as f:f.seek(off);raw=f.read(ln)
        p=subprocess.run(['ffmpeg','-v','quiet','-i','pipe:0','-f','f32le','-ac','1','-ar',str(SR),'-'],input=raw,capture_output=True,timeout=30)
        x=np.frombuffer(p.stdout,dtype=np.float32)
        if len(x)<SR*0.5:return None
        fr=np.lib.stride_tricks.sliding_window_view(x,N)[::H]
        rms=np.sqrt((fr**2).mean(1));thr=max(rms.max()*0.15,1e-4);v=fr[rms>thr]
        if len(v)<5:return None
        S=np.abs(np.fft.rfft(v*WIN,axis=1))**2
        mf=dct(np.log(S@FB.T+1e-10),type=2,axis=1,norm='ortho')[:,1:21].mean(0)
        cen=((S*np.arange(N//2+1)).sum(1)/(S.sum(1)+1e-12)).mean()*SR/N
        tilt=np.log(S[:,5:60].sum(1)+1e-10).mean()-np.log(S[:,200:450].sum(1)+1e-10).mean()
        # f0 autocorr on voiced frames
        f0s=[]
        for w in v[::3][:120]:
            w=w-w.mean();ac=np.correlate(w,w,'full')[N-1:]
            lo,hi=int(SR/400),int(SR/70)
            seg=ac[lo:hi];k=seg.argmax()
            if ac[0]>0 and seg[k]/ac[0]>0.4:f0s.append(SR/(lo+k))
        f0=float(np.median(f0s)) if len(f0s)>=5 else float('nan')
        return list(mf)+[float(cen),float(tilt),f0,len(x)/SR]
    except Exception as e:return None
def jobs():
    out=[];rnd=random.Random(1)
    d=json.load(open(B+'story-index.json'));by=collections.defaultdict(list)
    for h,(pi,off,ln) in d['e'].items():by[pi].append((off,ln))
    for pi,it in by.items():
        pk=d['packs'][pi]
        if not os.path.exists(B+pk):continue
        if pk.startswith('sp_libfix') and pk not in('sp_libfix24.bin','sp_libfix25.bin') and len(it)>40:it=rnd.sample(it,40)
        for off,ln in it:out.append(('main',pk,pk,off,ln))
    v=json.load(open(B+'valley/audio/index.json'));by=collections.defaultdict(list)
    for h,(pi,off,ln) in v['e'].items():by[pi].append((off,ln))
    for pi,it in by.items():
        for off,ln in it:out.append(('valley',v['packs'][pi],'valley/audio/'+v['packs'][pi],off,ln))
    return out
if __name__=='__main__':
    J=jobs();print(len(J),flush=True)
    with Pool(2) as p:R=p.map(feat,[(j[2],j[3],j[4]) for j in J],chunksize=20)
    rows=[{'k':j[0],'pack':j[1],'off':j[3],'len':j[4],'f':r} for j,r in zip(J,R) if r]
    json.dump(rows,open('fp.json','w'));print('done',len(rows))
