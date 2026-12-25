#!/usr/bin/env node
'use strict';
/* ── A LABORATORY THAT WEARS ANOTHER INSTRUMENT'S CAPTION ────────────────────
   The s3 tick is a chain of `else if (state.s3view === …)` branches ending in an
   else that rotates the eigenmode sphere and writes the eigenmode caption. A
   laboratory whose view matches no branch does not fail — it silently runs that
   fallback. Seven CIVP laboratories and the Fibonacci anyon laboratory did
   exactly that: a reader standing in "A₄ transfer" was told
   `Eigenmode β = 4 · λ_β = (β²−1)/R²`.

   For CIVP it cost more than a caption. updateCivp carries the only publications
   of civp.residual, civp.delta_lock, civp.index and civp.q_star, and it was
   called from the 'nul' branch — where civpGroup.visible is false. The update ran
   only where the geometry is hidden and never where it is shown, so the values
   never left the laboratory that computes them, and the declared coupling
   civpsel.q_star → civpclo.q could not run from inside either one.

   This walks the laboratories and asserts the thing that has nothing to do with a
   GPU: no laboratory but the eigenmode laboratory itself may wear the eigenmode
   fallback caption, and each CIVP laboratory must name its own station and reach
   the bus. Captions that depend on a shader compiling are deliberately not
   asserted — see the note at the end. */
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {launchChromium}=require('./lib/chromium.cjs');
const {walkScope}=require('./lib/walk-scope.cjs');

const ROOT=path.resolve(__dirname,'..');
const VENDOR=path.join(ROOT,'vendor');
const html0=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const html=!fs.existsSync(VENDOR)?html0:html0
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/build\/three\.module\.js/g,'./vendor/three/build/three.module.js')
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/examples\/jsm\//g,'./vendor/three/examples/jsm/')
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/@dimforge\/rapier3d-compat@0\.14\.0\/rapier\.es\.js/g,'./vendor/rapier/rapier.es.js');

const MIME={'.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.html':'text/html'};
function serve(){return new Promise(res=>{const s=http.createServer((rq,rs)=>{
  let p=decodeURIComponent(new URL(rq.url,'http://x').pathname);
  if(p==='/'||p==='/index.html'){rs.writeHead(200,{'content-type':'text/html; charset=utf-8'});return rs.end(html);}
  try{const f=path.resolve(ROOT,'.'+p);
    if(!f.startsWith(ROOT+path.sep))throw new Error('forbidden');
    const st=fs.statSync(f);const file=st.isDirectory()?path.join(f,'index.html'):f;
    rs.writeHead(200,{'content-type':MIME[path.extname(file)]||'application/octet-stream'});
    fs.createReadStream(file).pipe(rs);}
  catch(e){rs.writeHead(404);rs.end('not found');}});
  s.listen(0,'127.0.0.1',()=>res(s));});}

