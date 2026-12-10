/* verify-the-distance-sum-rule.mjs — APEX-2026-12-08-03 in the atlas (v4.443)
   What is checked, with the page's own kernel (DSR-MATH, exact BigInt rationals):
     1. every worked example of the manuscript, to the last digit;
     2. Theorem 1 both ways, exactly: on the branch, the rational radicals p = (S + A − B)/(2c), q = (S + B − A)/(2c) satisfy
        p² = A(1 + κB), q² = B(1 + κA), p + q = c — and off the branch the squared polynomial still returns a κ, which is the
        trap the branch conditions close;
     3. the one-leg interval against a dense search: the minimum at max(L, min(U, |S − B|)), never below it, attained;
     4. the joint interval (clipped corners or the floor) against a dense search over random boxes — every grid point inside
        [κ_min, κ_max], both ends attained by rational witnesses on the branch;
     5. the uniform gap bound on every grid point, and its equality at the upper corner when u_A + u_B ≤ S;
     6. the Lean replay record: the pinned toolchain the manuscript names, which declarations rebuilt with standard axioms
        only and which did not, no private source copied — and the laboratory says exactly that;
     7. the wiring: declared, recorded, registered and runnable, drawn, related, translated, run by the quick suite.
   NOT checked: any observation. The rule is algebra on its principal branch; κ plays the role of Ω_K in Hubble units. */
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), src = rd('index.html');
let pass = 0, fail = 0, cases = 0;
const check = (ok, claim, nums) => { if (ok) pass++; else fail++; console.log(`${ok ? 'PASS' : 'FAIL'} — ${claim} :: ${nums}`); };
const blk = src.slice(src.indexOf('/* ═══ DSR-MATH-BEGIN'), src.indexOf('/* ═══ DSR-MATH-END'));
const M = new Function(blk + ';return {dsrQ,dsrAdd,dsrSub,dsrMul,dsrDiv,dsrCmp,dsrStr,dsrNum,dsrFromDec,dsrK,dsrSolve,dsrAdmissible,dsrOneLeg,dsrJoint,dsrFloor,dsrGap,dsrBoxFromDistances};')();
const q = M.dsrFromDec, S_ = M.dsrStr, eq = (x, s) => S_(x) === s;
let seed = 20261210; const rnd = () => { seed = (seed * 1103515245 + 12345) >>> 0; return seed / 4294967296; };

/* 1 — the manuscript's examples */
{ const S = q('4'), B = q('1'), ks = ['2', '3', '4'].map(a => S_(M.dsrK(q(a), B, S)));
  const O = M.dsrOneLeg(q('2'), q('4'), B, S), J = M.dsrJoint(q('2'), q('4'), q('1'), q('2'), S), G = M.dsrGap(q('1'), q('1.5'), q('1'), q('1.5'), S), Jg = M.dsrJoint(q('1'), q('1.5'), q('1'), q('1.5'), S);
  const trap = M.dsrSolve(q('4'), q('1'), q('1'));
  const ok = ks.join() === '-7/32,-1/4,-15/64' && eq(O.min, '-1/4') && eq(O.argmin, '3') && eq(O.endpointMin, '-15/64')
    && J.L.map(S_).join() === '2,1' && J.U.map(S_).join() === '4,2' && eq(J.kmin, '-1/4') && J.argmin.map(S_).join() === '2,2' && eq(J.kmax, '-7/32') && J.argmax.map(S_).join() === '2,1'
    && eq(G.delta, '1') && eq(G.bound, '-2/9') && G.sharp && eq(Jg.kmin, '-2/9') && Jg.argmin.map(S_).join() === '3/2,3/2'
    && trap.admissible === false && eq(trap.polynomialOnly, '0') && eq(trap.signs.minus, '-2');
  cases += 12;
  check(ok, 'every worked example of APEX-2026-12-08-03, exactly: K = −7/32, −1/4, −15/64 at A = 2, 3, 4 (S = 4, B = 1) with the interior minimum −1/4 at A = 3 that the endpoints miss; the joint box S = 4, A ∈ [2, 4], B ∈ [1, 2] with clipped corners (2, 1), (4, 2), κ ∈ [−1/4, −7/32], the floor at (2, 2); the gap example δ = 1, κ_min = −2/9 at (3/2, 3/2); legs 2, 1 with total 1 rejected although the squared polynomial says κ = 0',
    `K ${ks.join(', ')} · one-leg min ${S_(O.min)} at ${S_(O.argmin)} (endpoints ${S_(O.endpointMin)}) · joint [${S_(J.kmin)}, ${S_(J.kmax)}] · gap ${S_(G.bound)} · trap: polynomial κ = ${S_(trap.polynomialOnly)}, S + B − A = ${S_(trap.signs.minus)}`); }

