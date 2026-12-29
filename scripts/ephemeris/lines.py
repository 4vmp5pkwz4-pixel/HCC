"""lines.py: the slow motion of the orbits as sums of turning arrows (Laskar's frequency analysis): z, zeta and the slow part of the mean longitude, from my own integration.
The elements of the integration are means under a Hann window of 1000 years; the damping of every line by the window is taken out again."""
import sys,pickle; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from load import *
B=__import__('os').environ.get('EPHEMERIS_WORK','work')+'/'; AS=np.pi/180/3600
def series(lim=None):
    A=np.fromfile(B+'past.bin'); A=A[:len(A)//55*55].reshape(-1,55); C=np.fromfile(B+'future.bin'); C=C[:len(C)//55*55].reshape(-1,55); n=min(len(A),len(C)); A=A[1:n]; C=C[1:n]
    # the window at t = 0 is only half filled on both sides: the mean of both halves is the whole
    P=np.fromfile(B+'past.bin')[:55]; Q=np.fromfile(B+'future.bin')[:55]; M=(P+Q)/2; X=np.concatenate([A[::-1],M[None],C]); t=X[:,0]; E=X[:,1:].reshape(-1,9,6); E[:,:,1]=np.unwrap(E[:,:,1],axis=0)
    if lim: w=np.abs(t)<=lim; t=t[w]; E=E[w]
    return t,E
damp=lambda f,T=1000.: np.where(np.abs(f*T)<1e-9,1.,np.sinc(f*T/1.)/(1-(f*T)**2+1e-300))   # f in turns a year; Hann of full width 2*500 y
def naff(t,z,n,real=False,tol=0,poly=1,fmin=0,quiet=True):
    """greedy: the strongest line of the residual under a cosine window, its frequency refined, then all amplitudes anew by least squares"""
    N=len(t); dt=t[1]-t[0]; w=.5-.5*np.cos(2*np.pi*(np.arange(N)+.5)/N); fr=[]; x=2*(t-t.mean())/(t[-1]-t[0]); tt=t; base=[x**k for k in range(poly)]
    res=z-z.mean() if poly else z.copy(); NF=1<<int(np.ceil(np.log2(N*4))); F0=np.fft.fftfreq(NF,dt)
    def design(): 
        c=list(base)
        for f in fr: e=np.exp(2j*np.pi*f*tt); c+= [e.real,e.imag] if real else [e]
        return np.array(c).T
    def spec(f,r): return np.abs((r*w*np.exp(-2j*np.pi*f*tt)).sum())
    for it in range(n):
        S=np.abs(np.fft.fft(res*w,NF)); 
        if real: S=np.where(F0>0,S,0)
        for f in fr: S[np.abs(F0-f)<1.2/(N*dt)]=0
        if fmin: S[np.abs(F0)<fmin]=0
        k=int(S.argmax()); f=F0[k]; h=1/(NF*dt)
        a,b=f-h,f+h
        for _ in range(28):
            m1=a+.382*(b-a); m2=a+.618*(b-a)
            if spec(m1,res)>spec(m2,res): b=m2
            else: a=m1
        fr.append((a+b)/2); M=design(); c=np.linalg.lstsq(M,z,rcond=1e-10)[0]; res=z-M@c
        if tol and np.abs(res).std()<tol: break
    return np.array(fr),c,res
if __name__=='__main__':
    t,E=series(); print('years',t[0],t[-1],len(t)); 
    for b in range(4,9):
        for nm,z,n in (('z',E[:,b,2]+1j*E[:,b,3],14),('s',E[:,b,4]+1j*E[:,b,5],10)):
            fr,c,r=naff(t,z,n); print(N[b],nm,'rms %.1e'%np.abs(r).std(),[(round(f*360*3600,4),float('%.3g'%abs(a))) for f,a in list(zip(fr,c[1:]))[:9]])
        l=E[:,b,1]; fr,c,r=naff(t,l,10,real=True,poly=3); print(N[b],'l std %.2e -> %.1e'%(l.std(),r.std()),[(round(1/f,0),float('%.2g'%np.hypot(c[3+2*i],c[4+2*i]))) for i,f in enumerate(fr[:6])])
