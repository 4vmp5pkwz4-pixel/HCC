#!/usr/bin/env node
/* ══ THE ANCIENT AGES OF THE BUDDHISTS AND THE JAINS (v4.456) ═════════════════════════════════════════════════════════════
 * The great chronometer turns the ages of two traditions by the clock of the atlas. What can be checked about a teaching is whether the atlas
 * gives it as its books do, and whether the numbers of the books fit each other. This file takes the functions the page uses, as they stand
 * in core/atlas/extracted.mjs and core/atlas/instruments.mjs, and holds them against the books, whose numbers are written here a second time:
 *   1. the small aeon of the chronicle of Zhipan (Fozu tongji, 1269, Taisho 2035, fascicle 30), walked century by century;
 *   2. eighty small aeons in a great one and the order of fire, water and wind (Vasubandhu, Abhidharmakosha, Taisho 1558, fascicle 12);
 *   3. ten dates of the chronicle, read here from its Chinese words, against its own rule;
 *   4. the parts of the day and the lives in the six heavens (Kosha; Anguttara Nikaya 3.70);
 *   5. the twenty-three intervals between the Tirthankaras in the words of Hemacandra (I.6, translated by H. M. Johnson), added by sagaropama,
 *      quarters of a palyopama and years, against the length of the fourth age (Bhagavati 6.7), and against the sums that the Kalpa-sutra gives
 *      on its own (translated by H. Jacobi), of which two do not fit, and are named;
 *   6. the hairs of the pit, in whole numbers; the breaths and the avalika of a muhurta;
 *   7. the wheels: every one is cut into parts without a gap, and the instant always lies in the part that stands at the thread;
 *   8. the day of each nirvana: a full Moon and a new Moon of the right months, for every year that the reader can choose;
 *   9. the three instruments, against the same numbers reached here by another way;
 *  10. every way of being wrong that was thought of is caught.
 * NOT checked here: whether anything in nature follows these ages. Nothing known does, and the atlas does not say so. Nor the years of the two
 * nirvanas, on which historians do not agree; the reader sets them. */
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'), at=f=>import(pathToFileURL(path.join(ROOT,f)).href), K=await at('core/atlas/extracted.mjs'), {INSTRUMENTS}=await at('core/atlas/instruments.mjs');
let pass=0, fail=0; const ok=(claim,c,nums)=>{ if(c) pass++; else fail++; console.log(`${c?'PASS':'FAIL'} — ${claim} :: ${nums}`); };
const {AG,AG_KEYS,AG_W,AG_JINA,AG_CHRON,AG_PARTS,agLife,agRises,agSmallNo,agGreat,agEnd,agSmallYears,agChronYear,agRuleYear,agHeavenYears,agHairs,agPalya,agSagara,agSpoke,agBody,agSum24,agN0,agV0,agV5,caG,caHin}=K;
const near=(a,b,r=1e-12)=>Math.abs(a-b)<=r*Math.max(1,Math.abs(b)), E12=caG(2026,12,23);

/* 1 · one year of life in a century: down from the longest life to ten, and up again */
function walk(top,life,rises,o){ let L=top, y=(100-top)*100, bad=0, n=0; for(;L>10;L--,y+=100,n++) if(!near(life(y,o),L)||rises(y,o)) bad++; for(;L<top;L++,y+=100,n++) if(!near(life(y,o),L)||!rises(y,o)) bad++; return {n,bad,years:n*100}; }
const o84={...AG_KEYS}, o80={...AG_KEYS,top:80000}, w84=walk(84000,agLife,agRises,o84), w80=walk(80000,agLife,agRises,o80);
ok('one year of life in a century, from 84,000 down to ten and up again: every century of the small aeon has the life the rule gives it',w84.bad===0&&w80.bad===0&&w84.years===16798000&&w80.years===15998000&&agSmallYears(o84)===w84.years&&agSmallYears(o80)===w80.years,`${w84.n} centuries, ${w84.bad} wrong: ${w84.years} years; with a life of 80,000 ${w80.n} centuries, ${w80.bad} wrong: ${w80.years} years`);

