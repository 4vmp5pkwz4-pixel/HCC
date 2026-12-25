#!/usr/bin/env node
'use strict';

const fs=require('fs');
const assert=require('assert');
const {execFileSync}=require('child_process');

const manifest=JSON.parse(fs.readFileSync('api/manifest.json','utf8'));
let baseManifest;
try{
  baseManifest=JSON.parse(execFileSync('git',['show','origin/main:api/manifest.json'],{
    encoding:'utf8',
    maxBuffer:64*1024*1024
  }));
}catch(err){
  throw new Error(`cannot read the current main manifest for compatibility comparison: ${err.message}`);
}
let pass=0;
function ok(label,cond,detail=''){ assert.ok(cond,`${label}${detail?` — ${detail}`:''}`); pass++; console.log(`PASS — ${label}${detail?` · ${detail}`:''}`); }

/* ── A NUMBER THAT EVERY RELEASE MUST CHANGE GUARDS NOTHING (v4.460) ──────────
   This file held a fingerprint of every instrument, written down by hand, and
   the rule that no instrument may be added. It was meant for one release, the
   one that laid the explanatory layer over the atlas and had no business adding
   any. The atlas went on: every release since has brought instruments, nobody
   renewed the number, and the check stood red for all of them, saying nothing
   about any.
   What a reader of the contract relies on does not change with a release, and
   that is what is asked now, against the manifest that main publishes: whatever
   was there is still there under its own name, takes the same inputs, and
   returns at least what it returned. New instruments are welcome and must
   arrive whole. Removal and renaming are not permitted, because those break a
   reader. */
const nowIds=(manifest.instruments||[]).map(i=>i.id), baseIds=(baseManifest.instruments||[]).map(i=>i.id);
ok('no two instruments share a name', new Set(nowIds).size===nowIds.length, `${nowIds.length} instruments`);
{
  const gone=baseIds.filter(id=>!nowIds.includes(id));
  ok('every instrument that main publishes is still here under its own name', baseIds.length>=200&&gone.length===0,
    gone.length?`gone: ${gone.join(', ')}`:`${baseIds.length} of main, ${nowIds.length} now`);
  const fresh=(manifest.instruments||[]).filter(i=>!baseIds.includes(i.id));
  const said=(f,n)=>typeof f.name==='string'&&f.name.length>0&&typeof f.unit==='string'&&typeof f.doc==='string'&&f.doc.trim().length>=n;
  const poor=fresh.filter(i=>!(i.title&&(i.outputs||[]).length&&i.outputs.every(o=>said(o,12))&&(i.inputs||[]).every(f=>said(f,12)&&f.default!==undefined
    &&(f.type!=='number'||[f.default,f.min,f.max].every(Number.isFinite)&&f.min<=f.default&&f.default<=f.max))));
  ok('and every instrument this release adds arrives whole: a title, outputs and inputs that each say what they are and in what unit, and a usual value that lies inside its own range',
    poor.length===0, poor.length?`not whole: ${poor.map(i=>i.id).join(', ')}`:fresh.length?`${fresh.length} added: ${fresh.map(i=>i.id).join(', ')}`:'none added');
}

/* the second witness, against main: inputs frozen, outputs additive only */
{
  const byId=m=>Object.fromEntries((m.instruments||[]).map(i=>[i.id,i]));
  const A=byId(baseManifest), B=byId(manifest);
  const inputSig=i=>JSON.stringify((i.inputs||[]).map(f=>[f.name,f.unit??null,f.type??null,f.default??null,f.min??null,f.max??null]));
  const outNames=i=>new Set((i.outputs||[]).map(o=>o.name));
  const inputsMoved=[], outputsLost=[], outputsGained=[];
  for(const id of Object.keys(A)){
    if(!B[id]) continue;
    if(inputSig(A[id])!==inputSig(B[id])) inputsMoved.push(id);
    const a=outNames(A[id]), b=outNames(B[id]);
    for(const n of a) if(!b.has(n)) outputsLost.push(id+'.'+n);
    for(const n of b) if(!a.has(n)) outputsGained.push(id+'.'+n);
  }
  ok('and against main, not one instrument input declaration has moved',
    inputsMoved.length===0, inputsMoved.join(', ')||'none');
  ok('and no output that main published has been removed or renamed',
    outputsLost.length===0, outputsLost.join(', ')||'none');
  /* this line was written as ok(..., true, ...) — a PASS that reports a list and
     cannot fail, which is the one thing a check must never be. A newly declared
     output is only a repair if it arrives with the same surface every other
     output has: a name, a unit, and a sentence saying what it is. */
  const gainedDescriptors=outputsGained.map(k=>{
    const [id,...rest]=k.split('.'); const name=rest.join('.');
    return (B[id].outputs||[]).find(o=>o.name===name)||null;
  });
  ok('and every output this release adds carries the same declared surface as the ones beside it',
    gainedDescriptors.every(o=>o&&typeof o.name==='string'&&typeof o.unit==='string'&&typeof o.doc==='string'&&o.doc.length>3),
    outputsGained.length?outputsGained.join(', '):'none added');
}

ok('manifest exposes the first-principles schema',manifest.first_principles&&manifest.first_principles.schema==='hcc.first-principles/1');
ok('every measured live laboratory has a first-principles contract',
  Array.isArray(manifest.labs)&&manifest.first_principles.labs_total===manifest.labs.length&&
  manifest.first_principles.labs_contracts===manifest.labs.length&&manifest.labs.every(l=>l.first_principles&&l.first_principles.schema==='hcc.first-principles/1'),
  `${manifest.first_principles?.labs_contracts||0}/${manifest.labs?.length||0}`);

const required=['native_space','native_dimension','state_dimension','display_dimension','projection','metric_or_form','coordinates','domain','source_status','parameters'];
ok('every laboratory contract has the complete dimensional surface',manifest.labs.every(l=>required.every(k=>Object.prototype.hasOwnProperty.call(l.first_principles,k))));
ok('unknown scientific metadata fails closed instead of being guessed',
  manifest.first_principles.fail_closed===true&&JSON.stringify(manifest.labs).includes('UNDECLARED'));

const fpParams=manifest.labs.flatMap(l=>l.first_principles.parameters||[]);
ok('first-principles parameter count agrees with summary',fpParams.length===manifest.first_principles.parameters_total,`${fpParams.length}`);
ok('every first-principles parameter descriptor is structurally complete',
  fpParams.every(p=>['id','label','symbol','role','quantity_kind','unit','dimensional_signature','domain','source_status'].every(k=>Object.prototype.hasOwnProperty.call(p,k))));

console.log(`\nFIRST-PRINCIPLES COMPATIBILITY GATE: ${pass} assertions passed`);
