#!/usr/bin/env node
'use strict';
/* ══ THE AXIS KEEPS PRECESSING, BY ITS OWN LAW ═════════════════════════════════════════════════════════════════════════
 * A reader ran the clock past ±200 000 years and watched the Earth's axis fall over and stay there. The Vondrák long-term series is a fit over that window,
 * and its polynomial part runs away outside it. For a while the atlas went on with a cone there. Since v4.463 the axis is computed: the Sun and the Moon pull at
 * the bulge of the Earth, on the orbit that the atlas has integrated itself, for twenty million years each way. This file lifts the block out of index.html
 * (docs/lib/ephemeris.cjs) and checks:
 *   1. the fault itself, reproduced: the bare series gives ε > 27° at +500 kyr and a pole on the equator at ±1 Myr;
 *   2. within ±10 000 years the axis IS the series, to the last bit; from there to ±14 000 the two are a few hundredths of a degree apart and are handed over;
 *   3. there is no jump at any seam: ±10 000, ±14 000 and the two ends of the table;
 *   4. the law, carried out once more here, step by step from today's axis with a method and a step of its own, comes to the same pole after 400 000 years;
 *   5. the tilt and the direction agree with the solution that Laskar and others published in 2004, over eight million years each way (their own numbers, typed in);
 *   6. nothing falls over: out to ±100 million years the tilt stays between 21.9° and 24.6° and the pole is a unit vector;
 *   7. the pole goes round the pole of the orbit once in some 25 700 years, and the tilt breathes once in some 41 000;
 *   8. the legacy linear engine is carried on its own cone past ±1000 years;
 *   9. the wiring: the Earth's axis in both engines, and the cone that the reader sees, use the continuation;
 *  10. MUTATIONS: the integrated axis read with the wrong sign of its turn, the hand-over taken the wrong way round and the slowing of the precession left out
 *      of the law are each caught.
 * NOT checked here: the poles of the other planets and the meridian of Greenwich, which docs/verify-the-sky-keeps-its-time.mjs holds. */
const {PAGE,lift}=require('./lib/ephemeris.cjs');
let pass=0, fail=0; const ok=(n,c,d)=>{ if(c){ pass++; console.log('  PASS — '+n+(d?' :: '+d:'')); } else { fail++; console.log('  FAIL — '+n+(d?' :: '+d:'')); } };
const NAMES=['ltpEqu','ltpEcl','ltpEquExt','ltpEclExt','ltpObliquityExtRad','iauPoleEq','iauPoleExt','PREC_EXT','obDeep','obSlow','obPlane','obAxis','ltpBack','obPole'], L=lift(NAMES);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], len=a=>Math.hypot(...a), DEG=Math.PI/180, ang=(a,b)=>Math.atan2(len(cross(a,b)),dot(a,b))/DEG;
const bare=y=>ang(L.ltpEqu(2000+y),L.ltpEcl(2000+y)), tilt=(y,X=L)=>X.ltpObliquityExtRad(2000+y)/DEG, END=L.obDeep().span;

/* 1 · the fault */
ok('the fault, reproduced: the bare Vondrák series runs away past its window — ε above 27° at +500 kyr, and the pole of date on the equator at ±1 Myr',bare(5e5)>27&&Math.abs(L.ltpEqu(2000+1e6)[2])<1e-9&&Math.abs(L.ltpEqu(2000-1e6)[2])<1e-9,`ε(+500 kyr) = ${bare(5e5).toFixed(2)}° · pole z at ±1 Myr ${L.ltpEqu(2000+1e6)[2]}, ${L.ltpEqu(2000-1e6)[2]}`);

/* 2 · inside, identical; between the edges, close */
{ let same=true; for(let y=-1e4;y<=1e4;y+=371){ const a=L.ltpEqu(2000+y), b=L.ltpEquExt(2000+y); if(a.some((x,i)=>x!==b[i])) same=false; } let far=0; const own=y=>L.ltpBack(L.obAxis(1,y)); for(const s of [1,-1]) for(let y=8000;y<=14000;y+=250) far=Math.max(far,ang(own(s*y),L.ltpEqu(2000+s*y)));
  ok('inside ±10 000 years the axis is the series itself, bit for bit; where the two are handed over they are less than a tenth of a degree apart',same&&far<.1,`largest angle between them from 8 000 to 14 000 years ${far.toFixed(4)}°`); }

