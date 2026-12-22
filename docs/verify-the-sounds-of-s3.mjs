/* verify-the-sounds-of-s3.mjs — the spectra of S³ and of the Berger spheres in the atlas (v4.446)
   What is checked, with the page's own kernel (S3S-MATH):
     1. the scalar levels against an independent count: the dimension of the harmonic homogeneous polynomials of degree k on
        R⁴, C(k+3,3) − C(k+1,3), is (k+1)², and the Casimir of SU(2)×SU(2) on (k/2, k/2) gives k(k+2), for k ≤ 200;
     2. the Dirac frame spectrum as dirac_spectrum and dirac_degeneracy state it — i(k+2) × k(k+1), −ik × (k+1)(k+2), total
        2(k+1)² — and its translation to the physical spectrum ±(n + 3/2) with (n+1)(n+2) states of each sign, which is the
        Camporesi–Higuchi count 2·C(n+2, n) for S³;
     3. the Maxwell curl spectrum as maxwell_spectrum states it — kernel (k+1)², k × (k−1)(k+1), −(k+2) × (k+1)(k+3), total
        3(k+1)² — and the photons ω = n + 1 with 2n(n+2) states, which the two branches of the curl supply between them;
     4. the Berger levels: on H_{k−j,j}, k(k+2) + (t⁻² − 1)(k − 2j)², each of dimension k + 1, regrouped by |k − 2j| into
        ⌊k/2⌋ + 1 levels whose multiplicities sum to (k+1)² for every t, the round sphere recovered at t = 1, and the order of
        the split levels reversed between t < 1 and t > 1; checked independently against the vertical Laplacian
        −Δ_t = −Δ_round + (t⁻² − 1)(−X²) with −X² = (p − q)² on H_{p,q};
     5. Weyl's law N(λ) ~ λ^{3/2}/3 for the unit S³ (vol = 2π²), the relative error of the staircase below 3.5/√λ;
     5b. the W060 capacity and Fock counts against independent counts: N_ε by enumerating (p, q), equal to M(M+1)(2M+1)/6 at
        t = 1, non-decreasing in t ≤ 1, inside P² ≤ N_ε ≤ M(M+1)(2M+1)/6, exactly P² once t⁻² − 1 > (R/ε)², and the package's
        own numbers at R/ε = 100 (338350, 33122 at t = 0.1, 2500); the Fock counts by an independent recursion, F(4) = 61 and
        F(6) = 660, F⁴ ≤ 61ⁿ, F⁶ ≤ 660ⁿ and the Dirac F⁴ ≤ 61ⁿ to n = 60 with equality only where the theorems say, and the
        optimal constants κ(D) of the class with D k² modes at frequency k, attained where the manuscript says, for D ≤ 12;
     6. the source record: the public FBS3R archive commit, the file hashes, every theorem the laboratory names listed in the
        archive's own axiom report with the standard axioms only — and no Lean source copied into this repository;
     7. the wiring: declared, recorded, registered and runnable, drawn, related, translated, run by the quick suite.
   NOT checked: the identification of the frame operators with the spin-geometric Dirac operator and with ∗d (not formalised
   in the library), and any claim that space is a three-sphere. */
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), src = rd('index.html');
let pass = 0, fail = 0, cases = 0;
const check = (ok, claim, nums) => { if (ok) pass++; else fail++; console.log(`${ok ? 'PASS' : 'FAIL'} — ${claim} :: ${nums}`); };
const blk = src.slice(src.indexOf('/* ═══ S3S-MATH-BEGIN'), src.indexOf('/* ═══ S3S-MATH-END'));
const M = new Function(blk + ';return {s3sScalar,s3sDirac,s3sMaxwell,s3sD0,s3sCurl,s3sBergerLevels,s3sWeyl};')();
const C = (n, r) => { if (r < 0 || r > n) return 0n; let x = 1n; for (let i = 0n; i < BigInt(r); i++) x = x * (BigInt(n) - i) / (i + 1n); return x; };

