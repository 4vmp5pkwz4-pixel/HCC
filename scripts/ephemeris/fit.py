"""fit.py PLANET THR MAXARG: elements of a planet over 20,000 years (DE441) as polynomials plus arguments built from the mean longitudes
and, for Jupiter and Saturn, the slow turn of their ellipses; the power near every argument is read from two Fourier transforms (two tables of
different step), so that no argument is taken for its alias"""
import sys, time, json, pickle, itertools; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from load import *
P0=int(sys.argv[1]); THR=float(sys.argv[2]); MAXN=int(sys.argv[3]); QUIET=len(sys.argv)>4
DEG=np.pi/180; P=np.polynomial.polynomial; big=P0>=4
MEAN=json.load(open(R+'mean.json')); LAM=np.array(MEAN['lam']); POL=[np.array(x) for x in MEAN['poly']]
G5,G6=4.25749/36.,28.2449/36.
PART={0:[1,2,3,4,5],1:[0,2,3,4,5],2:[0,1,3,4,5],3:[0,1,2,4,5,6],4:[5,6,7],5:[4,6,7],6:[4,5,7],7:[4,5,6,8],8:[4,5,6,7]}[P0]
BN=('b' if P0>=6 else '')+N[P0]
ZA,ZB=[np.load(R+s+'_'+BN+'.npy') for s in 'ab']; C=np.load(R+'c_'+BN+'.npy'); nA=len(ZA)
def prep(Z): t,a,L,k,h,q,p,n=equi(Z); return t/9.96,t*10,a,L,k+1j*h,q+1j*p
res=lambda L,cy:(L-(LAM[P0,0]+LAM[P0,1]*cy+P.polyval(cy/99.6,POL[P0]))*DEG+np.pi)%(2*np.pi)-np.pi
pa,pb,pc=prep(ZA),prep(ZB),prep(C)
def unw(p,ref=None):
    d=np.unwrap(res(p[3],p[1])); 
    if ref is not None: d+=2*np.pi*np.round((np.interp(0,ref[0],ref[1])-np.interp(0,p[1],d))/(2*np.pi))
    return d
da=unw(pa); db=unw(pb,(pa[1],da)); dc=unw(pc,(pa[1],da))
cat=lambda i:np.concatenate([pa[i],pb[i]]); tau,cy,a,z,s=[cat(i) for i in (0,1,2,4,5)]; dl=np.concatenate([da,db]); tauC,cyC,aC,LC,zC,sC=pc
KS=set()
def add(d):
    v=[0]*9
    for i,k in d: v[i]+=k
    if any(v): KS.add(tuple(v))
own=(20 if P0 in(4,5) else 16) if big else 20
for i,j in itertools.combinations([P0]+PART,2):
    m=own if P0 in (i,j) or (i,j)==(4,5) else 9
    for a1 in range(-m,m+1):
        for b1 in range(-m,m+1):
            if abs(a1+b1)<=(7 if P0 in(i,j) else 5): add([(i,a1),(j,b1)])
for j1,j2 in itertools.combinations(PART,2):
    for c1 in range(-(5 if big else 9),(5 if big else 9)+1):
        for a1 in range(-(7 if big else 9),(7 if big else 9)+1):
            for b1 in range(-(7 if big else 9),(7 if big else 9)+1):
                if abs(a1+b1+c1)<=(4 if big else 3) and c1 and a1 and b1: add([(P0,c1),(j1,a1),(j2,b1)])
KS=np.array(sorted(KS)); fr=KS@LAM[:,1]+np.array([sum(K[i]*POL[i][1]/99.6 for i in range(9)) for K in KS]); K1=np.abs(KS).sum(1); keep=(np.abs(fr)>360/(80. if P0 in(6,7) else 45.))&((K1<=6)|(np.abs(fr)<(3000 if big else 9000))&(K1<=12)|(np.abs(fr)<(900 if big else 1500))|((KS!=0).sum(1)==2)&(np.abs(KS.sum(1))<=2)|(big&(P0<7)&((KS[:,[0,1,2,3,6,7,8]]!=0).sum(1)==0)&(np.abs(KS.sum(1))<=7))); KS=KS[keep]; fr=fr[keep]
SUM=KS.sum(1); cost=np.abs(SUM)*1.0+.12*np.abs(KS).sum(1)
def ph(K,cy):
    f=(K@LAM[:,0])%360+((K@LAM[:,1])*cy)%360
    for i in range(9):
        if K[i]: f=f+K[i]*P.polyval(cy/99.6,POL[i])
    return np.exp(1j*DEG*f)
