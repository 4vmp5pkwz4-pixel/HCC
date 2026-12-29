import numpy as np, sys, os
R=__import__('os').environ.get('EPHEMERIS_WORK','work')+'/'
N=['mer','ven','emb','mar','jup','sat','ura','nep','plu']
def read(name):
    out=[]; on=False
    for l in open(R+name+'.txt'):
        if l.startswith('$$SOE'): on=True; continue
        if l.startswith('$$EOE'): break
        if on:
            p=l.split(','); out.append([float(p[0])]+[float(x) for x in p[2:14]])
    return np.array(out)
def equi(A):
    """JD, EC QR IN OM W TP N MA TA A AD PR -> T (Julian millennia from J2000), a, L (unwrapped, rad), k,h,q,p"""
    D=np.pi/180; t=(A[:,0]-2451545.0)/365250.0; e=A[:,1]; i=A[:,3]*D; O=A[:,4]*D; w=A[:,5]*D; M=A[:,8]*D; a=A[:,10]; n=A[:,7]*D
    W=O+w; L=(W+M)%(2*np.pi)
    return t,a,L,e*np.cos(W),e*np.sin(W),np.sin(i/2)*np.cos(O),np.sin(i/2)*np.sin(O),n
def xyz(a,L,k,h,q,p):
    e=np.hypot(k,h); W=np.arctan2(h,k); M=(L-W+np.pi)%(2*np.pi)-np.pi; E=M+e*np.sin(M)
    for _ in range(12): E=E-(E-e*np.sin(E)-M)/(1-e*np.cos(E))
    X=a*(np.cos(E)-e); Y=a*np.sqrt(1-e*e)*np.sin(E); s=np.hypot(q,p); c=np.sqrt(1-s*s); O=np.arctan2(p,q); u=W-O
    ci=1-2*s*s; si=2*s*c; cu,su,cO,sO=np.cos(u),np.sin(u),np.cos(O),np.sin(O)
    return np.array([(cu*cO-su*sO*ci)*X+(-su*cO-cu*sO*ci)*Y,(cu*sO+su*cO*ci)*X+(-su*sO+cu*cO*ci)*Y,su*si*X+cu*si*Y])
def off(A,B):
    """angle between two directions in arcsec"""
    c=np.cross(A.T,B.T); return np.degrees(np.arctan2(np.linalg.norm(c,axis=1),(A*B).sum(0)))*3600
if __name__=='__main__':   # every table fetched by get.sh, as numbers: a_ and b_ for the fit, c_ only for the test
    import glob
    for f in sorted(glob.glob(R+'[abc]_*.txt')):
        n=os.path.basename(f)[:-4]; out=[]; on=False
        if n.endswith('_moon'):      # places against the Earth: JD, x, y, z in au
            for l in open(f):
                if l.startswith('$$SOE'): on=True; continue
                if l.startswith('$$EOE'): break
                if on: p=l.split(','); out.append([float(p[0])]+[float(x) for x in p[2:5]])
            A=np.array(out)
        else: A=read(n)
        np.save(R+n+'.npy',A); print(n,A.shape,A[0,0],A[-1,0])
