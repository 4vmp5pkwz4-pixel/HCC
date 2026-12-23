#!/usr/bin/env node
/* A WINDOW THAT IS READ BY DAY IS A SHEET OF PAPER, AND A NAME IN IT IS A NAME (v4.454)
 *
 * Fourteen windows of the atlas, the parameter space and the atlas of invariants among them, carry the colours of the
 * night in their own markup. By day the page turned its inks dark and left those windows black. Nothing failed: there was
 * no error and no missing element, only text nobody could read. So the checks here compute what an eye would see.
 *
 *   1. every such window becomes paper, and every ink written into it is one that can be read there: the contrast is
 *      computed from the two colours (WCAG relative luminance), and the hue of the light it replaces is kept
 *   2. where a panel speaks of the inputs and outputs of a laboratory, the translator leaves their names alone, and
 *      translates the words between them
 *   3. a Russian numeral takes the form the language asks for, against the plural rules of the Unicode CLDR; an exponent
 *      that is a fraction is written as one
 *   4. what the census writes in English, the name of a pure number and the name of a laboratory, reaches the reader in the
 *      reader's language: every name in api/uniqueness.json is asked for in all four
 *   5. names beside the points of a surface, and captions in the tree of laws, never lie on one another
 *   6. seven windows take their colours from a stylesheet: the search, the keys, the ladder, the map of all matter, the
 *      tools, the history of updates and the headset check. For every light ink a rule of the night gives them there is a
 *      rule of the day whose ink can be read on paper, and so can the inks the day gives to every panel
 *
 *   7. the map of all matter and the ladder are drawn here, by the page's own functions, in four languages, wide and
 *      upright: every caption stands inside its drawing and none lies on another; the catalogue has a name for every
 *      entry in all four; a length is written as a person writes it, never as 1.01e+4
 *
 * Each check is shown to fail on the version it was written against. HCC_PAGE reads another page. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = fs.readFileSync(process.env.HCC_PAGE || path.join(ROOT, 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (n, c, d) => { if (c) { pass++; console.log('  PASS — ' + n + (d ? ' :: ' + d : '')); } else { fail++; console.log('  FAIL — ' + n + (d ? ' :: ' + d : '')); } };

/* a top-level function of the page, to the next statement that stands at the left margin */
const HEADS = [...SRC.matchAll(/\n(?=(?:async )?function |const |let |class |globalThis|\/\*|\/\/)/g)].map(m => m.index + 1);
const fnAt = at => { let lo = 0, hi = HEADS.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (HEADS[m] <= at) lo = m; else hi = m - 1; } return SRC.slice(HEADS[lo], HEADS[lo + 1]); };
const fn = name => { const m = new RegExp('\\n(?:async )?function ' + name + '\\(').exec(SRC); return m ? fnAt(m.index + 1).trimEnd() : ''; };