/* 2 · eighty small aeons, sixty-four great ones */
function aeons(no,part){ const S=w84.years; let bad=0; for(let k=0;k<80;k++){ const y=(100-84000)*100+(k-(20+9-1)+0.37)*S; if(no(y,o84)!==k||!near(part(y,o84),(k+0.37)/80,1e-9)) bad++; } return bad; }
ok('a great aeon is eighty small ones, and ours is the ninth of abiding, the twenty-ninth of all',aeons(agSmallNo,agGreat)===0&&agSmallNo(0,o84)===28,`${aeons(agSmallNo,agGreat)} of 80 in the wrong place; great aeon ${80*w84.years} years`);
/* 要先無間起七火災，其次定應一水災起。… 如是乃至滿七水災。復七火災後風災起: seven fires, then one water, and so until seven waters are full; then seven fires again, and wind */
const ends=[]; for(let r=0;r<7;r++) ends.push(0,0,0,0,0,0,0,1); ends.push(0,0,0,0,0,0,0,2); const endsBad=f=>ends.filter((e,i)=>f(i+1)!==e).length, sum=[0,1,2].map(e=>ends.filter(x=>x===e).length);
ok('fire, water and wind in the order of the Kosha, 八七火災 · 一七水災 · 一風災: eight times seven, one times seven, one',ends.length===64&&endsBad(agEnd)===0&&sum.join()==='56,7,1',`${endsBad(agEnd)} of 64 different; ${sum.join(' + ')}`);

/* 3 · the chronicle in its own words */
const DIG='一二三四五六七八九', cn=s=>{ let all=0, sec=0, d=0; for(const c of s){ const i=DIG.indexOf(c); if(i>=0){ d=i+1; continue; } const u={十:10,百:100,千:1000,萬:10000}[c]; if(!u) throw new Error('not a numeral: '+c); if(u===10000){ all+=(sec+d||1)*u; sec=0; } else sec+=(d||1)*u; d=0; } return all+sec+d; };
const ZHI=['減至八十六歲時，盡正法，一千四百年','減至七十八歲，入像法八百年','減至六十一歲，盡像法二千五百年','減至三十歲，入末法三千一百年','減至二十歲，入末法四千一百年','減至十歲，入末法五千一百年','增至四十九歲時，入末法一萬年','增至一百歲時，入末法一萬五千一百年','增至二百四十四歲，入末法二萬九千五百年','增至二百四十九歲，時盡末法三萬年']
  .map(s=>{ const m=s.match(/^(減|增)至(.+?)歲.*?(正|像|末)法，?(.+)年$/); return {up:m[1]==='增',life:cn(m[2]),age:'正像末'.indexOf(m[3]),year:cn(m[4])}; });
function chronicle(C,year){ let bad=0; ZHI.forEach((z,i)=>{ const y=z.year+(z.age>0?1400:0)+(z.age>1?2500:0); if(C[i][0]!==z.life||C[i][1]!==z.year||C[i][2]!==z.age||!!C[i][3]!==z.up||year(C[i])!==y) bad++; }); return bad; }
const byRule=z=>z.up?(100-10)*100+(z.life-10)*100:(100-z.life)*100, late=ZHI.map(z=>z.year+(z.age>0?1400:0)+(z.age>1?2500:0)-byRule(z)), fall=late.filter((_,i)=>!ZHI[i].up), rise=late.filter((_,i)=>ZHI[i].up);
ok('the ten dates of the chronicle are the ones in the atlas; six of the fall obey its rule to the year, four of the rise come exactly a thousand years later',ZHI.length===10&&chronicle(AG_CHRON,agChronYear)===0&&fall.length===6&&fall.every(x=>x===0)&&rise.length===4&&rise.every(x=>x===1000)&&AG_CHRON.every((c,i)=>agRuleYear(c)===byRule(ZHI[i])),`read ${ZHI.map(z=>z.life+(z.up?'↑':'↓')+z.year).join(' ')}; late by ${late.join(' ')} years`);
/* 初減 and 善: how far life has come at the end of the fifth thousand: 5,100 of the Final Dharma + 39 centuries */
ok('one slip in adding is enough for it: from a life of ten in the year 5,100 to one of 49 the rule takes 39 centuries, which makes 9,000 and not 10,000',ZHI[5].year+(ZHI[6].life-ZHI[5].life)*100===9000&&ZHI[6].year===10000&&ZHI[7].year-ZHI[6].year===(ZHI[7].life-ZHI[6].life)*100&&ZHI[8].year-ZHI[7].year===(ZHI[8].life-ZHI[7].life)*100&&ZHI[9].year-ZHI[8].year===(ZHI[9].life-ZHI[8].life)*100,`5100 + 3900 = ${ZHI[5].year+3900}; after it the steps are ${[7,8,9].map(i=>ZHI[i].year-ZHI[i-1].year).join(', ')} years for ${[7,8,9].map(i=>ZHI[i].life-ZHI[i-1].life).join(', ')} centuries`);

