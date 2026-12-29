#!/usr/bin/env node
/* ══ THE NINE GREAT MOONS STAND WHERE THEY ARE (v4.460) ═══════════════════════════════════════════════════════════════════════
 * Until v4.460 the atlas drew Phobos, Deimos, the four moons of Galileo, Enceladus, Titan and Triton on circles in the ecliptic, each with a phase of
 * its own making. The field of a planet is now drawn around it in its true size, and a moon in the wrong place would show its wing on the wrong side.
 * This file takes the function the page uses (core/atlas/extracted.mjs, fdMoonAt) and reaches the same places another way:
 *   1. twenty places of every moon from the ephemerides of JPL (Horizons, asked on 24 December 2026 for the vector from the centre of the planet in
 *      the ecliptic of J2000; the days were drawn by lot and were not among the two hundred to which the elements were fitted);
 *   2. the periods, from the angle a moon has gone through after ten thousand turns, against the periods in the table of the atlas;
 *   3. the planes, against the poles of their planets as the astronomical union gives them: Triton alone goes round backwards;
 *   4. what binds Io, Europa and Ganymede: l₁ − 3l₂ + 2l₃ stays at 180 degrees, which nobody told the table;
 *   5. Phobos falls toward Mars and gains the square of the years; Triton's plane turns about the pole of Neptune;
 *   6. the page draws from this function and no longer from its circles, and what it says about the error is what is found here;
 *   7. every way of being wrong that was thought of is caught.
 * NOT checked here: the moons outside 1900–2100, for which nobody vouches; the size of the moons, which other files hold. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'), K=await import(pathToFileURL(path.join(ROOT,'core/atlas/extracted.mjs')).href), PAGE=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
let pass=0, fail=0; const ok=(claim,c,nums)=>{ if(c) pass++; else fail++; console.log(`${c?'PASS':'FAIL'} — ${claim} :: ${nums}`); };
const RAD=Math.PI/180, dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], len=a=>Math.hypot(...a), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], unit=a=>a.map(x=>x/len(a)), angle=(a,b)=>Math.atan2(len(cross(a,b)),dot(a,b))/RAD;
const NAME=['Phobos','Deimos','Io','Europa','Ganymede','Callisto','Enceladus','Titan','Triton'], HOST=[3,3,4,4,4,4,5,5,7], LIMIT=[2,2,.5,.5,.5,.5,.5,.5,.5];
/* days from J2000.0; then x,y,z in kilometres, moon after moon */
const DAYS=[-36524.5,-27393.75,-16581.452,-16262.0314,-13466.8822,-11229.4116,-10320.6175,-7943.9396,-5629.4637,-4383.0831,-2840.7623,-1948.0442,-1263.5,374.5875,3303.9052,8578.5921,15854.2467,16998.1471,27030.75,36524.5];
const JPL=['-6775,-6027,2834 -2752,-9033,765 -7054,-5570,3107 3053,8874,-1075 6193,-5913,-3457 6064,-6201,-3597 -7750,-3573,3674 7798,3906,-3804 -8184,-1463,4133 672,-9190,-1042 8367,31,-4210 -1053,9361,1283 1696,-8980,-1577 -2275,8983,1863 -2532,-9135,829 -7418,3733,4129 -7588,-3991,3711 -8155,1914,4247 -8523,-630,4058 6388,-6058,-3596',
  '9168,21415,-2753 6184,-22341,-3625 -16345,13920,9460 -17758,11681,9938 -21258,-10,9925 10535,-20018,-6234 -6262,-22575,1266 -7788,21679,4392 -13084,-18632,5632 18696,-10692,-9308 -15287,-16281,7162 817,-23403,-1309 20850,-315,-10747 -19826,-7807,9813 17613,-11879,-9936 19078,11300,-7653 1004,23440,155 -11742,19243,6487 -10347,20001,6562 -20952,1461,10440',
  '-174568,-385488,-16402 163931,-390028,-11670 -385932,169866,342 421421,-40742,4944 386378,-166311,3 -230334,-354945,-16266 -250048,337400,8168 34025,-420809,-14415 420883,35983,7672 -417285,-69454,-8361 -177426,383629,11053 372839,-196221,-1500 271777,-320915,-7698 93931,-412535,-13086 -375933,-190329,-12126 377880,190473,12361 -309724,-283481,-14966 119829,402243,15960 336541,256663,14336 -369716,204383,2212',
  '-583703,330529,183 -531221,-412363,-26132 -251834,626463,23675 -56220,667112,28043 -442612,496836,7139 -599581,302990,-920 -368361,568164,11666 -537168,-407254,-18162 -413843,523825,17448 -315083,594776,19339 -410210,-526845,-28289 663550,127810,18387 179551,-652364,-15995 594006,308992,16181 646288,-161507,-2028 -188421,645160,18334 558180,359951,21924 172388,654045,31503 -419039,523524,17388 56120,-665091,-24786',
  '-1038152,-267455,-25714 37473,-1069894,-35901 1070344,15898,15034 -634707,-861000,-35817 -513957,938667,24156 986825,415139,25155 916760,553687,28952 -183056,1054232,33469 167113,-1055238,-34432 1063908,-115422,7124 -1008706,-356922,-23313 -521120,935913,28314 1067699,73641,14225 1048661,-214434,3969 -873558,620699,12403 -628208,-865410,-41771 -948805,-497715,-34133 -1042123,253504,-8600 -136558,-1062832,-36124 -443137,-975086,-36212',
  '-758531,-1710002,-64362 530120,-1791615,-57353 -979261,-1604106,-66704 617126,-1765164,-54517 -480842,1830390,57864 -1195230,1471028,36268 698013,-1736298,-50861 304340,1860077,66860 1539406,-1060528,-15745 -1625560,-967308,-53215 1868395,35209,25640 -1894856,76531,-22325 -1891267,-131216,-29405 -981525,-1611993,-65516 678823,1749812,65466 17503,1879300,59256 548193,1791098,62232 -107473,-1884632,-59201 1453818,-1192435,-16027 45600,-1893131,-53859',
  '189032,-135768,52871 -179305,-132378,86699 -226289,-54610,50542 -120700,-175708,103731 -197892,-109828,76683 -234062,-23688,35130 28713,-211161,107861 -68532,203667,-100133 -209885,105025,-34706 226293,55518,-51044 -139637,-166048,100540 118716,177158,-104344 5882,-210200,109560 1216,209885,-110048 193760,112859,-77947 -175193,-135359,87958 -232898,49304,-3256 -75401,203917,-99581 68961,197941,-110373 132261,-180590,81751',
  '318843,-1027337,500358 -1062661,622654,-221724 -1239668,109289,62253 -1224188,-105814,172000 514073,-971441,452476 692552,868557,-515797 728885,841763,-505279 392624,1021031,-566054 -686788,957822,-427817 -1246848,53715,94192 96194,1090833,-572794 202149,1071614,-573485 685309,863719,-513466 825703,-790739,326939 -1094892,-474620,353477 -935556,774550,-306210 -683421,-889647,526271 -1043109,651489,-230268 -1083855,-512367,372410 1166991,-249868,9212',
  '-209232,206971,198020 -172397,-254818,-176644 202657,-163427,-241055 -338435,-72435,77768 242358,-119657,-229849 192808,257617,149339 -330820,-105979,71866 268758,222644,63646 -36542,242342,256436 129412,274036,184365 -11424,-258939,-242285 171697,-159133,-266613 -201144,131130,261093 -227141,-257918,-88046 146419,282153,157426 -198770,-279318,-91350 -213678,-280194,-41319 285186,85280,-193021 147185,-174890,-271346 -212601,86393,270516'].map(r=>r.split(' ').map(q=>q.split(',').map(Number)));
