import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from moon import *
DEG_=int(sys.argv[1]) if len(sys.argv)>1 else 8
def eqx(t): # longitude of the equinox of date in the frame f,g (deg), Vondrak
    out=[]; f,g,w=frame(t)
    for i,x in enumerate(t):
        M=erfa.ltecm(2000+x*1000); M0=EC0; v=M0@M[0]; out.append(np.degrees(np.arctan2(v@g[:,i],v@f[:,i])))
    return np.array(out)
EC0=erfa.ecm06(2451545.0,0.0); EC0=np.array([[1,0,0],[0,np.cos(84381.448/3600*D2),np.sin(84381.448/3600*D2)],[0,-np.sin(84381.448/3600*D2),np.cos(84381.448/3600*D2)]])
grid=np.linspace(-12.1,12.1,485); eg=np.unwrap(eqx(grid)*D2)/D2; pe=np.polynomial.polynomial.polyfit(grid/10,eg,14); eqs=lambda t:np.polynomial.polynomial.polyval(t/10,pe)
print('equinox fit',np.abs(eg-eqs(grid)).max()*3600,'arcsec')
def meeus(T): return (297.8501921+445267.1114034*T-0.0018819*T**2+T**3/545868-T**4/113065000, 134.9633964+477198.8675055*T+0.0087414*T**2+T**3/69699-T**4/14712000, 93.272095+483202.0175233*T-0.0036539*T**2-T**3/3526000+T**4/863310000)
B=np.array([meeus(0.),]).ravel(); RT=np.array([445267.1114034,477198.8675055,483202.0175233])
P0=[np.array([0,0,-.0018819e4,1e6/545868,-1e8/113065000]),np.array([0,0,.0087414e4,1e6/69699,-1e8/14712000]),np.array([0,0,-.0036539e4,-1e6/3526000,1e8/863310000])]
pv=np.polynomial.polynomial.polyval
class Mod: pass
def args(t,C):
    T=10*t; tau=t/10; D=[B[i]+(RT[i]*T)%360.+pv(tau,C[i]) for i in range(3)]; lE=lamE(t); z=ecc(t); vp=np.degrees(np.angle(z)); return D[0],lE-vp,D[1],D[2],lE,np.abs(z)/.01670858
AMP={'l':np.array([dict((tuple(r[:4].astype(int)),r[4]*1e-6) for r in ML).get(tuple(k),0.) for k in K]),'b':MB[:,4]*1e-6,'r':np.zeros(len(K)),'r0':385000.56}
for k,v in {(0,0,1,0):-20905.355,(2,0,-1,0):-3699.111,(2,0,0,0):-2955.968,(0,0,2,0):-569.925}.items(): AMP['r'][[tuple(x) for x in K].index(k)]=v
def extra_l(t,D,M,N,F,lE):
    A1=18*LAMB(1,t)-16*lE-N; return [A1,(D+lE+180-F)-eqs(t),lE-LAMB(4,t),LAMB(1,t)-lE,2*LAMB(1,t)-2*lE,8*LAMB(1,t)-13*lE,4*lE-8*LAMB(3,t)+3*LAMB(4,t),A1,A1,A1,8*LAMB(1,t)-13*lE]
PW=[0,0,0,0,0,0,0,1,2,3,1]
extra_b=lambda t,D,M,N,F,lE:[(D+lE+180)-eqs(t), 0*t+313.45+(481266.484*10*t)%360]
XL=np.zeros((11,2)); XB=np.zeros((2,2))
S=lambda x:np.sin((x%360)*D2); Cc=lambda x:np.cos((x%360)*D2)
def model(t,C,jac=False):
    D,M,N,F,lE,e=args(t,C); W1=D+lE+180.; AL=[K[:,0,None]*D+K[:,1,None]*M+K[:,2,None]*N+K[:,3,None]*F][0]; EL=e**np.abs(K[:,1,None]); s,c=S(AL)*EL,Cc(AL)*EL
    AB=KB[:,0,None]*D+KB[:,1,None]*M+KB[:,2,None]*N+KB[:,3,None]*F; EB=e**np.abs(KB[:,1,None]); sb,cb=S(AB)*EB,Cc(AB)*EB; xl=extra_l(t,D,M,N,F,lE); xb=extra_b(t,D,M,N,F,lE)
    l=W1+AMP['l']@s+sum((XL[i,0]*S(x)+XL[i,1]*Cc(x))*(t/10)**PW[i] for i,x in enumerate(xl)); b=AMP['b']@sb+sum(XB[i,0]*S(x)+XB[i,1]*Cc(x) for i,x in enumerate(xb)); r=AMP['r0']+AMP['r']@c
    if not jac: return l,b,r
    dl=[1+D2*(AMP['l']*K[:,j])@c if j==0 else D2*(AMP['l']*K[:,j])@c for j in (0,2,3)]; db=[D2*(AMP['b']*KB[:,j])@cb for j in (0,2,3)]; dr=[-D2*(AMP['r']*K[:,j])@s for j in (0,2,3)]
    return l,b,r,dl,db,dr,s,c,sb,xl,xb