/* 4 · the day, and the heavens: fifty human years are a day and a night of the first gods, thirty of these a month, twelve months a year, and five hundred such years a life */
const day=30*30*60*120, HV=[[50,500],[100,1000],[200,2000],[400,4000],[800,8000],[1600,16000]].map(([d,l])=>d*30*12*l);
ok('the day of the Kosha and the lives in the six heavens',day===6480000&&AG_PARTS.muhurta*AG_PARTS.lava*AG_PARTS.tatkshana*AG_PARTS.kshana===day&&HV.every((h,i)=>agHeavenYears(i)===h),`${day} kshana in a day, ${86400/day} s each; ${HV.map(h=>h/1e6).join(', ')} million years`);

/* 5 · the twenty-three intervals in Hemacandra's words. A lakh is 10⁵, a crore 10⁷; s sagaropama, q quarters of a palyopama, y years */
const HEM=`50 lakh crore s|30 lakh crore s|10 lakh crore s|9 lakh crore s|90 thousand crore s|9 thousand crore s|9 hundred crore s|90 crore s|9 crore s|1 crore s less 100 s less 66 lakh y less 26 thousand y|54 s|30 s|9 s|4 s|3 s less 3 q|2 q|1 q less 1 thousand crore y|1 thousand crore y|54 lakh y|6 lakh y|5 lakh y|83750 y|250 y`.split('|')
  .map(t=>{ const v=[0n,0n,0n]; t.split(' less ').forEach((p,i)=>{ const w=p.split(' '), u='sqy'.indexOf(w.pop()); let n=BigInt(w.shift()); for(const x of w) n*={hundred:100n,thousand:1000n,lakh:100000n,crore:10000000n}[x]; v[u]+=i?-n:n; }); return v; });
const add=L=>L.reduce((s,v)=>s.map((x,i)=>x+v[i]),[0n,0n,0n]), theirs=AG_JINA.slice(1).map(j=>j[3]), gapsBad=G=>HEM.filter((v,i)=>v.join()!==G[i].join()).length, closes=G=>{ const s=add(G); return s[0]===10n**14n&&s[1]===0n&&s[2]===-42000n; }, T=add(HEM);
ok('the twenty-three intervals between the Tirthankaras make one kotakoti of sagaropama less 42,000 years, the fourth age of the Bhagavati, with nothing left over',HEM.length===23&&gapsBad(theirs)===0&&closes(HEM)&&agSum24().join()===T.join(),`${T[0]} sagaropama, ${T[1]} quarters of a palyopama, ${T[2]} years; ${gapsBad(theirs)} intervals different in the atlas`);
/* the Kalpa-sutra gives sums, reckoned to its own day, 980 years after Mahavira, for the last five, to Malli for eight, and to Mahavira for ten, "less
   42,003 years and eight and a half months": the 42,000 and the 3 years 8½ months that pass between the first nirvana and the end of its spoke.
   [who, 0 = Rishabha; to whom; sagaropama, quarters of a palyopama, years] */
