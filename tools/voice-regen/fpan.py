import json,numpy as np,collections
from sklearn.cluster import KMeans
R=json.load(open('fp.json'))
REF={'sp_libfix24.bin','sp_libfix25.bin','sp_rev28.bin','sp_libfix23.bin','sp_libfix22.bin'}
X=np.array([r['f'] for r in R],dtype=float)  # 20 mfcc, cen, tilt, f0, dur
key=[(r['k'],r['pack']) for r in R]
ref=np.array([(r['pack'] in REF) for r in R])
Xr=X[ref]
mu=np.nanmean(Xr[:,:22],0);sd=np.nanstd(Xr[:,:22],0)+1e-9
Z=(X[:,:22]-mu)/sd
d=np.sqrt(np.nansum(Z[:,:20]**2,1)/20)
thr=np.percentile(d[ref],95)
print('reference clips',ref.sum(),'f0 median',np.nanmedian(Xr[:,22]),'centroid',np.median(Xr[:,20]),'dist95',round(thr,2))
by=collections.defaultdict(list)
for i,k in enumerate(key):by[k].append(i)
rows=[]
for k,ix in by.items():
    ix=np.array(ix);f0=np.nanmedian(X[ix,22]);cen=np.median(X[ix,20]);tl=np.median(X[ix,21])
    rows.append((k[0],k[1],len(ix),f0,cen,tl,np.median(d[ix]),(d[ix]>thr).mean()))
rows.sort(key=lambda r:-r[6])
print('%-7s %-22s %4s %6s %6s %6s %6s %6s'%('kind','pack','n','f0','cent','tilt','dist','>p95'))
for r in rows:print('%-7s %-22s %4d %6.0f %6.0f %6.1f %6.2f %5.0f%%'%(r[0],r[1],r[2],r[3],r[4],r[5],r[6],100*r[7]))
# clustering on standardized mfcc+f0+cen
F=np.c_[Z[:,:20],(X[:,22]-np.nanmean(Xr[:,22]))/np.nanstd(Xr[:,22])]
F=np.nan_to_num(F)
for k in (2,3,4):
    km=KMeans(k,n_init=10,random_state=0).fit(F);lab=km.labels_
    print('\nk=',k,'reference share per cluster',[round(float((lab[ref]==c).mean()),2) for c in range(k)])
    ct=collections.defaultdict(lambda:[0]*k)
    for l,kk in zip(lab,key):ct[kk][l]+=1
    odd=[(kk,v) for kk,v in ct.items() if sum(v)>=8 and max(v)/sum(v)<0.8]
    print(' packs mixed:',len(odd))
json.dump([[r[0],r[1],r[2],float(r[3]),float(r[4]),float(r[5]),float(r[6]),float(r[7])] for r in rows],open('fp_rows.json','w'))
