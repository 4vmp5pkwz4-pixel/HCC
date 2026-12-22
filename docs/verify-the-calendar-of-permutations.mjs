/* verify-the-calendar-of-permutations.mjs — descent-pattern counts modulo m in the atlas (v4.447)
   What is checked, with the page's own kernel (DCL-MATH) against separate computations:
     1. the counting rule against brute force: every permutation of up to 9 numbers listed and its pattern read off, for the four
        patterns; the modular count equals the exact count reduced;
     2. A131454 by a second route, the generating function (sinh x − sin x)/(1 + cos x cosh x) in exact rationals, 40 terms;
     3. Bala's congruence mod 1000 and the period exactly 100 (bala_mod_1000, bala_shift_100, bala_shift_requires_100);
     4. the least period and preperiod in a window against the theorems for every modulus up to 200 whose primes are at most 13, and
        243 and 1000; for the larger primes the theorem's multiple is a multiple of what is counted;
     5. every pattern on the page repeats modulo small m (descentCounts_eventuallyPeriodic), and the period found is really least;
     6. the sampler draws every permutation of UUDDUU equally often;
     7. the source record and the wiring.
   NOT checked: the Lean proofs, quoted from the archive's report; periods of the other patterns are measured, not proved. */
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), src = rd('index.html');
let pass = 0, fail = 0, cases = 0;
const check = (ok, claim, nums) => { if (ok) pass++; else fail++; console.log(`${ok ? 'PASS' : 'FAIL'} — ${claim} :: ${nums}`); };
const blk = src.slice(src.indexOf('/* ═══ DCL-MATH-BEGIN'), src.indexOf('/* ═══ DCL-MATH-END'));
const K = new Function(blk + ';return {DCL_SIG,dclCounts,dclExact,dclPeriod,dclTheorem,dclSample,dclAlign};')();
const SIGS = Object.keys(K.DCL_SIG);

/* 1 */
{ const tally = new Map(); let listed = 0;
  for (let L = 1; L <= 9; L++) { const a = [], used = Array(L).fill(false), go = pat => { if (a.length === L) { listed++; const k = L + pat; tally.set(k, (tally.get(k) || 0) + 1); return; } for (let v = 0; v < L; v++) if (!used[v]) { used[v] = true; const up = a.length ? (v > a[a.length - 1] ? 'U' : 'D') : ''; a.push(v); go(pat + up); a.pop(); used[v] = false; } }; go(''); }
  let bad = 0, n = 0; for (const s of SIGS) { const [L0, st] = K.DCL_SIG[s]; for (let i = 0; L0 + st * i <= 9; i++) { const L = L0 + st * i, pat = s.repeat(9).slice(0, L - 1); n++; if (K.dclExact(s, i) !== BigInt(tally.get(L + pat) || 0)) bad++; }
    for (const m of [2, 7, 97, 1000]) K.dclCounts(s, 14, m).forEach((v, i) => { n++; if (BigInt(v) !== K.dclExact(s, i) % BigInt(m)) bad++; }); }
  cases += n + listed;
  check(bad === 0, 'the counting rule is the definition: partial sums give the number of permutations with each pattern as listed one by one, and the count carried modulo m is the exact count reduced', `${listed} permutations listed · ${n} comparisons · failures ${bad}`); }

/* 2 */
{ const M = 40, D = 4 * M + 4, f = [1n]; for (let i = 1; i <= D; i++) f.push(f[i - 1] * BigInt(i)); const C = (n, k) => f[n] / (f[k] * f[n - k]);
  /* in units x^n/n!: cos·cosh has (−4)^j at 4j; sinh − sin has 2 at 4j + 3 */
  const a = []; for (let n = 0; n < M; n++) { const N = 4 * n + 3; let s = 2n; for (let j = 1; j <= n; j++) s -= (-4n) ** BigInt(j) * C(N, 4 * j) * a[n - j]; a.push(s / 2n); if (s % 2n) throw new Error('not integral'); }
  let bad = 0; for (let n = 0; n < M; n++) if (a[n] !== K.dclExact('UUDD', n)) bad++; cases += M;
  check(bad === 0 && a.slice(0, 3).join() === '1,71,45541', 'balaCoeff_eq_permutationCount: the coefficients of (sinh x − sin x)/(1 + cos x cosh x) are the numbers of up-up-down-down permutations', `${M} terms · failures ${bad} · ${a.slice(0, 4).join(', ')}, …`); }