/* 1 — scalar levels */
{ let bad = 0, n = 0;
  for (let k = 0; k <= 200; k++) { const S = M.s3sScalar(k), harm = C(k + 3, 3) - C(k + 1, 3), j = k / 2, cas = 4 * j * (j + 1); n++;
    if (BigInt(S.mult) !== harm || S.lam !== cas || S.mult !== (2 * j + 1) ** 2) bad++; }
  cases += n;
  check(bad === 0, 'scalar_spectrum_S3 as drawn: the level k carries the harmonic polynomials of degree k on R⁴, C(k+3,3) − C(k+1,3) = (k+1)², with −Δ = 4j(j+1) = k(k+2) on the SU(2)×SU(2) representation (k/2, k/2)',
    `${n} levels · k = 0…5: ${[0, 1, 2, 3, 4, 5].map(k => `${M.s3sScalar(k).lam}×${M.s3sScalar(k).mult}`).join(', ')} · mismatches ${bad}`); }

/* 2 — Dirac */
{ let bad = 0, n = 0;
  for (let k = 0; k <= 200; k++) { const D = M.s3sD0(k); n++;
    if (D.up.im !== k + 2 || D.up.mult !== k * (k + 1) || D.down.im !== -k || D.down.mult !== (k + 1) * (k + 2) || D.up.mult + D.down.mult !== D.total || D.total !== 2 * (k + 1) ** 2) bad++;
    /* dirac_degeneracy: −i n at level n and i(n+3) at level n + 1 each carry (n+1)(n+2); D = i·D0 + 3/2 sends them to ±(n + 3/2) */
    const up = M.s3sD0(k + 1).up, down = D.down, P = M.s3sDirac(k);
    if (up.mult !== P.mult || down.mult !== P.mult || -up.im + 1.5 !== -P.lam || -down.im + 1.5 !== P.lam) bad++;
    if (Number(2n * C(k + 2, k)) !== P.mult) bad++; }
  cases += n;
  check(bad === 0, 'dirac_spectrum and dirac_degeneracy as drawn: at level k the frame operator has i(k+2) × k(k+1) and −ik × (k+1)(k+2), 2(k+1)² in all; pairing −in at level n with i(n+3) at level n + 1 gives the physical ±(n + 3/2) with (n+1)(n+2) states each, the Camporesi–Higuchi 2·C(n+2, n)',
    `${n} levels · |D| = ${[0, 1, 2, 3].map(k => `${M.s3sDirac(k).lam}×${M.s3sDirac(k).mult}`).join(', ')} · mismatches ${bad}`); }

/* 3 — Maxwell */
{ let bad = 0, n = 0;
  for (let k = 1; k <= 200; k++) { const R = M.s3sCurl(k); n++;
    if (R.kernel !== (k + 1) ** 2 || R.plus.lam !== k || R.plus.mult !== (k - 1) * (k + 1) || R.minus.lam !== -(k + 2) || R.minus.mult !== (k + 1) * (k + 3) || R.kernel + R.plus.mult + R.minus.mult !== R.total || R.total !== 3 * (k + 1) ** 2) bad++;
    /* photons of frequency n + 1: the positive branch at level n + 1 and the negative branch at level n − 1 */
    const ph = M.s3sMaxwell(k), a = M.s3sCurl(k + 1).plus, b = k - 1 >= 0 ? M.s3sCurl(k - 1).minus : { lam: 0, mult: 0 };
    if (a.lam !== ph.omega || -b.lam !== ph.omega || a.mult + b.mult !== ph.mult || ph.mult !== 2 * k * (k + 2)) bad++; }
  cases += n;
  check(bad === 0, 'maxwell_spectrum as drawn: curl at level k has the (k+1)² gradients in its kernel, k × (k−1)(k+1) and −(k+2) × (k+1)(k+3), 3(k+1)² in all; the photons of frequency n + 1 are the two branches together, 2n(n+2) states',
    `${n} levels · ω = ${[1, 2, 3, 4].map(k => `${M.s3sMaxwell(k).omega}×${M.s3sMaxwell(k).mult}`).join(', ')} · mismatches ${bad}`); }

