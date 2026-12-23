#!/usr/bin/env node
/* ══ THE SPIN OF A STAR AND THE WIND THAT BRAKES IT (v4.454) ══════════════════════════════════════════════════════════════
 * Two laboratories were built anew: gyrochronology and the stellar wind. This file takes the functions the page draws them with out of
 * index.html and works out the same numbers by another road. What is held:
 *   1. the turnover time of the convection against equation 36 of Cranmer & Saar (2011), copied here;
 *   2. the edge beyond which the brake lets go: 0.91 of the Sun's Rossby number, 23 days and 3.5 Gyr at the Sun's colour, and the Sun past it;
 *   3. three measured periods against the law: it is slow for all of them, by less than thirteen per cent;
 *   4. the light a spotted star loses, against a plain sum over the disc of the same star with the same spots;
 *   5. a photon followed through a wind gives the gas τ times its momentum, at three depths, within the noise of the sample;
 *   6. the share of photons that is thrown at all, against its integral over the angles;
 *   7. the four winds of the chart against Ṁ v c / L worked out here in SI units;
 *   8. light per kilogram times life is one number for every mass, and what a star loses depends on its mass only through the speed of the wind;
 *   9. broken versions of 2, 4 and 5 are caught.
 * NOT checked here: how the rooms look, that the published numbers are right, and that the edge lies where it does for other colours. */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'), H=fs.readFileSync(process.env.HCC_PAGE||path.join(ROOT,'index.html'),'utf8'), CODE=H.split('\n').filter(l=>l.length<200000).join('\n');
let pass=0, fail=0; const ok=(claim,c,nums)=>{ if(c) pass++; else fail++; console.log(`${c?'PASS':'FAIL'} — ${claim} :: ${nums}`); };
/* one declaration of the page, whole: from its name to the bracket or semicolon that closes it */
function take(name){ const m=new RegExp(`(?:^|\\n)\\s*(?:function ${name}\\(|const (?:[^;\\n]*, )?${name}=)`).exec(CODE); if(!m) return ''; let i=m.index; while(/\s/.test(CODE[i])) i++; const fn=CODE.startsWith('function',i); let d=0, q=''; for(let j=i;j<CODE.length;j++){ const c=CODE[j];
    if(q){ if(c==='\\') j++; else if(c===q) q=''; continue; } if(c==="'"||c==='"'||c==='`'){ q=c; continue; } if(c==='/'&&CODE[j+1]==='*'){ j=CODE.indexOf('*/',j)+1; continue; } if(c==='/'&&CODE[j+1]==='/'){ j=CODE.indexOf('\n',j); continue; }
    if('([{'.includes(c)) d++; else if(')]}'.includes(c)){ d--; if(fn&&d===0&&c==='}') return CODE.slice(i,j+1); } else if(!fn&&d===0&&c===';') return CODE.slice(i,j+1); } return ''; }
const run=(names,change=x=>x,extra={})=>{ const src=names.map(n=>take(n)), lost=names.filter((n,k)=>!src[k]); if(lost.length) return {lost}; try { return vm.runInNewContext(change([...new Set(src)].join('\n')).replace(/^const /gm,'var ')+`\n;({${names.join(',')}})`,{Math,...extra}); } catch(e){ return {lost:[String(e.message).slice(0,80)]}; } };
const near=(a,b,e)=>Number.isFinite(a)&&Math.abs(a-b)<=e, rel=(a,b)=>Math.abs(a/b-1);
const CLOCK=['GYRO_A','GYRO_B','GYRO_N','GYRO_BV_MIN','GYRO_SUN_BV','GYRO_SUN_PROT','gyroColourTerm','gyroPeriod','gyroAgeMyr','gyroAgeGyr','GYRO_BALL_K','GYRO_BALL_A','GYRO_BALL_P','GYRO_BALL_Q','gyroTeffFromBV','GY_RO_EDGE','gyTurnover','gyEdgePeriod','gyEdgeAge','GY_MEASURED'], G=run(CLOCK); if(G.lost) console.log('not found on the page:',G.lost.join(', '));

