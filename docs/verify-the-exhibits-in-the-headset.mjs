/* verify-the-exhibits-in-the-headset.mjs — every laboratory stands within reach of a reader in a headset (v4.448)
   A unit of this atlas is a metre in a headset, and a laboratory is drawn for a camera some fourteen units away: the exhibits stood
   fourteen metres off, where both eyes see the same picture. Now the reader is scaled instead of the exhibit. What is checked, in the
   page itself (index.html) and in the walk through every laboratory in an emulated Quest 3 (docs/xr-audit.json, scripts/xr-audit.mjs):
     1. the walk: every laboratory of the S³ world was entered in one session, none missing and none unknown, without an error;
     2. where it stands: 2.4 m away, straight ahead, no lower than 0.75 m and no higher than a hand above a standing reader's eyes; a laboratory
        that is a room (the sky seen from inside S³) has the reader in it at full size instead;
     3. how large: the reader's scale k is the camera's distance on a screen over 2.4 m and over the laboratory's own number in the page's
        table (1 to 2), recomputed here from the raw numbers for each of them; the table names every laboratory exactly once;
     4. what is said: every laboratory has words on the plaque at its foot, and its controls open as a deck no taller than 0.93 m, which
        keeps the text of a page above one degree;
     5. what stands in the scene: its captions, written into it, in every laboratory that has captions on a screen;
     6. the pages of the deck: the function that lays out rows on pages is lifted from the page and run on 4000 made-up decks: every row on
        exactly one page and in order, no page over the limit unless a single row is, no heading alone at the foot of a page, a section cut
        in two named again on the next page; each of these checks catches a layout broken on purpose;
     7. the words: lines broken by the atlas for an agent's speech in the headset are no wider than asked and lose no letter, in English,
        Russian and Japanese, whose lines have no spaces to break at;
     8. the contracts in the page: the eyes' matrices are put back to unit scale, the camera's place is its place in the world, an off-screen
        pass is drawn with its own camera, the plaque stands in the reader's room, the agent's words are not fixed to the face, the fractal
        world writes its own words in a headset too.
   NOT checked: comfort, lenses, real hands — an emulator has none of them. */
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), src = rd('index.html'), A = JSON.parse(rd('docs/xr-audit.json'));
let pass = 0, fail = 0, seed = 448; const check = (ok, claim, nums) => { if (ok) pass++; else fail++; console.log(`${ok ? 'PASS' : 'FAIL'} — ${claim} :: ${nums}`); };
const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
/* a function of the page by its name: from "function name(" to the brace that closes it, strings and templates stepped over */
const lift = name => { const a = src.indexOf('function ' + name + '('); if (a < 0) throw new Error('not in the page: ' + name); let d = 0, q = ''; for (let j = src.indexOf('{', src.indexOf(')', a)); j < src.length; j++) { const c = src[j]; if (q) { if (c === '\\') j++; else if (c === q) q = ''; continue; }
  if (c === "'" || c === '"' || c === '`') q = c; else if (c === '/' && src[j + 1] === '*') j = src.indexOf('*/', j) + 1; else if (c === '/' && src[j - 1] === '(' && src[j + 1] !== '/') { let k = j + 1, set = false; for (; k < src.length; k++) { if (src[k] === '\\') k++; else if (src[k] === '[') set = true; else if (src[k] === ']') set = false; else if (src[k] === '/' && !set) break; } j = k; }
  else if (c === '{') d++; else if (c === '}' && --d === 0) return src.slice(a, j + 1); } throw new Error('no end: ' + name); };