const NM=['Rishabha','Ajita','Sambhava','Abhinandana','Sumati','Padmaprabha','Suparshva','Candraprabha','Suvidhi','Shitala','Shreyamsa','Vasupujya','Vimala','Ananta','Dharma','Shanti','Kunthu','Ara','Malli','Munisuvrata','Nami','Nemi','Parshva'], cr=1e7, KS=[[22,23,0,0,1230-980],[21,23,0,0,84980-980],[20,23,0,0,584980-980],[19,23,0,0,1184980-980],[18,23,0,0,6584980-980],
  [17,18,0,0,1e7],[16,18,0,1,0],[15,18,0,3,0],[14,18,3,0,0],[13,18,7,0,0],[12,18,16,0,0],[11,18,40,0,0],[10,18,100,0,0],
  ...[[9,1],[8,10],[7,100],[6,1000],[5,1e4],[4,1e5],[3,1e6],[2,2e6],[1,5e6],[0,1e7]].map(([a,n])=>[a,23,n*cr,0,-42000])];
const span=(a,b)=>add(HEM.slice(a,b)), off=KS.filter(([a,b,s,q,y])=>{ const v=span(a,b); return !(v[0]===BigInt(s)&&v[1]===BigInt(q)&&v[2]===BigInt(y)); }).map(r=>NM[r[0]]);
ok('the Kalpa-sutra, an older book that gives sums and not intervals, agrees with 21 of the 23; the two that differ as Jacobi prints them are Vasupujya, forty sagaropama before Malli where the intervals make 46, and Ara, ten million years before Malli where they make ten thousand million',KS.length===23&&off.join()==='Ara,Vasupujya'&&span(11,18)[0]===46n&&span(17,18)[2]===10n**10n,`${KS.length-off.length} of ${KS.length}; other: ${off.join(', ')}`);

/* 6 · hairs, breaths and avalika. 96 finger-breadths in a bow, 2000 bows in a gau, 4 gau in a yojana; eight to the seventh hair-tips in a finger-breadth */
let side=1n; for(const f of [96n,2000n,4n,8n,8n,8n,8n,8n,8n,8n]) side*=f; const pit=f=>19n*(side*f)**3n/24n, P45='413452630308203177749512192'+'0'.repeat(18);
ok('the hairs of the pit by the great finger are the forty-five digits of the commentators, and 19/24 of a cube without a remainder',pit(500n).toString()===P45&&agHairs(500)===pit(500n)&&agHairs(1)===pit(1n)&&(19n*(side*500n)**3n)%24n===0n&&P45.length===45,`${pit(500n)}`);
ok('a muhurta holds 2²⁴ avalika and 3,773 breaths, and the breath of 4,446 avalika and 2,458 parts of 3,773 gives 2²⁴ again',2**24===16777216&&7*7*77===3773&&3773*4446+2458===2**24&&AG_PARTS.breaths===3773&&AG_PARTS.avalika===2**24,`3773 · 4446 + 2458 = ${3773*4446+2458}; ${(3773/48).toFixed(1)} breaths a minute`);
const sag=10**15*100*Number(pit(1n)), LEN=[4e14*sag,3e14*sag,2e14*sag,1e14*sag-42000,21000,21000], twelve=[...LEN,...LEN.slice().reverse()];
ok('twelve spokes: four, three, two and one kotakoti, twice 21,000 years, and back; together twenty kotakoti of sagaropama',twelve.every((v,i)=>near(agSpoke(i),v))&&near(twelve.reduce((a,b)=>a+b,0),2e15*sag,1e-9)&&near(agSagara(1),sag),`one turn ${(2e15*sag).toExponential(4)} years, by the great finger ${(2e15*agSagara(500)).toExponential(4)}`);
/* stature in cubits and span of life at the borders: 6, 4 and 2 leagues, 500 bows, 7 cubits, 1 cubit; 3, 2, 1 palyopama, a crore of purvas, 100 and 16 years */
const pal=100*Number(pit(1n)), pur=8400000**2, HT=[24000,16000,8000,2000,7,1], LF=[3*pal,2*pal,pal,1e7*pur,100,16];
ok('people at the borders of the spokes are as tall and live as long as the books say, going down and coming back',HT.every((h,i)=>near(agBody(i,0).height,h,1e-9)&&near(agBody(i,0).life,LF[i],1e-9)&&near(agBody(11-i,1).height,h,1e-9)&&near(agBody(11-i,1).life,LF[i],1e-9)),`${HT.join(' ')} cubits; ${LF.map(x=>x<1e4?x:x.toExponential(2)).join(' ')} years`);

