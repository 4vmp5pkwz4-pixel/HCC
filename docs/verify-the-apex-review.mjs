/* verify-the-apex-review.mjs — two Lean-checked results of the APEX review carried into the laboratories (v4.444)
   APEX review (Preece & Batenin, revision 2 of 9 December 2026, FBS3R research archive; Lean-checked there, peer review pending).
     1. lens spaces: the review's multiplicity formula equals the atlas's own independent formula, and its Molien form holds;
     2. the finite spectral certificates: windows 3 / 8 / 10 for p ≤ 12 / 20 / 30, their minimal witnesses, and the family
        L(4m,3), L(4m,2m−1) agreeing exactly until k = 2⌊p/6⌋ + 2 for every admissible p up to 120;
     3. PXP: the page's numerators P_2…P_6 have degree exactly 3m − 2, residue (2m)! z^{2m−1} mod 1 − z − z², and top coefficient
        (−1)^{m−1}c_m, with c_m read off the closed exponential generating function in exact rationals;
     4. the history of updates opens the laboratories each release brought, and the research feed opens the ones that reproduce it;
     5. the wiring: the panels say it, the ledger records it, the quick suite runs this file.
   NOT checked: that the Lean proofs exist as the review says (the proof sources are access-controlled); what is checked is that
   every number the review states and the atlas can compute comes out the same. */
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let pass = 0, fail = 0, cases = 0;
const check = (ok, claim, nums) => { if (ok) pass++; else fail++; console.log(`${ok ? 'PASS' : 'FAIL'} — ${claim} :: ${nums}`); };
const line = a => { const i = src.indexOf(a); if (i < 0) throw new Error('missing ' + a); return src.slice(i, src.indexOf('\n', i) + 1); };
const blk = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('missing ' + a); return src.slice(i, j); };
const L = new Function(line('const lpqMod=') + line('const lensGcd') + blk('function lensInv(q,p)', 'function lensCatState') + ';return {lensMultR,lensMult,lensWindow,lensFamilyPair,lensClasses};')();
const P = new Function(blk('/* ═══ DSR-MATH-BEGIN', '/* ═══ DSR-MATH-END') + blk('function pxDen(m)', '/* Theorem 2.2: Tr H_φ⁴') + ';return {pxChainCounts,pxModD,pxResidue,PX_PM};')();

/* 1 */
{ let bad = 0, n = 0, molienBad = 0;
  for (let p = 2; p <= 40; p++) for (let q = 1; q < p; q++) { for (let k = 0; k <= 30; k++) { n++; if (L.lensMultR(k, p, q) !== L.lensMult(k, p, q)) bad++; }
    if (p <= 24) { const N = 3 * p + 6, m = Array.from({ length: N + 1 }, (_, k) => L.lensMultR(k, p, q)), lhs = new Array(N + 1).fill(0);
      const mul = (a, b) => { const r = new Array(N + 1).fill(0); a.forEach((x, i) => { if (x) b.forEach((y, j) => { if (y && i + j <= N) r[i + j] += x * y; }); }); return r; };
      const f1 = new Array(N + 1).fill(0); f1[0] = 1; f1[2] = -1; const f2 = new Array(N + 1).fill(0); f2[0] = 1; f2[p] = (f2[p] || 0) - 1;
      const left = mul(mul(mul(m, f1), f2), f2), right = new Array(N + 1).fill(0), r = x => ((x % p) + p) % p;
      for (let b = 0; b < p; b++) for (const e1 of [b, p - b]) for (const e2 of [r(q * b), p - r(q * b)]) if (e1 + e2 <= N) right[e1 + e2]++;
      for (let k = 0; k <= 2 * p + 2; k++) if (left[k] !== right[k]) molienBad++; } }
  cases += n;
  check(bad === 0 && molienBad === 0, 'lens spaces: the review’s multiplicity m_k(p,q) = #{(i,j) ∈ [0,k]² : p | (k − i − j) + q(j − i)} equals the atlas’s own independent formula, and (Σ m_k t^k)(1 − t²)(1 − t^p)² = Σ_b (t^b + t^{p−b})(t^⟨qb⟩ + t^{p−⟨qb⟩}) holds coefficient by coefficient',
    `${n} multiplicities compared (p ≤ 40, k ≤ 30) · disagreements ${bad} · Molien coefficient mismatches ${molienBad} (p ≤ 24)`); }

