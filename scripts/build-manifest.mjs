#!/usr/bin/env node
/* ============================================================================
   BUILD api/manifest.json BY WALKING THE ATLAS

   An external audit asked for a static manifest that a machine can read without
   executing the application: every laboratory, its capability class, its typed
   inputs and outputs where it has them.

   The manifest is not hand-written, because a hand-written list of seventy-three
   entries is a list of guesses that drifts away from the code within one version.
   It is MEASURED: this script boots the real index.html headless with ?render=0
   — the mode that exists precisely so a machine can run the atlas without a GPU —
   opens every laboratory in turn, harvests the controls each one declares, and
   records what it found.

   That also makes the manifest a test of the no-WebGL path: if the core cannot
   come up without a renderer, this script cannot produce a manifest at all.

   Usage:  node scripts/build-manifest.mjs [--check]
           --check verifies the committed manifest still matches the code.
   ========================================================================= */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { execSync } from 'node:child_process';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'api', 'manifest.json');
const CHECK = process.argv.includes('--check');

/* three.js is loaded from a CDN in the shipped page; serve a copy that points at the
   vendored build so the walk does not depend on the network */
const VENDOR = process.env.HCC_VENDOR || join(ROOT, 'vendor');
const HAVE_VENDOR = existsSync(VENDOR);
const html0 = readFileSync(join(ROOT, 'index.html'), 'utf8');
const html = !HAVE_VENDOR ? html0 : html0
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/build\/three\.module\.js/g, './vendor/three/build/three.module.js')
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/examples\/jsm\//g, './vendor/three/examples/jsm/')
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/@dimforge\/rapier3d-compat@0\.14\.0\/rapier\.es\.js/g, './vendor/rapier/rapier.es.js');

if (!HAVE_VENDOR) console.warn('no vendored three.js found — the walk will fetch it from the CDN.');

const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
  '.wasm': 'application/wasm', '.html': 'text/html', '.css': 'text/css' };
