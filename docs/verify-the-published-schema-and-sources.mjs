#!/usr/bin/env node
/* ============================================================================
   TWO PUBLISHED FILES THAT NOBODY READ BACK (v4.460)

   api/forecast-audit.schema.json tells a program what a forecast must look like
   before it is sent; api/research.json lists the papers the cosmological rooms
   lean on. Both were written by scripts/build-api.mjs and compared with nothing
   but themselves: writing a file twice finds a stale copy, never a wrong one.
   Here each is held against something that was not made from it.

     1. THE SCHEMA AGAINST THE AUDITOR. The schema is read by the small judge
        below, written for this file; the forecasts are judged by the function
        that really scores them. A program that obeys the schema must not be
        turned away for its form, and one that breaks it must be turned away.
        What a schema cannot say (an order in time, the same target asked twice)
        is the auditor's alone, and is named here one by one.
     2. THE SOURCES AGAINST THEMSELVES AND THE CALENDAR: the number in the address
        is the number in the version, no paper is younger than the day it was
        read, and the sentence said about a table follows from the table.
   Self-contained: node:fs and the auditor.
   ========================================================================== */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { auditForecast } from '../core/prediction/forecast-audit.mjs';

const file=p=>JSON.parse(fs.readFileSync(new URL('../api/'+p,import.meta.url),'utf8'));
let pass=0;
const ok=(label,cond,detail='')=>{ assert.ok(cond,label+(detail?' — '+detail:'')); pass++; console.log('  ok   '+label+(detail?'\n         '+detail:'')); };

/* ── a judge for the words the schema uses; any other word is an error, never ignored ── */
const KNOWN=new Set(['$schema','$id','title','description','type','required','properties','additionalProperties','items','minItems','maxItems','minLength','maxLength','pattern','format','const','enum','exclusiveMinimum','exclusiveMaximum','allOf','anyOf','if','then','else','not','contains','dependentRequired']);
const kindOf=v=>v===null?'null':Array.isArray(v)?'array':typeof v;
function fits(s,v){
  for(const k of Object.keys(s)) if(!KNOWN.has(k)) throw new Error('the judge has not learned the word '+k);
  const k=kindOf(v), object=k==='object', list=k==='array', text=k==='string', number=k==='number';
  if(s.type&&(s.type!==k||number&&!Number.isFinite(v))) return false;
  if('const' in s&&v!==s.const) return false;
  if(s.enum&&!s.enum.includes(v)) return false;
  if(object){
    if((s.required||[]).some(n=>!(n in v))) return false;
    if(s.additionalProperties===false&&Object.keys(v).some(n=>!(n in (s.properties||{})))) return false;
    for(const [n,p] of Object.entries(s.properties||{})) if(n in v&&!fits(p,v[n])) return false;
    for(const [n,need] of Object.entries(s.dependentRequired||{})) if(n in v&&need.some(m=>!(m in v))) return false;
  }
  if(list){
    if(v.length<(s.minItems??0)||v.length>(s.maxItems??Infinity)) return false;
    if(s.items&&!v.every(x=>fits(s.items,x))) return false;
    if(s.contains&&!v.some(x=>fits(s.contains,x))) return false;
  }
  if(text&&([...v].length<(s.minLength??0)||[...v].length>(s.maxLength??Infinity)||s.pattern&&!new RegExp(s.pattern,'u').test(v))) return false;
  if(number&&(v<=(s.exclusiveMinimum??-Infinity)||v>=(s.exclusiveMaximum??Infinity))) return false;
  if(s.allOf&&!s.allOf.every(q=>fits(q,v))) return false;
  if(s.anyOf&&!s.anyOf.some(q=>fits(q,v))) return false;
  if(s.not&&fits(s.not,v)) return false;
  if(s.if){ const branch=fits(s.if,v)?s.then:s.else; if(branch&&!fits(branch,v)) return false; }
  return true;
}

const S=file('forecast-audit.schema.json');
const day=n=>`2026-03-${String(n).padStart(2,'0')}T06:00:00Z`;
const plain=()=>({schema:'hcc.forecast-evaluation-input/1',model_id:'a model',dataset:{id:'a set',kind:'synthetic',source:'written by hand',unit:'K'},
  records:[1,2,3].map(i=>({training_end:day(1),issued_at:day(i+1),target_at:day(i+4),actual:10+i,predicted:10.5+i,baseline:9+i}))});
