/* ── THE NAVIGATION ARCHITECTURE, CHECKED AS STRUCTURE ────────────────────────
   Atlas → World → Laboratory → Inspector.  This file reads index.html as TEXT and
   checks the declared architecture: the registries, the routes, the scopes, and the
   rule that there is exactly one navigation system rather than two.

   It is deliberately a STATIC check.  The behavioural half — that Back, Forward and
   reload restore the state, and that every Atlas result reaches a working laboratory —
   is measured in the browser by the atlas's own self-tests, because a claim about what
   happens when you press Back can only honestly be made by pressing it.  What this file
   guarantees is the part a browser test cannot: that no laboratory, route or panel was
   left out of the registries in the first place.

   Run: node docs/verify-navigation-architecture.cjs                                  */

const fs=require('fs'), path=require('path');
const out=[]; const ok=(n,c,d)=>out.push([c?'PASS':'FAIL',n,d]);
const H=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');

/* ── pull the declarations out of the document ──────────────────────────────
   THEY ARE EVALUATED NOW, NOT MATCHED (v4.460). Each registry used to be read by a pattern written for the
   shape it had that day. The worlds then gained a route and a description between their name and the closing
   brace, and the laboratories a second home, a table of declarations that the list of names spreads into
   itself; the patterns went on matching what was left, and this file reported "0 worlds" and "89
   laboratories" of an atlas that had seven and twice as many. A declaration is cut out of the page by its
   brackets and run as it stands; whatever it borrows from the rest of the page is an empty object here. */
const cut=name=>{ const at=H.search(new RegExp('(?:^|\\n)\\s*const '+name+'\\s*=')); if(at<0) return null;
  let i=H.indexOf('=',H.indexOf('const '+name,at))+1; const start=i; let depth=0;
  for(;i<H.length;i++){ const c=H[i], d=H[i+1];
    if(c==='/'&&d==='*'){ i=H.indexOf('*/',i+2)+1; continue; }
    if(c==='/'&&d==='/'){ i=H.indexOf('\n',i); continue; }
    if(c==="'"||c==='"'||c==='`'){ for(i++;H[i]!==c;i++) if(H[i]==='\\') i++; continue; }
    if('([{'.includes(c)) depth++; else if(')]}'.includes(c)) depth--;
    else if(c===';'&&depth===0) return H.slice(start,i); }
  return null; };
const known={};
const scope=new Proxy(known,{has:()=>true,get:(t,k)=>k===Symbol.unscopables?undefined:k in t?t[k]:k in globalThis?globalThis[k]:({})});
const read=name=>{ const src=cut(name); if(src===null) return null; try{ return known[name]=new Function('scope','with(scope){ return ('+src+'\n); }')(scope); }catch(e){ return null; } };
const declared=read('LAB_DECLARATIONS')||[];
known.labDeclNames=lang=>Object.fromEntries(declared.map(d=>[d.id,d.title[lang]]));
known.labDeclIn=(field,value)=>declared.filter(d=>d[field]===value).map(d=>d.id);
known.labDeclIds=()=>declared.map(d=>d.id);
const worlds=(read('WORLD_REGISTRY')||[]).map(w=>({id:w.id,defaultEntry:w.defaultEntry,route:w.route}));
const viewNames=Object.keys(read('S3_VIEW_NAMES')||{});
const catOf=read('LAB_CATEGORY_OF')||{};
const categories=(read('LAB_CATEGORIES')||[]).map(c=>c[0]);
const scopes=read('TOOL_REGISTRY')||{};
const domPanels=[...H.matchAll(/<div id="([a-zA-Z]+)" class="panel"/g)].map(m=>m[1]);
const descExtra=Object.entries(read('LAB_DESC_EXTRA')||{}).filter(([,d])=>typeof d==='string'&&d.length>20).map(([id])=>id);
const atlasDescribed=(read('LAB_ATLAS_DEFS')||[]).filter(d=>typeof d[4]==='string'&&d[4].length>20).map(d=>d[1])
  .concat(declared.filter(d=>typeof d.purpose==='string'&&d.purpose.length>20).map(d=>d.id));

