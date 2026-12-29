"""refine.py PLANET [DAYS]: the theory of a planet solved once more without the arguments that no law of perturbations knows: an argument that runs
faster than DAYS and does not hold the planet's own longitude together with at most one other planet (or giants only) is an alias of the
asteroids' slow pull; it fits the tables and shakes the path between them"""
import sys, json, pickle; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from load import *
P0=int(sys.argv[1]); DAYS=float(sys.argv[2]) if len(sys.argv)>2 else 3000.; DEG=np.pi/180; P=np.polynomial.polynomial
MEAN=json.load(open(R+'mean.json')); LAM=np.array(MEAN['lam']); POL=[np.array(x) for x in MEAN['poly']]; G5,G6=4.25749/36.,28.2449/36.
BN=('b' if P0>=6 else '')+N[P0]; ZA,ZB=[np.load(R+s+'_'+BN+'.npy') for s in 'ab']; C=np.load(R+'c_'+BN+'.npy'); nA=len(ZA)
def prep(Z): t,a,L,k,h,q,p,n=equi(Z); return t/9.96,t*10,a,L,k+1j*h,q+1j*p
res=lambda L,cy:(L-(LAM[P0,0]+LAM[P0,1]*cy+P.polyval(cy/99.6,POL[P0]))*DEG+np.pi)%(2*np.pi)-np.pi
pa,pb,pc=prep(ZA),prep(ZB),prep(C)
def unw(p,ref=None):
    d=np.unwrap(res(p[3],p[1]))
    if ref is not None: d+=2*np.pi*np.round((np.interp(0,ref[0],ref[1])-np.interp(0,p[1],d))/(2*np.pi))
    return d
da=unw(pa); db=unw(pb,(pa[1],da)); dc=unw(pc,(pa[1],da)); cat=lambda i:np.concatenate([pa[i],pb[i]]); tau,cy,a,z,s=[cat(i) for i in (0,1,2,4,5)]; dl=np.concatenate([da,db]); tauC,cyC,aC,LC,zC,sC=pc
def ph(K,cy):
    f=(K@LAM[:,0])%360+((K@LAM[:,1])*cy)%360
    for i in range(9):
        if K[i]: f=f+K[i]*P.polyval(cy/99.6,POL[i])
    return np.exp(1j*DEG*f)
OUT=pickle.load(open(R+'fit3_'+N[P0]+'.pkl','rb')); a0=OUT['a']['a0']
def lawful(f,el):
    K=np.array(f[0]); fr=abs(K@LAM[:,1]+f[1]*G5+f[2]*G6); per=360/fr*36525 if fr else 1e30
    if per>DAYS: return True
    o=[j for j in range(9) if K[j] and j!=P0]
    if K[P0] and len(o)<=1: return np.abs(K).max()<=12
    if not K[P0] and len(o)==1: return np.abs(K).max()<=6
    if all(j>=4 for j in o) and P0>=4: return True
    return np.abs(K).max()<=5 and all(j>=4 for j in o) and K[P0]!=0
def solve(y,yC,E,el,first=''):
    fun=[f for f in E['fun'] if lawful(f,el)]; real=E['real']; deg=E['deg']
    cols=[tau**d for d in range(deg+1)]; colsC=[tauC**d for d in range(deg+1)]
    for K,g5,g6,m in fun:
        for cc,cyy,ta in ((cols,cy,tau),(colsC,cyC,tauC)):
            e=ph(np.array(K),cyy)*np.exp(1j*DEG*(g5*G5+g6*G6)*cyy)*ta**m
            if real: cc.append(e.real); cc.append(e.imag)
            else: cc.append(e)
    M=np.array(cols).T; n=np.sqrt((np.abs(M)**2).mean(0)); M=(M/n).astype(float if real else complex); G=M.conj().T@M; c=np.linalg.solve(G+np.eye(len(G))*1e-9*len(M),M.conj().T@y); r=y-M@c; rC=yC-(np.array(colsC).T/n)@c
    drop=[(tuple(int(x) for x in f[0]),f[3],round(360/abs(np.array(f[0])@LAM[:,1]+f[1]*G5+f[2]*G6)*36525,1)) for f in E['fun'] if not lawful(f,el)]
    print(f"  {el} functions {len(E['fun'])} -> {len(fun)} rms {np.sqrt(np.mean(np.abs(r)**2)):.3e} | fresh {np.sqrt(np.mean(np.abs(rC)**2)):.3e} max {np.abs(rC).max():.3e} dropped {drop[:9]}",flush=True)
    return dict(fun=fun,c=c/n,deg=deg,real=real),rC
print(BN); o1,ra=solve(a/a0,aC/a0,OUT['a'],'a'); o2,rl=solve(dl,dc,OUT['l'],'l'); o3,rz=solve(z,zC,OUT['z'],'z'); o4,rs=solve(s,sC,OUT['s'],'s'); o1['a0']=a0; out=dict(a=o1,l=o2,z=o3,s=o4); pickle.dump(out,open(f'{R}fit4_{N[P0]}.pkl','wb'))
t_,a_,L_,k_,h_,q_,p_,n_=equi(C); X=xyz(a_,L_,k_,h_,q_,p_); z1=zC-rz; s1=sC-rs; Y=xyz(aC-ra*a0,LC-rl,z1.real,z1.imag,s1.real,s1.imag); d=off(X,Y); rr=np.abs(np.linalg.norm(Y,axis=0)-np.linalg.norm(X,axis=0))*149597870.7
print('  place, arcsec: rms %.2f max %.1f distance km: rms %.0f max %.0f functions %d'%(np.sqrt(np.mean(d**2)),d.max(),np.sqrt(np.mean(rr**2)),rr.max(),sum(len(out[k]['fun']) for k in out)),flush=True)