/* 4 — Berger */
{ let bad = 0, n = 0, order = 0;
  for (let k = 0; k <= 60; k++) for (const t of [0.3, 0.5, 0.8, 1, 1.25, 2, 2.5]) { const L = M.s3sBergerLevels(k, t); n++;
    if (L.length !== Math.floor(k / 2) + 1 || L.reduce((s, x) => s + x.mult, 0) !== (k + 1) ** 2) bad++;
    /* independent: every (p, q) with p + q = k, eigenvalue −Δ_round + (t⁻² − 1)(p − q)², dimension k + 1 each */
    const byD = new Map(); for (let q = 0; q <= k; q++) { const d = Math.abs(k - 2 * q), lam = k * (k + 2) + (1 / (t * t) - 1) * d * d; const e = byD.get(d) || { lam, mult: 0 }; e.mult += k + 1; byD.set(d, e); }
    for (const x of L) { const e = byD.get(x.d); if (!e || Math.abs(e.lam - x.lam) > 1e-9 * (1 + e.lam) || e.mult !== x.mult) bad++; }
    if (t === 1 && L.some(x => x.lam !== k * (k + 2))) bad++;
    if (k >= 2 && t !== 1) { const s = L.map(x => x.lam), up = s.every((v, i) => i === 0 || v > s[i - 1]), dn = s.every((v, i) => i === 0 || v < s[i - 1]); if (!(t < 1 ? up : dn)) bad++; else order++; } }
  cases += n;
  const k2 = M.s3sBergerLevels(2, 0.5).map(x => `${x.lam}×${x.mult}`).join(' + ');
  check(bad === 0, 'berger_eigen and berger_multiplicity as drawn: on H_{k−j,j} the squashed Laplacian is k(k+2) + (t⁻² − 1)(k − 2j)² with k + 1 states, grouped by |k − 2j| into ⌊k/2⌋ + 1 levels that keep (k+1)² states for every t, the round sphere at t = 1, the split levels rising with |k − 2j| when the fibres shrink and falling when they grow',
    `${n} (k, t) cases, ${order} ordered splits · t = 1/2, k = 2: ${k2} · mismatches ${bad}`); }

/* 5 — Weyl */
{ const pts = [100, 1e3, 1e4, 1e5, 1e6].map(L => { const W = M.s3sWeyl(L); return { L, r: W.count / W.weyl - 1 }; });
  const scale = pts.every(p => Math.abs(p.r) * Math.sqrt(p.L) < 3.5), small = Math.abs(pts[pts.length - 1].r) < 0.002;
  const vol = 2 * Math.PI ** 2, coeff = vol / (6 * Math.PI ** 2);
  cases += pts.length;
  check(small && scale && Math.abs(coeff - 1 / 3) < 1e-15, 'Weyl’s law for the unit S³: N(λ) ~ vol(S³) λ^{3/2}/(6π²) = λ^{3/2}/3, the staircase oscillating about it with a relative error below 3.5/√λ and under 0.2 % at λ = 10⁶',
    pts.map(p => `λ = ${p.L}: ${(p.r * 100).toFixed(3)} %`).join(' · ')); }

