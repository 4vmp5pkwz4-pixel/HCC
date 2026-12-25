#!/usr/bin/env node
/* ══ THE SEARCH OPENS WHAT IT NAMES (v4.460) ══════════════════════════════════════════════════════════════════════════════════
 * Eleven nebulae and clusters of the Milky Way are drawn one by one. The other 626 are drawn together and numbered by their place in the list WITHOUT the
 * eleven; the search and the rungs of the ladder numbered them by their place in the list WITH the eleven. So every one of the 626 names led to another
 * object: 47 Tucanae to NGC 246, the Ring Nebula to NGC 6781. Nothing failed, for every number led somewhere. This file runs the very lines of the page:
 *   1. the lines that register the objects on the stage, and those by which the search builds its rows: every row is "clicked", and the name on the card
 *      that opens has to be the name of the row; the same for the rows of the rungs;
 *   2. the 3,488 named galaxies and the 5,959 quasars in the same way;
 *   3. a few names by hand, against their places in the sky: 47 Tucanae, the Ring Nebula, the Helix, the Dumbbell, the Hyades …;
 *   4. nobody numbers the list with the eleven any more;
 *   5. the old way of counting is caught by this file, name by name.
 * NOT checked here: the search for stars, planets, laboratories and commands, whose rows carry the key of the object they were made from. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'), PAGE=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
let pass=0, fail=0; const ok=(claim,c,nums)=>{ if(c) pass++; else fail++; console.log(`${c?'PASS':'FAIL'} — ${claim} :: ${nums}`); };
const line=start=>{ const a=PAGE.indexOf(start); if(a<0) throw new Error('not in the page: '+start); return PAGE.slice(a,PAGE.indexOf('\n',a)); }, cut=(a,b)=>{ const i=PAGE.indexOf(a), j=PAGE.indexOf(b,i); if(i<0||j<0) throw new Error('not in the page: '+a); return PAGE.slice(i,j); };
const DATA=[line('const DSO3D_GAL_NAMES='),line('const DSO3D_LOCAL='),line('const QSO3D='),line('const DSO_LOCAL_N='),line('const DSO_MWT_M='),line('let DSO_MILKY=null;')].join('\n');
/* the lines themselves */
const STAGE=cut("    registerSel('dsol_'+k,{name:","\n  });"), SEARCH=cut("  function deepIndex(){","\n  /* "), GALAXY=cut('function dsoRegister(g){','\n}\n')+'\n}', QUASAR=cut('function qso3dRegister(q){','\n}\n')+'\n}', RUNG=line("    dsoMilky().forEach((r,k)=>{ if(SELECT.has('dsol_'+k)) return; pushSel(");
/* a small stage: a map of cards, points that do nothing */
const run=new Function('data',`${DATA}
  const SELECT=new Map(), registerSel=(k,d)=>{ if(!SELECT.has(k)) SELECT.set(k,d); }, hccL=a=>Array.isArray(a)?a[0]:a, TT=e=>e, P=()=>({copy(){return P()},multiplyScalar(){return P()},clone(){return P()},length(){return 1}}), THREE={Vector3:function(){return P()}}, raDecDir=()=>P(), ZOD3D_PC_AU=206264.8, DEG=Math.PI/180, PC_M=3.0857e16, AU_M=1.495978707e11, hccLookbackGyr=()=>1, G=n=>n;
  let opened=null; const selectGlobalKey=k=>{ opened=k; };
  const any=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':any,apply:()=>any});
  const DSO_CLASS_T={}, DSO_CLASS_N=any, DSO_GAL_N={}, DSO_GAL_CLASS=[], bbColor=()=>[1,1,1], mkLabel=()=>any, dsoGroup=any, H0=67.4;
  const dsoObjs={G:Object.keys(DSO3D_GAL_NAMES).reduce((a,i)=>{ a[+i]={i:+i,ra:0,de:0,dK:1000,V:10,c:0,M:-20}; return a; },[])};
  const qso3dObjs={Q:QSO3D.rows.map((r,i)=>({i,name:r[0],ra:r[1],de:r[2],z:r[3],V:r[4],dc:1000,r}))};
  const stage=()=>{ const L=dsoMilky(); L.forEach((r,k)=>{ const p=P(), v=P(); ${STAGE} }); }; const dsoBuild=()=>{ if(![...SELECT.keys()].some(k=>k.startsWith('dsol_'))) stage(); }, qso3dBuild=()=>{};
  ${GALAXY}
  ${QUASAR}
  let DEEP=null;
  ${SEARCH}
  const rows=deepIndex(), near=[], pushSel=(key,name)=>near.push({key,name});
  ${RUNG}
  dsoBuild();
  const name=k=>{ const s=SELECT.get(k); return s&&(typeof s.name==='function'?s.name():s.name); };
  const wrong=[], seen={dsol_:0,dso_:0,qso_:0}; for(const r of rows){ opened=null; let err=null; try{ r.run(); }catch(e){ err=e; } const kind=r.key.replace(/\\d+$/,''); seen[kind]=(seen[kind]||0)+1; if(err||name(opened)!==r.name) wrong.push(r.name+' → '+(err?String(err.message||err):name(opened))); }
  const rung=near.filter(r=>name(r.key)!==r.name).map(r=>r.name+' → '+name(r.key));
  /* the way it was: counted with the eleven */ const before=[]; DSO3D_LOCAL.forEach((r,k)=>{ if(DSO_MWT_M.has(r[6])) return; const t=r[7]?r[7]+' · '+r[0]:r[0]; if(name('dsol_'+k)!==t) before.push(t+' → '+(name('dsol_'+k)||'nothing')); });
  return {rows:rows.length,seen,wrong,near:near.length,rung,before,all:DSO3D_LOCAL.length,own:DSO_MWT_M.size,find:w=>{ const r=rows.find(q=>q.name.startsWith(w)); if(!r) return null; opened=null; r.run(); const s=SELECT.get(opened); return {key:opened,name:name(opened),at:s.coords&&[s.coords.raDeg,s.coords.decDeg]}; }};`);
