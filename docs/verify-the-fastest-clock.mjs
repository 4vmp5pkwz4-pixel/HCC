/* verify-the-fastest-clock.mjs — the N-state quantum speed limit in the atlas (v4.447)
   What is checked, with the page's own kernel (NCK-MATH) against separate computations:
     1. the certificate: a trigonometric polynomial of degree N − 1 with mean π(N−1)/N, equal to θ at the points 2πk/N and tangent
        there for k ≥ 1, never above θ on [0, 8π] (cert_le_all, on a fine grid), for N = 2 … 12;
     2. states that step through N orthogonal states: random mixtures of combs built here independently have A(jτ) = 0, mean energy
        never below the bound, and mean − bound = Σ p(θ − cert(θ)) (cert_moment); the page's states do the same;
     2b. the equality case (cert_eq_iff, nstep_equality): the gap vanishes only at the N clock nodes, and the moment conditions on
        those nodes force equal weights;
     3. an independent search that does not know the certificate: a linear programme over all distributions on a grid of levels,
        solved by its own simplex method here, returns the bound for N = 2 … 5;
     4. the physical numbers and the relation to the information laboratory: h(N−1)/(2NE), 4E/h for one flip;
     5. the spin relation: a spin j precesses through 2j + 1 orthogonal states in one period;
     6. the source record and the wiring.
   NOT checked: the Lean proof itself, which is quoted from the archive's axiom report, and mixed states. */
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), src = rd('index.html');
let pass = 0, fail = 0, cases = 0;
const check = (ok, claim, nums) => { if (ok) pass++; else fail++; console.log(`${ok ? 'PASS' : 'FAIL'} — ${claim} :: ${nums}`); };
const blk = src.slice(src.indexOf('/* ═══ NCK-MATH-BEGIN'), src.indexOf('/* ═══ NCK-MATH-END'));
const K = new Function('HCC_K', blk + ';return {nckBound,nckCert,nckGap,nckState,nckAmp,nckMean,nckExcess,nckStep};')({ h: 6.62607015e-34, e: 1.602176634e-19 });   /* the SI 2019 exact values, typed here */
let seed = 20261222; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const PI = Math.PI;

/* 1 */
{ let bad = 0, worst = 0, n = 0;
  for (let N = 2; N <= 12; N++) {
    for (let i = 0; i <= 16000; i++) { const x = 8 * PI * i / 16000, g = x - K.nckCert(N, x); n++; if (g < -1e-11) bad++; }
    for (let k = 0; k < N; k++) { const x = 2 * PI * k / N; worst = Math.max(worst, Math.abs(K.nckGap(N, x))); if (k) { const h = 1e-5; worst = Math.max(worst, Math.abs((K.nckGap(N, x + h) - K.nckGap(N, x - h)) / (2 * h)) * 1e-2); } }
    /* Fourier content by a sum over 64 equally spaced points: mean, and nothing from degree N to 31 */
    const M = 64, c = d => { let a = 0, b = 0; for (let i = 0; i < M; i++) { const x = 2 * PI * i / M, v = K.nckCert(N, x); a += v * Math.cos(d * x); b += v * Math.sin(d * x); } return [a / M, b / M]; };
    if (Math.abs(c(0)[0] - PI * (N - 1) / N) > 1e-12) bad++; for (let d = N; d < 32; d++) if (Math.hypot(...c(d)) > 1e-12) bad++; }
  cases += n;
  check(bad === 0 && worst < 1e-9, 'cert_le_all on a grid: for N = 2 … 12 the certificate is a trigonometric polynomial of degree N − 1 with mean π(N−1)/N, touches θ at every 2πk/N and tangentially for k ≥ 1, and never exceeds θ on [0, 8π]', `${n} points · violations ${bad} · touching error ≤ ${worst.toExponential(1)}`); }

