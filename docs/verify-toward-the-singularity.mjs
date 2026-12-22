/* verify-toward-the-singularity.mjs — the Kasner circle and the BKL bounces in the atlas (v4.446)
   What is checked, with the page's own kernel (KAS-MATH) against an independent exact computation in BigInt rationals:
     1. kasnerU_on_circle, kasnerU_order and kasner_bounds exactly: for 4000 rational u, p(u) = (−u, 1 + u, u(1 + u))/(1 + u + u²)
        has Σp = 1 and Σp² = 1 as fractions, is ordered for u ≥ 1, and every exponent lies in [−1/3, 1]; the page's floats agree;
     2. kasner_surj exactly: every ordered rational point of the circle with p₁ < 0 is p(p₃/p₂) with p₃/p₂ ≥ 1;
     3. bounce_on_circle and bounce_eq_shift exactly: the bounce keeps the circle, and bounce(p(u)) = (k₂(u − 1), k₁(u − 1), k₃(u − 1))
        as fractions; the page's bounce agrees;
     4. the sequence the laboratory draws against the physical bounce iterated in exact rationals on the three axes, for rational
        seeds: the same exponents on the same axes after every bounce, eras whose lengths are the partial quotients, and the
        end at u = 1, p = (−1/3, 2/3, 2/3);
     5. the named seeds: φ and 1 + √2 are fixed points of the era map exactly in Q(√5) and Q(√2); the partial quotients the page
        uses for π and e equal those of π and e computed here to 300 digits; φ stays golden for 600 bounces;
     6. the Gauss–Kuzmin law sums to 1 and the page's typical seeds follow it;
     7. the source record (public archive commit, file hash, theorems with the standard axioms, no Lean copied) and the wiring.
   NOT checked: that the BKL picture describes generic singularities — that is open, and the laboratory says so. */
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), src = rd('index.html');
let pass = 0, fail = 0, cases = 0;
const check = (ok, claim, nums) => { if (ok) pass++; else fail++; console.log(`${ok ? 'PASS' : 'FAIL'} — ${claim} :: ${nums}`); };
const blk = src.slice(src.indexOf('/* ═══ KAS-MATH-BEGIN'), src.indexOf('/* ═══ KAS-MATH-END'));
const K = new Function(blk + ';return {kasP,kasBounce,kasResidual,kasCFOf,kasTail,kasSequence,kasGaussKuzmin};')();
const lab = src.slice(src.indexOf('/* ══ TOWARD THE SINGULARITY'), src.indexOf('function kasSetup('));
const PI_CF = JSON.parse(lab.match(/const KAS_PI_CF=(\[[^\]]+\])/)[1]);
const kasDigits = new Function('KAS_PI_CF', 'kasGaussKuzmin', lab.slice(lab.indexOf('function kasDigits('), lab.indexOf('const KAS_SEEDS')) + ';return kasDigits;')(PI_CF, K.kasGaussKuzmin);

/* exact rationals */
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const Q = (n, d = 1n) => { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return [n / g, d / g]; };
const add = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), sub = (a, b) => Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (a, b) => Q(a[0] * b[0], a[1] * b[1]), div = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
const eq = (a, b) => a[0] === b[0] && a[1] === b[1], lt = (a, b) => a[0] * b[1] < b[0] * a[1], le = (a, b) => !lt(b, a), num = a => Number(a[0]) / Number(a[1]);
const ONE = Q(1), ZERO = Q(0), TWO = Q(2);
const kp = u => { const d = add(add(ONE, u), mul(u, u)); return [div(Q(-u[0], u[1]), d), div(add(ONE, u), d), div(mul(u, add(ONE, u)), d)]; };
const onCircle = p => eq(add(add(p[0], p[1]), p[2]), ONE) && eq(add(add(mul(p[0], p[0]), mul(p[1], p[1])), mul(p[2], p[2])), ONE);
const bounce = (pl, pm, pn) => { const d = add(ONE, mul(TWO, pl)); return [div(Q(-pl[0], pl[1]), d), div(add(pm, mul(TWO, pl)), d), div(add(pn, mul(TWO, pl)), d)]; };
let seed = 20261216; const rnd = () => { seed = (seed * 1103515245 + 12345) >>> 0; return seed / 4294967296; };
const randQ = (lo, hi) => { const d = 1 + Math.floor(rnd() * 997); return Q(Math.floor((lo + rnd() * (hi - lo)) * d), d); };