const banded=()=>{ const d=plain(); d.nominal_coverage=.8; d.records.forEach(r=>{ r.lower=r.predicted-1; r.upper=r.predicted+1; }); return d; };
let why='';
const accepted=d=>{ why=''; try{ const r=auditForecast(d); return r&&r.schema==='hcc.forecast-evaluation/1'; }catch(e){ assert.equal(e.code,'DOMAIN_ERROR',String(e)); why=e.message; return false; } };
const change=(make,f)=>{ const d=make(); f(d); return d; };

console.log('\n=== 1. The schema and the auditor give the same answer ===\n');
ok('a forecast with bands and one without both fit the schema and are both scored',
  [plain(),banded()].every(d=>fits(S,d)&&accepted(d)));

const broken=[
  ['no model named',change(plain,d=>{ delete d.model_id; })],
  ['an empty name',change(plain,d=>{ d.model_id=''; })],
  ['a name of 501 letters',change(plain,d=>{ d.model_id='m'.repeat(501); })],
  ['another schema',change(plain,d=>{ d.schema='hcc.forecast-evaluation-input/2'; })],
  ['a field nobody asked for',change(plain,d=>{ d.note='x'; })],
  ['a field nobody asked for in the set',change(plain,d=>{ d.dataset.note='x'; })],
  ['a field nobody asked for in a record',change(plain,d=>{ d.records[1].weight=1; })],
  ['a set of no known kind',change(plain,d=>{ d.dataset.kind='guess'; })],
  ['a set without a unit',change(plain,d=>{ delete d.dataset.unit; })],
  ['a unit of 101 letters',change(plain,d=>{ d.dataset.unit='u'.repeat(101); })],
  ['a source of 2001 letters',change(plain,d=>{ d.dataset.source='s'.repeat(2001); })],
  ['one record alone',change(plain,d=>{ d.records.length=1; })],
  ['records that are no list',change(plain,d=>{ d.records={}; })],
  ['a number written as text',change(plain,d=>{ d.records[0].actual='11'; })],
  ['a number left out',change(plain,d=>{ delete d.records[2].baseline; })],
  ['a day without its hour',change(plain,d=>{ d.records[0].issued_at='2026-03-02'; })],
  ['an hour of another zone',change(plain,d=>{ d.records[0].issued_at='2026-03-02T06:00:00+01:00'; })],
  ['a band with one edge',change(banded,d=>{ delete d.records[0].upper; })],
  ['a band on two records of three',change(banded,d=>{ delete d.records[0].upper; delete d.records[0].lower; })],
  ['bands without the share they promise',change(banded,d=>{ delete d.nominal_coverage; })],
  ['a promised share without bands',change(plain,d=>{ d.nominal_coverage=.8; })],
  ['a promised share of one',change(banded,d=>{ d.nominal_coverage=1; })],
  ['a promised share of nothing',change(banded,d=>{ d.nominal_coverage=0; })],
];
const schemaLets=broken.filter(([,d])=>fits(S,d)).map(x=>x[0]), auditorLets=broken.filter(([,d])=>accepted(d)).map(x=>x[0]);
ok(`${broken.length} documents that are wrong in their form are refused by the schema, every one`,!schemaLets.length,schemaLets.join(' · ')||'none got through');
ok('and by the auditor, every one, with a refusal that names itself and never a crash',!auditorLets.length,auditorLets.join(' · ')||'none got through');

const beyond=[
  ['learned from the future',change(plain,d=>{ d.records[0].training_end=day(9); })],
  ['issued after its own target',change(plain,d=>{ d.records[0].issued_at=day(5); })],
  ['the same question twice',change(plain,d=>{ d.records[1]={...d.records[0]}; })],
  ['two truths for one hour',change(plain,d=>{ d.records[1]={...d.records[0],issued_at:day(3),actual:99}; })],
  ['a band upside down',change(banded,d=>{ const r=d.records[0]; [r.lower,r.upper]=[r.upper,r.lower]; })],
  ['the thirty-first of February',change(plain,d=>{ d.records[0].training_end='2026-02-31T06:00:00Z'; })],
  ['a name made of blanks',change(plain,d=>{ d.model_id='   '; })],
];
ok('what no schema can say is the auditor’s alone: each of these has the right form and is refused for its meaning',
  beyond.every(([,d])=>fits(S,d)&&!accepted(d)),beyond.map(x=>x[0]).join(' · '));

