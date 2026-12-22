#!/usr/bin/env node
/* ══ THE HEADSET AUDIT ══════════════════════════════════════════════════════════════
   Drives the atlas in an EMULATED Meta Quest 3 (IWER, the Immersive Web Emulation Runtime,
   MIT) through every world, and records what the reader would see: every visible panel as
   an angular rectangle about the head, whether any two content panels overlap, how large the
   body text is in degrees, and where the Solar world's orrery stands. Written to
   docs/xr-audit.json; docs/verify-the-headset-is-usable.cjs recomputes the overlaps from the
   raw rectangles and checks the rest.

   Then it walks through EVERY laboratory of the S³ world (v4.448), three browsers at once, and
   writes for each: how many units of the world make a metre for the reader, how far and how
   high the exhibit stands, how many captions it has, whether the plaque has words, how many
   pages the deck of controls takes and how tall the tallest is, and any error on the way.
     node scripts/xr-audit.mjs                 worlds and laboratories → docs/xr-audit.json
     node scripts/xr-audit.mjs --labs a,b,c    only these laboratories, printed, nothing written
     node scripts/xr-audit.mjs --fit           measures how far the light of each exhibit reaches from
                                               the centre of its own framing and prints RS_FIT, the table
                                               in index.html of how much larger than on a screen it may stand

   The emulator is not a headset: it has no lenses, no comfort, no real hands. What it does
   measure — geometry in the reader's frame — is exactly what "the panels stick together"
   was about. IWER is looked for in vendor/iwer/, node_modules/iwer/build/ or HCC_IWER. */
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'docs', 'xr-audit.json');
const ARG = process.argv.slice(2), FIT = ARG.includes('--fit'), ONLY = ARG.includes('--labs') ? String(ARG[ARG.indexOf('--labs') + 1] || '').split(',').filter(Boolean) : null, JOBS = 3;
const VENDOR = process.env.HCC_VENDOR || join(ROOT, 'vendor');
const IWER = [process.env.HCC_IWER, join(VENDOR, 'iwer', 'iwer.min.js'), join(ROOT, 'node_modules', 'iwer', 'build', 'iwer.min.js')].filter(Boolean).find(p => existsSync(p));
if (!IWER) { console.error('IWER not found (vendor/iwer/iwer.min.js, node_modules/iwer or HCC_IWER) — cannot emulate a headset.'); process.exit(1); }
const html = readFileSync(join(ROOT, 'index.html'), 'utf8')
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/build\/three\.module\.js/g, './vendor/three/build/three.module.js')
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/examples\/jsm\//g, './vendor/three/examples/jsm/')
  .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/@dimforge\/rapier3d-compat@0\.14\.0\/rapier\.es\.js/g, './vendor/rapier/rapier.es.js')
  /* the measuring of the light needs the scene itself; the page does not hand it out, the copy served here does */
  .replace('\nnexusSetup();\n', FIT ? '\nnexusSetup();\nglobalThis.__FITD={THREE,scene,s3Group,camera,renderer,setS3View};\n' : '\nnexusSetup();\n');
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm', '.html': 'text/html', '.css': 'text/css' };
const server = createServer((req, res) => { const url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (url === '/' || url === '/index.html') { res.writeHead(200, { 'content-type': 'text/html' }); res.end(html); return; }
  try { const rel = url.replace(/^\/+/, ''); const body = readFileSync(rel.startsWith('vendor/') ? join(VENDOR, rel.slice(7)) : join(ROOT, rel));
    res.writeHead(200, { 'content-type': MIME[extname(url)] || 'application/octet-stream' }); res.end(body); } catch { res.writeHead(404); res.end('not found'); } });
