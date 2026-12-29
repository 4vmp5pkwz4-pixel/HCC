import sys,re,json,pickle; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from load import *
import erfa
D2=np.pi/180; mean=json.load(open(R+'mean.json')); src=open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..','index.html')).read()
tab=lambda n:np.array(json.loads('['+re.search(r'const '+n+r'=\[([^\]]*)\]',src).group(1)+']')).reshape(-1,5)
ML,MB=tab('CA_ML'),tab('CA_MB'); K=np.unique(np.concatenate([ML[:,:4],[[2,0,-1,-2]]]).astype(int),axis=0); KB=MB[:,:4].astype(int)
E=pickle.load(open(R+'fit3_emb.pkl','rb'))
def polyval(p,t): # polynomial part of an element (the slow one), t in millennia
    tau=t/9.96; nd=p['deg']+1; c=np.asarray(p['c'])[:nd]; return sum(c[d]*tau**d for d in range(nd))
def frame(t):
    z=polyval(E['s'],t); q,p=z.real,z.imag; x=np.sqrt(1-p*p-q*q); o=np.ones_like(q)
    return np.array([o-2*p*p,2*p*q,-2*p*x]),np.array([2*p*q,o-2*q*q,2*q*x]),np.array([2*p*x,-2*q*x,o-2*p*p-2*q*q])
def lamE(t): T=10*t; return mean['lam'][2][0]+mean['lam'][2][1]*T+sum(c*(T/99.6)**(k) for k,c in enumerate(mean['poly'][2]))+polyval(E['l'],t)/D2
def LAMB(b,t): T=10*t; return mean['lam'][b][0]+mean['lam'][b][1]*T+sum(c*(T/99.6)**(k) for k,c in enumerate(mean['poly'][b]))
def ecc(t): return polyval(E['z'],t)
def load(s):
    Z=np.concatenate([np.load(R+x+'_moon.npy') for x in s]); Z=Z[np.argsort(Z[:,0])]; t=(Z[:,0]-2451545.)/365250.; f,g,w=frame(t); r=Z[:,1:4].T; X,Y,W=(r*f).sum(0),(r*g).sum(0),(r*w).sum(0); d=np.sqrt(X*X+Y*Y+W*W); return t,np.arctan2(Y,X),np.arcsin(W/d),d*149597870.7
if __name__=='__main__':
    t=np.linspace(-1,1,5); print(lamE(t)[2],np.abs(ecc(t)),np.degrees(np.angle(ecc(t)))); print(K.shape,KB.shape,E['l']['deg'],np.asarray(E['l']['c'])[:5])