JS=P0 in(4,5) or P0==6
def bands(S,one):
    n=one-S
    if not JS: return [(0,0)]
    sg=1 if n>=0 else -1; return [(sg*(abs(n)-j),sg*j) for j in range(abs(n)+1)]
NF=1<<19; hA=(pa[1][-1]-pa[1][0])/(nA-1); hB=(pb[1][-1]-pb[1][0])/(len(pb[1])-1)
def spec(r):
    FA=np.fft.fft(r[:nA],NF); FB=np.fft.fft(r[nA:],NF)
    def at(f):      # f in degrees a century
        out=0
        for F,h,t0 in ((FA,hA,pa[1][0]),(FB,hB,pb[1][0])):
            x=((f/360*h)%1)*NF; i=np.floor(x).astype(int); u=x-i; out=out+(F[i%NF]*(1-u)+F[(i+1)%NF]*u)*np.exp(-1j*DEG*((f*t0)%360))
        return np.abs(out)/len(r)
    return at
print(BN,'arguments',len(KS),'samples',len(tau),flush=True)
def fit(y,yC,name,thr,deg,real,maxn,pw):
    """pw: the highest power of time that may ride on an argument"""
    t0=time.time(); one=0 if real else 1; cols=[tau**d for d in range(deg+1)]; colsC=[tauC**d for d in range(deg+1)]; fun=[]; have=set(); dead=set()
    def solve():
        M=np.array(cols).T; n=np.sqrt((np.abs(M)**2).mean(0)); M=(M/n).astype(float if real else complex); G=M.conj().T@M; c=np.linalg.solve(G+np.eye(len(G))*1e-9*len(M),M.conj().T@y); return c/n,y-M@c,yC-(np.array(colsC).T/n)@c,G,n
    def put(j,g5,g6,m):
        if (j,g5,g6,m) in have: return
        have.add((j,g5,g6,m)); fun.append((j,g5,g6,m))
        for cc,cyy,ta in ((cols,cy,tau),(colsC,cyC,tauC)):
            e=ph(KS[j],cyy)*np.exp(1j*DEG*(g5*G5+g6*G6)*cyy)*ta**m
            if real: cc.append(e.real); cc.append(e.imag)
            else: cc.append(e)
    c,r,rC,G,n=solve(); it=0
    while len(fun)<maxn and it<40:
        it+=1; g=np.zeros((pw+1,len(KS)))
        for m in range(pw+1):
            at=spec(r*tau**m); nm=np.mean(tau**(2*m))**.5
            for off5,off6 in ((0,0),) if not JS else tuple((u,v) for u in (-2,0,2) for v in range(-6,7)):
                f=fr+off5*G5+off6*G6; ok=np.ones(len(KS),bool)
                if JS: nn=one-SUM; ok=(off6*np.sign(nn)>=0)&(np.abs(off6)<=np.abs(nn))|((nn==0)&(off6==0))
                v=np.where(ok,at(f)*(2 if real else 1)/nm*(1 if m==0 else .9),0); g[m]=np.maximum(g[m],v)
        for (m,j) in dead: g[m,j]=0
        top=g.max()
        if top<thr: break
        cand=[(g[m,j],m,j) for m,j in zip(*np.where(g>.5*top))]; cand.sort(key=lambda u:-u[0]); used=[]; took=0
        for v,m,j in cand:
            if took>=10 or v<.5*top: break
            if any(abs(fr[j]-u)<5 for u in used): continue
            # among the arguments of nearly the same speed the simplest one is meant
            near=sorted((cost[q]+6*(1-g[m,q]/v),int(q)) for q in np.where((np.abs(fr-fr[j])<3)&(g[m]>.8*v))[0]); done=False
            for _,q in near:
                B=[(g5,g6) for (g5,g6) in bands(int(SUM[q]),one) if (q,g5,g6,m) not in have]
                if B:
                    for (g5,g6) in B: put(q,g5,g6,m)
                    done=True; break
            if done: used.append(fr[j]); took+=1
            else: dead.add((m,j))
        c,r,rC,G,n=solve()
    # take back what does not matter, one function after another, on the normal equations alone
    k0=deg+1; w=2 if real else 1; Nn=len(tau); I=np.linalg.inv(G+np.eye(len(G))*1e-9*Nn); cn=c*n; idx=list(range(len(fun))); alive=np.arange(len(cn))
    while idx:
        gg=[]
        for u in range(len(idx)):
            a0_=k0+w*u; B=I[a0_:a0_+w,a0_:a0_+w]; v=cn[a0_:a0_+w]; gg.append(float(np.real(v.conj()@np.linalg.solve(B,v)))/Nn)
        u=int(np.argmin(gg))
        if gg[u]**.5>=thr*.45: break
        B=np.arange(k0+w*u,k0+w*u+w); Rr=np.setdiff1d(np.arange(len(cn)),B); S=np.linalg.solve(I[np.ix_(B,B)],np.concatenate([I[np.ix_(B,Rr)],cn[B][:,None]],1)); I2=I[np.ix_(Rr,Rr)]-I[np.ix_(Rr,B)]@S[:,:-1]; cn=cn[Rr]-I[np.ix_(Rr,B)]@S[:,-1]; I=I2; idx.pop(u)
    if len(idx)<len(fun):
        for cc in (cols,colsC): cc[:]=cc[:k0]+[cc[k0+w*u+q] for u in idx for q in range(w)]
        fun=[fun[u] for u in idx]; c,r,rC,G,n=solve()
    print(f'  {name:7s} arguments {len(set(f[0] for f in fun)):4d} functions {len(fun):4d} rms {np.sqrt(np.mean(np.abs(r)**2)):.3e} max {np.abs(r).max():.3e} | fresh rms {np.sqrt(np.mean(np.abs(rC)**2)):.3e} max {np.abs(rC).max():.3e}  {time.time()-t0:.0f}s',flush=True)
    return dict(fun=[(KS[j].tolist(),g5,g6,m) for j,g5,g6,m in fun],c=c,deg=deg,real=real),r,rC