/* 2 */
{ let bad = 0, worst = 0, n = 0, least = Infinity;
  for (let N = 2; N <= 12; N++) for (let t = 0; t < 200; t++) { n++;
    /* a mixture of combs, each shifted, each level lifted by its own whole number of turns */
    const th = [], p = []; const q = [0, 1, 2].map(() => 0.05 + rnd()), Q = q[0] + q[1] + q[2];
    for (const w of q) { const M = N + Math.floor(rnd() * 7), a = rnd() * 2 * PI / M; for (let m = 0; m < M; m++) { const up = rnd() < 0.3 ? 1 + Math.floor(rnd() * 3) : 0, f = rnd(); th.push(a + 2 * PI * m / M, a + 2 * PI * (m / M + up)); p.push(w / Q / M * (1 - f), w / Q / M * f); } }
    let mean = 0, exc = 0; for (let i = 0; i < p.length; i++) { mean += p[i] * th[i]; exc += p[i] * (th[i] - K.nckCert(N, th[i])); }
    for (let j = 1; j < N; j++) { let re = 0, im = 0; for (let i = 0; i < p.length; i++) { re += p[i] * Math.cos(j * th[i]); im += p[i] * Math.sin(j * th[i]); } worst = Math.max(worst, Math.hypot(re, im)); }
    const b = PI * (N - 1) / N; if (mean < b - 1e-12) bad++; worst = Math.max(worst, Math.abs(mean - b - exc)); least = Math.min(least, mean - b); }
  for (let N = 2; N <= 12; N++) for (const c of [[{ M: N, a: 0, w: 0, q: 1 }], [{ M: N + 3, a: 0, w: 0, q: 1 }], [{ M: N, a: 0, w: 0.6, q: 1 }], [{ M: N + 1, a: 0.1, w: 1, q: 1 }, { M: N, a: 0.02, w: 0.3, q: 2 }]]) { n++; const S = K.nckState(N, c); for (let j = 1; j < N; j++) worst = Math.max(worst, Math.hypot(...K.nckAmp(S, j))); worst = Math.max(worst, Math.abs(K.nckMean(S) - K.nckBound(N) - K.nckExcess(S)), Math.abs(S.p.reduce((a, b) => a + b) - 1)); }
  const clock = Math.max(...[2, 3, 5, 8, 12].map(N => Math.abs(K.nckMean(K.nckState(N, [{ M: N, a: 0, w: 0, q: 1 }])) - PI * (N - 1) / N)));
  cases += n;
  check(bad === 0 && worst < 1e-11 && clock < 1e-13, 'nstep_speed_limit and cert_moment on random states: every mixture of shifted and lifted combs passes through N orthogonal states, none has a mean below π(N−1)/N, the excess is Σ p(θ − cert(θ)), and the clock state attains the bound', `${n} states · below the bound ${bad} · identities to ${worst.toExponential(1)} · least excess seen ${least.toFixed(4)}`); }

/* 2b */
{ let bad = 0, least = Infinity, n = 0; for (let N = 2; N <= 12; N++) { for (let i = 0; i <= 24000; i++) { const x = 6 * PI * i / 24000, near = x < 2 * PI - PI / N ? Math.abs(x - 2 * PI / N * Math.round(x * N / (2 * PI))) : 9; if (near > 0.02) { n++; const g = K.nckGap(N, x); least = Math.min(least, g); if (!(g > 1e-6)) bad++; } }
    /* on the nodes the conditions say that the discrete Fourier transform of p vanishes off zero: invert it */
    const p = Array.from({ length: N }, (_, k) => { let s = 0; for (let j = 0; j < N; j++) s += (j ? 0 : 1) * Math.cos(2 * PI * j * k / N); return s / N; }); if (p.some(v => Math.abs(v - 1 / N) > 1e-15)) bad++; }
  cases += n; check(bad === 0 && /it is the only one/.test(src), 'nstep_equality: away from the N nodes 2πk/N the gap is strictly positive, and on the nodes the orthogonality conditions leave only equal weights 1/N, so the clock state is the only one that wastes nothing', `${n} points · least gap ${least.toExponential(1)} · failures ${bad}`); }

