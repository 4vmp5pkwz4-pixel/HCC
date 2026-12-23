#!/usr/bin/env node
/* ══ THE ELECTROWEAK SCALE OF THE DESCENT, EVERY PART OF THE PICTURE A NUMBER (v4.451) ═════════════════════════════════
 * Asked: a finer immersion at the electroweak scale, exact. The page draws the quark's electric lines in gold and its weak
 * ones in silver, clear spheres at the reaches of the W, the Z, the Higgs boson and the top quark, and the Higgs field as
 * needles. Here the page's own pure code is run and held against the physics it claims, each number got a second way:
 *   1. the reaches are ħ/(mc) of the masses the page uses elsewhere; the eye passes the four walls at N = 82.3 … 80.7
 *   2. the share of the lines left at r is the flux of the static field: ∇²V = V/λ² integrated numerically here from the
 *      charge outwards loses its flux as (1 + r/λ)·e^(−r/λ); without a mass it loses none
 *   3. the ends of the silver lines are drawn from that law: at every radius the number still running is the law's, to half a line
 *   4. gold to silver as the charges of a left-handed u quark say, 1 : 1.230, and the photon 77 : 23
 *   5. the trembling: the zero-point variance of a free field smoothed over a Gaussian of a third of the view — the closed form
 *      1/(√8 π R) for no mass, Simpson's rule for the true masses — is what the page's waves add up to
 *   6. a needle's attitude is the point of S³: with the doublet written out, where it points is −Φ†σΦ/|Φ|² (the mixture that is
 *      the photon there), a turn about itself is hypercharge and moves nothing it points at, and SU(2) turns it as a body
 *   7. the choice melts as the reader passes the walls: one order far out, none at N = 78
 *   8. the page draws from these functions, and nothing else decides a length, a count or an attitude
 */
import { readFileSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const SRC=readFileSync(join(dirname(fileURLToPath(import.meta.url)),'..','index.html'),'utf8'); let pass=0, fail=0;
const ok=(n,c,d)=>{ if(c){ pass++; console.log('  PASS — '+n+(d?' :: '+d:'')); } else { fail++; console.log('  FAIL — '+n+(d?' :: '+d:'')); } };
const cut=(a,b)=>{ const i=SRC.indexOf(a), j=SRC.indexOf(b,i); if(i<0||j<0) throw new Error('not in the page: '+a); return SRC.slice(i,j); }, grab=(re,w)=>{ const m=SRC.match(re); if(!m) throw new Error('not in the page: '+w); return m[0]; };
const PHI=(1+Math.sqrt(5))/2, lP=1.616255e-35, levelOf=L=>Math.log(L/lP)/Math.log(PHI), levelR=N=>lP*Math.pow(PHI,N);
const math=cut('/* ═══ EW-MATH-BEGIN ═══ */','/* ═══ EW-MATH-END ═══ */'), names=['EW_SEE','EW_DLN','EW_NW','EW_K0','ewMass','ewReach','ewShare','ewShareInv','ewCharges','ewWidth','ewPower','ewWaves','ewLive','ewAt','ewStep','ewPoints'];
const mul=(()=>{ const i=SRC.indexOf('function mulberry('); let d=0; for(let k=SRC.indexOf('{',i);;k++){ if(SRC[k]==='{') d++; else if(SRC[k]==='}'&&!--d) return SRC.slice(i,k+1); } })();
const load=src=>new Function('UC_K','DSC','levelOf',[grab(/const DSC_PL=\(\(\)=>\{[\s\S]*?\}\)\(\);\n/,'the Planck units'),mul,grab(/const RT_SM=Object\.freeze\(\[[\s\S]*?\]\)[^\n]*;/,'the masses'),src,`return {DSC_PL,RT_SM,${names.join(',')}};`].join('\n'))({hb:1.054571817e-34,c:299792458,lP,mP:2.176434e-8},{},levelOf);
const E=load(math), hbc=1.973269804e-16, close=(a,b,t)=>Math.abs(a/b-1)<=t;

/* 1 */ { const PDG={W:80.3692,Z:91.1880,H:125.20,t:172.57}, fov=+/new THREE\.PerspectiveCamera\((\d+)/.exec(SRC)[1], vh=2*Math.tan(fov*Math.PI/360), walls=['W','Z','H','t'].map(k=>[k,E.ewReach(E.ewMass(k)),levelOf(E.ewReach(E.ewMass(k))*vh)]);
  ok('the reaches are ħ/(mc) of the W, the Z, the Higgs boson and the top quark, and the eye passes them in that order',
  walls.every(([k,l])=>close(E.ewMass(k),PDG[k],2e-3)&&close(l,hbc/PDG[k],2e-3))&&walls.every((w,i)=>!i||w[1]<walls[i-1][1])&&Math.abs(walls[0][2]-82.3)<0.05&&Math.abs(walls[3][2]-80.7)<0.05&&/N = 82\.3 … 80\.7/.test(SRC), walls.map(([k,l,N])=>`${k} ${l.toExponential(3)} m, N ${N.toFixed(1)}`).join(' · ')+` (field of view ${fov}°)`); }

/* 2 */ { const flux=(lam,R)=>{ /* u = rV obeys u″ = u/λ²; integrated inwards from far out, where only the decaying solution lives, then the flux −r²V′ = u − r u′ is read */
    const far=lam===Infinity?40:Math.max(R,1)+30, h=-1e-3, f=u=>lam===Infinity?0:u/(lam*lam); let r=far, u=lam===Infinity?1:Math.exp(-far/lam), p=lam===Infinity?0:-u/lam, at=null; const F=(r,u,p)=>u-r*p;
    while(r>1e-3-h/2){ if(at===null&&r<=R+1e-9) at=F(r,u,p); const k1=p,l1=f(u),k2=p+h/2*l1,l2=f(u+h/2*k1),k3=p+h/2*l2,l3=f(u+h/2*k2),k4=p+h*l3,l4=f(u+h*k3); u+=h/6*(k1+2*k2+2*k3+k4); p+=h/6*(l1+2*l2+2*l3+l4); r+=h; } return at/F(r,u,p); };
  const xs=[0.25,0.5,1,2,3,5], err=Math.max(...xs.map(x=>Math.abs(flux(1,x)-E.ewShare(x)))), free=Math.abs(flux(Infinity,3)-1);
  ok('the share of the lines left at r is the flux of the static field of a massive carrier, and a massless one loses none', err<2e-5&&free<1e-12, `largest difference ${err.toExponential(1)} at six radii; at r = λ ${(100*E.ewShare(1)).toFixed(1)} % are left`); }

/* 3 */ { const inv=Math.max(...[0.999,0.9,0.5,0.1,0.01,1e-4].map(u=>Math.abs(E.ewShare(E.ewShareInv(u))-u))); let worst=0; for(const n of [37,59]){ const ends=Array.from({length:n},(_,i)=>E.ewShareInv((i+0.5)/n)); for(let x=0.05;x<9;x+=0.05) worst=Math.max(worst,Math.abs(ends.filter(e=>e>x).length-n*E.ewShare(x))); }
  ok('the silver lines end where the law says: at every radius the number still running is the law’s to half a line', inv<1e-12&&worst<=0.5+1e-9, `59 and 37 lines, 180 radii, off by ${worst.toFixed(2)} of a line at most`); }

/* 4 */ { const C=E.ewCharges(), e=Math.sqrt(4*Math.PI/127.930), g=e/Math.sqrt(0.23129), gz=g/Math.sqrt(1-0.23129), want=gz*(0.5-(2/3)*0.23129)/(e*2/3), n=[48,30].map(k=>[k,Math.round(k*C.Z/C.photon)]);
  ok('gold to silver as the electric and the weak charge of a left-handed u quark', close(C.Z/C.photon,want,1e-9)&&Math.abs(want-1.230)<5e-4&&n.every(([a,b])=>Math.abs(b/a-want)<0.012)&&/nG=lite\?30:48, nS=Math\.round\(nG\*C\.Z\/C\.photon\)/.test(SRC), `1 : ${want.toFixed(4)} — ${n.map(x=>x.join(' and ')).join(', ')} lines; sin²θ = 0.2313 → 77 : 23`); }

/* 5 */ { const simpson=(m,R)=>{ const n=4000, a=-14, b=3; let s=0; for(let i=0;i<=n;i++){ const k=Math.exp(a+(b-a)*i/n)/R, w=i===0||i===n?1:i%2?4:2; s+=w*k*k*k/(4*Math.PI*Math.PI*Math.sqrt(k*k+m*m))*Math.exp(-k*k*R*R); } return Math.sqrt(s*(b-a)/n/3); };
  const R0=1/300, free=simpson(0,R0), W=E.ewWaves(), M=['W','W','Z','H'].map(E.ewMass); let worst=0, rows=[]; for(let N=84;N>=76;N-=0.25){ const L=levelR(N), R=E.ewWidth(L), F=E.ewLive(W,L,L); for(let c=0;c<4;c++){ const s=simpson(M[c],R)/246.22; worst=Math.max(worst,Math.abs(F.rms[c]/s-1)); if(c===0&&N%2===0) rows.push(`N ${N}: ${s.toFixed(3)} v, drawn ${F.rms[c].toFixed(3)}`); } }
  const width=close(E.ewWidth(3e-18)*E.DSC_PL.hbcGeVm*2*Math.sqrt(2*Math.log(2)),1e-18,1e-6);
  ok('the trembling: a third of the view is the Gaussian’s full width at half its height', width);
  ok('the trembling: with no mass the variance is the closed form 1/(8π²R²)', close(free,1/(Math.sqrt(8)*Math.PI*R0),1e-6), `${free.toFixed(4)} GeV at R = 1/300 GeV⁻¹`);
  ok('the trembling: the waves the page draws add up to the zero-point variance of the true masses', worst<0.07, `off by ${(100*worst).toFixed(1)} % at most between N = 84 and 76 — ${rows.join(' · ')}`); }

/* 6 */ { const rnd=(s=>()=>{ s=(s*1103515245+12345)%2147483648; return s/2147483648; })(451), c=(a,b)=>[a,b], cm=(x,y)=>[x[0]*y[0]-x[1]*y[1],x[0]*y[1]+x[1]*y[0]], ca=(x,y)=>[x[0]+y[0],x[1]+y[1]], cj=x=>[x[0],-x[1]]; let bad=0, roll=0, body=0, len=0;
  const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]], turn=(q,v)=>{ const r=qm(qm(q,[...v,0]),[-q[0],-q[1],-q[2],q[3]]); return r.slice(0,3); };
  for(let i=0;i<400;i++){ const p=[0,0,0,0].map(()=>rnd()*2-1), F={live:p.map((a,k)=>({c:k,x:0,y:0,z:0,ph:0,a:k===3?a-1:a}))}, o=E.ewAt(F,0,0,0,[]), q=o.slice(0,4), n=Math.hypot(...p); len=Math.max(len,Math.abs(o[4]-n),Math.abs(Math.hypot(...q)-1));
    /* the page's components: 0 → x, 1 → z, 2 → y, 3 → w; with (1, 2, 3) laid on (z, x, y), an even order, π¹ = p1, π² = p0, π³ = p2 */
    const [p2,p1,p3,h]=p.map(x=>x/n), Phi=[c(-p2,-p1),c(h,p3)] /* U·(0,1) for U = h − iπ·σ, a turn by the quaternion (π, h) */, S=[[[c(0,0),c(1,0)],[c(1,0),c(0,0)]],[[c(0,0),c(0,-1)],[c(0,1),c(0,0)]],[[c(1,0),c(0,0)],[c(0,0),c(-1,0)]]];
    const na=S.map(m=>-Phi.reduce((s,_,a)=>ca(s,cm(cj(Phi[a]),ca(cm(m[a][0],Phi[0]),cm(m[a][1],Phi[1])))),c(0,0))[0]), v=E.ewPoints(q) /* x, y, z = 2, 3, 1 */; bad=Math.max(bad,Math.abs(v[2]-na[0]),Math.abs(v[0]-na[1]),Math.abs(v[1]-na[2]));
    const t=turn(q,[0,1,0]); body=Math.max(body,...v.map((x,k)=>Math.abs(x-t[k]))); const a=rnd()*6, w=E.ewPoints(qm(q,[0,Math.sin(a),0,Math.cos(a)])); roll=Math.max(roll,...v.map((x,k)=>Math.abs(x-w[k]))); }
  ok('a needle is the point of S³: its attitude a unit quaternion, its length the length of the field', len<1e-12);
  ok('where it points is the mixture that is the photon there, −Φ†σΦ/|Φ|², computed from the doublet itself', bad<1e-12, `400 fields, off by ${bad.toExponential(1)}`);
  ok('it is the needle’s own axis turned with the needle, and a turn about itself — hypercharge, the fibre — moves nothing it points at', body<1e-12&&roll<1e-12); }

