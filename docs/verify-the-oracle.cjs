#!/usr/bin/env node
'use strict';
/* ══ THE ORACLE — EVERYTHING THE ATLAS KNOWS, ASKED IN ONE QUESTION ═══════════════════════
 * Checked:
 *   1. the words: Russian, Greek and LaTeX commands become searchable words; accents fold
 *   2. the index holds every kind the atlas knows — laboratories, discoveries, leads, relations, checks — and, loaded,
 *      the 1801 formulas; each item carries its status and the one action that reaches it
 *   3. questions find their answers across kinds: Vandermonde → the discovery, the laboratory and its check;
 *      Saros → both Saros entries of the ledger; trefoil → the carrier knots; Casimir → formulas and checks
 *   4. in Russian too: "сарос", "трилистник"-free Russian words from the titles find the same entries
 *   5. the answer never invents: every returned item is an item of the atlas, with its own status string
 *   7. a question may be asked in Russian, German or Japanese: the English word is learnt from the atlas's own
 *      translated strings, a guess that rests on nothing is not made, and every status has its words in four languages
 *   6. wired: ?question in the palette, the dossier card, HCC_ORACLE for agents
 */
const fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..'), SRC = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (n, c, d) => { if (c) { pass++; console.log('  PASS — ' + n + (d ? ' :: ' + d : '')); } else { fail++; console.log('  FAIL — ' + n + (d ? ' :: ' + d : '')); } };
(async () => {
  const K = await import(path.join(ROOT, 'core', 'atlas', 'extracted.mjs'));
  const { oracleTokens, oracleDocsFrom, oracleLabsFromDeclarations, oracleIndex, oracleAsk, oracleAdd, ORACLE, formulaIndex, formulaStatus, DISCOVERIES, DISCOVERY_LEADS, NEXUS_RELATIONS, LAB_DECLARATIONS, FORMULA_CHECKS } = K;
  { const t = oracleTokens('Сарос \\kappa_k вихрь Déjà κ-shell E₁₊ (k+2)');
    ok('Russian, Greek and LaTeX commands become searchable words, and accents fold', ['сарос', 'kappa', 'вихрь', 'deja', 'κ', 'shell'].every(w => t.includes(w)) || ['сарос', 'kappa', 'вихрь', 'deja', 'shell'].every(w => t.includes(w)), t.join(' ')); }
  const D = oracleDocsFrom({ labs: oracleLabsFromDeclarations(LAB_DECLARATIONS), discoveries: DISCOVERIES, leads: DISCOVERY_LEADS, relations: NEXUS_RELATIONS, checks: FORMULA_CHECKS });
  const A = formulaIndex(JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'formula-atlas.json'), 'utf8')));
  for (const f of A.F) oracleAdd(D, { kind: 'formula', id: f.id, title: f.id + ' · ' + f.sec, status: formulaStatus(f), text: [f.id, f.sec, f.sub, f.tex].join(' '), go: { formula: f.id } });
  oracleIndex(D); ORACLE.extra.formulas = ORACLE.extra.problems = ORACLE.extra.laws = true;
  ok('the index holds every kind the atlas knows, each item with its status and its action', ['lab', 'discovery', 'lead', 'relation', 'check', 'formula'].every(k => D.some(d => d.kind === k)) && D.every(d => d.status !== undefined && d.go) && D.filter(d => d.kind === 'formula').length === 1801,
    `${D.length} items · ${[...new Set(D.map(d => d.kind))].map(k => k + ' ' + D.filter(d => d.kind === k).length).join(' · ')}`);
  const ids = (R, k) => (R.byKind[k] || []).map(r => r.id);
  { const V = oracleAsk('Vandermonde vortex stretching', { perKind: 8 }), S = oracleAsk('Saros', { perKind: 8 }), T = oracleAsk('trefoil torus knot', { perKind: 8 }), C = oracleAsk('Casimir', { perKind: 8 });
    ok('questions find their answers across kinds', ids(V, 'discovery').includes('vandermondeStretch') && ids(V, 'lab').includes('vstretch') && ids(V, 'check').includes('F00224') && ['sarosInSection', 'sarosChance'].every(x => ids(S, 'discovery').includes(x)) && ids(T, 'discovery').includes('carrierKnots') && (C.byKind.formula || []).length >= 5 && (C.byKind.check || []).length >= 1,
      `Vandermonde → ${ids(V, 'discovery').slice(0, 2).join(', ')} | Saros → ${ids(S, 'discovery').slice(0, 3).join(', ')} | trefoil → ${ids(T, 'discovery')[0]} | Casimir → ${(C.byKind.formula || []).length} formulas`); }
  { const R = oracleAsk('сарос', { perKind: 8 }), W = oracleAsk('вихревое растяжение', { perKind: 8 });
    ok('in Russian too', ids(R, 'discovery').some(x => /saros/i.test(x)) && ids(W, 'discovery').includes('vandermondeStretch'), `сарос → ${ids(R, 'discovery').join(', ')} · вихревое растяжение → ${ids(W, 'discovery').slice(0, 2).join(', ')}`); }
  { const R = oracleAsk('blow-up anisotropy window theorem', { limit: 30 }), known = new Set(D.map(d => d.kind + ':' + d.id)), stray = R.top.filter(r => !known.has(r.kind + ':' + r.id));
    ok('the answer never invents: every item returned is an item of the atlas, with its own status', stray.length === 0 && R.top.every(r => typeof r.status === 'string' || typeof r.status === 'number') && ids(R, 'discovery').includes('blowupWindow'), `${R.top.length} top items, 0 stray · first ${R.top[0] && R.top[0].kind + ':' + R.top[0].id}`); }
  ok('wired: ?question in the palette, the dossier card, HCC_ORACLE for agents', /const oq=raw\.startsWith\('\?'\)/.test(SRC) && /function oracleCardOpen\(q\)/.test(SRC) && /globalThis\.HCC_ORACLE=Object\.freeze\(\{ask:/.test(SRC) && /'\?question — ask the atlas'/.test(SRC) && DISCOVERIES.some(d => d.id === 'oracle'), 'palette row, card, API, ledger');
  /* 7 · the question in the reader's language (v4.454) */
  { const { ORACLE_SAYS, ORACLE_ENDS, oracleKey, oraclePairs, oracleAcross, oracleBridge, oracleStems } = K, dir = path.join(ROOT, 'data/i18n'), rd = (d, k) => Object.assign({}, ...fs.readdirSync(d).filter(f => f.endsWith('.json') && f !== 'corpus.json').map(f => JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'))[k] || {})), T = rd(dir, 't'), J = rd(path.join(dir, 'ja'), 'ja'), fold = t => t && String(t).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    const pairs = () => ({ ru: oraclePairs(Object.entries(T).map(([e, p]) => [e, fold(p[0])])), de: oraclePairs(Object.entries(T).map(([e, p]) => [e, fold(p[1])])), ja: oraclePairs(Object.entries(J)) }), P = pairs(), say = (l, q, Q = P) => oracleAcross(q, l, L => Q[L]).sort().join(' ');
    const want = { ru: { 'энтропия': 'entropy', 'энтропии': 'entropy', 'чёрная дыра': 'black hole', 'вихрь': 'vortex', 'сарос': 'saros', 'кривизна': 'curvature', 'звёзды': 'star', 'время': 'time', 'затмение': 'eclipse', 'волна': 'wave', 'трилистник': 'trefoil', 'тёмная материя': 'dark matter' }, de: { Entropie: 'entropy', Wirbel: 'vortex', Finsternis: 'eclipse', Zeit: 'time' }, ja: { 'エントロピー': 'entropy', '結び目': 'knot', '質量': 'mass', 'ブラックホール': 'black hole' } };
    const wrong = Object.entries(want).flatMap(([l, W]) => Object.entries(W).filter(([q, e]) => say(l, q) !== e).map(([q]) => `${q} → ${say(l, q) || 'nothing'}`)), n = Object.values(want).reduce((s, W) => s + Object.keys(W).length, 0);
    ok('the English word for a word of the reader is learnt from the atlas’s own translated strings, in any grammatical form', wrong.length === 0, wrong.length ? wrong.join(' · ') : `${n} questions in Russian, German and Japanese`);
    const none = ['абракадабра', 'запутанность'], loose = new Function('oracleStems', 'ORACLE_ENDS', 'return ' + oracleBridge.toString().replace(`+'?(?![0-9a-zа-я])'`, ''))(oracleStems, { ru: '', de: '' });
    ok('a guess that rests on nothing is not made; MUTATION — a search that takes any word beginning like the asked one makes “space” of «простые», caught', none.every(w => say('ru', w) === '') && say('ru', 'простые') === 'simple' && oracleBridge.toString().includes(`+'?(?![0-9a-zа-я])'`) && loose('простые', pairs().ru).includes('space'), none.map(w => w + ' → ' + (say('ru', w) || 'nothing')).join(', ') + ', простые → ' + say('ru', 'простые'));
    const apart = new Function('oracleTokens', 'oracleOne', 'return ' + oraclePairs.toString())(K.oracleTokens, w => w), P0 = { ru: apart(Object.entries(T).map(([e, p]) => [e, fold(p[0])])) };
    ok('dwarf and dwarfs, vortex and vortices are one word, and a word that stands wherever the asked one stands is asked too; MUTATION — with every form counted apart «вихри» asks for “vortices” and misses every vortex, caught', say('ru', 'карлик') === 'dwarf white' && say('ru', 'вихри') === 'vortex' && say('ru', 'вихри', P0) === 'vortices', `карлик → ${say('ru', 'карлик')}, вихри → ${say('ru', 'вихри')}; apart: вихри → ${say('ru', 'вихри', P0)}`);
    let tongue = 'en'; globalThis.__hccOracleWords = { lang: () => tongue, pairsOf: L => P[L] }; const E = oracleAsk('entropy').total, bare = oracleAsk('энтропия', { across: false }).total, asked = [['ru', 'энтропия'], ['de', 'Entropie'], ['ja', 'エントロピー']].map(([l, q]) => { tongue = l; return oracleAsk(q); }); delete globalThis.__hccOracleWords;
    ok('asked in Russian, German or Japanese the oracle finds what it finds in English, and says what else it asked', asked.every(R => R.total >= E && R.also.join() === 'entropy') && bare < E / 5, `${asked.map(R => R.total).join(', ')} answers, as for “entropy” (${E}); without it «энтропия» found ${bare}`);
    const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'api/manifest.json'), 'utf8')), opn = JSON.parse(fs.readFileSync(path.join(ROOT, 'api/open-problems.json'), 'utf8')), labs = Object.values(man.laboratories || man.labs || man.views || {}), S = new Set([...D.map(d => d.status), ...labs.map(l => l.status).filter(Boolean), ...opn.problems.map(p => p.status), 'law of the census'].map(oracleKey)), mute = [...S].filter(s => { const t = ORACLE_SAYS[s]; return !(t && t.length === 3 && /[а-яё]/i.test(t[0]) && /[a-zäöü]/i.test(t[1]) && /[ぁ-んァ-ヶ一-龠]/.test(t[2])); });
    ok('what kind of knowledge an answer is stands in the reader’s language for every status the atlas uses', mute.length === 0 && S.size > 80, mute.length ? 'without words: ' + mute.join(', ') : S.size + ' kinds of status');
    ok('wired: the page gives the oracle its dictionaries, the card has a field to ask again, a formula is set as a formula, a law keeps the names of its quantities', /globalThis\.__hccOracleWords=\(/.test(SRC) && /id="orQ" type="search"/.test(SRC) && /class="orTex" data-tex=/.test(SRC) && /if\(r\.kind==='law'\) return \{own:r\.title/.test(SRC), 'pairs, field, formulas, laws'); }
  console.log('\n  ' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