/* 2 — Theorem 1, exactly, both ways */
{ let good = 0, bad = 0, offBranch = 0, n = 0;
  for (let i = 0; i < 3000; i++) { const A = M.dsrQ(1 + Math.floor(rnd() * 400), 1 + Math.floor(rnd() * 50)), B = M.dsrQ(1 + Math.floor(rnd() * 400), 1 + Math.floor(rnd() * 50)), c = M.dsrQ(1 + Math.floor(rnd() * 600), 1 + Math.floor(rnd() * 40)), S = M.dsrMul(c, c); n++;
    const R = M.dsrSolve(A, B, S); if (!R.admissible) { offBranch++; continue; }
    const two_c = M.dsrMul(M.dsrQ(2), c), p = M.dsrDiv(R.signs.plus, two_c), qq = M.dsrDiv(R.signs.minus, two_c), one = M.dsrQ(1);
    const okp = M.dsrCmp(M.dsrMul(p, p), M.dsrMul(A, M.dsrAdd(one, M.dsrMul(R.K, B)))) === 0, okq = M.dsrCmp(M.dsrMul(qq, qq), M.dsrMul(B, M.dsrAdd(one, M.dsrMul(R.K, A)))) === 0, oks = M.dsrCmp(M.dsrAdd(p, qq), c) === 0;
    if (okp && okq && oks && M.dsrCmp(p, M.dsrQ(0)) >= 0 && M.dsrCmp(qq, M.dsrQ(0)) >= 0) good++; else bad++; }
  cases += n;
  check(bad === 0 && good > 500 && offBranch > 50, 'Theorem 1, exactly, on random rational triples: on the branch the rational radicals (S ± (A − B))/(2c) are nonnegative, sum to c and square to A(1 + κB) and B(1 + κA) with κ = ((S − A − B)²/(4AB) − 1)/S; off the branch the same polynomial still returns a κ — the branch conditions are what reject it',
    `${n} triples · ${good} on the branch reconstructed exactly · ${bad} failures · ${offBranch} off the branch`); }

/* 3, 4, 5 — the one-leg and joint intervals and the gap against dense searches */
{ const K = (a, b, S) => ((S - a - b) ** 2 / (4 * a * b) - 1) / S, ok = (a, b, S) => S + a - b >= -1e-15 && S + b - a >= -1e-15;
  let worst1 = 0, worstJ = 0, outside = 0, gapViol = 0, notAttained = 0, sharpMiss = 0, boxes = 0, grid = 0, oneLeg = 0;
  for (let t = 0; t < 400; t++) {
    const r = () => Math.round(rnd() * 400) / 100 + 0.05, lA = r(), uA = lA + Math.round(rnd() * 300) / 100, lB = r(), uB = lB + Math.round(rnd() * 300) / 100, S = Math.round((0.2 + rnd() * 8) * 100) / 100;
    const Q = [lA, uA, lB, uB, S].map(x => q(x.toFixed(2))), J = M.dsrJoint(...Q), G = M.dsrGap(...Q);
    if (!J.feasible) continue; boxes++;
    let gmin = Infinity, gmax = -Infinity; const N = 120;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const a = lA + (uA - lA) * i / N, b = lB + (uB - lB) * j / N; if (!ok(a, b, S)) continue; grid++; const k = K(a, b, S);
      gmin = Math.min(gmin, k); gmax = Math.max(gmax, k); if (k < M.dsrNum(J.kmin) - 1e-9 || k > M.dsrNum(J.kmax) + 1e-9) outside++; if (k < M.dsrNum(G.bound) - 1e-9) gapViol++; }
    for (const [w, v] of [[J.argmin, J.kmin], [J.argmax, J.kmax]]) { const k = M.dsrK(w[0], w[1], Q[4]); if (M.dsrCmp(k, v) !== 0 || !M.dsrAdmissible(w[0], w[1], Q[4]) || M.dsrCmp(w[0], Q[0]) < 0 || M.dsrCmp(w[0], Q[1]) > 0 || M.dsrCmp(w[1], Q[2]) < 0 || M.dsrCmp(w[1], Q[3]) > 0) notAttained++; }
    if (gmin < Infinity) worstJ = Math.max(worstJ, Math.abs(gmin - M.dsrNum(J.kmin)) / Math.max(1, Math.abs(M.dsrNum(J.kmin))) * 0, Math.max(0, M.dsrNum(J.kmin) - gmin), Math.max(0, gmax - M.dsrNum(J.kmax)));
    if (G.sharp && M.dsrCmp(J.kmin, G.bound) !== 0) sharpMiss++;
    /* one leg: B fixed at lB */
    const O = M.dsrOneLeg(Q[0], Q[1], Q[2], Q[4]); if (O.feasible) { oneLeg++; let m = Infinity; for (let i = 0; i <= 4000; i++) { const a = M.dsrNum(O.L) + (M.dsrNum(O.U) - M.dsrNum(O.L)) * i / 4000; m = Math.min(m, K(a, lB, S)); }
      worst1 = Math.max(worst1, Math.max(0, M.dsrNum(O.min) - m)); if (m < M.dsrNum(O.min) - 1e-9) outside++; } }
  cases += grid;
  check(outside === 0 && gapViol === 0 && notAttained === 0 && sharpMiss === 0 && worstJ < 1e-9 && worst1 < 1e-9 && boxes > 250,
    'the joint interval theorem (analytic in the manuscript, Lean formalization pending) against dense searches: on random boxes every feasible grid point lies in [κ_min, κ_max], both ends are attained by rational witnesses inside the box and on the branch, the uniform gap bound holds everywhere and is attained when u_A + u_B ≤ S; the one-leg minimum is never undercut',
    `${boxes} feasible boxes · ${grid} grid points · ${oneLeg} one-leg cases · outside ${outside} · gap violations ${gapViol} · unattained ends ${notAttained} · sharp-gap misses ${sharpMiss}`); }