/* 7 */ { const W=E.ewWaves(), order=N=>{ const L=levelR(N), F=E.ewLive(W,L,L), o=[]; let s=[0,0,0], n=0; for(let a=-5;a<=5;a++) for(let b=-5;b<=5;b++) for(let c=-5;c<=5;c++){ const v=E.ewPoints(E.ewAt(F,a*.12,b*.12,c*.12,o)); s=s.map((x,k)=>x+v[k]); n++; } return Math.hypot(...s)/n; }, r=[87,85,83,81,79,78].map(N=>[N,order(N)]);
  ok('the vacuum’s choice melts while the walls are passed: one order far out, none within', r[0][1]>0.99&&r[1][1]>0.96&&r[2][1]>0.8&&r[3][1]>0.35&&r[3][1]<0.85&&r[5][1]<0.4, r.map(([N,o])=>`N ${N}: ${o.toFixed(2)}`).join(' · '));
  const A=E.ewWaves(), before=A.map(w=>w.ph); E.ewStep(A,levelR(81),1/60); const d=A.map((w,i)=>before[i]-w.ph); ok('every wave turns by its own energy √(k² + m²), the higgs mode by its mass, and none faster than the eye follows', d.every((x,i)=>x>0&&x<=2.4/60+1e-9)&&A.every((w,i)=>{ const L=levelR(81), m=['W','W','Z','H'].map(E.ewMass)[w.c], om=Math.sqrt(w.k*w.k+m*m)*(1/60)/6*L/E.DSC_PL.hbcGeVm; return Math.abs(d[i]-Math.min(om,2.4/60))<1e-9; })); }