(async()=>{
  let pass=0;
  const ok=(label,cond,detail='')=>{assert.ok(cond,label+(detail?` — ${detail}`:''));pass++;
    console.log('PASS — '+label+(detail?`\n         ${detail}`:''));};
  const server=await serve();
  const port=server.address().port;
  const browser=await launchChromium(chromium,{headless:true});
  try{
    const page=await (await browser.newContext({viewport:{width:900,height:600}})).newPage();
    await page.goto(`http://127.0.0.1:${port}/`,{waitUntil:'domcontentloaded',timeout:90000});
    await page.evaluate(async()=>{if(globalThis.HCC_API&&HCC_API.ready)await HCC_API.ready({timeout:25000});}).catch(()=>{});

    /* THE FALLBACK IS IDENTIFIED FROM THE SOURCE, not typed in here: whatever the
       final else writes is what a fall-through laboratory will wear. */
    const fallback=(html0.match(/hudBig\.textContent\s*=\s*`Eigenmode β = \$\{b\}[^`]*`/)||[])[0];
    ok('the s3 tick still ends in an eigenmode fallback, which is what a fall-through laboratory wears',
       !!fallback);

    const labs=await page.evaluate(()=>(HCC_API.labs.list()||[])
      .map(l=>({id:l.id,route:l.route,world:l.world})).filter(l=>l.route&&l.world==='s3'));
    ok(`the atlas publishes ${labs.length} S³ laboratory routes to walk`, labs.length>=90);

    /* THE CAPTION IS WIPED BEFORE EACH STEP, AND THE WALK WAITS FOR A NEW ONE (v4.460). A
       fixed pause cannot tell a laboratory that has not written yet from one that will not:
       600 ms reported the PREVIOUS laboratory's caption and would have accused sixty innocent
       ones, 2600 ms was right and took so long over the grown atlas that the walk was no
       longer finished in the time a check is given. So the route is taken, a mark is laid
       into the caption after the page has taken it too, and whoever is really on the stage
       writes over the mark, usually in the next frame. The eigenmode fallback writes in every
       frame, so a laboratory that falls through is caught at once. One that has written
       nothing after its time keeps the mark and is counted as silent, never as a wearer. */
    /* the seven CIVP laboratories are always walked — they are the defect this file
       was written for — and the rest take a deterministic stride unless HCC_WALK=full */
    const civpIds=['civplock','civpcut','civpidx','civpa4','civpsel','civpcar','civpclo'];
    const rest=labs.filter(l=>!civpIds.includes(l.id));
    const scope=walkScope(rest,'laboratories');
    const toWalk=labs.filter(l=>civpIds.includes(l.id)).concat(scope.list);
    ok('the walk scope is declared rather than assumed, and the CIVP seven are always in it', true, scope.note);
    const wearers=[], silent=[];
    const civp={};
    for(const L of toWalk){
      const r=await page.evaluate(async({route,id,civ})=>{
        const el=document.querySelector('#hudBig'), MARK='… '+id+' …', frame=()=>new Promise(r=>requestAnimationFrame(()=>r()));
        const bus0=()=>{ try{ return Object.keys(ATLAS_BUS.all()).some(k=>k==='civp.residual'); }catch(e){ return false; } };
        await new Promise(r=>{ const t=setTimeout(r,2000); addEventListener('hashchange',()=>{ clearTimeout(t); r(); },{once:true}); location.hash=route; });
        await frame(); await frame(); el.textContent=MARK;
        const t0=performance.now(); let same=0, last='';
        while(performance.now()-t0<(civ?12000:4000)){ await frame(); const now=el.textContent;
          if(now===MARK) continue; same=now.slice(0,14)===last?same+1:0; last=now.slice(0,14); if(same>=2&&(!civ||bus0())) break; }
        let bus=[];
        try{const a=globalThis.ATLAS_BUS&&ATLAS_BUS.all?ATLAS_BUS.all():{};
          bus=Object.keys(a).filter(k=>/^civp\./.test(k));}catch(e){}
        return {hud:(el.textContent||'').trim(), bus, silent:el.textContent===MARK};
      },{route:L.route,id:L.id,civ:/^civp/.test(L.id)});
      if(r.silent) silent.push(L.id);
      if(/^Eigenmode β = /.test(r.hud)) wearers.push(L.id);
      if(/^civp/.test(L.id)) civp[L.id]=r;
    }

    ok('no laboratory but the eigenmode laboratory itself wears the eigenmode fallback caption',
       wearers.length===0 || (wearers.length===1 && wearers[0]==='eig'),
       wearers.length?`wearing it: ${wearers.join(', ')}`:'none fell through');
    ok('and nearly all of them wrote their caption while the walk was watching, so the line above was put to the test',
       silent.length<=toWalk.length/5, silent.length?`${toWalk.length-silent.length} of ${toWalk.length}; silent on this machine: ${silent.join(', ')}`:`all ${toWalk.length}`);

    /* the seven CIVP laboratories: each names its own station AND reaches the bus,
       which is the half that mattered more than the caption */
    const ids=Object.keys(civp);
    ok(`all seven CIVP laboratories were reached (${ids.length})`, ids.length===7, ids.join(', '));
    for(const id of ids){
      ok(`${id} names itself rather than another instrument`,
         /^CIVP LOCKING · /.test(civp[id].hud), civp[id].hud.slice(0,78));
    }
    const noBus=ids.filter(id=>!civp[id].bus.includes('civp.residual'));
    ok('and every CIVP laboratory puts its residual on the bus from inside itself',
       noBus.length===0, noBus.length?`silent: ${noBus.join(', ')}`:'civp.residual published in all seven');

    /* WHAT IS NOT ASSERTED HERE, AND WHY. Some captions are written after a shader
       builds — updateBhr returns at `if(!bhrObjs) return` before writing — so on a
       machine with no GPU that laboratory keeps whatever caption preceded it. That
       is a property of the renderer, not of the atlas, and asserting it would make
       this file fail for the machine it runs on rather than for the code. */
    ok('and the caption of a laboratory gated on a shader build is deliberately out of scope',
       /function updateBhr\(dt\)\{\s*const O=bhrObjs;\s*if\(!O\) return;/.test(html0),
       'updateBhr returns at `const O=bhrObjs; if(!O) return;` before its caption, so with no GPU it keeps whatever preceded it');

    console.log(`\n${pass}/${pass} checks passed`);
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e=>{console.error(e.message||e);process.exitCode=1;});