/* 5b — capacity and Fock counts (W060) */
{ const C = new Function(blk + ';return {s3sCapacity,s3sCapRound,s3sCapBase,s3sFock,s3sFockModes};')();
  /* independent capacity: every (p, q) with p + q = k contributes k + 1 modes if k(k+2) + (t⁻² − 1)(p − q)² ≤ X² */
  const cap = (X, t) => { const s = 1 / (t * t) - 1; let n = 0; for (let k = 0; k <= 4 * X + 4; k++) for (let p = 0; p <= k; p++) { const d = 2 * p - k; if (k * (k + 2) + s * d * d <= X * X * (1 + 1e-12)) n += k + 1; } return n; };
  let bad = 0, n = 0;
  for (let X = 1.5; X <= 24; X += 0.71) { const R = C.s3sCapRound(X), B = C.s3sCapBase(X); let prev = -1;
    for (let t = 0.02; t <= 1 + 1e-9; t += 0.02) { const N = C.s3sCapacity(X, t); n++; if (N !== cap(X, t) || N < prev || N < B || N > R) bad++; if (1 / (t * t) - 1 > X * X && N !== B) bad++; prev = N; }
    if (C.s3sCapacity(X, 1) !== R) bad++; }
  const pkg = [C.s3sCapRound(100), C.s3sCapacity(100, 0.1), C.s3sCapacity(100, 0.999 / Math.sqrt(10001)), C.s3sCapBase(100)];
  /* independent Fock count: F(n) = number of occupation vectors with Σ ω·n_ω ≤ n, by the recursion over frequencies */
  const fockRef = (modes, N, fer) => { let c = [1n, ...Array(N).fill(0n)]; for (const [w, m] of modes) { if (w > N) continue; const nc = Array(N + 1).fill(0n);
      /* m identical modes at frequency w: bosons choose a multiset, C(j + m − 1, j) ways to put j quanta; fermions C(m, j) */
      const ways = j => { let x = 1n; for (let i = 0n; i < BigInt(j); i++) x = x * (fer ? BigInt(m) - i : BigInt(m) + i) / (i + 1n); return x; };
      for (let e = 0; e <= N; e++) if (c[e]) for (let j = 0; e + j * w <= N && (!fer || j <= m); j++) nc[e + j * w] += c[e] * ways(j); c = nc; }
    const F = []; let s = 0n; for (const x of c) { s += x; F.push(s); } return F; };
  const N = 60, sc = C.s3sFock(C.s3sFockModes('scalar', N), N, false), mx = C.s3sFock(C.s3sFockModes('maxwell', N), N, false), dr = C.s3sFock(C.s3sFockModes('dirac', N), N, true);
  const same = sc.join() === fockRef(C.s3sFockModes('scalar', N), N, false).join() && mx.join() === fockRef(C.s3sFockModes('maxwell', N), N, false).join() && dr.join() === fockRef(C.s3sFockModes('dirac', N), N, true).join();
  const eqS = [], eqM = []; let bnd = 0;
  for (let k = 0; k <= N; k++) { const K = BigInt(k); if (sc[k] ** 4n > 61n ** K || mx[k] ** 6n > 660n ** K || dr[k] ** 4n > 61n ** K) bnd++; if (sc[k] ** 4n === 61n ** K) eqS.push(k); if (mx[k] ** 6n === 660n ** K) eqM.push(k); }
  const peak = (F) => { let b = 0, at = 0; for (let k = 1; k < F.length; k++) { const r = Math.log(Number(F[k])) / k; if (r > b) { b = r; at = k; } } return [at, b]; };
  const [pS, vS] = peak(sc), [pM, vM] = peak(mx);
  /* κ(D) for the class with D k² modes at frequency k: ln F(2)/2 = ½ ln(1 + 5D + D(D+1)/2) for 2 ≤ D ≤ 7, ln(D+1) = ln F(1) from D = 7 on */
  let kap = 0; for (let D = 1; D <= 12; D++) { const F = C.s3sFock(Array.from({ length: 30 }, (_, i) => [i + 1, D * (i + 1) ** 2]), 30, false), [at, v] = peak(F);
    const want = D === 1 ? Math.log(61) / 4 : D <= 7 ? 0.5 * Math.log(1 + 5 * D + D * (D + 1) / 2) : Math.log(D + 1);
    if (Math.abs(v - want) > 1e-12 || (D === 1 ? at !== 4 : D < 7 ? at !== 2 : D > 7 ? at !== 1 : !(at === 1 || at === 2))) kap++; }
  cases += n + 3 * (N + 1) + 12;
  check(bad === 0 && pkg.join() === '338350,33122,2500,2500' && same && bnd === 0 && eqS.join() === '0,4' && eqM.join() === '0,6' && pS === 4 && pM === 6 && Math.abs(vS - Math.log(61) / 4) < 1e-14 && kap === 0,
    'the W060 counts as drawn: the capacity N_ε equals an independent count over H_{p,q}, is M(M+1)(2M+1)/6 at t = 1, never falls as t grows to 1, stays inside P² ≤ N_ε ≤ M(M+1)(2M+1)/6 and is exactly P² once the fibre is below the grain — the package’s 338350, 33122 and 2500 at R/ε = 100; the Fock counts equal an independent recursion, F⁴ ≤ 61ⁿ (equality only at n = 4), F⁶ ≤ 660ⁿ for light (only at n = 6) and the Dirac F⁴ ≤ 61ⁿ hold to n = 60, ln F(n)/n peaks at ln 61/4, and κ(D) is attained as the manuscript says for D ≤ 12',
    `${n} (R/ε, t) cases · R/ε = 100: ${pkg.join(', ')} · F = ${sc.slice(0, 7).join(', ')} · light ${mx.slice(0, 7).join(', ')} · peaks n = ${pS} (${vS.toFixed(4)}), ${pM} (${vM.toFixed(4)}) · κ failures ${kap}`); }