/* 8 */ { const build=cut('function ewBuild(){','function ewTick('), tick=cut('function ewTick(','/* what the reader\'s rung means here'), lev=cut("D.push({id:'ew', anchor:'quark'","\n");
  ok('the page draws from these functions: the ends from the law, the spheres from the masses, the needles from the field, its place and turn from the quark and the reader’s hand',
    /ewShareInv\(\(sh\[i\]\+0\.5\)\/nS\)/.test(build)&&/l:ewReach\(ewMass\(k\)\)/.test(build)&&/ewLive\(E\.waves,L,Lm\)/.test(tick)&&/ewAt\(F,x,y,zz,o\)/.test(tick)&&/t\.x\*lz/.test(tick)&&/lz=ewReach\(ewMass\('Z'\)\)\/Lm/.test(tick)&&/G\.m\.scale\.setScalar\(r\)/.test(tick)&&/r=G\.l\/Lm/.test(tick)&&/g\.position\.copy\(DSC\.rel\[DSC\.qi\]\)/.test(tick)&&/dscDragFrame\(E,0\)/.test(tick)&&/dscDragPost\(E\)/.test(tick)&&/band:EW_BAND, grain:true, build:ewBuild/.test(lev));
  ok('the reader who asked for less motion gets the same picture standing still', /PREFERS_REDUCED_MOTION\)\?0:1/.test(tick)&&/ti=\(DSC\.t-E\.t0\)\*hold/.test(tick)&&/Math\.min\(dt\|\|0,0\.1\)\*hold/.test(tick)); }

/* broken on purpose: each must be caught by what is above */
{ const brk=[['a law without its first factor',s=>s.replace('(1+x)*Math.exp(-x)','Math.exp(-x)'),X=>Math.abs(X.ewShare(1)-2/Math.E)>0.1],['a variance twice too large',s=>s.replace('k*k*k/(4*Math.PI','k*k*k/(2*Math.PI'),X=>{ const L=levelR(80), F=X.ewLive(X.ewWaves(),L,L), G=E.ewLive(E.ewWaves(),L,L); return Math.abs(F.rms[0]/G.rms[0]-1)>0.3; }],['tilt and roll exchanged',s=>s.replace('out[1]=p2/n; out[2]=p1/n','out[1]=p1/n; out[2]=p2/n'),X=>{ const F={live:[{c:2,x:0,y:0,z:0,ph:0,a:0.5}]}, v=X.ewPoints(X.ewAt(F,0,0,0,[])); return Math.abs(v[1]-1)>0.1; }]];
  ok('three broken versions are told from the right one', brk.every(([n,f,t])=>{ const b=f(math); if(b===math) throw new Error('nothing broken: '+n); return t(load(b)); }), brk.map(b=>b[0]).join(' · ')); }
console.log(`${pass} passed, ${fail} failed`); process.exit(fail?1:0);