const PORT = 8989; await new Promise(r => server.listen(PORT, r));
let chromium; try { ({ chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')); } catch { ({ chromium } = await import('playwright')); }
const args = ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const errors = [];
/* one browser with one page of the atlas, with or without the emulated headset */
async function open(width, height, headset) { let browser; try { browser = await chromium.launch({ args }); } catch { browser = await chromium.launch({ args, executablePath: process.env.PW_CHROMIUM || '/opt/pw-browsers/chromium' }); }
  const page = await browser.newPage({ viewport: { width, height } }), own = []; page.on('pageerror', e => { const m = String(e.message).slice(0, 200); errors.push(m); own.push(m); });
  if (headset) await page.addInitScript({ content: readFileSync(IWER, 'utf8') + ';try{ const d=new IWER.XRDevice(IWER.metaQuest3); d.installRuntime({forceInstall:true}); window.__xrdev=d; }catch(e){ window.__xrerr=String(e); }' });
  await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => globalThis.HCC_API && globalThis.FBS3R_QA, null, { timeout: 90000 });
  await page.evaluate(async () => { await HCC_API.ready({ timeout: 60000 }); });
  await page.waitForTimeout(headset ? 3000 : 1000); return { browser, page, own }; }

/* ── the seven worlds, five windows opened in each ── */
async function auditWorlds() { const { browser, page } = await open(1280, 800, true);
  const result = await page.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    document.getElementById('vrBtn').click(); await wait(4000);
    const P = FBS3R_QA.xrProbe(), worlds = [];
    const orr = () => { const g = FBS3R_QA.xr(); return g; };
    for (const m of ['solar', 's3', 'fbs', 'obs', 'field', 'cyc', 'fractal', 'solar']) {
      P.mode(m); await wait(1200);
      const opened = {}; for (const n of ['card', 'status', 'ctrl', 'measure', 'debug']) opened[n] = P.open(n);
      P.settle(300); await wait(900);
      worlds.push({ world: m, opened, panels: P.panels(), audit: P.audit(), qa: orr() });
      for (const n of ['card', 'status', 'ctrl', 'measure', 'debug']) P.close(n); P.settle(60);
    }
    return { presenting: FBS3R_QA.xr().session, worlds };
  });
  /* the orrery transform per world, read straight from the scene */
  result.rig = await page.evaluate(() => { try { return FBS3R_QA.xr().rig; } catch (e) { return null; } });
  await browser.close(); return result; }

/* ── every laboratory: where it stands, what it says, how its controls fit the deck ── */
async function walkLabs(ids) { const parts = await Promise.all(Array.from({ length: Math.min(JOBS, ids.length) }, async (_, i) => { const { browser, page, own } = await open(760, 608, true), out = [];
    await page.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); document.getElementById('vrBtn').click(); await wait(2500); FBS3R_QA.xrProbe().mode('s3'); await wait(1200); });
    for (const id of ids.filter((_, k) => k % JOBS === i)) { const e0 = own.length; let r; try { r = await page.evaluate(async id => { const wait = ms => new Promise(r => setTimeout(r, ms)), P = FBS3R_QA.xrProbe(); P.lab(id); await wait(700);
          const R = P.reader(); let said = document.getElementById('hudBig').textContent.trim(); for (let k = 0; k < 12 && !said; k++) { await wait(250); said = document.getElementById('hudBig').textContent.trim(); }
          const d = P.deck(), tall = []; for (let k = 0; k < d.pages; k++) { P.deckPage(k); tall.push(P.deck().height); } P.deckPage(0); P.close('ctrl'); let captions = Math.max(R.captions, P.reader().captions); for (let k = 0; k < 10 && !captions; k++) { await wait(250); captions = P.reader().captions; }   /* the words of a scene are painted a few at a time */
          return { k: R.k, D: R.D, distance: R.distance, height: R.height, azimuth: R.azimuth, room: R.room, captions, plaque: said.length > 0, deck: { pages: d.pages, controls: d.buttons + d.sliders + d.selects, tallest: +Math.max(0, ...tall).toFixed(3) } }; }, id); } catch (e) { r = { failed: String(e).slice(0, 160) }; }
      out.push({ lab: id, ...r, errors: own.slice(e0) }); }
    await browser.close(); return out; }));
  return ids.map(id => parts.flat().find(r => r.lab === id)); }