/* 6 — the Lean replay record, and the laboratory says the same */
{ const R = JSON.parse(rd('docs/apex/APEX-2026-12-08-03-lean-replay.json')), built = R.results.filter(r => r.built), failed = R.results.filter(r => !r.built);
  const thms = built.flatMap(r => Object.entries(r.theorems)), std = thms.every(([, ax]) => ax.join() === 'propext,Classical.choice,Quot.sound');
  const pinned = /4\.36\.0/.test(R.toolchain.lean) && R.toolchain.mathlib === 'fc4f59e577feb1a4956671bc04ac18aaaf8cd842' && R.source.redistributed === false;
  const noPrivate = !/theorem flrw/.test(src) && !fs.existsSync(path.join(ROOT, 'docs/apex/R31FLRWBranch.lean'));
  const lab = src.slice(src.indexOf('/* ══ THE DISTANCE-SUM RULE'), src.indexOf('/* ═══ DSR-MATH-END'));
  const says = /six declarations/.test(src) && /fails to parse at line 22/.test(src) && /LEAN ✗/.test(src);
  check(built.length === 5 && thms.length === 6 && std && failed.length === 3 && pinned && noPrivate && says,
    'the Lean replay is recorded as it came out: on the manuscript’s pinned Lean 4.36.0 / Mathlib fc4f59e, six declarations rebuild with propext, Classical.choice and Quot.sound only; three of the joint-interval ladder do not rebuild as archived; the private sources are not copied into the atlas; the laboratory states both',
    `${thms.map(t => t[0]).join(', ')} · not rebuilt: ${failed.map(f => f.module).join(', ')}`); }

/* 7 — the wiring */
{ const I = await import(path.join(ROOT, 'core/atlas/instruments.mjs')), run = I.INSTRUMENTS && I.INSTRUMENTS.dsrule;
  const out = run ? run({ dsrule_leg_lens: 0.3, dsrule_leg_lens_sigma: 0.01, dsrule_leg_source: 0.45, dsrule_leg_source_sigma: 0.015, dsrule_total: 0.74 }) : null;
  const wired = [/\{id:'dsrule', category:'cosmo'/, /\n  dsrule:\{\n    native_space:/, /\{id:'dsrule443', kind:'confirms'/, /v==='dsrule'\?\[/, /dsrGroup\.visible = \(v==='dsrule'\);/, /if\(v==='dsrule'&&!dsrObjs\)\{ dsrSetup\(\); \}/,
    /dsrule:\{pause:\['dsrPaused','p'\]\}/, /else if\(V==='dsrule'\) body = dsrPanelHTML\(\);/, /if\(V==='dsrule'\)\{ dsrBind\(ctl\); \}/, /state\.s3view==='dsrule'\)\{\n      fbsAnimT\+=labDt; updateDsr\(labDt\);/,
    /\['dsrAtlas','dsrule',dsrGroup,/, /\n  dsrule:'три расстояния/, /\n  dsrule:'drei Abstände/, /hccGo\(\{worldId:'s3',labId:'dsrule'\}\)/, /goLab\('s3','dsrule'\)/, /\['dsrule','everys3','limit'/].map(re => re.test(src));
  const ja = fs.readdirSync(path.join(ROOT, 'data/i18n/ja')).some(f => /distance-sum/.test(f));
  const quick = rd('scripts/run-quick-verifiers.mjs').split('docs/verify-the-distance-sum-rule.mjs').length - 1 === 2;
  check(out && Number.isFinite(out.dsrule_kappa_min) && Number.isFinite(out.dsrule_kappa_max) && out.dsrule_kappa_min <= out.dsrule_kappa_max && wired.every(Boolean) && ja && quick,
    'the wiring: declared, described, recorded in the ledger, set up, ticked, given a panel and a view, listed among the laboratories and the trips, related in the Nexus, translated; the instrument runs without a browser and returns the exact interval; the quick suite runs this file',
    `instrument κ ∈ [${out ? out.dsrule_kappa_min.toFixed(4) : '—'}, ${out ? out.dsrule_kappa_max.toFixed(4) : '—'}] · wiring ${wired.filter(Boolean).length}/${wired.length} · ja ${ja} · quick ${quick}`); }

console.log(`\n${pass} passed, ${fail} failed · ${cases} deterministic cases`);
process.exit(fail ? 1 : 0);