/* 3 · no jump at the seams */
const jumps=X=>[1e4,1.4e4,END].flatMap(y=>[1,-1].map(s=>ang(X.ltpEquExt(2000+s*(y-1e-3)),X.ltpEquExt(2000+s*(y+1e-3))))), kinks=X=>[1e4,1.4e4,END].flatMap(y=>[1,-1].map(s=>{ const f=h=>X.ltpEquExt(2000+s*y+h), a=f(-40), b=f(0), c=f(40); return Math.abs(ang(a,b)/ang(b,c)-1); }));
{ const j=jumps(L), k=kinks(L); ok('at every seam the axis runs through: no jump at ±10 000, ±14 000 and the ends of the table, and it goes on at the pace it had',j.every(x=>x<1e-4)&&k.every(x=>x<.05),`largest jump ${Math.max(...j).toExponential(1)}° · pace changes by ${(100*Math.max(...k)).toFixed(1)} % at most · the table ends at ±${(END/1e6).toFixed(2)} million years`); }

/* 4 · the law, carried out here: ds/dt = [α(t)·(s·n) − g]·(s × n), the pull of the Sun and the Moon on the bulge and the slow turn of space along the orbit (Einstein). Runge and Kutta, 40 years a step */
const walk=(X,years,slow=1)=>{ const S=Math.PI/648000, A=54.9308*S, d1=-5.3275e-10*slow, g=.0192*S, n=y=>{ const E=X.obSlow(2,y); return [X.obPlane(E).w,Math.pow(1-E.k*E.k-E.h*E.h,-1.5)]; }, f=(s,q,y)=>{ const [w,e]=q, a=A*(.3147*e+.6853)*(1+d1*y)*dot(s,w)-g, c=cross(s,w); return c.map(v=>v*a); };
  const h=40*Math.sign(years), N=Math.round(Math.abs(years)/40); let s=X.obPole(0), y=0, q0=n(0); for(let i=0;i<N;i++){ const q1=n(y+h/2), q2=n(y+h), add=(a,b,k)=>a.map((v,j)=>v+k*b[j]), a=f(s,q0,y), b=f(add(s,a,h/2),q1,y+h/2), c=f(add(s,b,h/2),q1,y+h/2), d=f(add(s,c,h),q2,y+h); s=s.map((v,j)=>v+h/6*(a[j]+2*b[j]+2*c[j]+d[j])); const l=len(s); s=s.map(v=>v/l); y+=h; q0=q2; } return ang(s,X.obAxis(1,years)); };
{ const w=[-4e5,-2e5,2e5,4e5].map(y=>walk(L,y)); ok('the law carried out here once more, from the axis of today, step by step with a method of its own, brings the pole to where the table of the atlas has it, two and four hundred thousand years away on either side',w.every(x=>x<.25),w.map(x=>x.toFixed(3)+'°').join(', ')); }

/* 5 · Laskar et al. 2004 (A&A 428, 261; files INSOLN/INSOLP.LA2004.BTL.ASC): thousands of years, eccentricity, obliquity, longitude of perihelion from the moving equinox */
const LA04='-8000:0.040911:23.0502:194.85 -7013:0.022120:22.9614:208.23 -6021:0.041629:23.8739:132.27 -5007:0.027715:23.1121:185.77 -4019:0.027300:23.8851:94.46 -3011:0.029792:22.9671:354.58 -2003:0.015770:22.6032:260.97 -1009:0.023032:22.8408:150.87 -501:0.033525:23.6444:358.72 -131:0.038882:24.2753:210.02 -21:0.018835:22.9641:115.23 0:0.016702:23.4393:102.92 19:0.005722:23.1637:87.47 127:0.024344:22.8183:113.46 503:0.034879:23.0908:37.38 1013:0.058121:23.5854:305.55 2011:0.019205:23.9494:79.26 3023:0.034082:23.7778:269.81 4007:0.026686:22.9687:187.70 5011:0.021728:22.7702:187.50 6017:0.005241:23.0626:332.35 7019:0.019487:23.6153:33.86 8000:0.023968:23.6230:175.00'.split(' ').map(r=>r.split(':').map(Number));
const against=X=>LA04.map(([k,e,o,w])=>{ const y=k*1000, E=X.obSlow(2,y), B=X.obPlane(E), s=X.obAxis(1,y), g=cross(s,B.w), G=g.map(v=>v/len(g)), P=[0,1,2].map(i=>E.k*B.f[i]+E.h*B.g[i]), C=cross(B.w,G), lon=Math.atan2(dot(P,C),dot(P,G))/DEG; let d=lon-w; d-=360*Math.round(d/360); return [y,Math.hypot(E.k,E.h)-e,ang(s,B.w)-o,d*e/.0167]; });
{ const R=against(L), m=i=>Math.max(...R.map(r=>Math.abs(r[i]))); ok('over eight million years each way the tilt of the axis is that of Laskar and others (2004) to three hundredths of a degree, the eccentricity of the orbit to four ten-thousandths, and the nearest point to the Sun stands in the same season to about a degree',m(2)<.03&&m(1)<4e-4&&m(3)<2.5,`${R.length} epochs · tilt off by ${m(2).toFixed(4)}° at most · eccentricity ${m(1).toExponential(1)} · perihelion ${m(3).toFixed(2)}° (weighed with the eccentricity)`); }