wrap=lambda x:(x+180)%360-180
tt,lo,la,ds=load('ab'); C=[np.zeros(DEG_+1) for _ in range(3)]
for i in range(3): C[i][:5]=P0[i]
def solve(w,deg,amps,it):
    global C
    t=tt[w]; tau=t/10
    for _ in range(it):
        l,b,r,dl,db,dr,s,c,sb,xl,xb=model(t,C,True); V=np.array([tau**d for d in range(deg+1)]); y=np.concatenate([wrap(lo[w]/D2-l)*np.cos(la[w]),la[w]/D2-b,(ds[w]-r)/385000/D2]); cb_=np.cos(la[w]); g=1/385000/D2
        rows=[np.concatenate([V*(dl[j]*cb_),V*db[j],V*dr[j]*g],1) for j in range(3)]; z=lambda n:np.zeros((n,len(t)))
        if amps: rows+=[np.concatenate([s*cb_,z(len(K)),z(len(K))],1),np.concatenate([z(len(KB)),sb,z(len(KB))],1),np.concatenate([z(len(K)),z(len(K)),c*g],1),np.concatenate([z(1),z(1),np.ones((1,len(t)))*g],1),np.concatenate([np.array([f(x)*tau**PW[i] for i,x in enumerate(xl) for f in (S,Cc)])*cb_,z(22),z(22)],1),np.concatenate([z(4),np.array([f(x) for x in xb for f in (S,Cc)]),z(4)],1)]
        A=np.concatenate(rows); sc=np.sqrt((A*A).sum(1))+1e-300; A=A/sc[:,None]; G=A@A.T; G[np.diag_indices(len(G))]+=1e-12; x=np.linalg.solve(G,A@y)/sc; n=deg+1
        for j in range(3): C[j][:n]+=x[j*n:(j+1)*n]
        if amps:
            o=3*n; AMP['l']+=x[o:o+len(K)]; o+=len(K); AMP['b']+=x[o:o+len(KB)]; o+=len(KB); AMP['r']+=x[o:o+len(K)]; o+=len(K); AMP['r0']+=x[o]; o+=1; XL[:]+=x[o:o+22].reshape(11,2); o+=22; XB[:]+=x[o:o+4].reshape(2,2)
    l,b,r=model(t,C); return np.std(wrap(lo[w]/D2-l))*3600,np.std(la[w]/D2-b)*3600,np.std(ds[w]-r)
l,b,r=model(tt[np.abs(tt)<1],C); w=np.abs(tt)<1; print('Meeus arguments, |t|<1000 y:',np.std(wrap(lo[w]/D2-l)*3600),np.std((la[w]/D2-b)*3600),np.std(ds[w]-r))
for lim,deg,am,it in ((1.,2,False,3),(1.,2,True,3),(2.5,4,True,3),(5,5,True,3),(7.5,6,True,3),(10,DEG_,True,2),(12.1,DEG_,True,3)): print(lim,deg,solve(np.abs(tt)<lim,deg,am,it))
def more(n):
    global K,KB
    l,b,r=model(tt,C); D,M,N,F,lE,e=args(tt,C); G=[(d,m,nn,f) for d in range(0,9) for m in range(-3,4) for nn in range(-6,7) for f in range(-4,5) if (d,m,nn,f)>(0,0,0,0) and d+abs(m)+abs(nn)+abs(f)<=9]; Al=np.array([g for g in G if g[3]%2==0]); Ab=np.array([g for g in G if g[3]%2]); sub=slice(None,None,3); st=np.array([D,M,N,F])[:,sub]
    for A,res,what in ((Al,wrap(lo/D2-l)*np.cos(la),'l'),(Ab,la/D2-b,'b')):
        rr=(res-res.mean())[sub]; am=np.array([2*np.mean(rr*S(x@st)) for x in A.astype(float)]); have={tuple(x) for x in (K if what=='l' else KB)}; o=[i for i in np.argsort(-np.abs(am)) if tuple(A[i]) not in have][:n]; print(what,[(tuple(int(q) for q in A[i]),round(am[i]*3600,2)) for i in o[:6]])
        if what=='l': K=np.concatenate([K,A[o]]); AMP['l']=np.concatenate([AMP['l'],np.zeros(n)]); AMP['r']=np.concatenate([AMP['r'],np.zeros(n)])
        else: KB=np.concatenate([KB,A[o]]); AMP['b']=np.concatenate([AMP['b'],np.zeros(n)])
for _ in range(3): more(12); print(len(K),len(KB),solve(np.abs(tt)<12.1,DEG_,True,2))
t3,l3,b3,d3=load('c'); l,b,r=model(t3,C); e=wrap(l3/D2-l)*3600; print('fresh table: lon rms %.1f" max %.1f" lat rms %.1f" max %.1f" dist rms %.1f km max %.1f'%(e.std(),np.abs(e).max(),np.std(b3/D2-b)*3600,np.abs(b3/D2-b).max()*3600,np.std(d3-r),np.abs(d3-r).max()))
for a,b_ in ((-12,-10),(-10,-8),(-8,-5),(-5,-2),(-2,-.2),(-.2,.2),(.2,2),(2,5),(5,8)): q=(t3>=a)&(t3<b_); print(a,b_,'%.1f %.1f'%(e[q].std(),np.abs(e[q]).max()))
print([np.round(c,4).tolist() for c in C]); print('XL',XL*3600,'XB',XB*3600,'r0',AMP['r0'])
pickle.dump({'C':C,'AMP':AMP,'XL':XL,'XB':XB,'K':K,'KB':KB,'eq':pe,'B':B,'RT':RT},open(R+'moon.pkl','wb'))