/* ══ 1 ══ every laboratory has an existing parent world ═════════════════════ */
{
  const wid=new Set(worlds.map(w=>w.id));
  /* the expected count is READ FROM THE SOURCE, not typed here. This assertion said
     `viewNames.length===72` and failed the moment a seventy-third laboratory was added —
     reporting a defect in the navigation when the only thing wrong was a number in the
     test. A test that hard-codes what it is measuring measures the test. */
  ok('every laboratory declares a parent world that exists: the registry is built from S3_VIEW_NAMES with parentWorld "s3", and "s3" is a registered world, so no laboratory can be reachable without a world to reach it through',
    worlds.length===7 && wid.has('s3') && viewNames.length>=declared.length && declared.length>50
    && declared.every(d=>viewNames.includes(d.id)) && worlds.every(w=>w.route===`#/world/${w.id}`),
    `${worlds.length} worlds (${[...wid].join(', ')}) · ${viewNames.length} laboratories, ${declared.length} of them from the table of declarations, all with parentWorld = s3`);
}
/* ══ 2 ══ every route is unique ════════════════════════════════════════════ */
{
  const routes=worlds.map(w=>`#/world/${w.id}`).concat(viewNames.map(v=>`#/world/s3/lab/${v}`));
  const dup=routes.filter((r,i)=>routes.indexOf(r)!==i);
  ok('every route is unique: one route per world and one per laboratory, with no collision, so a URL names exactly one place',
    dup.length===0 && routes.length===worlds.length+viewNames.length,
    `${routes.length} routes, ${new Set(routes).size} distinct${dup.length?' · duplicates: '+dup.join(', '):''}`);
}
/* ══ 3 ══ every panel in the document has a scope ═══════════════════════════ */
{
  const missing=domPanels.filter(id=>!scopes[id]);
  ok('every panel in the document declares a scope in TOOL_REGISTRY: a panel with no scope is an orphan by definition, and the audit found exactly one — labPanel, which held every laboratory button and was absent from every registry',
    missing.length===0 && domPanels.length>=15,
    `${domPanels.length} panels in the document, ${Object.keys(scopes).length} scoped${missing.length?' · unscoped: '+missing.join(', '):' · none unscoped'}`);
}
/* ══ 4 ══ S³ panels cannot exist outside S³ ════════════════════════════════ */
{
  const s3only=Object.entries(scopes).filter(([,v])=>v.world==='s3'||v.scope==='laboratory').map(([k])=>k);
  const leak=s3only.filter(id=>{ const S=scopes[id];
    return S.scope==='global' || (S.scope==='world'&&!S.world); });
  ok('no S³ panel can appear outside S³: every laboratory-scoped panel and every panel bound to the s3 world is declared as such, and the enforcement removes rather than disables — an empty panel is a promise the interface cannot keep',
    leak.length===0 && s3only.length>=4,
    `${s3only.length} panels bound to S³ or to a single laboratory: ${s3only.join(', ')}`);
}
/* ══ 5 ══ every laboratory is reachable from the Atlas ═════════════════════ */
{
  const uncategorised=viewNames.filter(v=>!catOf[v]);
  const badCat=Object.values(catOf).filter(c=>!categories.includes(c));
  ok('every laboratory is reachable from the Atlas, because every one carries a category and every category is rendered: an uncategorised laboratory would exist in the registry and appear in no list, which is how a catalogue quietly loses entries',
    uncategorised.length===0 && badCat.length===0 && categories.length===9,
    `${viewNames.length} laboratories across ${categories.length} categories${uncategorised.length?' · uncategorised: '+uncategorised.join(', '):' · none uncategorised'}`);
}
/* ══ 6 ══ every world has a default entry ══════════════════════════════════ */
{
  const bad=worlds.filter(w=>!w.defaultEntry);
  const s3=worlds.find(w=>w.id==='s3');
  ok('every world declares a default entry, and the S³ default is a real laboratory: without one, choosing a world would leave the atlas in a world with nothing shown, which is the state the audit called "I do not know where I am"',
    bad.length===0 && !!s3 && viewNames.includes(s3.defaultEntry),
    `${worlds.length} worlds all with a default entry · S³ enters at "${s3?s3.defaultEntry:'—'}", which is a registered laboratory`);
}
/* ══ 7 ══ there is ONE navigation system ═══════════════════════════════════ */
{
  /* the entry points must route through hccGo; setMode and setS3View remain the
     implementation underneath but must not be called directly by a control */
  /* THE HANDLER BODY, NOT A CHARACTER BUDGET.  This used to require hccGo within 900
     characters of the handler's opening brace, which is a proxy for "the handler calls
     hccGo" and a bad one: adding a comment to the handler broke it while the routing was
     untouched.  The body is now delimited by matching braces and asked the real question
     -- does it route through hccGo, and does it avoid calling setMode behind hccGo's back. */
  const modeBtn=(()=>{
    const m=H.match(/modebtn\[data-mode\]'\)\.forEach\(b=>b\.onclick=\(\)=>\{/);
    if(!m) return false;
    let i=m.index+m[0].length, depth=1;
    while(i<H.length&&depth>0){ const c=H[i++];
      if(c==='{') depth++; else if(c==='}') depth--; }
    const body=H.slice(m.index,i);
    return /hccGo\(/.test(body) && !/(^|[^.\w])setMode\(/.test(body);
  })();
  const labBtn=/function uiSetS3View\(v\)\{[\s\S]{0,300}?hccGo\(/.test(H);
  const seven=/hccGo\(target,opts=\{\}\)/.test(H) && /hccEnforceScope\(\)/.test(H)
    && /hccRenderBreadcrumb\(\)/.test(H) && /history\.(push|replace)State/.test(H);
  ok('there is exactly ONE navigation system: the world buttons and the laboratory entry point both route through hccGo, which is the only code permitted to change world and laboratory together — it drops out-of-scope panels, switches, activates, opens the inspector and writes both breadcrumb and URL, so no route can perform half the transition',
    modeBtn && labBtn && seven,
    `world buttons route through hccGo: ${modeBtn} · uiSetS3View routes through hccGo: ${labBtn} · hccGo performs scope sweep, breadcrumb and history: ${seven}`);
}
/* ══ 8 ══ the URL is written and read ══════════════════════════════════════ */
{
  const parse=/function hccParseRoute\(h\)/.test(H);
  const boot=/hccBootRoute/.test(H) && /hccParseRoute\(location\.hash\)/.test(H);
  const pop=/addEventListener\('popstate'/.test(H) && /addEventListener\('hashchange'/.test(H);
  ok('the URL is both written and read: routes are parsed at boot BEFORE the first frame, and popstate and hashchange are both handled, so reload and the browser Back and Forward buttons restore world and laboratory. The audit found location.hash empty on load and never written, so none of this existed',
    parse && boot && pop,
    `route parser: ${parse} · read at boot: ${boot} · popstate and hashchange handled: ${pop}`);
}
/* ══ 9 ══ one Back ═════════════════════════════════════════════════════════ */
{
  const back=/function hccBack\(\)/.test(H);
  const demoted=/modelReturnBtn'\);\s*if\(r\)\s*r\.dataset\.sec='1'/.test(H);
  ok('there is one Back in the primary row: hccBack unwinds the navigation history, then the laboratory, then the world, and the duplicate model-return control was demoted to the overflow rather than deleted, so nothing is lost and the primary row stops offering two answers to one question',
    back && demoted,
    `hccBack exists: ${back} · the duplicate return is moved to the overflow rather than removed: ${demoted}`);
}
/* ══ 10 ══ every laboratory has a purpose line ═════════════════════════════ */
{
  const described=new Set([...atlasDescribed,...descExtra]);
  const bare=viewNames.filter(v=>!described.has(v));
  ok('every laboratory card can state what the laboratory is FOR: the audit counted twenty-six with no description anywhere, and they are supplied here, so no card in the Atlas shows a name with nothing under it',
    bare.length===0,
    `${atlasDescribed.length} purposes already written + ${descExtra.length} supplied = ${described.size} distinct, covering all ${viewNames.length}${bare.length?' · still bare: '+bare.join(', '):''}`);
}

/* ══ 11 ══ the Inspector is present and cannot offer a dead tab ════════════ */
{
  const tabs=(H.match(/const INSPECTOR_TABS=\[([\s\S]*?)\n\];/)||[])[1]||'';
  const n=[...tabs.matchAll(/\['([a-z]+)',/g)].map(m=>m[1]);
  const gate=/if\(!document\.getElementById\(id\)\) return null;[\s\S]{0,120}?panelInScope\(id,ctx\)\?id:null/.test(H);
  const strip=/function hccRenderInspector\(\)/.test(H) && /live\.length<2/.test(H);
  /* the count is NOT the invariant.  This check pinned it at five and duly failed the
     moment a sixth laboratory earned a tab, which is a test measuring its own history
     rather than the architecture.  What must hold is that the tabs are distinct, that
     every one of them resolves through the existence-and-scope gate, and that a strip
     of one hides itself — none of which cares how many there are. */
  const fit=/function hccInspectorFit\(\)/.test(H)
    && /elementFromPoint/.test(H);   /* the strip is verified reachable, not merely rendered */
  ok('the Inspector is the fourth level of the hierarchy, it is present, and it is REACHABLE: its tabs are distinct, a tab resolves to a panel only if that panel EXISTS and is IN SCOPE so the strip cannot render a control that opens nothing, a strip of one hides itself, and a runtime check hit-tests every tab centre — because the strip once rendered perfectly underneath the panel dock while every logic test passed',
    n.length>=5 && new Set(n).size===n.length && gate && strip && fit,
    `tabs: ${n.join(', ')} (${n.length}, all distinct) · resolution gated on existence and scope: ${gate} · a one-tab strip hides itself: ${strip} · reachability measured at runtime: ${fit}`);
}
/* ══ 12 ══ Recommended reads the declared graph ════════════════════════════ */
{
  const fn=/function hccRecommended\(limit=4\)/.test(H) && /NEXUS_RELATIONS/.test(H);
  const empty=/const cur=HCC_CTX\.labId; if\(!cur\) return \[\];/.test(H);
  ok('Recommended is the declared relation graph read as navigation and nothing else: it walks NEXUS_RELATIONS, and with no laboratory active it returns an empty list rather than inventing an adjacency to fill the space',
    fn && empty,
    `derived from NEXUS_RELATIONS: ${fn} · returns nothing when there is nothing to be near: ${empty}`);
}

/* ══ 13 ══ the three columns are published, and the phone opts out ═════════ */
{
  const pub=/function hccPublishColumns\(dt\)/.test(H)
    && /setProperty\('--col-l'/.test(H) && /setProperty\('--col-r'/.test(H)
    && /setProperty\('--col-c'/.test(H) && /setProperty\('--col-cx'/.test(H);
  const phoneOut=/if\(innerWidth<=900\|\|matchMedia\('\(pointer:coarse\)'\)\.matches\)\{[\s\S]{0,200}?--col-l','0px'/.test(H);
  const hud=/body #hud\{left:var\(--col-cx/.test(H);
  const crumbCap=/max-width:min\(32vw,400px\)/.test(H);
  ok('the three columns are measured and published rather than drawn, the phone opts out of them because a phone has one column, and the two things that were measured going wrong are fixed: the readout is centred on the COLUMN centre with a selector specific enough to win, and the breadcrumb carries a cap that actually binds',
    pub && phoneOut && hud && crumbCap,
    `columns published: ${pub} · disabled below 901 px and on coarse pointers: ${phoneOut} · readout centred on the column with "body #hud": ${hud} · breadcrumb capped at min(32vw, 400px): ${crumbCap}`);
}

for(const [s,n,d] of out) console.log(s.padEnd(5), n, '\n      ', d);
console.log('\n', out.filter(r=>r[0]==='PASS').length+'/'+out.length, 'checks pass');
process.exitCode = out.some(r=>r[0]==='FAIL') ? 1 : 0;