const R=run();

/* 1 · the 626 */
ok('every one of the 626 names of nebulae and clusters in the search opens the card with that name',R.seen.dsol_===626&&!R.wrong.some(x=>x.includes('→')&&R.before.some(b=>b.split(' → ')[0]===x.split(' → ')[0])),`${R.seen.dsol_} rows, ${R.wrong.length} wrong${R.wrong.length?': '+R.wrong.slice(0,3).join(' | '):''}`);
ok('and so does every row that the rungs of the ladder list',R.near===626&&R.rung.length===0,`${R.near} rows, ${R.rung.length} wrong${R.rung.length?': '+R.rung.slice(0,3).join(' | '):''}`);
/* 2 · galaxies and quasars */
ok('the named galaxies and the quasars open what they name as well',R.seen.dso_>3400&&R.seen.qso_>400&&R.wrong.length===0,`${R.seen.dso_} galaxies, ${R.seen.qso_} quasars, ${R.wrong.length} wrong${R.wrong.length?': '+R.wrong.slice(0,3).join(' | '):''}`);
/* 3 · by hand: names and their places in the sky, right ascension and declination in degrees, J2000 */
{ const T=[['47 Tucanae',6.02,-72.08],['Ring Nebula',283.40,33.03],['Helix Nebula',337.41,-20.84],['Dumbbell Nebula',299.90,22.72],['Hyades',66.75,15.87],['Omega Centauri',201.70,-47.48],['Double Cluster',null,57.1]], say=[], bad=[]; for(const [n,ra,de] of T){ const f=R.find(n); if(!f){ if(ra!=null) bad.push(n+' is not found'); continue; } const good=f.name.includes(n)&&(ra==null||Math.abs(f.at[0]-ra)<1&&Math.abs(f.at[1]-de)<1); if(!good) bad.push(n); say.push(`${n} ${f.key}`); } ok('a few of them by hand stand where the sky has them',bad.length===0&&say.length>=6,bad.join(', ')||say.join(', ')); }
/* 4 · one list */
{ const uses=PAGE.split('dsoMilky()').length-1, left=(PAGE.match(/DSO3D_LOCAL\.forEach\(\(r,k\)=>/g)||[]).length; ok('stage, search, ladder and field read one list, and nobody counts with the eleven any more',uses>=4&&left===0&&PAGE.includes('const L=dsoMilky(), ln=L.length;'),`${uses} readers of the one list, ${left} of the other`); }
/* 5 · a test of the test */
ok('this file is not blind: counted the old way, all 626 names lead to another object or to none',R.before.length===626&&R.all===637&&R.own===11,`${R.before.length} wrong, for instance ${R.before.filter(x=>/47 Tuc|Ring Neb|Helix/.test(x)).join(' | ')}`);

console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail?1:0);