/* 3 */
{ const a = K.dclCounts('UUDD', 420, 1000); let bad = 0; a.forEach((v, n) => { if (v !== (1 + 70 * n + 200 * n * (n - 1)) % 1000) bad++; }); const p = K.dclPeriod(a), smaller = [...Array(99).keys()].map(i => i + 1).filter(d => K.dclAlign(a, d) === 1);
  cases += 420; check(bad === 0 && p.period === 100 && p.pre === 0 && smaller.length === 0, 'bala_mod_1000 and bala_shift_requires_100: a(n) ≡ 1 + 70n + 200n(n − 1) mod 1000 and no shift below 100 works', `${a.length} terms · failures ${bad} · period ${p.period}`); }

/* 4 */
{ let bad = 0, n = 0, big = 0; const show = {};
  for (const m of [...Array(199).keys()].map(i => i + 2).concat([243, 1000])) { const T = K.dclTheorem(m), len = 3 * T.period + 24; if (len > 1300) continue; const S = K.dclPeriod(K.dclCounts('UUDD', len, m)); n++; if (!T.exact) big++;
    if (!S || (T.exact ? S.period !== T.period : T.period % S.period !== 0) || (T.exact && T.preKnown && S.pre !== T.pre)) bad++; if ([7, 9, 11, 16, 27, 49, 81, 100, 121, 169, 243].includes(m)) show[m] = `${S.period}${S.pre ? '+' + S.pre : ''}`; }
  const want = { 7: '12', 9: '6', 11: '30', 16: '8', 27: '18', 49: '84', 81: '54+1', 100: '10', 121: '330', 169: '39', 243: '162+1' }, same = Object.keys(want).every(k => show[k] === want[k]);
  cases += n; check(bad === 0 && same && n > 150 && big > 60, 'the exact periods: for every modulus built from primes up to 13 the least period counted is the one proved (2^{r−1}, 2·3^{r−1}, 5^{r−1}, 12·7^{r−1}, 30·11^{r−1}, 3·13^{r−1}, combined by lcm), with one count outside the cycle modulo 81; for larger primes the proved shift is a multiple of the counted one', `${n} moduli, ${big} with a larger prime · failures ${bad} · ${Object.entries(show).map(([k, v]) => `${k}: ${v}`).join(', ')}`); }

/* 5 */
{ let bad = 0, n = 0; const out = []; for (const s of SIGS) { const r = []; for (const m of [3, 4, 5, 7, 8, 9, 11, 13, 16]) { n++; const a = K.dclCounts(s, 300, m), S = K.dclPeriod(a); if (!S) { bad++; continue; } r.push(S.period); for (let d = 1; d < S.period; d++) { let k = 0; for (let i = 150; i + d < 300; i++) if (a[i] !== a[i + d]) { k = 1; break; } if (!k) { bad++; break; } } } out.push(`${s} ${r.join('/')}`); }
  cases += n; check(bad === 0, 'descentCounts_eventuallyPeriodic as seen on the page: each of the four patterns cycles modulo 3, 4, 5, 7, 8, 9, 11, 13 and 16, and no shorter shift works in the second half of the window', out.join(' · ')); }