/* 1 */
{ let bad = 0, n = 0, worst = 0; const third = Q(-1, 3);
  for (let i = 0; i < 4000; i++) { const u = randQ(-30, 60), p = kp(u); n++;
    if (!onCircle(p)) bad++;
    if (!p.every(x => le(third, x) && le(x, ONE))) bad++;
    if (le(ONE, u) && !(le(p[0], ZERO) && le(ZERO, p[1]) && le(p[1], p[2]))) bad++;
    const f = K.kasP(num(u)); worst = Math.max(worst, ...f.map((x, j) => Math.abs(x - num(p[j]))), K.kasResidual(f)); }
  cases += n;
  check(bad === 0 && worst < 1e-12, 'kasnerU_on_circle, kasnerU_order and kasner_bounds, exactly: p(u) has Σp = 1 and Σp² = 1 as fractions for every rational u, is ordered k₁ ≤ 0 ≤ k₂ ≤ k₃ for u ≥ 1, and every exponent lies in [−1/3, 1]; the page’s floats agree',
    `${n} rational u · violations ${bad} · page vs exact ≤ ${worst.toExponential(1)}`); }

/* 2 */
{ let bad = 0, n = 0;
  for (let i = 0; i < 3000; i++) { const u = randQ(1, 80), p = kp(u); if (!lt(p[0], ZERO)) continue; n++;
    const r = div(p[2], p[1]); if (!(lt(ZERO, p[1]) && le(ONE, r))) bad++; const back = kp(r); if (!back.every((x, j) => eq(x, p[j]))) bad++; }
  cases += n;
  check(bad === 0 && n > 2500, 'kasner_surj, exactly: every ordered rational point of the circle with p₁ < 0 has p₂ > 0 and is p(p₃/p₂) with p₃/p₂ ≥ 1',
    `${n} points · failures ${bad}`); }

/* 3 */
{ let bad = 0, n = 0, worst = 0;
  for (let i = 0; i < 3000; i++) { const u = randQ(-20, 60), p = kp(u); n++;
    const b = bounce(p[0], p[1], p[2]); if (!onCircle(b)) bad++;
    const s = kp(sub(u, ONE)); if (!(eq(b[0], s[1]) && eq(b[1], s[0]) && eq(b[2], s[2]))) bad++;
    if (le(ONE, u)) { const f = K.kasBounce(K.kasP(num(u))); worst = Math.max(worst, ...f.map((x, j) => Math.abs(x - num(b[j])))); } }
  cases += n;
  check(bad === 0 && worst < 1e-12, 'bounce_on_circle and bounce_eq_shift, exactly: the bounce keeps the circle, and bounce(p(u)) = (k₂(u − 1), k₁(u − 1), k₃(u − 1)) as fractions; the page’s bounce agrees for u ≥ 1',
    `${n} rational u · failures ${bad} · page vs exact ≤ ${worst.toExponential(1)}`); }

/* 4 */
{ let bad = 0, n = 0, worst = 0; const seeds = [[22, 7], [355, 113], [103993, 33102], [17, 5], [13, 8], [1001, 999], [987, 610]];
  for (const [a, b] of seeds) { const u0 = Q(a, b);
    /* exact partial quotients */
    const cf = []; let x = u0; while (true) { const f = x[0] / x[1]; cf.push(Number(f)); const r = sub(x, Q(f)); if (r[0] === 0n) break; x = div(ONE, r); }
    const seq = K.kasSequence(cf, 100000), phys = E => { const q = [0, 0, 0]; for (let r = 0; r < 3; r++) q[E.axes[r]] = E.p[r]; return q; };
    /* the exact physical bounce on axes: the negative exponent's axis bounces */
    let p = kp(u0), ax = [0, 1, 2], P = [0, 0, 0]; ax.forEach((A, r) => { P[A] = p[r]; });
    for (let i = 0; i < seq.length; i++) { n++; const pg = phys(seq[i]); worst = Math.max(worst, ...pg.map((v, j) => Math.abs(v - num(P[j]))));
      if (i + 1 < seq.length) { const il = P.findIndex(v => lt(v, ZERO)); const others = [0, 1, 2].filter(j => j !== il), d = add(ONE, mul(TWO, P[il]));
        const N = [0, 0, 0]; N[il] = div(Q(-P[il][0], P[il][1]), d); for (const j of others) N[j] = div(add(P[j], mul(TWO, P[il])), d); P = N; if (!onCircle(P)) bad++; } }
    const eras = []; for (const E of seq) eras[E.era] = (eras[E.era] || 0) + 1;
    if (eras.join() !== cf.join()) bad++;
    const last = seq[seq.length - 1]; if (Math.abs(last.u - 1) > 1e-12 || Math.abs(last.p[0] + 1 / 3) > 1e-12 || Math.abs(last.p[1] - 2 / 3) > 1e-12) bad++; }
  cases += n;
  check(bad === 0 && worst < 1e-9, 'the drawn sequence is the physical bounce: for rational seeds the exponents on each axis after every bounce equal the exact rational iteration (the axis with the negative exponent bounces), the eras have the partial quotients as their lengths, and the sequence ends at u = 1 with p = (−1/3, 2/3, 2/3)',
    `${seeds.length} seeds, ${n} bounces · failures ${bad} · page vs exact ≤ ${worst.toExponential(1)}`); }

