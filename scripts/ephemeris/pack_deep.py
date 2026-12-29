"""pack_deep.py SPAN_MYR: the slow shape of the orbits and the axes over millions of years -> data/deep.bin
inner four planets: table every 8000 years of z, zeta (demodulated, 16 bit) and of what is left of the mean longitude after a parabola (32 bit); outer five: turning arrows; five axes: table; beyond the table the inner four go on as arrows too"""
import sys,struct; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from axes import *; from deep import low,back,TAPS
SP=float(sys.argv[1])*1e6; H=8000.; NT=int(SP//H); FZ={0:6.,1:0.,2:0.,3:0.,8:0.}; FS={0:-6.,1:-3.,2:-3.,3:-3.,8:0.}; FA={'ven':20.,'emb':-33.,'mar':-7.,'jup':-2.9,'sat':-.75}
t,E=series(); dt=t[1]-t[0]; c=len(t)//2; assert t[-1]>=SP+13*H, (t[-1],SP+13*H)
st=int(round(H/dt)); cut=.5/H*.92; half=int(6*H/dt); T0=t[c]; print('middle',T0,'samples each side',NT)
def table(z,g): # low pass, then every H years
    y=z*np.exp(-1j*g*S2*(t if len(z)==len(t) else t[::2][:len(z)])); return y
def pick(y,step): # y on the grid step dt'; symmetric about t=0
    n=len(y)//2; d=int(round(H/step)); f=low(y.real,step,cut,int(6*H/step))+(1j*low(y.imag,step,cut,int(6*H/step)) if np.iscomplexobj(y) else 0); return f[n-NT*d:n+NT*d+1:d]
def check(tab,y,tt,g=0): r=back(tab,-NT*H,H,tt); w=np.abs(tt)<SP-6*H; d=np.abs(r-y)[w]; return d.std(),d.max()
out=[]; W=lambda f,*a: out.append(struct.pack('<'+f,*a))
W('IdI',0x44454550,H,NT)
def put16(z): # two components, one scale
    s=max(np.abs(z.real).max(),np.abs(z.imag).max())/32760; W('d',s); out.append(np.stack([np.round(z.real/s),np.round(z.imag/s)],1).astype('<i2').tobytes()); return s
def lines(tt,z,n,real,deg): # arrows, frequencies in turns a year
    fr,co,res=naff(tt,z,n,real=real,poly=deg+1); return fr,co,np.abs(res).std() if not real else res.std()
Y=t/1e6; LP=lambda y,f=1/11000.: low(y,dt,f,int(5/f/dt))
def put_lines(tt,z,n): 
    fr,co,rs=lines(tt,z,n,False,0); W('B',n); W('dd',co[0].real,co[0].imag)
    for f,a in zip(fr,co[1:]): W('ddd',f,a.real,a.imag)
    return rs
q=slice(None,None,8)   # every 4000 years for the arrows
for b in range(9):
    z=E[:,b,2]+1j*E[:,b,3]; s=E[:,b,4]+1j*E[:,b,5]; l=E[:,b,1]; w=np.abs(t)<=SP; p=np.polyfit(Y[w],l[w],2)[::-1]
    if b in FZ:
        rest=l-np.polyval(p[::-1],Y); W('ddd',*p); yz=z*np.exp(-1j*FZ[b]*S2*t); ys=s*np.exp(-1j*FS[b]*S2*t); a=pick(yz,dt); W('d',FZ[b]); put16(a); e1=check(a,yz,t); a2=pick(ys,dt); W('d',FS[b]); put16(a2); e2=check(a2,ys,t); r=pick(rest,dt) if b<8 else None
        if b==8:   # the libration of Pluto with Neptune takes 19,900 years: twice as many samples
            h2=H/2; f=low(rest,dt,.5/h2*.92,int(6*h2/dt)); d2=int(round(h2/dt)); r=f[c-2*NT*d2:c+2*NT*d2+1:d2]; rr=back(r,-NT*H,h2,t); w8=np.abs(t)<SP-6*H; e3=(np.abs(rr-rest)[w8].std(),np.abs(rr-rest)[w8].max())
        else: e3=check(r,rest,t)
        out.append(r.astype('<f4').tobytes())
        r1=put_lines(t[w][q],z[w][q],20); r2=put_lines(t[w][q],s[w][q],20); print(N[b],'table z %.1e/%.1e zeta %.1e/%.1e lambda %.1e/%.1e | arrows beyond: z %.1e zeta %.1e | parabola'%(*e1,*e2,*e3,r1,r2),np.round(p,4),'rest of the longitude %.3f'%rest[w].std(),flush=True)
    else:
        zl=LP(z.real)+1j*LP(z.imag); sl=LP(s.real)+1j*LP(s.imag); ll=LP(l); n1,n2,n3=16,12,10
        r1=put_lines(t[w][q],zl[w][q],n1); r2=put_lines(t[w][q],sl[w][q],n2); tt=t[w][q]; fr,co,res=naff(tt/1.,ll[w][q],n3,real=True,poly=3)
        # polynomial in naff runs over tt**k, badly scaled: do it anew in Myr
        M=np.array([(tt/1e6)**k for k in range(3)]+[f(2*np.pi*x*tt) for x in fr for f in (np.cos,np.sin)]).T; co=np.linalg.lstsq(M,ll[w][q],rcond=1e-12)[0]; res=ll[w][q]-M@co; W('B',len(fr)); W('ddd',*co[:3])
        for i,f in enumerate(fr): W('ddd',f,co[3+2*i],co[4+2*i])
        print(N[b],'arrows: z %.1e zeta %.1e lambda %.1e'%(r1,r2,res.std()),'of a wander of %.1e'%(ll[w][q]-np.polyval(np.polyfit(tt/1e6,ll[w][q],2),tt/1e6)).std(),'parabola',np.round(co[:3],3),'periods',[int(1/f) for f in fr[:6]],flush=True)
for nm in ('ven','emb','mar','jup','sat'):
    ta,o,n,Ea,ix=axis(nm); y=(o[:,0]+1j*o[:,1])*np.exp(-1j*FA[nm]*S2*ta); da=ta[1]-ta[0]; k=len(ta)//2; assert abs(ta[k])<1; a=pick(y,da); W('d',FA[nm]); put16(a); r=back(a,-NT*H,H,ta); w=np.abs(ta)<SP-6*H; print(nm,'axis: %.1e/%.1e'%(np.abs(r-y)[w].std(),np.abs(r-y)[w].max()),flush=True)
B_=b''.join(out); open(__import__('os').environ.get('EPHEMERIS_WORK','work')+'/deep.bin','wb').write(B_); import zlib; print(len(B_),'bytes;',len(zlib.compress(B_,9)),'compressed')