/* 5b — the sub-extensive bound added in v4.447 (APEX.S3.SubExt.fock_le_three_quarter) */
{ const B = src.slice(src.indexOf('/* ═══ S3S-MATH-BEGIN'), src.indexOf('/* ═══ S3S-MATH-END')), S = new Function(B + ';return {s3sFock,s3sFockModes,s3sSubExt};')(), N = 60, F = S.s3sFock(S.s3sFockModes('scalar', N), N, false); let bad = 0, cross = 0;
  for (let n = 1; n <= N; n++) { const own = 4 / 3 * (Math.PI ** 4 / 15) ** 0.25 * n ** 0.75; if (Math.abs(own - S.s3sSubExt(n)) > 1e-12 || Math.log(Number(F[n])) > own) bad++; if (!cross && own < n * Math.log(61) / 4) cross = n; }
  const R9 = JSON.parse(rd('docs/apex/APEX-clock-calendar-beam-sources.json')).theorems.filter(t => t.laboratory === 's3spec'), std9 = R9.length === 2 && R9.every(t => t.axioms.join() === 'propext,Classical.choice,Quot.sound');
  cases += N; check(bad === 0 && cross === 19 && std9 && /From n = 19 on/.test(src), 'the sub-extensive bound: ln F(n) ≤ (4/3)(π⁴/15)^{1/4} n^{3/4} holds for the exact scalar Fock counts up to n = 60 and lies below the sharp linear bound from n = 19 on, as the laboratory says', `failures ${bad} · crosses at n = ${cross} · ln F(60) = ${Math.log(Number(F[60])).toFixed(3)} ≤ ${S.s3sSubExt(60).toFixed(3)}`); }
/* 5d — the two constants added to the same package on 16 December 2026 (public archive da3c7fc): the Dirac field with Pauli's rule, F³ ≤ 9ⁿ, and light with the Dirac
   field, F⁸ ≤ 422ⁿ, the energy counted in ħc/2R. The page's counts are compared with a count made here in another way: every filling of the first shells written out, and the two
   fields combined by convolution of their exact spectra. The theorems themselves are the archive's; this is their arithmetic up to n = 60. */
{ const B = src.slice(src.indexOf('/* ═══ S3S-MATH-BEGIN'), src.indexOf('/* ═══ S3S-MATH-END')), S = new Function(B + ';return {s3sFock,s3sFockModes};')(), N = 60;
  const D = S.s3sFock(S.s3sFockModes('dirac', N), N, true), Q = S.s3sFock(S.s3sFockModes('qed', N), N, false), M = S.s3sFock(S.s3sFockModes('maxwell', N / 2), N / 2, false), exact = F => F.map((v, i) => i ? v - F[i - 1] : v);
  const d = exact(D), m = exact(M), conv = Array(N + 1).fill(0n); for (let e = 0; e <= N; e++) for (let l = 0; 2 * l <= e; l++) conv[e] += m[l] * d[e - 2 * l]; let run = 0n, differ = 0; const eq3 = [], eq8 = []; let over = 0;
  for (let n = 0; n <= N; n++) { run += conv[n]; if (run !== Q[n]) differ++; const K = BigInt(n); if (D[n] ** 3n > 9n ** K || Q[n] ** 8n > 422n ** K) over++; if (n && D[n] ** 3n === 9n ** K) eq3.push(n); if (n && Q[n] ** 8n === 422n ** K) eq8.push(n); }
  /* written out: the Dirac levels 3 (8 states), 5 (24), 7 (48) hold 0, 1, 2 … electrons each */
  const pick = (a, b) => { let x = 1; for (let i = 0; i < b; i++) x = x * (a - i) / (i + 1); return Math.round(x); }; let hand = 0; for (let a = 0; 3 * a <= 9; a++) for (let b = 0; 3 * a + 5 * b <= 9; b++) for (let c = 0; 3 * a + 5 * b + 7 * c <= 9; c++) hand += pick(8, a) * pick(24, b) * pick(48, c); hand += 80;   /* one electron in the level 9 */
  const top = [Math.log(9) / (3 * Math.PI), Math.log(422) / (8 * Math.PI)], page = /const S3S_FOCK=\[([^\]]*)\]/.exec(src)[1], rows = [...page.matchAll(/u:([\d.]+),p:(\d+),q:(\d+)/g)].map(r => r.slice(1).map(Number)), sup = s3 => [...String(s3)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
  const table = rows.length === 4 && rows.map(r => r.join()).join(' ') === '1,4,61 1,6,660 0.5,3,9 0.5,8,422', J = JSON.parse(rd('docs/apex/flat-universe-sources.json')), mine = J.theorems.filter(t => t.laboratory === 's3spec'), replay = J.replay.exitCode === 0 && J.replay.sorry === false && J.replay.axiomReports === 48 && mine.length === 11 && mine.every(t => t.axioms.every(a => ['propext', 'Classical.choice', 'Quot.sound'].includes(a)));
  cases += 4 * N; check(!differ && !over && eq3.join() === '3' && eq8.join() === '8' && D[3] === 9n && Q[8] === 422n && D[9] === BigInt(hand) && Math.abs(top[0] - 0.2331) < 1e-4 && Math.abs(top[1] - 0.2405) < 1e-4 && table && replay && /no charge, no interaction, no gravity/.test(src),
    'dirac_sharp and qed_sharp as drawn: F(n)³ ≤ 9ⁿ for the Dirac field with Pauli’s rule and F(n)⁸ ≤ 422ⁿ for light with it, for every n ≤ 60, equality only at n = 3 and n = 8; the combined count is the convolution of the two; the chart and its table use these four pairs; the kernel replay of 22 December 2026 is on record', `F_D(3) = ${D[3]}, F_D(9) = ${D[9]} = ${hand} by hand, F(8) = ${Q[8]} · equality at ${eq3} and ${eq8} · violations ${over}, differences ${differ} · shares ${top.map(v => v.toFixed(4)).join(', ')} · table ${table} · replay ${replay}`); }