/* ── 1 · paper and ink ── */
const rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const contrast = (a, b) => { const x = lum(rgb(a)), y = lum(rgb(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const hsl = c => { const [r, g, b] = rgb(c).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; return [d ? (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, d]; };

const inksOf = css => { const M = new Map(); for (const m of css.matchAll(/:is\(\[style\*="color:(#[0-9a-f]{3,6})"\],\[style\*="color: rgb\((\d+), (\d+), (\d+)\)"\]\)\{color:(#[0-9a-f]{6})!important\}/g)) M.set(m[1], { ink: m[5], same: rgb(m[1]).join() === [m[2], m[3], m[4]].join() }); return M; };
const DAY = 'body.day [style*="background: rgba(8, 11, 19"]', css = SRC.split('\n').filter(l => l.length < 4000 && l.includes(DAY)).join('\n');
const paper = (css.match(/background:linear-gradient\(165deg,(#[0-9a-f]{6}),(#[0-9a-f]{6})\)!important;color:(#[0-9a-f]{6})!important/) || []).slice(1), INK = inksOf(css);

/* every dialog with night colours of its own, the functions that write into it, and the text colours in them */
const windows = [];
for (const m of SRC.matchAll(/\bd\.id='(hcc[A-Za-z]+)'/g)) { const near = SRC.slice(m.index, m.index + 900); if (!/setAttribute\('role','dialog'\)/.test(near) || !/background:rgba\(8,11,19,/.test(near.slice(0, near.indexOf('box-shadow') + 1 || 900))) continue;
  const seen = new Set(), texts = [], take = t => { texts.push(t); for (const h of t.matchAll(/\b([A-Za-z_$][\w$]*(?:HTML|Html))\(/g)) if (!seen.has(h[1])) { seen.add(h[1]); const f = fn(h[1]); if (f) take(f); } }; take(fnAt(m.index));
  const cols = new Set(); for (const t of texts) { for (const c of t.matchAll(/(?<![-\w])color:(#[0-9a-f]{3,6})\b/gi)) cols.add(c[1].toLowerCase()); for (const o of t.matchAll(/\bcol=\{([^}]*)\}/g)) for (const c of o[1].matchAll(/#[0-9a-f]{3,6}\b/gi)) cols.add(c[0].toLowerCase()); for (const c of t.matchAll(/style\.color='(#[0-9a-f]{3,6})'/gi)) cols.add(c[1].toLowerCase()); }
  windows.push({ id: m[1], cols }); }
const unreadable = (W, I, sheet) => W.flatMap(w => [...w.cols].filter(c => contrast(I.has(c) ? I.get(c).ink : c, sheet) < 4.5).map(c => w.id + ' ' + c));
ok('the windows that carry the night in their own markup are found, the parameter space, the atlas of invariants and the discoveries among them', windows.length === 14 && ['hccPspace', 'hccInvAtlas', 'hccDisc'].every(i => windows.some(w => w.id === i && w.cols.size >= 3)), windows.map(w => w.id.slice(3) + ' ' + w.cols.size).join(' · '));
ok('by day each of them is paper under dark ink', paper.length === 3 && contrast(paper[2], paper[0]) > 7 && contrast(paper[2], paper[1]) > 7, paper.length ? `${paper[2]} on ${paper[0]} … ${paper[1]}: ${contrast(paper[2], paper[1]).toFixed(1)}` : 'no rule');
const sheet = paper[1] || '#ffffff', bad = unreadable(windows, INK, sheet);
ok('every colour of text written into them can be read on that paper, by the contrast of the two colours (at least 4.5)', bad.length === 0, bad.slice(0, 6).join(' · ') || `${new Set(windows.flatMap(w => [...w.cols])).size} colours · ${INK.size} inks, the palest ${Math.min(...[...INK.values()].map(v => contrast(v.ink, sheet))).toFixed(2)}`);
ok('MUTATION — with no inks of the day the same windows cannot be read, which is how they were released', unreadable(windows, new Map(), sheet).length > 20, unreadable(windows, new Map(), sheet).length + ' places');
{ const gold = new Map(INK); gold.delete('#ffd58a'); ok('MUTATION — one forgotten ink is caught', unreadable(windows, gold, sheet).length > 0, unreadable(windows, gold, sheet).slice(0, 3).join(' · ')); }
const turned = [...INK].filter(([c, v]) => { const a = hsl(c), b = hsl(v.ink); return a[2] >= 0.15 && Math.min(Math.abs(a[0] - b[0]), 360 - Math.abs(a[0] - b[0])) > 12; });
ok('an ink keeps the hue of the light it replaces, and a colour is recognised in both ways a style can spell it', INK.size >= 30 && turned.length === 0 && [...INK.values()].every(v => v.same), turned.map(([c, v]) => c + '→' + v.ink).join(' ') || `${INK.size} pairs`);

/* ── 2 · names are names ── */
{ const D = { mass: 'масса', temperature: 'температура', density: 'плотность', and: 'и', exact: 'точно', 'fresh answers': 'свежих ответах', Sun: 'Солнце' };
  const tx = s => s.split(/(\s+·\s+|^\s*·\s+)/).map(w => { const q = w.trim(), k = q.replace(/ =$/, ''); return D[k] ? w.replace(k, D[k]) : w.replace(/ = (.*)$/, (a, b) => ' = ' + b); }).join('');
  const api = { list: () => [{ id: 'and' }, { id: 'qregime' }] }, desc = id => id === 'qregime' ? { inputs: [{ name: 'mass' }, { name: 'temperature' }, { name: 'number_density' }], outputs: [{ name: 'fermi_ratio' }, { name: 'density' }] } : { inputs: [], outputs: [] };
  const body = fn('hccTxNamed'), named = body ? new Function('HCC_API', 'pspDesc', 'hccTx', 'let HCC_NAMES=null; ' + body + '; return hccTxNamed;')(api, desc, tx) : s => s + '?';
  const law = 'fermi_ratio = 2.59·10⁴⁴ · mass · temperature · number_density', same = [law, 'and', ' · density = ', 'mass'], rest = [['mass · exact · temperature', 'mass · точно · temperature'], ['fresh answers', 'свежих ответах'], ['Sun', 'Солнце']];
  ok('a law and the name of a quantity or of a laboratory pass the translator unchanged, and the words between names are translated', same.every(s => named(s) === s) && rest.every(([a, b]) => named(a) === b), [...same, ...rest.map(r => r[0])].map(s => named(s)).join(' | '));
  ok('MUTATION — the translator by itself writes the law with half its names translated, caught', tx(law) !== law && tx('and') !== 'and', tx(law));
  const five = ['hccPspace', 'hccInvAtlas', 'hccDisc', 'hccFeedPick', 'hccEndpoint'];
  ok('wiring: the five windows that speak of laws say so, and the page asks for it at a text and at an attribute', five.every(i => SRC.includes(`d.id='${i}'; d.dataset.names='';`)) && SRC.includes("const t=p.closest('[data-names]')?hccTxNamed(en):hccTx(en);") && SRC.includes("el.closest('[data-names]')?hccTxNamed(en):hccTx(en);")); }

/* ── 3 · the Russian numeral ── */
{ const line = (SRC.match(/\nconst hccRuN=(.*);\n/) || [])[1], f = line ? new Function('return ' + line)() : () => 'none', R = new Intl.PluralRules('ru'), wrong = g => { const o = []; for (let n = 0; n <= 2000; n++) if (g(n, 'one', 'few', 'many') !== R.select(n)) o.push(n); return o; };
  ok('1 связь, 2 связи, 5 связей: the three forms for every whole number up to 2000 as the Unicode plural rules give them', wrong(f).length === 0, ['1', '2', '5', '11', '21', '362'].map(n => n + ' ' + f(+n, 'связь', 'связи', 'связей')).join(' · '));
  const naive = (n, a, b, c) => n % 10 === 1 ? a : n % 10 > 1 && n % 10 < 5 ? b : c; ok('MUTATION — the rule without its exception for 11 to 14 is caught', wrong(naive).length > 0, wrong(naive).slice(0, 5).join(', ') + ' …'); }

ok('wiring: the lists of places and of laboratories count with the three forms', SRC.includes("TT('places',hccRuN(g.places.length,") && SRC.includes("TT('laboratories',hccRuN(g.labs.length,"));
{ const body = fn('invExp'), f = body ? new Function(body + '; return invExp;')() : String, T = [[2, '2'], [-3, '−3'], [0.5, '1/2'], [-0.333333, '−1/3'], [0.0833333, '1/12'], [-1.75, '−7/4'], [1.92715, '1.9271']];
  ok('an exponent is read as what it is: a whole number, a fraction with a small denominator, else its digits', T.every(([v, w]) => f(v) === w), T.map(([v]) => f(v)).join(' · '));
  ok('MUTATION — three digits after the point turn a twelfth into 0.083, caught', String(+(0.0833333).toFixed(3)) !== '1/12'); }

/* ── 4 · the census writes in English, the reader reads ── */
{ const U = JSON.parse(fs.readFileSync(path.join(ROOT, 'api/uniqueness.json'), 'utf8')), names = [...new Set(U.laws.map(l => l.Kform).filter(k => k && / \([A-Za-z][^()]*(?:\([^()]*\)[^()]*)*\)$/.test(k)))], body = fn('invKform');
  const at = i => body ? new Function('TT', body + '; return invKform;')((...w) => w[i]) : k => k, f = [0, 1, 2, 3].map(at), lost = names.filter(k => f[0](k) !== k || [1, 2, 3].some(i => f[i](k) === k));
  ok('every name the census gives to a pure number is said in the four languages', names.length >= 8 && lost.length === 0, lost.length ? 'only in English: ' + lost.slice(0, 4).join(' · ') : `${names.length} names, ${f[1](names[0])}`);
  ok('MUTATION — a name the page does not know stays English, caught', f[1]('7 (a name nobody translated)') === '7 (a name nobody translated)');
  const src = fn('hccTxNames'), run = src ? new Function('S3_VIEW_NAMES', 'S3_VIEW_I18N', 'HCC_TX_DICT', 'HCC_TX_JA', 'HCC_TX_CACHE', 'let HCC_TX_NAMED=false; ' + src + '; hccTxNames();') : () => {}, D = new Map([['Known room', ['известная', 'bekannt']]]), J = new Map(), C = { ru: new Map([['A room · of its own', 'half']]), de: new Map(), ja: new Map() };
  run({ a: 'A room · of its own', b: 'Known room' }, { ru: { a: 'Своя комната', b: 'другое' }, de: { a: 'Ein eigenes Zimmer' }, ja: { a: '自分の部屋' } }, D, J, C);
  ok('the catalogue lends its names to the translator: a laboratory named in English anywhere is named in the reader\'s language, a name already in the dictionary keeps its words, and what was remembered before is forgotten', (D.get('A room · of its own') || [])[0] === 'Своя комната' && D.get('Known room')[0] === 'известная' && J.get('A room · of its own') === '自分の部屋' && C.ru.size === 0 && /if\(!HCC_TX_NAMED\) hccTxNames\(\);/.test(SRC));
  ok('wiring: a window names a laboratory by the catalogue, whole, and the filter finds it by that name', /function labWinName\(id,title\)\{ return labCardName\(/.test(SRC) && (SRC.match(/labWinName\(/g) || []).length >= 7 && !/describe\(L\.id\)\.title\)\.slice\(0,70\)/.test(SRC));
  const t = fn('hccEndpointTrial'); ok('the trial of the endpoint gives its reasons in four languages and keeps the English for a program', (t.match(/how:`/g) || []).length === 7 && (t.match(/,say:TT\(`/g) || []).length === 6 && /esc\(r\.say\|\|r\.how\)/.test(SRC)); }

/* ── 5 · nothing lies on anything ── */
const over = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], pairs = L => { let n = 0; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (over(L[i], L[j])) n++; return n; };
{ const names = ['Sun', 'Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Sirius', 'Vega'], W = 600, H = 420;
  const canvas = () => { const T = [], none = () => {}; return { T, canvas: { width: W, height: H }, save: none, restore: none, beginPath: none, arc: none, fill: none, stroke: none, measureText: t => ({ width: t.length * 5.6 }), fillText: (t, x, y) => T.push([t, x, y - 8, x + t.length * 5.6, y + 2]) }; };
  const objs = names.map((name, i) => ({ name, cls: i === 0 ? 'sun' : i < 10 ? 'planet' : 'star', tx: 0.50 + 0.012 * i, ty: 0.5 + 0.006 * (i % 3), z: 1 })), keep = [[330, 190, 390, 206]], at = (x, y) => [x * W, y * H];
  const body = fn('pspDrawObjects'), draw = new Function('PSP', 'PSP_FAMOUS', 'pspObjCol', 'HCC_TX_LANG', 'hccTx', body + '; return pspDrawObjects;')({ objs, keep }, /^(Sirius|Vega)$/, () => '#fff', 'en', s => s), g = canvas(); draw(g, at, () => 0.5);
  const L = g.T.map(t => t.slice(1)), old = canvas(); for (const o of objs) { const p = at(o.tx, o.ty); old.fillText(o.name, p[0] + 5, p[1] - 4); }
  ok('twelve measured objects crowded into a corner of a surface: the names that are written stand apart from one another and from the figures on the axes, inside the picture, and the Sun is among them', L.length >= 3 && pairs(L) === 0 && L.every(r => !keep.some(k => over(r, k)) && r[0] >= 0 && r[2] <= W && r[3] <= H) && g.T.some(t => t[0] === 'Sun'), `${L.length} of 12 written: ${g.T.map(t => t[0]).join(', ')}`);
  ok('MUTATION — every name beside its own point, as it was, lies on others, caught', pairs(old.T.map(t => t.slice(1))) > 0, pairs(old.T.map(t => t.slice(1))) + ' overlaps'); }
{ /* a camera at the origin that looks along −z, and forty captions on a small ring in front of it */
  class V { setFromMatrixPosition(m) { [this.x, this.y, this.z] = m; return this; } applyMatrix4(m) { if (m === 'proj') { const k = 1 / (Math.tan(25 * Math.PI / 180) * -this.z); this.y *= k; this.x *= k * 700 / 1000; } return this; } }
  const words = Array.from({ length: 40 }, (_, i) => ({ visible: true, scale: { x: 1.6 + 0.3 * (i % 4), y: 0.24 }, matrixWorld: [2 * Math.cos(i * 0.157), 1.4 * Math.sin(i * 0.157), -9 - (i % 3)], userData: { eq: i < 4 ? 4 : 1 + i % 3 } })), T = { group: { scale: { x: 1 }, updateMatrixWorld() {} }, words };
  const box = s => { const [x, y, z] = s.matrixWorld, k = 700 / (2 * Math.tan(25 * Math.PI / 180)) / -z, cx = 500 + x * k, cy = 350 - y * k; return [cx - s.scale.x * k / 2 + 0.01, cy - s.scale.y * k / 2 + 0.01, cx + s.scale.x * k / 2 - 0.01, cy + s.scale.y * k / 2 - 0.01]; };
  const body = fn('eqTreeTidy') || 'function eqTreeTidy(){}' /* a page without it shows every caption at once */, tidy = new Function('EQ_TREE', 'THREE', 'camera', 'innerWidth', 'innerHeight', 'setTimeout', 'requestAnimationFrame', body + '; return eqTreeTidy;')(T, { Vector3: V }, { fov: 50, matrixWorldInverse: 'view', projectionMatrix: 'proj' }, 1000, 700, () => 0, () => 0);
  const before = pairs(words.map(box)); tidy(T); const A = words.filter(s => s.visible); tidy(T); const B = words.filter(s => s.visible);
  ok('the tree of laws: no caption that is shown lies on another, the constants at the top speak first, and a tree that stands still keeps the captions it shows', A.length >= 5 && pairs(A.map(box)) === 0 && A.some(s => s.userData.eq === 4) && A.length === B.length && A.every((s, i) => s === B[i]), `${A.length} of 40 shown; all forty at once: ${before} overlaps`);
  ok('MUTATION — all forty at once lie on one another, caught', before > 0);
  ok('wiring: the captions are put in order as soon as the tree stands', /EQ_TREE=\{group:grp,[^}]*words:grp\.children\.filter\(o=>o\.isSprite\)\}; eqTreeTidy\(EQ_TREE\);/.test(SRC)); }

/* ── 6 · the windows that take their colours from a stylesheet ── */
{ const sheet = [...SRC.matchAll(/<style[^>]*>([^]*?)<\/style>/g)].map(m => m[1]).join('\n') + (/s\.textContent=`(#hccHistory\{[^`]*)`/.exec(SRC) || ['', ''])[1];
  const rules = [...sheet.replace(/\/\*[^]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => ({ sel: m[1].split(',').map(x => x.trim().replace(/\s+/g, ' ')), dec: m[2] }));
  const WIN = /^(#cmdk|\.cmdk|#helpOverlay|#tsLadder|#tsFoot|#tsList|#ucMap|#ucPick|#toolsSheet|#hccHistory)/, col = d => (/(?:^|;)\s*color:\s*(#[0-9a-f]{3,6})\b/i.exec(d) || [])[1], PAPER = '#f4eee0';
  /* chips of their own colour, and what is only lit while a finger is on it */
  const OWN = /\.tsEm|:hover|\.tmBtn|::placeholder|#tssTrack|#tssN/;
  const night = rules.flatMap(r => { const c = col(r.dec); return c && contrast(c, PAPER) < 4.5 ? r.sel.filter(x => WIN.test(x) && !OWN.test(x)).map(x => [x, c]) : []; });
  const day = new Map(rules.flatMap(r => { const c = col(r.dec); return c ? r.sel.filter(x => x.startsWith('body.day ')).map(x => [x.slice(9), c]) : []; }));
  /* the rule itself, or one for a window it lives in: #tsFoot stands in #tsLadder, .cmdk-… in #cmdk */
  const inkFor = (x, D = day) => D.get(x), left = D => night.filter(([x]) => { const k = inkFor(x, D); return !k || contrast(k, PAPER) < 4.5; });
  ok('every light ink that the night gives to the search, the keys, the ladder, the map of all matter, the tools and the history has an ink of the day that can be read on paper', night.length >= 25 && left(day).length === 0, left(day).length ? 'left light on paper: ' + left(day).slice(0, 8).map(x => x.join(' ')).join(' · ') : `${night.length} inks, the palest ${Math.min(...night.map(([x]) => contrast(inkFor(x), PAPER))).toFixed(1)}`);
  const less = new Map(day); less.delete(night.length ? night[0][0] : ''); ok('MUTATION — one of them forgotten is caught', left(less).length > left(day).length);
  const tok = /body\.day\{([^}]*)\}/.exec(sheet), T = Object.fromEntries([...(tok ? tok[1] : '').matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g)].map(m => [m[1], m[2]])), DEEP = '#e6dfcc', weak = ['txt', 'dim', 'gold', 'gold-2', 'warn'].filter(k => !T[k] || contrast(T[k], DEEP) < 4.5);
  ok('the inks every panel takes by day can be read where its paper is darkest', weak.length === 0, ['txt', 'dim', 'gold', 'gold-2', 'warn'].map(k => k + ' ' + (T[k] ? contrast(T[k], DEEP).toFixed(1) : 'none')).join(' · '));
  ok('MUTATION — the grey of the panels as it was, #6e6650, is caught', contrast('#6e6650', DEEP) < 4.5, contrast('#6e6650', DEEP).toFixed(2)); }

/* ── 7 · the map of all matter and the ladder ── */
{ const cut = (a, b) => { const i = SRC.indexOf(a), j = SRC.indexOf(b, i + 1); return i < 0 || j < 0 ? '' : SRC.slice(i, j); }, line = re => (re.exec(SRC) || [''])[0], esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const dir = path.join(ROOT, 'data/i18n'), rd = (d, k) => Object.assign({}, ...fs.readdirSync(d).filter(f => f.endsWith('.json') && f !== 'corpus.json').map(f => JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'))[k] || {})), PAIR = rd(dir, 't'), JA = rd(path.join(dir, 'ja'), 'ja');
  const lang = l => ({ TT: (en, ru, de, ja) => (l === 'ru' ? ru : l === 'de' ? de : l === 'ja' ? ja : en) || en, hccTx: t => (l === 'ja' ? JA[t] : l === 'en' ? null : PAIR[t] && PAIR[t][l === 'ru' ? 0 : 1]) || t });
  const width = (t, size) => [...String(t)].reduce((n, c) => n + (c > '\u2e80' ? 1 : /[ .,·:;'’()|ijlI\u200b]/.test(c) ? 0.3 : 0.57), 0) * size;
  /* every text of a drawing as a quadrilateral, turned as the drawing turns it */
  const quads = h => [...h.matchAll(/<text ([^>]*)>([^]*?)<\/text>/g)].map(m => { const at = k => (new RegExp('(?:^|\\s)' + k + '="([^"]*)"').exec(m[1]) || [])[1], n = k => +(at(k) || 0), t = m[2].replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&amp;/g, '&'), z = n('font-size'), w = width(t, z) + n('letter-spacing') * t.length, x = n('x') + n('dx') - (at('text-anchor') === 'middle' ? w / 2 : at('text-anchor') === 'end' ? w : 0), y = n('y') + n('dy');
    const r = /rotate\((-?[\d.]+) (-?[\d.]+) (-?[\d.]+)\)/.exec(m[1]), a = r ? +r[1] * Math.PI / 180 : 0, turn = ([X, Y]) => r ? [+r[2] + (X - r[2]) * Math.cos(a) - (Y - r[3]) * Math.sin(a), +r[3] + (X - r[2]) * Math.sin(a) + (Y - r[3]) * Math.cos(a)] : [X, Y];
    return { t, name: /paint-order/.test(m[1]), q: [[x, y - 0.68 * z], [x + w, y - 0.68 * z], [x + w, y + 0.16 * z], [x, y + 0.16 * z]].map(turn) }; }).filter(o => o.t.trim());
  const apart = (A, B) => [A, B].some(P => P.some((p, i) => { const q = P[(i + 1) % 4], nx = q[1] - p[1], ny = p[0] - q[0], f = Q => Q.map(v => v[0] * nx + v[1] * ny), a = f(A), b = f(B); return Math.max(...a) <= Math.min(...b) || Math.max(...b) <= Math.min(...a); }));
  const faults = (Q, W, H) => { const out = Q.filter(o => o.q.some(([x, y]) => x < -1 || x > W + 1 || y < -1 || y > H + 1)).map(o => 'outside: ' + o.t); for (let i = 0; i < Q.length; i++) for (let j = 0; j < i; j++) if (!apart(Q[i].q, Q[j].q)) out.push(Q[j].t + ' / ' + Q[i].t); return out; };
  const LNP = Math.log((1 + Math.sqrt(5)) / 2), svgOf = (w, h) => { const el = { clientWidth: w, clientHeight: h, getBoundingClientRect: () => ({ width: w, height: h, left: 0, top: 0 }), setAttribute() {}, querySelectorAll: () => [], querySelector: () => null, innerHTML: '' }; return el; };
  const fmt = new Function('LY_M', 'GLY_M', fn('fmtLen') + '\nreturn fmtLen;')(9.4607304725808e15, 9.4607304725808e24);
  const block = cut('const HCC_CONSTANTS=', '/* the SI values the reference implementation uses') + cut('const UC_K=', '/* the side: the domains');
  const mapOf = (l, port) => { const L = lang(l), svg = port ? svgOf(372, 583) : svgOf(1010, 606), M = new Function('TT', 'hccTx', 'LN_PHI', 'PHI', 'fmtLen', 'fmtDur', 'esc', 'document', 'sxTextW', block + '\nUC_MAP.portrait=' + port + ';ucMapPaint();return {UCAT,ucName,ucSym,ucDomName,UC_DOM};')(L.TT, L.hccTx, LNP, (1 + Math.sqrt(5)) / 2, fmt, String, esc, { getElementById: () => svg }, width); return { M, L, Q: quads(svg.innerHTML), W: port ? 600 : 1000, H: port ? 940 : 600 }; };
  let all = [], n = 0, seen = 0; for (const l of ['en', 'ru', 'de', 'ja']) for (const port of [false, true]) { let m = null; try { m = mapOf(l, port); } catch (e) { all.push(l + ': ' + e.message); continue; } n++; seen += m.Q.filter(o => o.name).length; all.push(...faults(m.Q, m.W, m.H).map(x => l + (port ? ' upright' : '') + ' · ' + x)); }
  ok('the map of all matter, drawn wide and upright in four languages: every caption stands inside the drawing, and no name, axis or line caption lies on another', n === 8 && all.length === 0 && seen > 80, all.length ? all.length + ' faults: ' + all.slice(0, 5).join(' | ') : `${n} drawings, ${seen} names of bodies shown`);
  { const m = mapOf('ru', false), a = m.Q.find(o => o.name), b = { ...a, q: a.q.map(([x, y]) => [x + 3, y + 2]) }; ok('MUTATION — one name written twice, three units apart, is caught', faults([...m.Q, b], m.W, m.H).length > 0); }
  { const M = mapOf('en', false).M, miss = []; for (const e of M.UCAT) for (const l of ['ru', 'de', 'ja']) { const L = lang(l); for (const v of [e[1], Array.isArray(e[4]) ? e[4] : null]) if (v && /[a-z]{4}/.test(v[0].replace(/[A-Z][a-z]+( [A-Z][a-z]+)*/g, ''))) { const t = L.hccTx(L.TT(v[0], v[1], v[0])); if (t === v[0]) miss.push(l + ': ' + v[0]); } }
    ok('the catalogue of matter has a name and a note in all four languages for every entry whose English is more than a designation', M.UCAT.length >= 98 && miss.length === 0, miss.length ? miss.length + ' missing: ' + miss.slice(0, 5).join(' · ') : M.UCAT.length + ' entries'); }
  /* the ladder, with the curves measured on the catalogues (their first and last points) */
  const CURVES = [[['stars within 50 pc', 'звёзды до 50 пк', 'Sterne bis 50 pc'], [[243.9, 1.27], [246.1, 2.45], [250.5, 2.93]]], [['stars to 400 pc', 'звёзды до 400 пк', 'Sterne bis 400 pc'], [[249.1, 2.87], [251, 2.91], [255.9, 2.99]]], [['galaxies in 3-D', 'галактики в 3-D', 'Galaxien 3-D'], [[278.9, 2.3], [280.7, 2.69], [282, 2.88]]], [['quasars', 'квазары', 'Quasare'], [[284.3, 2.96], [286, 3.1], [288.2, 3]]], [['galaxies by w_p', 'галактики по w_p', 'Galaxien nach w_p'], [[272.6, 0.99], [276.4, 1.18], [278.9, 2.07]]]];
  const lP = 1.616255e-35, units = l => t => l === 'ru' ? t.replace(' Gly', ' млрд св. лет').replace(' Mly', ' млн св. лет').replace(' kly', ' тыс. св. лет').replace(' ly', ' св. лет').replace(' km', ' км') : t;
  const ladder = l => { const L = lang(l), svg = svgOf(1390, 400), code = [/\nconst SX_NMAX=[^\n]*/, /\nconst SX_ZOOM=[^\n]*/, /\nconst sxX=[^\n]*/, /\nconst sxZX=[^\n]*/, /\nconst SX_LANDMARKS=[^\n]*/].map(line).join('') + '\n' + ['sxTextW', 'sxInside', 'ucSub', 'sxLen', 'sxSvgPaint'].map(fn).join('\n');
    new Function('TT', 'hccTx', 'esc', 'document', 'levelOf', 'levelR', 'fmtLen', 'hccUnits', 'SX_STATE', 'fbsLivingRows', 'sxNarrow', 'sxRungCard', 'phiRungCensus', code + '\nsxSvgPaint();')(L.TT, L.hccTx, esc, { getElementById: k => k === 'tsSvg' ? svg : null }, x => Math.log(x / lP) / LNP, N => lP * Math.exp(N * LNP), fmt, units(l), { census: [], N: NaN, sel: null, fractal: CURVES.map(([short, p]) => ({ key: short[0], col: '#fff', short, label: short, pts: p.map(([N, D]) => ({ N, D, r: lP * Math.exp(N * LNP) })) })) }, () => [], () => false, () => {}, () => []); return quads(svg.innerHTML); };
  let bad = [], shown = [], marks = +((/const SX_LANDMARKS=(\[\[[^\n]*\]\]);/.exec(SRC) || [])[1] || '').split('],[').length; for (const l of ['en', 'ru', 'de', 'ja']) { try { const Q = ladder(l); bad.push(...faults(Q, 1000, 270).map(x => l + ' · ' + x)); const L = lang(l), names = new Function('return ' + /const SX_LANDMARKS=(\[\[[^\n]*\]\]);/.exec(SRC)[1])().map(([, en, ru]) => L.hccTx(L.TT(en, ru, en))); shown.push(names.filter(t => Q.some(o => o.t === t)).length); if (!Q.some(o => o.t === names[0]) || !Q.some(o => o.t === names[names.length - 1])) bad.push(l + ': an end of the ladder has no name'); } catch (e) { bad.push(l + ': ' + e.message); } }
  ok('the ladder in four languages, with its curves: every caption inside the drawing, none on another, the two ends always named', bad.length === 0 && Math.min(...shown) >= marks - 2, bad.length ? bad.length + ' faults: ' + bad.slice(0, 5).join(' | ') : `${shown.join(', ')} of ${marks} landmarks named`);
  const lengths = Array.from({ length: 640 }, (_, i) => 10 ** (-16 + i / 14.6)), raw = lengths.map(fmt).filter(t => /\de[+-]?\d/.test(t)); ok('a length is never written as a computer writes it: ten thousand kilometres are 10 000 km', raw.length === 0 && fmt(1.01e7) === '10\u202f100 km' && fmt(2e14) === '1\u202f340 AU', raw.length ? raw.length + ' of 640: ' + raw.slice(0, 4).join(' · ') : [1.01e7, 2e14, 4.56e9].map(fmt).join(' · ')); }

console.log('\n  ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