a0=a.mean(); PW=1 if JS else 2
DG={0:(2,3,5,4),1:(2,4,5,4),2:(2,4,5,4),3:(2,4,6,5),4:(2,4,6,5),5:(2,4,6,5),6:(2,3,6,4),7:(2,3,4,3),8:(3,8,8,6)}[P0]
o1,r1,ra=fit(a/a0,aC/a0,'a',THR*2,DG[0],True,MAXN,PW); o2,r2,rl=fit(dl,dc,'lambda',THR,DG[1],True,MAXN,PW); o3,r3,rz=fit(z,zC,'z',THR,DG[2],False,MAXN,PW); o4,r4,rs=fit(s,sC,'zeta',THR,DG[3],False,MAXN,PW)
o1['a0']=a0; out=dict(a=o1,l=o2,z=o3,s=o4); pickle.dump(out,open(f'{R}fit3_{N[P0]}.pkl','wb'))
t_,a_,L_,k_,h_,q_,p_,n_=equi(C); X=xyz(a_,L_,k_,h_,q_,p_); z1=zC-rz; s1=sC-rs; Y=xyz(aC-ra*a0,LC-rl,z1.real,z1.imag,s1.real,s1.imag); d=off(X,Y); yr=cyC*100
rr=np.abs(np.linalg.norm(Y,axis=0)-np.linalg.norm(X,axis=0))*149597870.7
print('  place, arcsec: rms %.2f'%np.sqrt(np.mean(d**2)),' max by years:',' '.join('%d…%d:%.1f'%(u,v,d[(yr>=u)&(yr<v)].max()) for u,v in ((-12000,-8000),(-8000,-5000),(-5000,-2000),(-2000,0),(0,2000),(2000,5000),(5000,8000))),' distance km: rms %.0f max %.0f'%(np.sqrt(np.mean(rr**2)),rr.max()),' functions',sum(len(out[k]['fun']) for k in out),flush=True)
np.save(R+'res_'+N[P0]+'.npy',np.array([cy,r2]))