/* 6 — the source record */
{ const R = JSON.parse(rd('docs/apex/APEX-S3-spectra-and-Kasner-sources.json'));
  const need = ['APEX.S3.SpectrumS3.scalar_spectrum_S3', 'APEX.S3.SpectrumS3.conformal_frequency', 'APEX.S3.Dirac.dirac_spectrum', 'APEX.S3.Dirac.dirac_degeneracy', 'APEX.S3.Maxwell.maxwell_spectrum', 'APEX.S3.Berger.berger_eigen', 'APEX.S3.Berger.berger_multiplicity'];
  const thm = new Map(R.theorems.map(t => [t.name, t])), std = need.every(n => thm.has(n) && thm.get(n).axioms.join() === 'propext,Classical.choice,Quot.sound');
  const files = ['APEX/Lean/APEX/S3/SpectrumS3.lean', 'APEX/Lean/APEX/S3/DiracS3.lean', 'APEX/Lean/APEX/S3/MaxwellS3.lean', 'APEX/Lean/APEX/S3/Berger.lean'].every(f => R.files.some(x => x.path === f && /^[0-9a-f]{64}$/.test(x.sha256)));
  const pinned = R.archive.commit === '1685ab6efcf8c6b388de09e5df3d948e9f1bcdc9' && R.archive.public === true && R.redistributed === false;
  const w060 = ['cap_round', 'cap_antitone', 'cap_collapse', 'cap_sandwich', 'fock_sharp', 'fock_four', 'maxwell_sharp', 'maxwell_six', 'dirac_bound'], okAx = a => a.length && a.every(x => ['propext', 'Classical.choice', 'Quot.sound'].includes(x));
  const replay = w060.every(n => R.w060_replay.results.some(r => r.name.endsWith('.' + n) && okAx(r.axioms))) && /4\.36\.0/.test(R.w060_replay.toolchain)
    && R.files.some(x => x.path.endsWith('BergerCapacity.lean') && x.sha256 === 'a3d4e0a1f6e7f05066f27c8764300b7623c3980669eb5a46d1c52463c4557484');
  const noCopy = !fs.readdirSync(path.join(ROOT, 'docs/apex')).some(f => /\.lean$/.test(f)) && !/theorem scalar_spectrum_S3/.test(src);
  const lab = src.slice(src.indexOf('/* ══ THE SOUNDS OF S³'), src.indexOf('/* ══ TOWARD THE SINGULARITY'));
  const names = need.map(n => n.split('.').pop()).filter(n => n !== 'conformal_frequency' && n !== 'dirac_degeneracy').every(n => lab.includes(n)) && /not formalised/.test(lab);
  check(std && files && pinned && noCopy && names && replay, 'the source record: the public FBS3R archive at commit 1685ab6, the Lean files by hash, all seven spectral theorems in the archive’s axiom report with propext, Classical.choice and Quot.sound only, the nine W060 theorems the laboratory names replayed on Lean 4.36.0 with no other axioms (the Berger file’s hash as its README states it); no Lean source copied here; the laboratory names them and says what is not formalised',
    `${need.length} + ${w060.length} theorems · commit ${R.archive.commit.slice(0, 7)} · ${R.files.length} files hashed · replay ${R.w060_replay.results.length} results`); }