/* 3 — min Σ p θ over all p ≥ 0 on a grid with Σ p e^{ijθ} = 0, j < N, Σ p = 1: a two-phase dense simplex with Bland's rule */
{ const lp = (A, b, c) => { const m = A.length, n = A[0].length, T = A.map((r, i) => { const s = b[i] < 0 ? -1 : 1; return [...r.map(x => s * x), ...Array.from({ length: m }, (_, k) => +(k === i)), s * b[i]]; }), B = Array.from({ length: m }, (_, i) => n + i);
    const run = (cost, lim) => { for (let it = 0; it < 20000; it++) { const y = j => cost[j] - T.reduce((a, r, i) => a + cost[B[i]] * r[j], 0); let e = -1; for (let j = 0; j < lim; j++) if (!B.includes(j) && y(j) < -1e-9) { e = j; break; } if (e < 0) return;
        let l = -1, best = Infinity; for (let i = 0; i < m; i++) if (T[i][e] > 1e-9) { const r = T[i][n + m] / T[i][e]; if (r < best - 1e-12 || (Math.abs(r - best) <= 1e-12 && B[i] < B[l])) { best = r; l = i; } } if (l < 0) throw new Error('unbounded');
        const p = T[l][e]; T[l] = T[l].map(x => x / p); for (let i = 0; i < m; i++) if (i !== l && T[i][e]) { const f = T[i][e]; for (let j = 0; j <= n + m; j++) T[i][j] -= f * T[l][j]; } B[l] = e; } throw new Error('no end'); };
    run([...Array(n).fill(0), ...Array(m).fill(1)], n); const feas = B.reduce((a, j, i) => a + (j >= n ? T[i][n + m] : 0), 0); run([...c, ...Array(m).fill(1e6)], n);
    return { feas, val: B.reduce((a, j, i) => a + (j < n ? c[j] * T[i][n + m] : 0), 0) }; };
  const out = []; let worst = 0;
  for (let N = 2; N <= 5; N++) { const G = 2 * 60, th = Array.from({ length: G + 1 }, (_, i) => 4 * PI * i / G), A = [th.map(() => 1)]; for (let j = 1; j < N; j++) { A.push(th.map(x => Math.cos(j * x))); A.push(th.map(x => Math.sin(j * x))); }
    const r = lp(A, [1, ...Array(2 * N - 2).fill(0)], th); out.push(r.val); worst = Math.max(worst, Math.abs(r.val - PI * (N - 1) / N), Math.abs(r.feas)); }
  cases += 4;
  check(worst < 1e-7, 'a search that knows nothing of the certificate: the linear programme over every distribution on 121 levels in [0, 4π] has least mean π(N−1)/N for N = 2, 3, 4, 5', `${out.map(x => x.toFixed(8)).join(', ')} · off by ≤ ${worst.toExponential(1)}`); }

/* 4 */
{ const h = 6.62607015e-34, eV = 1.602176634e-19, c = 299792458, one = K.nckStep(2, eV), five = K.nckStep(5, eV), kg = 1 / K.nckStep(2, c * c), walk = 1 / K.nckStep(1e9, c * c);
  const said = /1\.034 fs/.test(src) && /1\.654 fs/.test(src) && /5\.4256e50/.test(src) && /2\.7128e50/.test(src);
  const ok = Math.abs(one - h / (4 * eV)) < 1e-27 && Math.abs(one * 1e15 - 1.034) < 5e-4 && Math.abs(five * 1e15 - 1.654) < 5e-4 && Math.abs(kg / 5.4256e50 - 1) < 1e-4 && Math.abs(walk / 2.7128e50 - 1) < 1e-4;
  cases += 4; check(ok && said, 'the physical numbers the laboratory quotes: h/4E for one flip, h(N−1)/(2NE) for N states, 4mc²/h and 2mc²/h for a kilogram', `1 eV: ${(one * 1e15).toFixed(4)} fs, N = 5: ${(five * 1e15).toFixed(4)} fs · 1 kg: ${kg.toExponential(4)}, ${walk.toExponential(4)} per second`); }

