# the lag of the clock: spline table of 720 BC - 1962, then the IERS series EOP 20 C04 every half year -> src/ca-lag.js
import numpy as np, erfa
D=__import__('os').environ.get('EPHEMERIS_WORK','work')+'/'
d=np.load(D+'delta_t.npz')['Table-S15.2020.txt'].T; d=d[d[:,1]<=1962]
def g(x,n=3):
    s=('%.*f'%(n,x)).rstrip('0').rstrip('.'); s=s.replace('-0.','-.'); s=s[1:] if s.startswith('0.') else s; return s if s not in ('','-','-0') else '0'
Y=[int(r[0]) for r in d]+[int(d[-1][1])]; assert Y[-1]==1962
C=[g(v) for r in d for v in r[2:]]
Z=[]; last=None
for l in open(D+'c04.txt'):
    if l.startswith('#'): continue
    p=l.split(); y,m,da=map(int,p[:3]); u=float(p[7]); t=32.184+erfa.dat(y,m,da,0.)-u
    if da==1 and m in (1,7): Z.append(t)
    last=(y,m,da,t)
print('last day of the series',last,'half years',len(Z),'first',Z[0],'last',Z[-1])
# 2027.0: USNO bulletin of 24 Dec 2026 (UT1-UTC -0.1148429 s, -0.00061 a day)
while len(Z)<130: raise SystemExit('missing')
Z=Z[:130]; Z.append(32.184+37+.1148429+.00061*8)
A=float(np.polyval(d[-1][2:],1.)); print('spline at 1962',A,'measured',Z[0],'ramp',Z[0]-A)
# numbers of measured values in hundredths, as differences would save little
js='''/* How far uniform time runs ahead of the clock of the turning Earth, seconds; y = year. From 720 BC to 1962 these are the
   splines of Stephenson, Morrison, Hohenkerk and Zawilski (Proc. R. Soc. A 2016, table S15 in its edition of 2020), laid
   through the eclipses that Babylon, China, the Arabs and the Greeks timed and through the stars the Moon has covered since
   the telescope; from 1962 on it is what the IERS has measured (EOP 20 C04), every half year up to the end of 2026; then a
   smooth way to the parabola of the same authors, reached in 2800, and before 720 BC the parabola too, joined over eight
   centuries. Their Moon is slowed by her tide by 25.82″ a century squared, that of JPL's DE441 by 25.936: `tide` says the
   difference. Until v4.462 the polynomials of Espenak and Meeus (2006) stood here; for the end of 2026 they promised 75.6 s
   where 69.3 s were measured (v4.463). A function and no constant: the orbits are drawn long before the calendars come alive */
function caLagTable(){ const Y=[%s],
  C=[%s],
  M=[%s], N=M.length-1;
  const tide=y=>.10564*((y-1955)/100)**2, far=y=>-320+32.5*((y-1825)/100)**2, near=y=>.65*(y-1825)/100;
  const join=(a,A,p,b,B,q,y)=>{ const t=(y-a)/(b-a), h=b-a, s=1-t; return A*s*s*(1+2*t)+p*h*t*s*s+B*t*t*(3-2*t)-q*h*t*t*s; };   /* a cubic with given ends and slopes */
  return y=>{ if(y>=2027) return y<2800?join(2027,M[N],.2228,2800,far(2800),near(2800),y):far(y);
    if(y>=1962){ const x=(y-1962)*2, i=Math.min(N-1,Math.floor(x)), g=k=>k<=0?M[1]-M[0]:k>=N?.1114:(M[k+1]-M[k-1])/2; return join(0,M[i],g(i),1,M[i+1],g(i+1),x-i); }
    if(y<Y[0]) return tide(y)+(y>-1520?join(-1520,far(-1520),near(-1520),-720,C[3],C[2]/620,y):far(y));
    let a=0, b=Y.length-1; while(b-a>1){ const c=(a+b)>>1; if(Y[c]<=y) a=c; else b=c; }
    const t=(y-Y[a])/(Y[a+1]-Y[a]), k=4*a; return ((C[k]*t+C[k+1])*t+C[k+2])*t+C[k+3]+(y<1955?tide(y):%s*(y-1955)/7); }; }
function CA_LAG(y){ return (CA_LAG.of||(CA_LAG.of=caLagTable()))(y); }
function caDeltaT(y){ return CA_LAG(y); }
''' % (','.join(map(str,Y)),','.join(C),','.join(g(z,2) for z in Z),g(Z[0]-A,3))
open(D+'ca-lag.js','w').write(js); print(len(js))