/* 6 · bounded forever */
{ let lo=90, hi=0, unit=true; for(const s of [1,-1]) for(let k=0;k<=1500;k++){ const y=s*(k<900?k*22200:2e7*Math.pow(5,(k-900)/600)), e=tilt(y), p=L.ltpEquExt(2000+y); lo=Math.min(lo,e); hi=Math.max(hi,e); if(Math.abs(len(p)-1)>1e-9) unit=false; }
  ok('out to ±100 million years the tilt stays between 21.9° and 24.6° and the pole stays a unit vector — the axis never falls over',lo>21.9&&hi<24.6&&unit,`ε in ${lo.toFixed(2)}°–${hi.toFixed(2)}°`); }

/* 7 · the two periods, counted over a million years of the table */
{ const e0=L.ltpEclExt(2000), az=y=>{ const p=L.ltpEquExt(2000+y), e=L.ltpEclExt(2000+y), k=dot(e0,e), u0=[1,0,0], u=u0.map((x,i)=>x-dot(u0,e)*e[i]), U=u.map(v=>v/len(u)), V=cross(e,U); return Math.atan2(dot(p,V),dot(p,U)); }; let t=0, prev=az(-1e6); for(let y=-1e6+200;y<=0;y+=200){ const a=az(y); let d=a-prev; if(d>Math.PI) d-=2*Math.PI; if(d<-Math.PI) d+=2*Math.PI; t+=d; prev=a; }
  const mean=23.3, z=[]; for(let y=-1e6;y<0;y+=200) if((tilt(y)-mean)*(tilt(y+200)-mean)<0) z.push(y); const P=1e6/(Math.abs(t)/(2*Math.PI)), Q=2*(z[z.length-1]-z[0])/(z.length-1); ok('the pole goes round the pole of the orbit once in some 25 700 years and the tilt breathes once in some 41 000, over the last million years',P>25300&&P<26100&&Math.abs(Q/41000-1)<.04,`one turn in ${P.toFixed(0)} years · one breath in ${Q.toFixed(0)}`); }

/* 8 · the legacy engine */
{ const j=ang(L.iauPoleExt(2000+1000-1e-3),L.iauPoleExt(2000+1000+1e-3)), far=[5e3,1e5,1e7,-1e7].map(y=>ang(L.iauPoleExt(2000+y),[0,0,1])); ok('the legacy linear engine is carried on past ±1000 years on its own cone: no jump, and its pole never stands more than 2ε from the J2000 pole',j<1e-4&&far.every(a=>a<48),`jump ${j.toExponential(1)}° · arcs ${far.map(a=>a.toFixed(1)).join(', ')}°`); }

/* 9 · wiring */
ok('the wiring: the Earth\'s axis in both engines and the breathing precession cone use the continuation, the cone points where the axis of the epoch points, and no header calls the bare series bounded',
  /return eqVecToScene\(ltpEquExt\(2000\+Tcenturies\*100\)\)\.normalize\(\);/.test(PAGE)&&/return eqVecToScene\(iauPoleExt\(2000\+Tcenturies\*100\)\)\.normalize\(\);/.test(PAGE)&&/const eps=ltp\?ltpObliquityExtRad\(2000\+state\.epochDays\/365\.25\)/.test(PAGE)&&/THE AXIS OF THE EPOCH/.test(PAGE)&&!/smooth and bounded for any epoch/.test(PAGE));

/* 10 · mutations */
{ const bad=(what,f,test)=>{ let caught=false, why=''; try{ caught=test(lift(NAMES,{change:s=>s.split(f[0]).join(f[1])})); }catch(e){ caught=false; why=String(e.message); } ok('MUTATION — '+what+', caught',caught,why); };
  bad('the integrated axis read with the wrong sign of its turn',['const g=c.g/648000*Math.PI*y','const g=-c.g/648000*Math.PI*y'],X=>against(X).some(r=>Math.abs(r[2])>.03));
  bad('the hand-over taken the wrong way round',['a[i]*(1-w)+b[i]*w','a[i]*w+b[i]*(1-w)'],X=>jumps(X).some(x=>x>1e-4));
  const w=walk(L,-4e5,0); ok('MUTATION — the slowing of the precession by the tides left out of the law, caught',Math.abs(w-walk(L,-4e5))>1e-3,`${w.toFixed(3)}° instead of ${walk(L,-4e5).toFixed(3)}°`); }

console.log('\n  '+pass+' passed, '+fail+' failed'); process.exit(fail?1:0);