/* 5 */
{ let worst = 0; for (let twoJ = 1; twoJ <= 11; twoJ++) { const N = twoJ + 1; for (let s = 1; s < N; s++) { let re = 0, im = 0; for (let k = 0; k < N; k++) { re += Math.cos(2 * PI * k * s / N) / N; im += Math.sin(2 * PI * k * s / N) / N; } worst = Math.max(worst, Math.hypot(re, im)); } }
  cases += 11; check(worst < 1e-14 && /\['nclock','spin','representation'/.test(src) && /\['nclock','infolab','limit'/.test(src), 'the relations: 2j + 1 equally spaced levels in equal superposition pass through 2j + 1 mutually orthogonal states in one precession period; one flip is the Margolus–Levitin rate of the information laboratory', `j = 1/2 … 11/2 · overlap ≤ ${worst.toExponential(1)}`); }

/* 6 */
{ const R = JSON.parse(rd('docs/apex/APEX-clock-calendar-beam-sources.json')), T = R.theorems.filter(t => t.laboratory === 'nclock'), P1 = (R.publications || []).find(p => p.laboratory === 'nclock');
  const std = T.length === 9 && T.every(t => t.axioms.join() === 'propext,Classical.choice,Quot.sound'), pinned = R.archive.commit.startsWith('5476c3f') && R.redistributed === false && R.files.every(f => /^[0-9a-f]{64}$/.test(f.sha256));
  const lab = src.slice(src.indexOf('/* ══ THE FASTEST CLOCK'), src.indexOf('/* ══ THE CALENDAR OF PERMUTATIONS')), says = T.every(t => lab.includes(t.name.split('.').pop())) && P1 && P1.doi === '10.5281/zenodo.25538209' && P1.peer_reviewed === false && lab.split(P1.doi).length >= 4 && lab.includes(`href="https://doi.org/${P1.doi}"`) && /not peer-reviewed/.test(lab) && !/not deposited/.test(lab) && /1109\.4994/.test(lab) && /2111\.00297/.test(lab) && !/no earlier/.test(lab) && /not replayed/.test(lab);
  const I = await import(path.join(ROOT, 'core/atlas/instruments.mjs')), run = I.INSTRUMENTS && I.INSTRUMENTS.nclock, out = run ? run({ nclock_states: 5, nclock_energy: 1.602176634e-19, nclock_level: 1 }) : null;
  const iOk = out && Math.abs(out.nclock_bound - 0.8 * PI) < 1e-12 && Math.abs(out.nclock_slowdown - 1.6) < 1e-12 && Math.abs(out.nclock_min_step - K.nckStep(5, 1.602176634e-19)) < 1e-28 && out.nclock_waste > 0;
  const wired = [/\{id:'nclock', category:'quant'/, /\n  nclock:\{\n    native_space:/, /\{id:'nclock447', kind:'confirms'/, /v==='nclock'\?\[/, /nckGroup\.visible = \(v==='nclock'\);/, /if\(v==='nclock'&&!nckObjs\)\{ nckSetup\(\); \}/, /nclock:\{pause:\['nckPaused','p'\]\}/, /else if\(V==='nclock'\) body = nckPanelHTML\(\);/, /if\(V==='nclock'\)\{ nckBind\(ctl\); \}/,
    /state\.s3view==='nclock'\)\{\n      fbsAnimT\+=labDt; updateNck\(labDt\);/, /\['nckAtlas','nclock',nckGroup,/, /\n  nclock:'любые/, /\n  nclock:'jede/, /hccGo\(\{worldId:'s3',labId:'nclock'\}\)/, /goLab\('s3','nclock'\)/].map(re => re.test(src));
  const ja = fs.readdirSync(path.join(ROOT, 'data/i18n/ja')).some(f => /the-fastest-clock/.test(f)), quick = rd('scripts/run-quick-verifiers.mjs').split('docs/verify-the-fastest-clock.mjs').length - 1 === 2;
  check(std && pinned && says && iOk && wired.every(Boolean) && ja && quick, 'the source record and the wiring: nine theorems with the standard axioms in the archive’s report at 5476c3f, Margolus’s priority for the statement, the preprint with its DOI, the missing review and the missing replay said in the laboratory; the instrument runs without a browser; declared, recorded, drawn, related, translated, run in the quick suite', `theorems ${T.length} · wiring ${wired.filter(Boolean).length}/${wired.length} · said ${says} · instrument ${!!iOk} · ja ${ja} · quick ${quick}`); }

console.log(`\n${pass} passed, ${fail} failed · ${cases} deterministic cases`);
process.exit(fail ? 1 : 0);