/* ── --fit: the light of an exhibit about the centre of its framing, as tangents of angles (2 % of it may lie outside) ── */
async function measureFit(ids) { const parts = await Promise.all(Array.from({ length: JOBS }, async (_, i) => { const { browser, page } = await open(760, 608, false), out = {};
    await page.evaluate(() => { const D = globalThis.__FITD, T = D.THREE, W = 200, H = 160, rt = new T.WebGLRenderTarget(W, H, { type: T.FloatType }), px = new Float32Array(W * H * 4), cam = new T.PerspectiveCamera(100, W / H, 0.05, 5000);
      D.fit = () => { const s = D.scene, g = D.s3Group, hid = [], hide = o => { if (o && o.visible) { o.visible = false; hid.push(o); } }; for (const c of s.children) if (c !== g && !c.isLight) hide(c); hide(g.children[0]); hide(g.children[2]);
        const bg = s.background, r = D.renderer, old = r.getRenderTarget(), cc = new T.Color(); s.background = null; cam.position.copy(D.camera.position); cam.quaternion.copy(D.camera.quaternion); cam.updateMatrixWorld(true); r.getClearColor(cc); const ca = r.getClearAlpha();
        r.setClearColor(0, 1); r.setRenderTarget(rt); r.clear(); r.render(s, cam); r.readRenderTargetPixels(rt, 0, 0, W, H, px); r.setRenderTarget(old); r.setClearColor(cc, ca); s.background = bg; for (const o of hid) o.visible = true;
        const X = new Float64Array(W), Y = new Float64Array(H); let sum = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4, l = 0.2126 * px[k] + 0.7152 * px[k + 1] + 0.0722 * px[k + 2], w = Math.max(0, Math.min(1, (l - 0.003) / 0.03)); X[x] += w; Y[y] += w; sum += w; }
        const q = (A, f) => { let c = 0; for (let i = 0; i < A.length; i++) { c += A[i]; if (c >= f * sum) return i + 0.5; } return A.length - 0.5; }, ty = Math.tan(50 * Math.PI / 180), tx = ty * W / H, tX = v => (v / W * 2 - 1) * tx, tY = v => (v / H * 2 - 1) * ty;
        return { lit: sum / (W * H), x0: tX(q(X, 0.02)), x1: tX(q(X, 0.98)), y0: tY(q(Y, 0.02)), y1: tY(q(Y, 0.98)) }; }; });
    for (const id of ids.filter((_, k) => k % JOBS === i)) out[id] = await page.evaluate(async id => { const D = globalThis.__FITD; document.querySelector('#modeRow .modebtn[data-mode="s3"]').click(); D.setS3View(id); await new Promise(r => setTimeout(r, 650)); const a = D.fit(); await new Promise(r => setTimeout(r, 250)); const b = D.fit();
      return { lit: b.lit, x0: Math.min(a.x0, b.x0), x1: Math.max(a.x1, b.x1), y0: Math.min(a.y0, b.y0), y1: Math.max(a.y1, b.y1) }; }, id);
    await browser.close(); return out; })); return Object.assign({}, ...parts); }
/* 27° to either side, 24° up, 19° down; between 1 and 2; an exhibit too dark to measure stands 1.6 times larger */
const t = a => Math.tan(a * Math.PI / 180), fitOf = f => f.lit < 0.0004 ? 1.6 : Math.max(1, Math.min(2, t(27) / Math.max(0.01, Math.abs(f.x0), Math.abs(f.x1)), t(24) / Math.max(0.01, f.y1), t(19) / Math.max(0.01, -f.y0)));

const names = await (async () => { const { browser, page } = await open(760, 608, false), ids = await page.evaluate(() => HCC_NAV.labs().filter(l => l.parentWorld === 's3').map(l => l.id)); await browser.close(); return ids; })();
const ids = ONLY || names;
if (FIT) { const F = await measureFit(ids), by = new Map(); for (const id of ids) { const k = fitOf(F[id]).toFixed(1); by.set(k, [...(by.get(k) || []), id]); }
  console.log('{' + [...by].sort((a, b) => a[0] - b[0]).map(([k, v]) => `'${k}':'${v.join(' ')}'`).join(', ') + '}'); server.close(); process.exit(0); }
const result = ONLY ? null : await auditWorlds(), labs = await walkLabs(ids); server.close();
if (ONLY) { console.log(labs.map(l => JSON.stringify(l)).join('\n')); process.exit(0); }
const solarScale = result.rig;
const identity = JSON.parse(readFileSync(join(ROOT, 'version.json'), 'utf8'));
const out = { schema: 'hcc.xr-audit/1', version: identity.version, build: identity.build, device: 'IWER 2.5 · metaQuest3 (emulated)',
  method: 'enter immersive-vr; in each world open the object card, status, controls, measure and debug windows; let the dock settle; read every visible panel as an angular rectangle about the head',
  presenting: result.presenting, worlds: result.worlds, labs, errors: [...new Set(errors)].slice(0, 20), rig_at_end: solarScale };
writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log(`${labs.length} laboratories: ${labs.filter(l => l.failed || l.errors.length).length} with an error, ${labs.filter(l => !l.plaque).length} without words on the plaque, distance ${Math.min(...labs.filter(l => !l.room).map(l => l.distance))}–${Math.max(...labs.filter(l => !l.room).map(l => l.distance))} m, ${labs.filter(l => l.room).length} entered at full size, up to ${Math.max(...labs.map(l => l.deck ? l.deck.pages : 0))} pages of controls`);
console.log(result.worlds.map(w => `${w.world}: ${w.audit.panels} panels, ${w.audit.counted} overlaps, text ${Math.min(...w.panels.filter(p => p.name !== 'menu' && p.name !== 'tabs').map(p => p.textDeg)).toFixed(2)}°`).join('\n'));