/* 1, 2 */
const tau=T=>314.24*Math.exp(-(T/1952.5)-Math.pow(T/6250,18))+0.002; { let w=0; for(let T=3300;T<=7000;T+=50) w=Math.max(w,rel(G.gyTurnover?.(T),tau(T))); ok('the time a convection cell takes to turn over is equation 36 of Cranmer & Saar (2011)',w<1e-12&&near(tau(5772),12.87,0.02),`74 temperatures, worst difference ${w.toExponential(1)} · the Sun ${tau(5772).toFixed(2)} days`); }
const edge=change=>{ const g=run(CLOCK,change); if(g.lost) return {}; const T=g.gyroTeffFromBV, want=bv=>0.91*25.4*tau(T(bv))/tau(T(0.65)); let w=0; for(let bv=0.45;bv<=1.25;bv+=0.02) w=Math.max(w,rel(g.gyEdgePeriod(bv),want(bv))); return {w,P:g.gyEdgePeriod(0.65),age:g.gyEdgeAge(0.65),sun:g.GYRO_SUN_PROT}; };
{ const e=edge(); ok('the brake lets go at 0.91 of the Sun’s Rossby number: 23 days and 3.5 Gyr at the Sun’s colour, and the Sun is just past it',e.w<1e-9&&near(e.P,23.11,0.02)&&near(e.age,3.48,0.02)&&e.sun>e.P,`edge ${e.P?.toFixed(2)} days, ${e.age?.toFixed(2)} Gyr · the Sun turns in ${e.sun} days · worst difference over the colours ${e.w?.toExponential(1)}`);
  let last=0, up=true; for(let bv=0.45;bv<=1.25;bv+=0.05){ const p=G.gyEdgePeriod(bv); if(!(p>last)) up=false; last=p; } const life=m=>{ const L=m<0.43?0.23*m**2.3:m<2?m**4:1.4*m**3.5; return 0.007*0.1*m*1.98892e30*299792458**2/(L*3.828e26)/3.155693e16; }; ok('bluer stars reach the edge sooner, and at no colour does the clock run for a whole life',up&&G.gyEdgeAge(0.45)<0.2&&G.gyEdgeAge(1.25)<life(0.6),`B−V 0.45: ${(1000*G.gyEdgeAge(0.45)).toFixed(0)} Myr · 0.65: ${G.gyEdgeAge(0.65).toFixed(2)} · 1.25: ${G.gyEdgeAge(1.25).toFixed(2)} of ${life(0.6).toFixed(0)} Gyr`); }

/* 3 */
{ const M=G.GY_MEASURED||[], want=[[1000,10.8],[2500,18.2],[4570,26.1]], same=M.length===3&&M.every((m,i)=>m.age===want[i][0]&&m.P===want[i][1]), law=t=>0.7725*Math.pow(0.65-0.4,0.601)*Math.pow(t,0.5189), off=want.map(([t,P])=>law(t)/P-1); ok('three measured periods of stars like the Sun stand on the sheet as published (Meibom et al. 2015), and the law is slow for each, by less than 13 %',same&&off.every(x=>x>0&&x<0.13),want.map(([t,P],i)=>`${t/1000} Gyr: ${P} d measured, ${law(t).toFixed(1)} by the law (+${(100*off[i]).toFixed(0)} %)`).join(' · ')); }

/* 4: the disc summed on a fine grid; umbra 0.16 and penumbra 0.73 of the light at 550 nm, black bodies of 4000 and 5400 K beside 5772 K */
const DIM=['HCC_LIMB','GY_SPOTS','GY_TILT','gyDim'], u1=0.47, u2=0.23; const planck=(T,l)=>1/(Math.exp(0.0143877688/(l*T))-1), cu=planck(4000,550e-9)/planck(5772,550e-9), cp=planck(5400,550e-9)/planck(5772,550e-9);
function disc(spots,tilt,a,n){ let all=0, lost=0; const c=Math.cos(tilt), s=Math.sin(tilt); for(let i=0;i<n;i++) for(let j=0;j<n;j++){ const x=-1+(2*i+1)/n, y=-1+(2*j+1)/n, r2=x*x+y*y; if(r2>=1) continue; const mu=Math.sqrt(1-r2), I=1-u1*(1-mu)-u2*(1-mu)**2, Y=c*y+s*mu, Z=-s*y+c*mu; let f=1; for(const [lon,lat,r] of spots){ const q=Math.acos(Math.min(1,Math.cos(lat)*Math.sin(lon+a)*x+Math.sin(lat)*Y+Math.cos(lat)*Math.cos(lon+a)*Z))/r; if(q<0.45) f*=cu; else if(q<0.97) f*=cp; } all+=I; lost+=I*(1-f); } return lost/all; }
const dims=change=>{ const g=run(DIM,change); if(g.lost) return {}; let w=0, big=0, n=0; for(let k=0;k<12;k++){ const a=2*Math.PI*k/12, m=g.gyDim(a,1), d=disc(g.GY_SPOTS,g.GY_TILT,a,360); w=Math.max(w,Math.abs(m-d)); big=Math.max(big,d); n++; } return {w,big,n,turn:Math.abs(g.gyDim(0.7,1)-g.gyDim(0.7+2*Math.PI,1))}; };
{ const d=dims(); ok('the light a spotted star loses is what a sum over its disc gives, to a tenth of the deepest dip, and repeats once a turn',d.w<0.10*d.big&&d.turn<1e-12,`${d.n} positions · deepest dip ${(100*d.big).toFixed(2)} % · worst difference ${(100*d.w).toFixed(3)} % · umbra ${cu.toFixed(2)}, penumbra ${cp.toFixed(2)} of the light`); }