/* 7 · the wheels */
function gaps(W,x){ const q=W.at(x); if(!(q[1]<=x+1e-6&&x<q[2]+1e-6)||!(q[0]>=0&&q[0]<W.n)||q[0]!==Math.floor(q[0])) return 1; const L=q[2]-q[1], e=Math.min(0.5,L*1e-6), n=W.at(q[2]+e); return n[0]===(q[0]+1)%W.n&&Math.abs(n[1]-q[2])<=Math.max(1e-3,L*1e-6)?0:1; }
{ let n=0, bad=0, r=88172645; const rnd=()=>{ r^=r<<13; r^=r>>>17; r^=r<<5; return (r>>>0)/4294967296; }, keep={...AG}; const list=[]; AG.big=17; for(const [k,W] of Object.entries(AG_W)){ const R=W.reach?W.reach():null; let b=0; for(let i=0;i<400;i++){ let x=E12+(rnd()<0.5?-1:1)*Math.pow(10,3+rnd()*(k==='big'||k==='kalpa'?10:k==='life'?8:6)); if(k==='jina'&&x>agV0(AG.vira)) continue; if(R&&(x<R[0]||x>=R[1]-2)) continue; const last=k==='ara'?W.at(x)[0]>=8||W.at(x)[0]===3&&false:k==='jina'?W.at(x)[0]===23:R?W.at(x)[2]>=R[1]-2:false; if(last) continue; n++; b+=gaps(W,x); } if(b) list.push(k+' '+b); bad+=b; } Object.assign(AG,keep);
  ok('the parts of every wheel follow one another without a gap, and the instant lies in the part that stands at the thread',bad===0&&n>1500,`${Object.keys(AG_W).length} wheels, ${n} instants, ${bad} wrong ${list.join(', ')}`); }

/* 8 · the two nirvanas, for every year from 1200 to 200 BC */
{ let full=0, dark=0, n=0, sp=[1e9,0], m='', first=null; for(let y=-1199;y<=-199;y++){ n++; const a=agN0(y), H=caHin(a), b=agV0(y), G=caHin(b), G0=caHin(b-1), c=agV5(y); if(H.m===1&&!H.lp&&(H.d===15||H.d===16)) full++; else first=first||y; if(G.m===7&&G.d<=2&&(G0.m===6||G0.m===7&&G0.lp)&&G0.d>=28) dark++; else m=m||String(y); sp=[Math.min(sp[0],c-b),Math.max(sp[1],c-b)]; }
  ok('the nirvana of the Buddha is on a full Moon of Vaishakha and that of Mahavira on the last dark night before the bright half of Kartika, in every year that can be chosen; the fifth age begins three years and eight and a half months of the Moon after it, one or two of them added',full===n&&dark===n&&sp[0]>45.5*29.53-3&&sp[1]<46.5*29.53+3,`${n} years, ${full} and ${dark} right ${first||''} ${m}; from the new year to the fifth age ${sp.join(' to ')} days; 544 BC: day ${agN0(-543)}, 527 BC: day ${agV0(-526)}`); }