const server = createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (url === '/' || url === '/index.html') {
    res.writeHead(200, { 'content-type': 'text/html' }); res.end(html); return;
  }
  try {
    const rel = url.replace(/^\/+/, '');
    const body = readFileSync(rel.startsWith('vendor/') && HAVE_VENDOR
      ? join(VENDOR, rel.slice('vendor/'.length)) : join(ROOT, rel));
    res.writeHead(200, { 'content-type': MIME[extname(url)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end('not found'); }
});

const PORT = 8951;
await new Promise(r => server.listen(PORT, r));

let chromium;
try { ({ chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')); }
catch { try { ({ chromium } = await import('playwright')); } catch { chromium = null; } }
if (!chromium) {
  console.error('playwright not available; cannot build the manifest.');
  server.close(); process.exit(1);
}

/* ── THE BROWSER PATH MUST NOT BE ONE MACHINE'S ────────────────────────────
   Same fault, same file family, found while fixing it next door in
   scripts/selftest.mjs: this passed a path that exists in ONE sandbox and nowhere
   else. It has not bitten anyone only because no workflow runs this script — which
   is not a defence, it is the reason it stayed. Playwright resolves its own browser
   first, which is right on any machine that installed it; the explicit path is a
   fallback taken only when that fails and the path is really there. */
let browser;
try { browser = await chromium.launch(); }
catch (first) {
  const PW_PATH = process.env.PW_CHROMIUM || '/opt/pw-browsers/chromium';
  if (!existsSync(PW_PATH)) {
    console.error(`could not launch a browser: ${String(first && first.message || first).split('\n')[0]}`);
    server.close(); process.exit(1);
  }
  browser = await chromium.launch({ executablePath: PW_PATH });
}
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', e => errors.push(String(e.message)));

/* the whole point: ?render=0 means the page must not need a GPU at all */
await page.goto(`http://127.0.0.1:${PORT}/index.html?render=0`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => globalThis.HCC_API && document.documentElement.dataset.hccRender,
  null, { timeout: 30000 }).catch(() => {});
await page.evaluate(async () => { await HCC_API.ready({ timeout: 15000 }); });

const head = await page.evaluate(() => ({
  version: HCC_API.version, build: HCC_API.build,
  render: document.documentElement.dataset.hccRender,
  /* A WORLD IS A DOOR AND A DOOR SAYS WHERE IT GOES.  This read w.route and w.d
     from a registry that declared neither, so every world shipped with route
     undefined (dropped by JSON) and no description at all — the one level of the
     atlas above the 119 described laboratories was the level with nothing written
     on it.  Both are declared in WORLD_REGISTRY now and both are carried here. */
  worlds: HCC_NAV.worlds().map(w => ({ id: w.id, title: w.title || w.id,
    route: w.route || ('#/world/' + w.id),
    description: Array.isArray(w.d) ? w.d[0] : (w.d || null),
    description_i18n: Array.isArray(w.d) ? { en: w.d[0], ru: w.d[1], de: w.d[2] } : null })),
  instruments: HCC_API.instruments.list().map(i => ({ ...i, describe: HCC_API.describe(i.id) })),
  labs: HCC_API.labs.list(),
  research: HCC_API.research ? {schema:'hcc.research-catalog/1',catalog:'./api/research.json',kernel:'./core/research/geometry.mjs',source_count:HCC_API.research.catalog().sources.length,verified_at:HCC_API.research.catalog().verified_at,worlds:HCC_API.research.catalog().worlds.map(w=>w.id),live_surface:'HCC_API.research'} : null,
  multiview: HCC_API.multiviewPresets ? HCC_API.multiviewPresets().filter(p => p.id === 'focusing') : [],
  /* ── THE BUS IS PART OF THE CONTRACT, NOT A BROWSER AFFORDANCE ────────────
     Twenty-seven declared couplings, two refusals written down with their reasons, and a
     surface that says why a laboratory is alone — all of it lived in the page and NONE of
     it reached api/manifest.json, which is the file an agent actually reads. An agent
     could describe every instrument here and still not know that the neutron-star mass
     runs into four other laboratories, or that gw.total_mass → adisk.mass was examined
     and refused because one input takes one source. Reachable through the website has to
     mean reachable through the CONTRACT the website publishes. */
  /* what the atlas has NOT measured, published beside what it has — an agent that can
     read every verified claim and not the unverified ones has been told a flattering half
     of the truth */
  unmeasured: (HCC_API.unmeasured ? HCC_API.unmeasured() : []),
  bus: (() => {
    const B = HCC_API.bus;
    const links = B.links();
    const cand = B.candidates();
    const isolated = B.isolated();
    const nb = isolated.map(id => B.neighbourhood(id));
    /* ── ONE AUTHORITY FOR THE REFUSAL COUNT ──────────────────────────────────
       This published the refusals as an ARRAY and the count as admissible minus
       declared, which are two authorities for one number, and they disagreed by one the
       moment a link was declared through an alias: an aliased coupling joins two
       quantities whose NAMES differ, so it is declarable and was never a candidate, and
       subtracting it from the candidates counts a refusal that does not exist. The count
       is read off the array now, and the gap between the two — how many declared links
       are not admissible on their own names — is published rather than absorbed. */
    const refusedArr = cand.filter(c => !links.some(l => l.from === c.from && l.to === c.to))
      .map(c => ({ from: c.from, to: c.to, reason: HCC_API.bus.refusal ? HCC_API.bus.refusal(c.from, c.to) : null }));
    const byAlias = links.filter(l => !cand.some(c => c.from === l.from && c.to === l.to)).length;
    /* the candidates whose unit test was vacuous, so that the base rate can be seen */
    const isDimless = u => !u || u === '1' || u === 'dimensionless' || u === 'count';
    const dimless = cand.filter(c => isDimless(c.unit));
    const dimlessRefused = dimless.filter(c => !links.some(l => l.from === c.from && l.to === c.to)).length;
    return {
      links: links.map(l => ({ from: l.from, to: l.to, unit: l.unit, quantity_kind:l.quantity_kind||null, scale: l.scale, converted: !!l.converted })),
      /* a proposal the atlas declined, and the sentence saying why — the refusals are as
         much a part of what this atlas asserts as the links are */
      refused: refusedArr,
      isolated: nb.map(n => ({ id: n.id, distinctive_reach: n.distinctiveReach })),
      /* ── AND THE INPUTS THAT HAD A CHOICE ────────────────────────────────────
         One input has exactly one driver, so when several sources are admissible the
         atlas must pick — and for the photometer's luminosity the quasar holds it only
         because it was declared first. That was written into two refusal strings and
         nowhere else. It is a structural fact about this bus, so it is published as
         one: which inputs were contested, what was chosen, and what the alternatives
         were. Not a claim that the choice was right, which the atlas cannot make; a
         record that it was made in the open. */
      contested: (B.contested ? B.contested() : []).map(r => ({
        input: r.input, chosen: r.chosen, others: r.others, reasons: r.reasons })),
      /* ── HOW MUCH OF THIS BUS RESTS ON A NAME ALONE ────────────────────────
         A coupling is admissible when the unit matches AND the coordinate name
         matches. Where the unit is DIMENSIONLESS the first condition is vacuous and
         the name is carrying the whole proposal, so those candidates are counted
         apart: a third of the bus rests on them and more than half of those are
         refusals, against under a third for the candidates that carry a dimension.
         The rate is published rather than described because two open problems in
         this atlas predicted the trouble and neither could say how much of it
         there was. */
      counts: { admissible: cand.length, declared: links.length,
        refused: refusedArr.length, declared_by_alias: byAlias, isolated: isolated.length,
        on_a_name_alone: dimless.length,
        on_a_name_alone_refused: dimlessRefused,
        carrying_a_dimension: cand.length - dimless.length,
        carrying_a_dimension_refused: refusedArr.length - dimlessRefused,
        isolated_dimensionless_only: nb.filter(n => n.distinctiveReach === 0).length,
        contested_inputs: (B.contested ? B.contested().length : 0),
        sources_that_lost: (B.contested ? B.contested() : []).reduce((n, r) => n + r.others.length, 0) }
    };
  })()
}));

if (head.render !== 'off') {
  console.error(`?render=0 did not take: dataset.hccRender = ${head.render}`);
  await browser.close(); server.close(); process.exit(1);
}

/* walk every laboratory and harvest the controls it declares */
const FP_UNDECLARED = 'UNDECLARED';
const FP_DIMENSION_OVERRIDES = Object.freeze({
  anyzoo:{native_space:'unitary braided fusion category / fusion Hilbert space',native_dimension:'categorical; fusion-path Hilbert dimension',state_dimension:'model- and sector-dependent',display_dimension:'3D Atlas scene + 2D exact inspector',projection:'semantic embedding; non-metric',metric_or_form:'Hermitian inner product on fusion Hilbert space',coordinates:'fusion-tree basis',domain:'supported modular-category catalogue'},
  jonesq:{native_space:'Temperley-Lieb/Jones representation space and braid group B_n',native_dimension:'representation-dependent finite Hilbert space',state_dimension:'representation-dependent',display_dimension:'3D Atlas scene + 2D exact inspector',projection:'semantic embedding; non-metric',metric_or_form:'unitary representation inner product where applicable',coordinates:'braid word / representation basis',domain:'declared Jones/Temperley-Lieb regime'}
});
function measuredFirstPrinciples(L, params){
  const d=FP_DIMENSION_OVERRIDES[L.id]||{};
  const descriptors=(params||[]).map(p=>({
    id:p.id||FP_UNDECLARED,label:p.label||FP_UNDECLARED,symbol:p.symbol||FP_UNDECLARED,
    role:p.role||FP_UNDECLARED,quantity_kind:p.quantity_kind||FP_UNDECLARED,
    unit:p.unit||FP_UNDECLARED,dimensional_signature:p.dimensional_signature||FP_UNDECLARED,
    domain:(p.min!==null||p.max!==null)?{min:p.min,max:p.max}:FP_UNDECLARED,
    source_status:p.source_status||FP_UNDECLARED
  }));
  return {schema:'hcc.first-principles/1',native_space:d.native_space||FP_UNDECLARED,
    native_dimension:d.native_dimension||FP_UNDECLARED,state_dimension:d.state_dimension||FP_UNDECLARED,
    display_dimension:d.display_dimension||'3D Atlas render surface; not native-dimension evidence',
    projection:d.projection||FP_UNDECLARED,metric_or_form:d.metric_or_form||FP_UNDECLARED,
    coordinates:d.coordinates||FP_UNDECLARED,domain:d.domain||FP_UNDECLARED,
    source_status:L.status||FP_UNDECLARED,parameters:descriptors};
}

/* Some laboratories ask for a file on their first visit, and their own sliders come with it, about a second later. Read
   at once, the same page gave 709 parameters or 711, depending on what arrived first (v4.450). So every laboratory is
   visited once before any is read, and the files get the time to arrive. */
await page.evaluate(async list => { for (const { id, world } of list) { try { HCC_NAV.go(world, id); } catch { }
  await new Promise(r => setTimeout(r, 15)); } }, head.labs.map(L => ({ id: L.id, world: L.world || L.parentWorld || 's3' })));
await page.waitForTimeout(2000);

const labs = [];
for (const L of head.labs) {
  const row = await page.evaluate(async ({id,world}) => {
    HCC_NAV.go(world, id);
    await new Promise(r => setTimeout(r, 140));
    /* the configuration surface is harvested from the live controls, so it has to be
       asked for after the laboratory has built its panel — reading the cache first
       reports every laboratory as having no parameters, which is how the first run
       of this script produced sixty-nine confident zeroes */
    try { HCC_API.config.harvest(id); } catch { }
    await new Promise(r => setTimeout(r, 40));
    let schema = [];
    try { schema = HCC_API.config.schema(id); } catch { schema = []; }
    return { id, kind: HCC_API.labs.get(id).kind, instrument: HCC_API.labs.get(id).instrument,
      params: schema.map(s => ({ id: s.id, label: s.label || null,
        min: (s.domain && s.domain.min !== undefined) ? s.domain.min : null,
        max: (s.domain && s.domain.max !== undefined) ? s.domain.max : null })),
      /* hcc.first-principles manifest compatibility: legacy instrument parameter shape preserved.  Rich semantics travel only in fp_params, so the long-lived
         instrument fingerprint remains a checksum of the pre-existing public contract. */
      fp_params: schema.map(s => ({ id: s.id, label: s.label || null,
        min: (s.domain && s.domain.min !== undefined) ? s.domain.min : null,
        max: (s.domain && s.domain.max !== undefined) ? s.domain.max : null,
        symbol: s.symbol || null, role: s.role || null,
        quantity_kind: s.quantity_kind || s.quantityKind || null,
        unit: s.unit || s.units || null,
        dimensional_signature: s.dimensional_signature || s.dimension || null,
        source_status: s.source_status || s.status || null })) };
  }, {id:L.id, world:L.world || L.parentWorld || 's3'});
  const kind = row.instrument ? 'computational' : (row.params.length ? 'parametric' : 'visual');
  labs.push({ id: L.id, title: L.title, world: L.world, category: L.category, status: L.status,
    route: L.route, description: L.description || null,
    kind, instrument: row.instrument, parameters: row.params,
    first_principles: measuredFirstPrinciples(L, row.fp_params || row.params) });
}

/* ── A STAMP THAT IS FALSE THE INSTANT IT IS WRITTEN ────────────────────────
   This file used to record `git rev-parse HEAD`. scripts/build-api.mjs already refuses
   to do that and says why: a file that is GENERATED and then COMMITTED is written before
   the commit it would have to name, so the snapshot can only ever record its own parent.
   That is not a stamp that goes stale eventually — it is one that is wrong immediately.

   And it had a cost beyond being wrong. It made `build-manifest.mjs --check` report
   "stale" after every single commit, so api/manifest.json could not be added to the
   workflow step that asserts the generated contracts are committed — the step covers
   openapi, mcp and open-problems and pointedly not the manifest. That exclusion is how
   the v4.34.1 regression reached main: build-api was skipped, the manifest silently lost
   core, contracts and instruments_v2, and a reviewing bot found it after the merge.

   The manifest identifies itself by version and build, which come from the document it
   was measured from and are true of it. Nothing consumed the commit — checked. */

const manifest = {
  schema: 'hcc.manifest/2',
  version: head.version, build: head.build,
  generator: 'scripts/build-manifest.mjs — measured by walking every laboratory with ?render=0',
  counts: {
    worlds: head.worlds.length, laboratories: labs.length, instruments: head.instruments.length,
    computational: labs.filter(l => l.kind === 'computational').length,
    parametric: labs.filter(l => l.kind === 'parametric').length,
    visual: labs.filter(l => l.kind === 'visual').length,
    bus_links: head.bus.counts.declared, bus_refused: head.bus.counts.refused,
    bus_isolated: head.bus.counts.isolated, unmeasured_blocks: head.unmeasured.length
  },
  first_principles: (() => {
    const parameters=labs.flatMap(l=>l.first_principles.parameters);
    const undeclaredParameters=parameters.filter(p=>p.role===FP_UNDECLARED||p.quantity_kind===FP_UNDECLARED||p.unit===FP_UNDECLARED).length;
    return {schema:'hcc.first-principles/1',labs_total:labs.length,
      labs_contracts:labs.filter(l=>!!l.first_principles).length,
      labs_native_dimension_declared:labs.filter(l=>l.first_principles.native_dimension!==FP_UNDECLARED).length,
      parameters_total:parameters.length,parameters_fully_declared:parameters.length-undeclaredParameters,
      parameters_with_undeclared_semantics:undeclaredParameters,fail_closed:true};
  })(),
  research: head.research,
  worlds: head.worlds,
  multiview: head.multiview,
  unmeasured: head.unmeasured,
  bus: head.bus,
  instruments: head.instruments.map(i => ({
    id: i.id, title: i.title, world: i.world, lab: i.lab, status: i.status,
    inputs: (i.describe && i.describe.inputs) || [],
    outputs: (i.describe && i.describe.outputs) || i.outputs || [],
    units: (i.describe && i.describe.units) || null,
    verifiers: (i.describe && i.describe.verifiers) || []
  })),
  labs
};

await browser.close();
server.close();

const text = JSON.stringify(manifest, null, 2) + '\n';
if (CHECK) {
  /* ── --check COULD NEVER PASS, WHICH IS WHY NOTHING RAN IT ──────────────────
     It compared this script's whole output, as text, against the committed file.
     But the committed file is not this script's output: scripts/build-api.mjs
     runs afterwards and ENRICHES it, adding `contracts`, `core`, `instruments_v2`
     and two more counts.  So the comparison found five extra sections every time
     and reported the manifest stale on a tree where nothing was stale — a check
     that always fails is exactly as useless as one that always passes, and this
     one had been quietly excluded from CI rather than fixed.

     A comparison now runs over the keys THIS script owns, which is the question
     it was always trying to ask: has the atlas drifted away from the manifest
     section that walking the atlas produces.  Whatever a later stage adds is not
     this stage's business and is left alone. */
  const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {};
  const mine = JSON.parse(text);
  const ignore = new Set(['commit']);
  /* AND THE ENRICHMENT REACHES INSIDE, so a key-by-key comparison is not enough
     either: build-api adds core_implemented and core_labs into the SAME `counts`
     object this script writes.  What has to hold is that everything this script
     produces is present and unchanged in the committed file — extra fields, at
     any depth, belong to whoever added them. */
  const drift = [];
  const walk = (a, b, path) => {
    if (a && b && typeof a === 'object' && typeof b === 'object'
        && !Array.isArray(a) && !Array.isArray(b)) {
      for (const k of Object.keys(a)) walk(a[k], b[k], path ? `${path}.${k}` : k);
    } else if (JSON.stringify(a) !== JSON.stringify(b)) drift.push(path);
  };
  for (const k of Object.keys(mine)) if (!ignore.has(k)) walk(mine[k], prev[k], k);
  if (drift.length) {
    console.error(`api/manifest.json is stale in ${drift.slice(0, 6).join(', ')}`
      + `${drift.length > 6 ? ` and ${drift.length - 6} more` : ''} — run: node scripts/build-manifest.mjs`);
    process.exit(1);
  }
  const added = Object.keys(prev).filter(k => !(k in mine));
  console.log(`api/manifest.json matches the code (${labs.length} laboratories, `
    + `every field this script writes intact`
    + `${added.length ? `; ${added.length} sections added later by build-api and left alone: ${added.join(', ')}` : ''}).`);
} else {
  mkdirSync(join(ROOT, 'api'), { recursive: true });
  writeFileSync(OUT, text);
  console.log(`api/manifest.json written: ${labs.length} laboratories, ` +
    `${manifest.counts.computational} computational, ${manifest.counts.parametric} parametric, ` +
    `${manifest.counts.visual} visual · ${head.instruments.length} instruments · ` +
    `page errors during the walk: ${errors.length}`);
  if (errors.length) errors.slice(0, 5).forEach(e => console.log('  ', e));
}