/* 5, 6 */
const dice=seed=>{ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; };
const push=(tau,n,change)=>{ const g=run(['SW_REACH','swWalk'],change); if(g.lost) return {}; const rnd=dice(11); let s=0, q=0, hits=0, any=0; for(let i=0;i<n;i++){ const w=g.swWalk(tau,rnd); s+=w.gave; q+=w.gave*w.gave; hits+=w.hits; if(w.hits) any++; } const m=s/n; return {m,e:Math.sqrt((q/n-m*m)/n),hits:hits/n,any:any/n}; };
{ const R=[[0.17,300000],[1,150000],[4.94,60000]].map(([t,n])=>({t,...push(t,n)})); ok('a photon followed through the wind gives the gas τ times its momentum, whatever τ is',R.every(r=>Math.abs(r.m-r.t)<3.5*r.e&&r.e<0.01*r.t+0.002),R.map(r=>`τ = ${r.t}: ${r.m?.toFixed(3)} ± ${r.e?.toFixed(3)}, thrown ${r.hits?.toFixed(1)} times`).join(' · '));
  const r=R[0], q=(()=>{ const N=4000; let s=0; for(let i=0;i<N;i++){ const a=(i+0.5)/N*Math.PI/2; s+=2*Math.cos(a)*Math.sin(a)*Math.exp(-0.17*a/Math.sin(a))*Math.PI/2/N; } return 1-s; })(); ok('the share of photons that is thrown at all agrees with its integral over the angles of departure',near(r.any,q,4*Math.sqrt(q/300000)),`${(100*r.any).toFixed(2)} % of 300000 against ${(100*q).toFixed(2)} %`); ok('η Carinae’s photons are thrown about sixteen times, as the room says',near(R[2].hits,16,0.6),`${R[2].hits?.toFixed(2)} times on average at τ = 4.94`); }

/* 7 */
{ const g=run(['WIND_C','WIND_LSUN','WIND_MSUN','WIND_YR','windMomentumCeiling','windCeilingMsunYr','windEfficiency','SW_OBJECTS']), mine=(g.SW_OBJECTS||[]).map(o=>o.mdot*1.98892e30/3.15576e7*o.v*299792458/(o.L*3.828e26)), page=(g.SW_OBJECTS||[]).map(o=>g.windEfficiency(o.mdot,o.L,o.v)); ok('the four winds of the chart take the shares of L/c that their published numbers give',mine.length===4&&mine.every((x,i)=>rel(page[i],x)<1e-9)&&near(mine[3],4.94,0.01)&&near(mine[2],0.174,0.002),mine.map(x=>x.toPrecision(3)).join(' · ')); }

/* 8 */
{ const g=run(['HR_MSUN','HR_LSUN','HR_C','HR_G','HR_YR','HR_GYR','HR_EPS','HR_FCORE','HR_KAPPA','HR_EDD_FRACTION','hrEddington','hrLuminosity','hrRadius','hrLifetime','hrLifetimeGyr','WIND_C','WIND_G','WIND_MSUN','WIND_RSUN','WIND_LSUN','WIND_YR','WIND_VINF_OVER_VESC','windEscapeSpeed','windTerminalSpeed','windLifetime']); let lo=Infinity, hi=0, a=Infinity, b=0; for(let m=15;m<=120;m+=7.5){ const p=g.hrLuminosity(m)/m*g.hrLifetimeGyr(m); lo=Math.min(lo,p); hi=Math.max(hi,p); const q=g.windLifetime(m,0.01,{steps:4000}).fraction_lost*g.windTerminalSpeed(m,g.hrRadius(m)); a=Math.min(a,q); b=Math.max(b,q); }
  ok('light per kilogram times life is one number for every mass from 15 to 120 Suns, and the share lost depends on the mass only through the speed of the wind',hi/lo-1<1e-12&&b/a-1<0.004,`product constant to ${(hi/lo-1).toExponential(1)} · share lost times speed constant to ${(100*(b/a-1)).toFixed(2)} %`); }

/* the words of the two rooms */
{ const room=['updateGyro','updateWind'].map(take).join('\n'), list=[...room.matchAll(/\.set\(TT\((?:'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`),(?:'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`),(?:'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`),(?:'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)\)/g)].length; ok('the heads and the captions of both rooms are written in four languages',list===8,`${list} of 8`); }

/* 9 */
{ const sun=edge(s=>s.replace('/gyTurnover(gyroTeffFromBV(GYRO_SUN_BV))','/gyTurnover(5000)')), flat=dims(s=>s.replace('*r*r*mu*','*r*r*')), whole=push(1,60000,s=>s.replace('gave+=(dot(d,r)-dot(q,r))/Math.hypot(...r);','gave+=1;')), gone=push(1,60000,s=>s.replace('d=leave(r); continue;','break;'));
  ok('this file is not blind: an edge tied to another star, spots that are not foreshortened, a photon that gives its whole momentum at every throw, and light that is lost when it falls back are each caught',sun.w>0.05&&flat.w>0.15*flat.big&&Math.abs(whole.m-1)>10*whole.e&&Math.abs(gone.m-1)>10*gone.e,`edge off by ${(100*sun.w).toFixed(0)} % · dip off by ${(100*flat.w/flat.big).toFixed(0)} % of its depth · push ${whole.m?.toFixed(2)} and ${gone.m?.toFixed(2)} instead of 1`); }
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail?1:0);