/* and at random: a document is damaged in one to three places; whatever the auditor takes, the schema must have allowed, and whatever
   the schema allows, the auditor may refuse only for one of the meanings above */
const MEANING=/chronology requires|duplicate forecast|inconsistent observation|interval lower must be|invalid timestamp|must be nonempty text/;
let seed=460; const rnd=()=>{ seed=(seed*1103515245+12345)%2147483648; return seed/2147483648; }, pick=a=>a[Math.floor(rnd()*a.length)];
const values=[0,-1,.5,1,7,'', 'x',null,true,[],{},day(2),day(8),'observational'];
let taken=0, refused=0, unlawful=0, meant=0, unfair=[];
for(let i=0;i<20000;i++){
  const d=pick([plain,banded])();
  for(let k=1+Math.floor(rnd()*3);k--;){ const place=pick([d,d.dataset,...(Array.isArray(d.records)?d.records:[])]); if(!place||typeof place!=='object') continue; const keys=Object.keys(place); if(!keys.length) continue; const key=pick(keys); if(rnd()<.3) delete place[key]; else place[key]=pick(values); if(!d.dataset||typeof d.dataset!=='object') break; }
  const fair=fits(S,d);
  if(accepted(d)){ taken++; if(!fair) unlawful++; } else { refused++; if(fair){ meant++; if(!MEANING.test(why)) unfair.push(why); } }
}
ok('of 20,000 forecasts damaged at random the auditor never takes one that the schema forbids',unlawful===0&&taken>400&&refused>10000,`${taken} taken · ${refused} refused · ${unlawful} taken against the schema`);
ok('and never turns away for its form one that obeys the schema: each such refusal names a meaning',unfair.length===0&&meant>100,unfair.length?unfair.slice(0,3).join(' · '):`${meant} obeyed the schema and were refused for what they said`);
ok('the schema says where it is published, and under that name',S.$id.endsWith('/HCC/api/forecast-audit.schema.json')&&S.$schema.includes('2020-12'));

console.log('\n=== 2. The sources ===\n');
const R=file('research.json');
const number=s=>(s.match(/(\d{4})\.(\d{4,5})/)||[]);
const month=n=>2000*12+Math.floor(n/100)*12+n%100, read=R.verified_at.split('-').map(Number);
ok(`${R.sources.length} papers, each with its number in the address and the same number in the version`,
  R.sources.length>=10&&R.sources.every(s=>number(s.url)[0]&&number(s.url)[0]===number(s.version)[0]&&new URL(s.url).protocol==='https:'),
  R.sources.map(s=>number(s.url)[0]).join(' · '));
ok('none of them is younger than the day the list was read',
  /^\d{4}-\d{2}-\d{2}$/.test(R.verified_at)&&R.sources.every(s=>{ const m=+number(s.url)[1]; return m%100>=1&&m%100<=12&&month(m)<=read[0]*12+read[1]; }),'read on '+R.verified_at);
ok('each says who wrote it, what it claims, where in the paper that stands, and how far to trust it; no two share a name',
  R.sources.every(s=>['title','authors','claim','relevance','read','status'].every(k=>typeof s[k]==='string'&&s[k].trim().length>3)&&s.labs.length)&&new Set(R.sources.map(s=>s.id)).size===R.sources.length);
const T=R.sources.find(s=>s.id==='turner'), full=T.results.filter(r=>r[1]==='SN+BAO'), far=T.results.filter(r=>/z>0\.51/.test(r[1]));
ok('the sentence about the table of curvatures follows from the table: with all supernovae the three medians are positive, and far supernovae alone turn the first of them negative',
  /baseline curvature medians are positive/.test(T.claim)&&/PantheonPlus median to −0\.085/.test(T.claim)&&full.length===3&&full.every(r=>r[2]>0)&&far.find(r=>r[0]==='PantheonPlus')[2]===-.085);
const away=T.results.map(r=>r[2]>0?r[2]/r[3]:-r[2]/r[4]);
ok('no row of it stands three of its own widths away from a flat space, so the atlas may call it a hint and not a discovery',
  T.results.every(r=>r[3]>0&&r[4]>0)&&Math.max(...away)<3,'the farthest is '+Math.max(...away).toFixed(2)+' widths from zero');
ok('and the list says what was not done with it',R.limitations.length>=3&&R.limitations.some(l=>/likelihood/i.test(l)));

console.log(`\n${pass} checks passed\n`);