/* 5 */
{ /* Q(√D) arithmetic: [a, b] = a + b√D with rational a, b */
  const sq = D => ({ sub1: x => [sub(x[0], ONE), x[1]], inv: x => { const n = sub(mul(x[0], x[0]), mul(Q(D), mul(x[1], x[1]))); return [div(x[0], n), div(Q(-x[1][0], x[1][1]), n)]; }, eq: (x, y) => eq(x[0], y[0]) && eq(x[1], y[1]) });
  const S5 = sq(5), phi = [Q(1, 2), Q(1, 2)], phiNext = S5.inv(S5.sub1(phi));
  const S2 = sq(2), sil = [Q(1), Q(1)], silNext = S2.inv(S2.sub1(S2.sub1(sil)));
  /* π and e to 300 digits */
  const P10 = 10n ** 320n, atanInv = x => { let s = 0n, t = P10 / x, k = 1n, sign = 1n; const x2 = x * x; while (t) { s += sign * t / k; t /= x2; k += 2n; sign = -sign; } return s; };
  const PI = 16n * atanInv(5n) - 4n * atanInv(239n); let E = 0n, t = P10, k = 0n; while (t) { E += t; k++; t /= k; }
  const cfOf = (nmr, d, m) => { const a = []; while (a.length < m && d) { a.push(Number(nmr / d)); [nmr, d] = [d, nmr % d]; } return a; };
  const piCF = cfOf(PI, P10, PI_CF.length), eCF = cfOf(E, P10, 80);
  const piOk = piCF.join() === PI_CF.join(), eOk = eCF.join() === kasDigits('e', 80, 1).join();
  const gold = K.kasSequence(kasDigits('phi', 648, 1), 600), goldOk = gold.length === 600 && gold.every(e => Math.abs(e.u - (1 + Math.sqrt(5)) / 2) < 1e-12);
  const silver = K.kasSequence(kasDigits('silver', 648, 1), 600), silverOk = silver.every(e => Math.abs(e.u - (e.epoch === 0 ? 1 + Math.SQRT2 : Math.SQRT2)) < 1e-12);
  /* and what the tails avoid: the era map iterated in floats from φ drifts by 1 % within a few dozen eras */
  let uf = (1 + Math.sqrt(5)) / 2, drift = 0; while (Math.abs(uf - (1 + Math.sqrt(5)) / 2) < 0.01 && drift < 200) { uf = uf >= 2 ? uf - 1 : 1 / (uf - 1); drift++; }
  const claimed = /drifts by 1 % after 34 eras/.test(src) && drift === 34;
  cases += 4;
  check(claimed && S5.eq(phiNext, phi) && S2.eq(silNext, sil) && piOk && eOk && goldOk && silverOk, 'the named seeds: 1/(φ − 1) = φ exactly in Q(√5) and 1/((1 + √2) − 2) = 1 + √2 exactly in Q(√2) — eras of one and of two epochs forever; the partial quotients the page uses for π and e are those of π and e computed here to 320 digits; 600 golden bounces stay at u = φ, where the era map iterated in floats drifts by 1 % after 34 eras, as the ledger says',
    `π [${PI_CF.slice(0, 6).join(', ')}, …] ${piOk ? '=' : '≠'} (${PI_CF.length} quotients) · e ${eOk ? '=' : '≠'} (80) · φ ${goldOk ? 'stays' : 'drifts'} · silver ${silverOk ? 'stays' : 'drifts'} · float drift after ${drift} eras`); }

