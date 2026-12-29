import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from load import *
import json
LAM=np.array([[252.25166724,149472.67486623],[181.97970850,58517.81560260],[100.46691572,35999.37306329],[-4.56813164,19140.29934243],[34.33479152,3034.90371757],[50.07571329,1222.11494724],[314.20276625,428.49512595],[304.22289287,218.46515314],[238.96535011,145.18042903]]); D=np.pi/180
dat=[]
for i,n in enumerate(N):
    Z=np.concatenate([np.load(R+s+'_'+n+'.npy') for s in 'ab']); Z=Z[np.argsort(Z[:,0])]; t,a,L,*_=equi(Z); cy=t*10; tau=t/9.96
    d=np.unwrap((L-(LAM[i,0]+LAM[i,1]*cy)*D+np.pi)%(2*np.pi)-np.pi)/D; dat.append(d)
P=np.polynomial.polynomial; POL=[[0,0,0,0] for _ in N]; deg=[3,3,3,3,2,2,2,2,5]
def lam(i): return LAM[i,0]+LAM[i,1]*cy+P.polyval(tau,POL[i])
for it in range(8):
    slow=[[(3,1,0,0,0,0,0,0,0)] if 0 else [],[],[],[],[(4,2,5,-5)],[(4,2,5,-5)],[(6,1,7,-2)],[(6,1,7,-2)],[]]
    for i in range(9):
        cols=[tau**k for k in range(deg[i]+1)]
        for (p,a1,q,b1) in slow[i]:
            for h in (1,2):
                ph=h*(a1*lam(p)+b1*lam(q))*D
                for m in range(4): cols+= [np.cos(ph)*tau**m, np.sin(ph)*tau**m]
        c,*_=np.linalg.lstsq(np.array(cols).T,dat[i],rcond=None); r=dat[i]-np.array(cols).T@c; POL[i]=c[:deg[i]+1].tolist()
        if it==7: print(N[i],np.round(POL[i],5),'rms %.5f max %.4f'%(r.std(),np.abs(r).max()), 'slow', np.round(c[deg[i]+1:deg[i]+3],4) if slow[i] else '')
json.dump(dict(lam=LAM.tolist(),poly=POL,T=9.96),open(R+'mean.json','w'))