/* 6 */
{ let r = 5; const rnd = () => { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; return r / 4294967296; }, f = new Map(); let bad = 0; const M = 71000;
  for (let i = 0; i < M; i++) { const p = K.dclSample('UUDD', 7, rnd), s = p.slice(1).map((v, j) => v > p[j] ? 'U' : 'D').join(''); if (s !== 'UUDDUU' || [...p].sort((a, b) => a - b).join() !== '1,2,3,4,5,6,7') bad++; const k = p.join(); f.set(k, (f.get(k) || 0) + 1); }
  let chi = 0; for (const v of f.values()) chi += (v - 1000) ** 2 / 1000; cases += M;
  check(bad === 0 && f.size === 71 && chi < 70 + 4 * Math.sqrt(140), 'the mountains are drawn uniformly: 71 000 draws hit all 71 permutations with pattern UUDDUU, with a χ² that fits equal chances', `${f.size} seen · wrong pattern ${bad} · χ² = ${chi.toFixed(1)} on 70 degrees of freedom`); }

/* 7 */
{ const R = JSON.parse(rd('docs/apex/APEX-clock-calendar-beam-sources.json')), T = R.theorems.filter(t => t.laboratory === 'descal'), std = T.length === 13 && T.every(t => t.axioms.every(a => ['propext', 'Classical.choice', 'Quot.sound'].includes(a)));
  const lab = src.slice(src.indexOf('/* ══ THE CALENDAR OF PERMUTATIONS'), src.indexOf('/* ══ THE BEAM INSIDE THE RYDBERG CHAIN')), says = /descentCounts_eventuallyPeriodic/.test(lab) && /10\.5281\/zenodo\.25369392/.test(lab) && /is a conjecture/.test(lab) && /not replayed/.test(lab);
  const I = await import(path.join(ROOT, 'core/atlas/instruments.mjs')), run = I.INSTRUMENTS && I.INSTRUMENTS.descal, out = run ? run({ descal_modulus: 81, descal_index: 2 }) : null, iOk = out && out.descal_remainder === 45541 % 81 && out.descal_period_counted === 54 && out.descal_preperiod_counted === 1 && out.descal_period_theorem === 54 && out.descal_theorem_is_least === 1;
  const wired = [/\{id:'descal', category:'quant'/, /\n  descal:\{\n    native_space:/, /\{id:'descal447', kind:'confirms'/, /v==='descal'\?\[/, /dclGroup\.visible = \(v==='descal'\);/, /if\(v==='descal'&&!dclObjs\)\{ dclSetup\(\); \}/, /descal:\{pause:\['dclPaused','p'\]\}/, /else if\(V==='descal'\) body = dclPanelHTML\(\);/, /if\(V==='descal'\)\{ dclBind\(ctl\); \}/,
    /state\.s3view==='descal'\)\{\n      fbsAnimT\+=labDt; updateDcl\(labDt\);/, /\['dclAtlas','descal',dclGroup,/, /\n  descal:'перетасуйте/, /\n  descal:'mische/, /hccGo\(\{worldId:'s3',labId:'descal'\}\)/, /goLab\('s3','descal'\)/, /\['descal','pxp','exact'/].map(re => re.test(src));
  const ja = fs.readdirSync(path.join(ROOT, 'data/i18n/ja')).some(f => /calendar-of-permutations/.test(f)), quick = rd('scripts/run-quick-verifiers.mjs').split('docs/verify-the-calendar-of-permutations.mjs').length - 1 === 2;
  check(std && says && iOk && wired.every(Boolean) && ja && quick, 'the source record and the wiring: thirteen theorems with standard axioms in the archive’s report, the published record and the conjecture named in the laboratory; the instrument runs without a browser; declared, recorded, drawn, related, translated, run in the quick suite', `theorems ${T.length} · wiring ${wired.filter(Boolean).length}/${wired.length} · said ${says} · instrument ${!!iOk} · ja ${ja} · quick ${quick}`); }

console.log(`\n${pass} passed, ${fail} failed · ${cases} deterministic cases`);
process.exit(fail ? 1 : 0);