/* the days of JPL run evenly; the clock of the atlas counts the days of the turning Earth and the moons add the lag by themselves (v4.463): 69 seconds, a third of a minute of arc for Io */
const at=(i,e)=>K.fdMoonAt(i,e-K.hccLag(e)/86400).map(x=>x/1e3), inside=e=>e>=-18262.5&&e<=18262.5;

/* 1 · the places */
const miss=f=>NAME.map((n,i)=>{ let a=0, d=0, o=0; DAYS.forEach((e,k)=>{ const p=f(i,e), q=JPL[i][k], g=angle(p,q); if(inside(e)){ a=Math.max(a,g); d=Math.max(d,Math.abs(len(p)/len(q)-1)); } else o=Math.max(o,g); }); return {a,d,o}; });
const M=miss(at), inn=DAYS.filter(inside).length;
ok('at sixteen days drawn by lot between 1950 and 2050 Phobos and Deimos stand within two degrees of the places of JPL, the other seven within half a degree, and all at the right distance to three thousandths',inn===16&&JPL.every(r=>r.length===20)&&M.every((m,i)=>m.a<=LIMIT[i]&&m.d<.003),M.map((m,i)=>`${NAME[i]} ${m.a.toFixed(2)}° ${(100*m.d).toFixed(2)} %`).join(', '));
ok('half a century farther out on either side, in 1900, 1924, 2074 and 2100, they are still within two degrees',M.every(m=>m.o<2),M.map((m,i)=>`${NAME[i]} ${m.o.toFixed(2)}°`).join(', '));

/* 2 · the periods: whole turns are counted by the table's own period and the rest is measured in the plane */
{ const P=K.MAJOR_MOONS.map(m=>Math.abs(m.P)), bad=[], say=[]; NAME.forEach((n,i)=>{ const N=10000, e=-5000*P[i], a=at(i,e), T=N*P[i], b=at(i,e+T), h=P[i]/2000, pole=unit(cross(a,at(i,e+h))), g=Math.atan2(dot(cross(a,b),pole),dot(a,b))/(2*Math.PI), got=T/(N+g); if(Math.abs(got/P[i]-1)>2e-5) bad.push(n); say.push(`${n} ${got.toFixed(5)}`); }); ok('the time of one turn is the one that the table of the atlas prints, to two parts in a hundred thousand',bad.length===0,(bad.join(', ')||say.join(', '))+' days'); }

