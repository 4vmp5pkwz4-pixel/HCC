"""axes.py: the poles of Venus, Earth, Mars, Jupiter and Saturn over millions of years, integrated on my own orbits. Each has one measured number, the speed of its precession today; the Earth has a second one, the slow weakening of the Moon's pull as she recedes.
Measured: Venus 44.58 +- 3.3 "/yr, pole 272.7391/67.1510 (Margot et al. 2021); Mars from the IAU series 2015 (Kuchynka et al. 2014, pck00011.tpc); Jupiter 2.64..3.17 "/yr (Saillenfest et al. 2020); Saturn .747...894 (Saillenfest et al. 2021)"""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from spin import *
D=np.pi/180
def pole(ra,de): # equatorial J2000 degrees -> ecliptic J2000
    c,s=np.cos(EPS),np.sin(EPS); v=np.array([np.cos(ra*D)*np.cos(de*D),np.sin(ra*D)*np.cos(de*D),np.sin(de*D)]); return np.array([v[0],c*v[1]+s*v[2],-s*v[1]+c*v[2]])
def mars(T): return pole(317.269202-.10927547*T+.419057*np.sin((79.398797+.5042615*T)*D),54.432516-.05827105*T+1.591274*np.cos((166.325722+.5042615*T)*D))
GEO=lambda a,n: 1.5*1.476625/(a*149597870.7)*n*3600   # geodesic precession, arcsec a year; n degrees a year
def rate(p,dp,n0): # speed of precession about the orbit's pole from the speed of the pole (per century)
    e=np.cross(p,n0); return np.linalg.norm(dp)/np.linalg.norm(e)/S2/100
AX={}
def axis(name,lim=None):
    b={'ven':1,'emb':2,'mar':3,'jup':4,'sat':5}[name]; t,E,n,e=orb(b,lim); c=len(t)//2; n0=n[c]; e0=e[c]
    if name=='emb': p0=vondrak(0.); As,Am,law,geo=54.9308*.3147*S2,54.9308*.6853*S2,(lambda y:1-5.3275e-10*y),.0192*S2
    else:
        if name=='ven': p0=pole(272.73911,67.15100); r=44.58; geo=GEO(.7233,585.178)
        if name=='mar': p0=mars(0.); r=rate(p0,mars(.5)-mars(-.5),n0); geo=GEO(1.52368,191.4)
        if name=='jup': p0=pole(268.056595,64.495303); r=None; A=2.905; geo=GEO(5.2026,30.35)
        if name=='sat': p0=pole(40.589,83.537); r=None; A=.8205; geo=GEO(9.5549,12.22)
        if r: A=((r+geo) if name!='ven' else -(r-geo))/(p0@n0)*(1-e0**2)**1.5   # Venus turns the other way round, so her north pole runs forward about the pole of the orbit, not backward
        As,Am,law,geo=A*S2,0.,(lambda y:1+0*y),geo*S2
        print(name,'obliquity today %.4f deg, A %.4f arcsec/yr, geodesic %.4f'%(np.degrees(np.arccos(p0@n0)),A,geo/S2),'precession rate',r)
    o,ix=run(t,n,e,p0,As,Am,law,geo); return t[ix],o,n[ix],E[ix],ix
if __name__=='__main__':
    for nm in ('ven','mar','jup','sat','emb'):
        t,o,n,E,ix=axis(nm); ob=np.degrees(np.arccos(np.clip((o*n).sum(1),-1,1))); y=t/1e6
        print(nm,'span %.2f..%.2f'%(y[0],y[-1]),' '.join('%g..%g: %.2f-%.2f'%(a,a+1,ob[(y>=a)&(y<=a+1)].min(),ob[(y>=a)&(y<=a+1)].max()) for a in range(int(np.ceil(y[0])),int(y[-1]))),flush=True)
        if nm=='ven': c=len(t)//2; print('   Venus: motion of the pole today, against the paper RA -.08154 Dec -.04739 deg/century:'); v=(o[c+1]-o[c-1])/(t[c+1]-t[c-1])*100; ce,se=np.cos(EPS),np.sin(EPS); p=o[c]; q=lambda p:(np.degrees(np.arctan2(ce*p[1]-se*p[2],p[0])),np.degrees(np.arcsin(se*p[1]+ce*p[2]))); a,b=q(p-v/2),q(p+v/2); print('   ',b[0]-a[0],b[1]-a[1])
        if nm=='mar': c=len(t)//2; print('   Mars: pole after 1000 years, mine',o[c+1],'IAU',mars(10.))
        if nm=='emb':
            w=np.abs(t)<=2e5; V=np.array([vondrak(x) for x in t[w]]); d=np.degrees(np.arccos(np.clip((o[w]*V).sum(1),-1,1))); print('   Earth against Vondrak:',[(int(a),round(float(x),4)) for a,x in zip(t[w],d) if abs(a) in (1000,2000,5000,8000,10000,12000,20000,50000,100000,200000)])
