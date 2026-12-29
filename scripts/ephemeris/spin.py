"""spin.py: constants of the Earth's axis on the new orbits, against La2004 as far as both reach"""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from lines import *
import erfa
class least_squares:   # Gauss-Newton with a numerical Jacobian
    def __init__(o,f,x,diff_step=1e-4,x_scale=None,max_nfev=5):
        x=np.array(x,float); 
        for _ in range(5):
            r=f(x); J=np.array([(f(x+np.eye(len(x))[i]*h)-r)/h for i,h in enumerate(np.array(x_scale)*.02)]).T; d=np.linalg.lstsq(J,-r,rcond=None)[0]; x=x+d
            if (np.abs(d)/np.array(x_scale)).max()<1e-3: break
        o.x=x
S2=np.pi/180/3600; EPS=84381.406*S2
def vondrak(y):
    ce,se=np.cos(EPS),np.sin(EPS); v=erfa.ltpequ(2000.+y); return np.array([v[0],ce*v[1]+se*v[2],-se*v[1]+ce*v[2]])
def orb(b,lim=None):
    t,E=series(lim); q,p=E[:,b,4],E[:,b,5]; r=np.sqrt(1-q*q-p*p); n=np.stack([2*p*r,-2*q*r,1-2*p*p-2*q*q],1); e=np.hypot(E[:,b,2],E[:,b,3]); return t,E,n,e
def run(t,n,e,s0,As,Am,law,geo,sub=1):
    """ds/dt = (Rate (s.n) - geo) (s x n); law(t) = factor on both torques. RK4 with 1000 years a step in a frame that turns with the mean precession (-50.3 arcsec a year about z), so the step sees only the small rest"""
    c=len(t)//2; R=(As*(1-e**2)**-1.5+Am)*law(t); W=-50.3*S2; ca,sa=np.cos(W*t),np.sin(W*t); m=np.stack([ca*n[:,0]+sa*n[:,1],-sa*n[:,0]+ca*n[:,1],n[:,2]],1); N=m.tolist(); R=R.tolist(); out={c:tuple(s0)}
    def f(s,i):
        m=N[i]; k=R[i]*(s[0]*m[0]+s[1]*m[1]+s[2]*m[2])-geo; return (k*(s[1]*m[2]-s[2]*m[1])+W*s[1],k*(s[2]*m[0]-s[0]*m[2])-W*s[0],k*(s[0]*m[1]-s[1]*m[0]))
    for d in (1,-1):
        s=tuple(s0); h=2*d*(t[1]-t[0]); i=c
        while 0<=i+2*d<len(t):
            k1=f(s,i); k2=f([a+h/2*b for a,b in zip(s,k1)],i+d); k3=f([a+h/2*b for a,b in zip(s,k2)],i+d); k4=f([a+h*b for a,b in zip(s,k3)],i+2*d); s=[a+h/6*(x+2*y+2*z+w) for a,x,y,z,w in zip(s,k1,k2,k3,k4)]; q=(s[0]**2+s[1]**2+s[2]**2)**.5; s=[a/q for a in s]; i+=2*d; out[i]=tuple(s)
    ix=np.array(sorted(out)); o=np.array([out[i] for i in ix]); return np.stack([ca[ix]*o[:,0]-sa[ix]*o[:,1],sa[ix]*o[:,0]+ca[ix]*o[:,1],o[:,2]],1),ix
def la():
    f=lambda p:np.array([[float(x.replace('D','E')) for x in l.split()] for l in open(R+p) if l.strip()]); a=f('INSOLN.LA2004.BTL.ASC'); b=f('INSOLP.LA2004.BTL.ASC'); a=a[np.argsort(a[:,0])]; b=b[np.argsort(b[:,0])]; return np.concatenate([a[a[:,0]<0],b])
def angles(o,ix,E,n):
    s=o; m=n[ix]; ob=np.arccos(np.clip((s*m).sum(1),-1,1)); g=np.cross(s,m); g/=np.linalg.norm(g,axis=1)[:,None]; k,h=E[ix,2,2],E[ix,2,3]; q,p=E[ix,2,4],E[ix,2,5]; x=np.sqrt(1-p*p-q*q); f_=np.stack([1-2*p*p,2*p*q,-2*p*x],1); g_=np.stack([2*p*q,1-2*q*q,2*q*x],1); P=k[:,None]*f_+h[:,None]*g_; P/=np.linalg.norm(P,axis=1)[:,None]; c=np.cross(m,g); return ob,np.arctan2((P*c).sum(1),(P*g).sum(1))
if __name__=='__main__':
    lim=float(sys.argv[1])*1e6; t,E,n,e=orb(2,lim); L=la(); q=np.abs(L[:,0]*1000)<lim-3000; Ly=L[q,0]*1000; Lob=L[q,2]; Llo=np.unwrap(L[q,3]); s0=vondrak(0.); print('span',t[0],t[-1])
    def dif(x):
        A,d1,d2=x[0],x[1]*1e-10,(x[2] if len(x)>2 else 0)*1e-17; o,ix=run(t,n,e,s0,A*.3147*S2,A*.6853*S2,lambda y:1+d1*y+d2*y*y,.0192*S2); ob,lo=angles(o,ix,E,n); tt=t[ix]; lo=np.unwrap(lo); d=np.interp(Ly,tt,lo)-Llo; d-=2*np.pi*np.round(d[len(d)//2]/2/np.pi); return np.degrees(np.interp(Ly,tt,ob)-Lob),np.degrees(d)
    x=[54.924,-5.5]+([0.] if len(sys.argv)>2 else []); 
    r=least_squares(lambda x:dif(x)[1][::20],x,diff_step=1e-4,x_scale=[.01,.1]+([1.] if len(x)>2 else []),max_nfev=9); do,dl=dif(r.x); print('A, d1 (1e-10), d2 (1e-17):',np.round(r.x,4),'| obliquity rms %.4f max %.4f | longitude rms %.3f max %.3f deg'%(do.std(),np.abs(do).max(),dl.std(),np.abs(dl).max())); f=np.polyfit(Ly/1e6,dl,3); print('longitude rest as a polynomial',np.round(f,4))
    for a in np.arange(-lim/1e6,lim/1e6,lim/4e6): w=(Ly/1e6>=a)&(Ly/1e6<a+lim/4e6); print('  %5.1f..%5.1f Myr obliquity rms %.4f, longitude mean %.2f rms %.2f'%(a,a+lim/4e6,do[w].std(),dl[w].mean(),dl[w].std()))