/* 7 — the wiring */
{ const I = await import(path.join(ROOT, 'core/atlas/instruments.mjs')), run = I.INSTRUMENTS && I.INSTRUMENTS.s3spec;
  const out = run ? run({ s3spec_level: 2, s3spec_fibre: 0.5, s3spec_grain: 10 }) : null;
  const wired = [/\{id:'s3spec', category:'geom'/, /\n  s3spec:\{\n    native_space:/, /\{id:'s3spec446', kind:'confirms'/, /v==='s3spec'\?\[/, /s3sGroup\.visible = \(v==='s3spec'\);/, /if\(v==='s3spec'&&!s3sObjs\)\{ s3sSetup\(\); \}/,
    /s3spec:\{pause:\['s3sPaused','p'\]\}/, /else if\(V==='s3spec'\) body = s3sPanelHTML\(\);/, /if\(V==='s3spec'\)\{ s3sBind\(ctl\); \}/, /state\.s3view==='s3spec'\)\{\n      fbsAnimT\+=labDt; updateS3s\(labDt\);/,
    /\['s3sAtlas','s3spec',s3sGroup,/, /\n  s3spec:'если пространство/, /\n  s3spec:'ist der Raum/, /hccGo\(\{worldId:'s3',labId:'s3spec'\}\)/, /goLab\('s3','s3spec'\)/, /\['s3spec','everys3',/, /\['s3spec','eig','exact',/, /\['s3spec','atom','exact','(?:[^'\\]|\\.)*','(?:[^'\\]|\\.)*\(k\+1\)² states(?:[^'\\]|\\.)*n² states/].map(re => re.test(src));
  const ja = fs.readdirSync(path.join(ROOT, 'data/i18n/ja')).some(f => /sounds-of-s3/.test(f));
  const quick = rd('scripts/run-quick-verifiers.mjs').split('docs/verify-the-sounds-of-s3.mjs').length - 1 === 2;
  const ok = out && out.s3spec_scalar_eigenvalue === 8 && out.s3spec_scalar_multiplicity === 9 && out.s3spec_dirac_eigenvalue === 3.5 && out.s3spec_dirac_multiplicity === 12 && out.s3spec_photon_frequency === 3 && out.s3spec_photon_multiplicity === 16 && out.s3spec_berger_levels === 2 && out.s3spec_berger_lowest === 8 && out.s3spec_capacity_round === 385 && out.s3spec_capacity_base === 25 && out.s3spec_capacity >= 25 && out.s3spec_capacity <= 385;
  check(ok && wired.every(Boolean) && ja && quick,
    'the wiring: declared, described, recorded in the ledger, set up, ticked, given a panel and a view, listed among the laboratories and the trips, related in the Nexus, translated; the instrument runs without a browser (k = 2, t = 1/2: 8 × 9, |D| = 7/2 × 12, ω = 3 × 16, two Berger levels from 8; at R/ε = 10 the capacity between 25 and 385); the quick suite runs this file',
    `instrument ${out ? JSON.stringify(out) : '—'} · wiring ${wired.filter(Boolean).length}/${wired.length} · ja ${ja} · quick ${quick}`); }

console.log(`\n${pass} passed, ${fail} failed · ${cases} deterministic cases`);
process.exit(fail ? 1 : 0);