/* 1–4 · the walk */
const L = A.labs || [], i0 = src.indexOf('const S3_VIEW_NAMES={'), names = [...new Set([...src.slice(i0, src.indexOf('};', i0)).matchAll(/(?:^|[,{\s])([a-z][A-Za-z0-9]*)\s*:\s*['"`]/g)].map(m => m[1]))], by = new Map(L.map(l => [l.lab, l]));
const f0 = src.indexOf('const RS_FIT=new Map('), line = src.slice(f0, src.indexOf('\n', f0)), FIT = new Function(line.replace('const RS_FIT=', 'return ').replace(/;\s*$/, ''))(), listed = [...line.matchAll(/'\d\.\d':'([^']+)'/g)].flatMap(m => m[1].split(' '));
const missing = listed.filter(id => !by.has(id)), unknown = L.filter(l => !FIT.has(l.lab)), bad = L.filter(l => l.failed || (l.errors || []).length);
check(A.presenting === true && L.length >= 171 && !missing.length && !unknown.length && !bad.length, 'every laboratory of the S³ world was entered in one session in the emulated Quest 3, without an error', `${L.length} laboratories · missing ${missing.join(' ') || 'none'} · unknown ${unknown.map(l => l.lab).join(' ') || 'none'} · with an error ${bad.map(l => l.lab).join(' ') || 'none'}`);
const gone = names.filter(n => n.length > 1 && !by.has(n)), declared = new Set([...src.matchAll(/\{id:'([A-Za-z0-9]+)',|id="v-([A-Za-z0-9]+)"/g)].map(m => m[1] || m[2])), extra = L.filter(l => !names.includes(l.lab) && !declared.has(l.lab));
check(listed.length === new Set(listed).size && FIT.size === L.length && !extra.length && [...FIT.values()].every(v => v >= 1 && v <= 2), 'the table of sizes names every laboratory exactly once, each between 1 and 2 times its size on a screen', `${FIT.size} in the table · ${extra.length} not declared as a view${gone.length ? ' · names read from the declaration but not walked: ' + gone.slice(0, 5).join(' ') : ''}`);
const S = L.filter(l => !l.room), rooms = L.filter(l => l.room), dist = S.map(l => l.distance), hs = S.map(l => l.height), az = Math.max(...S.map(l => Math.abs(l.azimuth)));
check(S.length > 0 && dist.every(d => Math.abs(d - 2.4) < 0.01) && hs.every(h => h >= 0.749 && h <= 1.70) && az < 0.5 && rooms.every(l => l.k === 1) && rooms.length <= 3, 'each stands 2.4 m away and straight ahead, between table height and a hand above the eyes of a standing reader; a room is entered at full size', `distance ${Math.min(...dist)}–${Math.max(...dist)} m · height ${Math.min(...hs)}–${Math.max(...hs)} m · off to the side at most ${az}° · rooms: ${rooms.map(l => l.lab).join(' ') || 'none'}`);
const off = S.map(l => [l.lab, l.D / (2.4 * l.k) / FIT.get(l.lab)]).filter(([, r]) => !(Math.abs(r - 1) < 0.002)), ks = S.map(l => l.k);
check(S.length > 0 && !off.length && Math.min(...ks) > 1, 'the reader’s scale is what the screen’s distance and the table say, for every laboratory: k = D / (2.4 m × fit)', `k from ${Math.min(...ks)} to ${Math.max(...ks)} units per metre · ${off.length} differ${off.length ? ': ' + off.slice(0, 4).map(o => o.join(' ')).join(', ') : ''}`);
const mute = L.filter(l => !l.plaque).map(l => l.lab), nodeck = L.filter(l => !(l.deck && l.deck.pages >= 1 && l.deck.controls >= 1)).map(l => l.lab), tall = Math.max(...L.map(l => l.deck ? l.deck.tallest : 9));
check(L.length > 0 && !mute.length && !nodeck.length && tall <= 0.93, 'each has words on the plaque at its foot and opens its controls as a deck no taller than 0.93 m', `without words: ${mute.join(' ') || 'none'} · without controls: ${nodeck.join(' ') || 'none'} · tallest page ${tall} m · most pages ${Math.max(...L.map(l => l.deck.pages))}`);

/* the captions: on a screen they are HTML over the canvas, which a headset does not show, so they are written into the scene. A pass of the flat
   screen that went on hiding crowded labels in the headset once left 84 laboratories mute; two laboratories have no caption of their own at all */
const NONE = ['cstring', 's3sky'], quiet = L.filter(l => !l.captions).map(l => l.lab), said = L.reduce((s, l) => s + (l.captions || 0), 0);
check(L.length > 0 && quiet.every(id => NONE.includes(id)) && said >= 5 * L.length && src.includes("labelRenderer.domElement.style.display") && /function labelChromeGuard\([^)]*\)\{[^]{0,200}isPresenting/.test(src), 'the captions of every laboratory stand in its scene, and the flat screen’s label passes rest while a headset is on', `${said} captions in ${L.length} laboratories · without any: ${quiet.join(' ') || 'none'}`);

/* 5 · the pages of the deck */
const pagesOf = new Function(lift('xrDeckPages') + '\nreturn xrDeckPages;')(), high = r => (r.h || 44) + 8, tallOf = p => p.reduce((s, x) => s + (x.head ? 30 : high(x.row)), 0);
const faults = (blocks, pages, max) => { const rows = blocks.flatMap(b => b.items || []), out = pages.flatMap(p => p.filter(x => x.row).map(x => x.row)), F = new Set();
  if (rows.length !== out.length || rows.some((r, i) => r !== out[i])) F.add('rows');
  for (const p of pages) { if (tallOf(p) > max && p.filter(x => x.row).length > 1) F.add('tall'); if (!p.length || p[p.length - 1].head) F.add('foot'); }
  const owner = new Map(blocks.flatMap(b => (b.items || []).map(r => [r, b]))); for (const p of pages) { let head = null; for (const x of p) { if (x.head) { head = x.head; continue; } const b = owner.get(x.row); if (b && b.title && head !== b.title) F.add('named'); } }
  for (let i = 1; i < pages.length; i++) { const last = [...pages[i - 1]].reverse().find(x => x.row), first = pages[i].find(x => x.row), b = first && owner.get(first.row); if (b && b.title && last && owner.get(last.row) === b && !(pages[i][0].head === b.title && pages[i][0].cont)) F.add('cont'); }
  return [...F]; };
const deck = () => Array.from({ length: 1 + Math.floor(rnd() * 7) }, (_, b) => ({ title: rnd() < 0.8 ? 'section ' + b : '', items: Array.from({ length: Math.floor(rnd() * 9) }, (_, i) => ({ id: b + '.' + i, h: rnd() < 0.05 ? 700 + 200 * rnd() : 30 + Math.floor(rnd() * 170) })) }));
let wrong = 0, most = 0; for (let t = 0; t < 4000; t++) { const max = 300 + Math.floor(rnd() * 500), d = deck(), p = pagesOf(d, max); most = Math.max(most, p.length); if (faults(d, p, max).length) wrong++; }
const D = [{ title: 'a', items: [{ h: 200 }, { h: 200 }, { h: 200 }] }, { title: 'b', items: [{ h: 200 }, { h: 200 }] }], P = pagesOf(D, 500), copy = () => P.map(p => p.slice());
const broken = [['a row lost', p => { p[0] = p[0].filter((x, i) => i !== 1); return p; }, 'rows'], ['two pages in one', p => [p.flat()], 'tall'], ['a heading at the foot', p => { p[0].push({ head: 'b' }); return p; }, 'foot'], ['a section not named again', p => { const i = p.findIndex(q => q[0].cont); p[i] = p[i].slice(1); return p; }, 'cont']].filter(([, f, k]) => !faults(D, f(copy()), 500).includes(k));
check(!wrong && !faults(D, P, 500).length && !broken.length && pagesOf([], 500).length === 0, 'the deck: every row on one page and in order, no page too tall, no heading alone, a section cut in two named again; four broken layouts are caught', `4000 decks, up to ${most} pages, ${wrong} wrong · not caught: ${broken.map(b => b[0]).join(', ') || 'none'}`);

/* 6 · the words */
const wrap = new Function(lift('agoraWrap') + '\nreturn agoraWrap;')(), g = { font: '', measureText: s => ({ width: [...s].reduce((w, c) => w + (/[\u3040-\u30ff\u3400-\u9fff\uff00-\uffef]/.test(c) ? 27 : 13), 0) }) };
const T = ['The ring of spins keeps its gap however long it grows; the band on the right lies below the proved bound.', 'Кольцо спинов сохраняет щель, сколько бы оно ни росло; полоса справа лежит под доказанной границей.', 'この輪では、隣り合うスピンのあいだに原子価の結び目があり、輪を長くしても隙間は閉じない。右の図の帯は証明された下限の下にある。'], bare = s => s.replace(/\s/g, '');
const bads = T.flatMap(t => [300, 520, 960].filter(px => { const l = wrap(g, 'f', t, px, 99); return !(l.length && l.every(x => g.measureText(x).width <= px) && bare(l.join('')) === bare(t)); }).map(px => px + ' px: ' + t.slice(0, 12))), cut = wrap(g, 'f', T[2], 300, 2);
check(!bads.length && cut.length === 2 && cut[1].endsWith('…') && g.measureText(cut[1]).width <= 300, 'an agent’s words are broken into lines no wider than the plate and lose no letter, in three languages; a speech too long ends in “…”', `${bads.length} wrong of 9 · ${cut.length} lines when two are allowed`);

/* 7 · the contracts */
const C = [['eyes at unit scale', 'rsRigid(X); for(const e of X.cameras) rsRigid(e); };'], ['the camera’s place in the world', "camera.updateMatrixWorld=function(force){ if(!renderer.xr.isPresenting) return P.updateMatrixWorld.call(this,force); own(this); kids(this); };"], ['an off-screen pass with its own camera', "const en=renderer.xr.enabled; renderer.xr.enabled=false; try{ return rr.call(renderer,s,c); } finally{ renderer.xr.enabled=en; } }; }"],
  ['the plaque in the reader’s room', "mesh.name='xr-lab-instrument'; (camera.parent||scene).add(mesh);"], ['the agent’s words in the room', '(XRX.rig||camera).add(m); AGORA.xr=m;'], ['the fractal world’s words', "FRACT: if(state.mode==='fractal' && (!renderer.xr.isPresenting||GEO_FRACTALS.has(fractalType))){"]];
const lost = C.filter(([, s]) => src.split(s).length !== 2);
check(!lost.length && !/camera\.add\(m\); AGORA\.xr=m/.test(src), 'the contracts of the headset stand in the page: eyes at unit scale, the camera in the world, passes with their own camera, words in the room', lost.map(c => 'missing: ' + c[0]).join(' · ') || `${C.length} found · the walk was made on ${A.version}`);
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