/* 6 */
{ let s = 0; for (let k = 1; k <= 2e6; k++) s += K.kasGaussKuzmin(k); const tail = Math.log2(1 + 1 / 2e6 + 1);
  const dg = [1, 2, 3].flatMap(sd => kasDigits('rand', 20000, sd)), share = k => dg.filter(x => x === k).length / dg.length;
  const z = [1, 2, 3, 4].map(k => { const p = K.kasGaussKuzmin(k); return Math.abs(share(k) - p) / Math.sqrt(p * (1 - p) / dg.length); });
  cases += dg.length;
  check(Math.abs(s - 1) < 1e-6 && z.every(v => v < 4) && Math.abs(K.kasGaussKuzmin(1) - Math.log2(4 / 3)) < 1e-15, 'the Gauss–Kuzmin law log₂(1 + 1/(k(k+2))) sums to 1 (telescoping) and the page’s typical seeds follow it: shares of 1, 2, 3, 4 within 4σ over 60 000 digits',
    `Σ = ${s.toFixed(7)} · shares ${[1, 2, 3, 4].map(k => share(k).toFixed(4)).join(', ')} vs ${[1, 2, 3, 4].map(k => K.kasGaussKuzmin(k).toFixed(4)).join(', ')} · z ≤ ${Math.max(...z).toFixed(2)}`); void tail; }

/* 6b — the relation to the chaos laboratory: the era map is the Gauss map, whose Lyapunov exponent has a closed form */
{ /* ∫₀¹ 2 ln(1/x) dx/((1+x) ln 2) with x = e^{−u}: ∫₀^∞ 2u e^{−u}/(1 + e^{−u}) du / ln 2, Simpson on [0, 60] */
  const f = u => 2 * u * Math.exp(-u) / (1 + Math.exp(-u)) / Math.LN2, h = 1e-3, M = 60000; let I = f(0) + f(M * h);
  for (let i = 1; i < M; i++) I += (i % 2 ? 4 : 2) * f(i * h); I *= h / 3;
  const closed = Math.PI ** 2 / (6 * Math.LN2);
  /* a long orbit of x → {1/x}: rounding shadows a true orbit, and the time average of 2 ln(1/x) is the exponent */
  let x = Math.SQRT2 - 1, sum = 0, n = 0, s = 12345;
  for (let i = 0; i < 2e6; i++) { if (!(x > 1e-300)) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; x = (s + 0.5) / 4294967296; } sum += -2 * Math.log(x); n++; const y = 1 / x; x = y - Math.floor(y); }
  const orbit = sum / n; cases += n;
  const rel = /\['kasner','chaos','contrast','[^']*','[^']*π²\/\(6 ln 2\)/.test(src);
  check(Math.abs(I - closed) < 1e-9 && Math.abs(orbit - closed) < 0.02 && rel, 'the era map is the Gauss map x → {1/x}, and its Lyapunov exponent is π²/(6 ln 2) ≈ 2.3731 (Lévy): the invariant-measure integral equals the closed form, a two-million-step orbit averages to it, and the atlas relates the laboratory to the chaos laboratory by exactly this',
    `∫ = ${I.toFixed(10)} · π²/(6 ln 2) = ${closed.toFixed(10)} · orbit ${orbit.toFixed(4)} · relation ${rel}`); }

/* 7 — which way the sides go (v4.448): toward the singularity τ falls, and a side is τ^{pᵢ}; p₁ < 0 < p₂ ≤ p₃, so ONE side is drawn out and TWO are crushed.
   The captions and the index had it the other way round; every sentence that says it is read here, in four languages */
{ let one = 0, n = 0; for (let k = 0; k < 4000; k++) { const u = 1 + 40 * ((k * 0.6180339887498949) % 1), p = K.kasP(u), side = t => p.map(x => t ** x), a = side(0.5), b = side(0.25), grow = p.map((_, i) => b[i] > a[i]); n++; cases++;
    if (p[0] < 0 && p[1] > 0 && p[2] >= p[1] - 1e-12 && grow.filter(Boolean).length === 1 && grow[0]) one++; }
  const all = src + fs.readdirSync(path.join(ROOT, 'data/i18n/ja')).filter(f => /toward-the-singularity|captions/.test(f)).map(f => rd('data/i18n/ja/' + f)).join('\n');
  const wrong = [/stretches two ways and collapses the third/, /two (?:sides|axes) (?:stretch|are drawn out)[^.]{0,40}(?:third|one) (?:collapses|shrinks|is crushed)/, /二方向に伸び三番目の方向に潰れ/].filter(r => r.test(all));
  const right = [/is drawn out one way and crushed the other two/, /вытягивается вдоль одной оси и сжимается вдоль двух других/, /streckt sich jedes Raumstück entlang einer Achse und schrumpft entlang der beiden anderen/, /一方向に引き伸ばされ残る二方向に潰れ/].filter(r => r.test(all));
  check(one === n && !wrong.length && right.length === 4, 'toward the singularity one side of a patch of space is drawn out and two are crushed, for every u ≥ 1, and the atlas says so in its four languages',
    `${one}/${n} values of u · sentences right ${right.length}/4 · reversed ${wrong.length}`); }