/* 2 */
{ const win = P2 => Math.max(...Array.from({ length: P2 - 1 }, (_, i) => L.lensWindow(i + 2).k)), w = [12, 20, 30].map(win);
  const agreeUntil = (p, a, b) => { let k = 0; while (k <= p + 2 && L.lensMultR(k, p, a) === L.lensMultR(k, p, b)) k++; return k; };
  const wit = [[11, 2, 3, 3], [20, 3, 9, 8], [28, 3, 13, 10]].map(([p, a, b, k]) => agreeUntil(p, a, b) === k);
  let fam = 0, famOk = 0; for (let p = 16; p <= 120; p += 4) { const f = L.lensFamilyPair(p); if (!f) continue; fam++; if (f.firstDiffer === f.predicted) famOk++; }
  const allResolved = Array.from({ length: 119 }, (_, i) => L.lensWindow(i + 2)).every(x => x.resolved && x.k <= x.p + 1);
  check(w.join() === '3,8,10' && wit.every(Boolean) && fam > 15 && famOk === fam && allResolved,
    'the finite spectral certificates: the multiplicities up to k = 3, 8, 10 tell every lens space apart for p ≤ 12, 20, 30, with minimal witnesses L(11,2)/L(11,3), L(20,3)/L(20,9), L(28,3)/L(28,13); L(4m,3) and L(4m,2m−1) agree exactly until k = 2⌊p/6⌋ + 2 for every admissible p ≤ 120; and every p ≤ 120 resolves within the first p + 1',
    `windows ${w.join(', ')} · witnesses ${wit.join(', ')} · family ${famOk}/${fam} · all p ≤ 120 resolved ${allResolved}`); }

/* 3 */
{ const C = P.pxChainCounts(7), want = '2,4,36,568,14560,546492,28289184', ms = [2, 3, 4, 5, 6];
  const deg = ms.map(m => P.PX_PM[m].length - 1), top = ms.map(m => P.PX_PM[m][P.PX_PM[m].length - 1]);
  const res = ms.every(m => { const a = P.pxModD(P.PX_PM[m]), b = P.pxResidue(m); return a[0] === b[0] && a[1] === b[1]; });
  const tops = top.every((t, i) => t === (ms[i] % 2 ? 1n : -1n) * C[ms[i] - 1]);
  check(C.join() === want && deg.every((d, i) => d === 3 * ms[i] - 2) && res && tops,
    'PXP, sharpened for every order: c_m from 2s·sinh(s/2)cos(s/2)/(cosh(s/2)cos(s/2) − sinh(s/2)sin(s/2)) in exact rationals is 2, 4, 36, 568, 14560, 546492, 28289184 as the review states; the page’s numerators P_2…P_6 have degree exactly 3m − 2, residue (2m)! z^{2m−1} mod 1 − z − z² (so the denominator is exact), and top coefficient (−1)^{m−1}c_m',
    `c_m ${C.join(', ')} · degrees ${deg.join(', ')} · residues ${res} · tops ${top.join(', ')}`); }

/* 4 */
{ const h = src.slice(src.indexOf('/* ══ THE HISTORY OF UPDATES, ON ENTRY'), src.indexOf('globalThis.HCC_HISTORY=Object.freeze('));
  /* the map may grow as later research records gain laboratories (v4.446); the two this review wired must stay wired; a record may open more laboratories as they are built (v4.448: the flat universes) */
  const fm = h.match(/HCC_FEED_LABS=Object\.freeze\((\{[^}]*\})\)/); let FL = null; try { FL = fm && Function('return ' + fm[1])(); } catch { FL = null; }
  const ok = /function hccHistLabs\(v\)/.test(h) && !!FL && (FL['APEX-2026-12-08-03'] || []).join() === 'dsrule' && ['pxp', 's3gamma'].every(l => (FL['apex:review-2026-12-05'] || []).includes(l))
    && Object.values(FL).every(a => Array.isArray(a) && a.length && a.every(l => src.includes(`{id:'${l}', category:'`)))
    && /data-hhlab/.test(h) && /hccGo\(\{worldId:'s3',labId:l\}\)/.test(h) && /hccHistLabBtns\(hccHistLabs\(v\)\)/.test(h) && /hccHistLabBtns\(HCC_FEED_LABS\[id\]\)/.test(h);
  check(ok, 'the history of updates is a door: every release opens the laboratories its ledger entries name, and each research record opens the laboratory that reproduces it', `wired ${ok}`); }

/* 5 */
{ const lensPanel = /The spectrum as a certificate/.test(src) && /Спектр как сертификат/.test(src), pxPanel = /LEAN · APEX REVIEW/.test(src);
  const ledger = /\{id:'apexreview444', kind:'confirms'/.test(src), quick = fs.readFileSync(path.join(ROOT, 'scripts/run-quick-verifiers.mjs'), 'utf8').split('docs/verify-the-apex-review.mjs').length - 1 === 2;
  check(lensPanel && pxPanel && ledger && quick, 'the laboratories say it in their panels, the ledger records it, and the quick suite runs this file', `lens panel ${lensPanel} · PXP panel ${pxPanel} · ledger ${ledger} · quick ${quick}`); }

console.log(`\n${pass} passed, ${fail} failed · ${cases} deterministic cases`);
process.exit(fail ? 1 : 0);