/* 9 · the instruments */
const run=(id,x)=>(INSTRUMENTS[id].evaluate||INSTRUMENTS[id])(x), e=E12-2451545;
{ const Y=365.2425, y=(E12-agN0(-543))/Y, a=run('agekalpa',{epoch_days:e}), lf=100-y/100, L=[949,881,486,483,368].map(n=>[n,run('agekalpa',{epoch_days:e,agekalpa_nirvana:n}).agekalpa_life,100-(E12-agN0(1-n))/Y/100]);
  const ten=run('agekalpa',{epoch_days:e+(9000-y)*Y+0.6}), lo=run('agekalpa',{epoch_days:e+(9000-y)*Y-1.6});
  ok('the instrument for the aeons: on 23 December 2026 life by the rule lasts 74.3 years, the third age of the Dharma is running, and the bottom is where it should be',near(a.agekalpa_years,y,1e-6)&&near(a.agekalpa_life,lf,1e-6)&&a.agekalpa_rising===0&&a.agekalpa_aeon===29&&near(a.agekalpa_part,(28*w84.years+(84000-100)*100+y)/(80*w84.years),1e-9)&&near(a.agekalpa_to_ten,9000-y,1e-6)&&L.every(([,p,q])=>near(p,q,1e-6))&&y>2000&&y<12000&&Math.abs(ten.agekalpa_life-10)<1e-3&&ten.agekalpa_rising===1&&lo.agekalpa_rising===0,`${a.agekalpa_years.toFixed(3)} years, life ${a.agekalpa_life.toFixed(3)}; from other years of the nirvana ${L.map(([n,p])=>n+' BC '+p.toFixed(2)).join(', ')}`);
  const w=run('agewheel',{epoch_days:e}), z=(E12-agV5(-526))/Y, s9=run('agewheel',{epoch_days:agV5(-526)+84000*Y+800-2451545}), s4=run('agewheel',{epoch_days:agV5(-526)-900-2451545});
  ok('the instrument for the wheel: the fifth spoke is in its year 2,549, and the spokes on either side of the four reachable ones are named and not entered',w.agewheel_spoke===5&&Math.floor(w.agewheel_year)+1===2549&&near(w.agewheel_year,z,1e-6)&&near(w.agewheel_left,21000-z,1e-6)&&s9.agewheel_spoke===9&&s4.agewheel_spoke===4&&near(w.agewheel_turn_years,2e15*sag)&&w.agewheel_height>1&&w.agewheel_height<7,`year ${(w.agewheel_year+1).toFixed(2)}, ${w.agewheel_left.toFixed(1)} left; ${w.agewheel_height.toFixed(2)} cubits`);
  const p=run('agepit',{}), g=run('agepit',{agepit_finger:500}), cm=7.3e6/1.5, seeds=0.64*cm**3/(Math.PI/6);
  ok('the instrument for the length of an age: hairs, seeds, and thirteen powers of ten between the two measures of the Buddhists',near(p.agepit_hairs,Number(pit(1n)))&&near(g.agepit_hairs,Number(P45))&&near(p.agepit_wheel,2e15*sag)&&near(p.agepit_seeds,seeds,1e-9)&&near(p.agepit_against,seeds*100/(80*w84.years),1e-9)&&Math.abs(Math.log10(p.agepit_against)-13)<0.5,`${p.agepit_hairs.toExponential(3)} hairs, ${p.agepit_seeds.toExponential(3)} seeds, ${p.agepit_city.toExponential(3)} years against a great aeon of ${(80*w84.years).toExponential(3)}: ${p.agepit_against.toExponential(2)} times`); }

/* 10 · not blind */
{ const life99=(y,o)=>agLife(y/0.99,o), upLate=(y,o)=>agRises(y-1000,o), eight=k=>k===64?2:k%9===0?1:0, wind=k=>k%64===0?1:k%8===0?1:0, C2=AG_CHRON.map((c,i)=>i===6?[49,9000,2,1]:c), G2=theirs.map((g,i)=>i===10?[45n,0n,0n]:g), G3=theirs.map((g,i)=>i===16?[0n,1n,0n]:g), hole={n:12,at:J=>{ const q=AG_W.law.at(J); return [q[0],q[1],q[2]-365]; }};
  const r=[walk(84000,life99,agRises,o84).bad,walk(84000,agLife,upLate,o84).bad,endsBad(eight),endsBad(wind),aeons((y,o)=>(agSmallNo(y,o)+1)%80,agGreat),chronicle(C2,agChronYear),closes(G2)?0:1,closes(G3)?0:1,22n*(side*500n)**3n/28n===pit(500n)?0:1,gaps(hole,E12)];
  ok('this file is not blind: a century of 99 years, a rise a thousand years late, water every ninth time, water instead of wind, the eighth small aeon for the ninth, a corrected date in the chronicle, two miswritten intervals, a circle by 22/7 and a wheel with a hole are caught',r.every(x=>x>0),r.join(' ')); }

console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail?1:0);