/* 8 */
{ const R = JSON.parse(rd('docs/apex/APEX-S3-spectra-and-Kasner-sources.json'));
  const need = ['kasnerU_on_circle', 'kasnerU_order', 'kasner_surj', 'kasner_bounds', 'bounce_on_circle', 'bounce_eq_shift'].map(n => 'APEX.Cosmology.Kasner.' + n);
  const thm = new Map(R.theorems.map(t => [t.name, t])), std = need.every(n => thm.has(n) && thm.get(n).axioms.join() === 'propext,Classical.choice,Quot.sound');
  const file = R.files.some(x => x.path === 'APEX/Lean/APEX/Cosmology/Kasner.lean' && /^[0-9a-f]{64}$/.test(x.sha256));
  const says = need.every(n => lab.includes(n.split('.').pop())) && /OPEN/.test(src.slice(src.indexOf('function kasPanelHTML('), src.indexOf('function kasBind(')));
  const I = await import(path.join(ROOT, 'core/atlas/instruments.mjs')), run = I.INSTRUMENTS && I.INSTRUMENTS.kasner;
  const out = run ? run({ kasner_u: 3.5, kasner_bounces: 3 }) : null, want = K.kasP(1 / 0.5);
  const iOk = out && Math.abs(out.kasner_u_now - 2) < 1e-9 && out.kasner_era === 1 && out.kasner_first_era_epochs === 3 && Math.abs(out.kasner_p1 - want[0]) < 1e-9 && Math.abs(out.kasner_p3 - want[2]) < 1e-9 && out.kasner_residual < 1e-12;
  const wired = [/\{id:'kasner', category:'cosmo'/, /\n  kasner:\{\n    native_space:/, /\{id:'kasner446', kind:'confirms'/, /v==='kasner'\?\[/, /kasGroup\.visible = \(v==='kasner'\);/, /if\(v==='kasner'&&!kasObjs\)\{ kasSetup\(\); \}/,
    /kasner:\{pause:\['kasPaused','p'\]\}/, /else if\(V==='kasner'\) body = kasPanelHTML\(\);/, /if\(V==='kasner'\)\{ kasBind\(ctl\); \}/, /state\.s3view==='kasner'\)\{\n      fbsAnimT\+=labDt; updateKas\(labDt\);/,
    /\['kasAtlas','kasner',kasGroup,/, /\n  kasner:'прокрутите/, /\n  kasner:'zurück zur/, /hccGo\(\{worldId:'s3',labId:'kasner'\}\)/, /goLab\('s3','kasner'\)/, /\['kasner','/].map(re => re.test(src));
  const ja = fs.readdirSync(path.join(ROOT, 'data/i18n/ja')).some(f => /toward-the-singularity/.test(f));
  const quick = rd('scripts/run-quick-verifiers.mjs').split('docs/verify-toward-the-singularity.mjs').length - 1 === 2;
  check(std && file && says && iOk && wired.every(Boolean) && ja && quick, 'the source record and the wiring: the six Kasner theorems in the archive’s axiom report with the standard axioms, the file by hash, named in the laboratory with the BKL picture marked OPEN; the instrument runs without a browser (u₀ = 7/2, three bounces: u = 2 in the second era, p = p(2)); declared, recorded, drawn, related, translated, run by the quick suite',
    `instrument ${out ? JSON.stringify(out) : '—'} · wiring ${wired.filter(Boolean).length}/${wired.length} · ja ${ja} · quick ${quick}`); }

console.log(`\n${pass} passed, ${fail} failed · ${cases} deterministic cases`);
process.exit(fail ? 1 : 0);