/* 3 · the planes. Poles at J2000: right ascension and declination in degrees (IAU 2015) */
{ const POLE={3:[317.681,52.887],4:[268.057,64.495],5:[40.589,83.537],7:[299.36,43.46]}, eps=23.4392911*RAD, sky=([r,d])=>{ const x=Math.cos(d*RAD)*Math.cos(r*RAD), y=Math.cos(d*RAD)*Math.sin(r*RAD), z=Math.sin(d*RAD); return [x,y*Math.cos(eps)+z*Math.sin(eps),z*Math.cos(eps)-y*Math.sin(eps)]; }, tilt=NAME.map((n,i)=>{ const h=Math.abs(K.MAJOR_MOONS[i].P)/50; let s=0; for(const e of [-9000,-3000,0,5000,9000]) s+=angle(unit(cross(at(i,e),at(i,e+h))),sky(POLE[HOST[i]]))/5; return s; });
  ok('eight moons go round with their planets, close to the equator; Triton goes round against Neptune’s turning, on a plane that leans by 23 degrees',tilt.slice(0,8).every(t=>t<3.2)&&Math.abs(tilt[8]-157)<1.5,tilt.map((t,i)=>`${NAME[i]} ${t.toFixed(1)}°`).join(', ')); }

/* 4 · the bond of the three. Mean longitudes: the uneven motion of the small ellipses is averaged out over a hundred days */
{ const pole=unit(cross(at(2,0),at(2,.1))), u=unit(cross([0,0,1],pole)), w=cross(pole,u), L=(i,e)=>{ const p=at(i,e); return Math.atan2(dot(p,w),dot(p,u))/RAD; }; let off=0; for(const e0 of [-18000,-9000,-1,0,7000,18000]){ let x=0, y=0; for(let k=0;k<400;k++){ const e=e0+k*.2511, f=(L(2,e)-3*L(3,e)+2*L(4,e))*RAD; x+=Math.cos(f); y+=Math.sin(f); } off=Math.max(off,Math.abs(Math.abs(Math.atan2(y,x)/RAD)-180)); }
  ok('Io, Europa and Ganymede keep the bond that Laplace found: l₁ − 3l₂ + 2l₃ = 180°, over a whole century',off<1,`off by ${off.toFixed(2)}° at most`); }

/* 5 · what changes with the years */
{ const y=365.25, q=K.FD_MOON[0].l[2]*y*y; ok('Phobos gains 0.00126 degrees times the square of the years, as its fall toward Mars demands (Jacobson and Lainey 2014: 0.00127)',Math.abs(q-.00127)<4e-5,`${q.toFixed(5)}° a year squared`);
  const P=Math.abs(K.MAJOR_MOONS[8].P), pol=e=>unit(cross(at(8,e),at(8,e+P/50))), a=pol(0), b=pol(68300*1), c=pol(249300/1); const eps=23.4392911*RAD; ok('the plane of Triton turns about the pole of Neptune once in some 680 years: after a tenth of it the plane has moved by degrees, after the whole of it it is back',angle(a,b)>8&&angle(a,c)<2.5,`${angle(a,b).toFixed(1)}° after 187 years, ${angle(a,c).toFixed(1)}° after 683`); }

/* 6 · the page */
{ const need=["const at=fdMoonAt(i,days), off=eclToScene(at[0]/FD_AU, at[1]/FD_AU, at[2]/FD_AU).multiplyScalar(exag);","['Place on its orbit', (mi<2?'within 2°':'within 0.5°')+' of the JPL ephemeris, 1950–2050']","verifier:'docs/verify-the-moons-stand-where-they-are.mjs'","{id:'moons460', kind:"], gone=['th=2*Math.PI*(days/m.P)+m.ph',"['Drawn plane', 'ecliptic circle"], miss_=need.filter(x=>!PAGE.includes(x)), left=gone.filter(x=>PAGE.includes(x));
  ok('the page takes the places from this function, says how far they may be off, and the old circles are gone',miss_.length===0&&left.length===0,[...miss_.map(x=>'missing '+x),...left.map(x=>'still there '+x)].join(' | ')||'nothing missing, nothing left'); }

/* 7 · a test of the tests */
{ const over=f=>{ const m=miss(f); return m.filter((x,i)=>x.a>LIMIT[i]).length; }, circle=(i,e)=>{ const m=K.MAJOR_MOONS[i], th=2*Math.PI*(e/m.P)+(m.ph||0); return [m.a*Math.cos(th),m.a*Math.sin(th),0]; }, r=[over(circle)===9, over((i,e)=>at(i,e+1/24))>=8, over((i,e)=>at(i,-e))===9, over((i,e)=>{ const p=at(i,e); return [p[0],p[1],-p[2]]; })>=8, over((i,e)=>at(i,e*(1+2e-5)))>=8, over((i,e)=>at((i+1)%9,e))===9];
  ok('this file is not blind: the old circles, a clock wrong by an hour, time running backwards, a mirrored sky, periods wrong by two parts in a hundred thousand and names moved on by one are all caught',r.every(Boolean),r.map(Number).join(' ')); }

console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail?1:0);
