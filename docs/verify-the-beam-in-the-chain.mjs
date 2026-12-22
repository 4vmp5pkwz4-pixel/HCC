/* verify-the-beam-in-the-chain.mjs — the cantilever function in the PXP chain, in the atlas (v4.447)
   What is checked, with the page's own kernel (CBM-MATH) against separate computations:
     1. c_m from the recurrence against the atlas's own PXP moment numerators P_2 … P_6 and its chain generating function;
     2. cantilever_egf coefficient by coefficient in exact integers, to s^60, with the series of cos, cosh, sin and sinh multiplied out;
     3. c_{2n+2} = 4(n+1)·a(n) with a(n) the permutation counts of the calendar laboratory (chainCount_even);
     4. the roots β_k against a Newton iteration of 1 + cos β cosh β, the mode shapes against the beam equation and its four end
        conditions, and orthogonality;
     5. the limit √((2m+1)(2m+2)c_m/c_{m+1}) → β₁, numerically, and the digits the laboratory quotes;
     6. the frequencies it quotes; the source record and the wiring.
   NOT checked: the Lean proofs, quoted from the archive's report; the limit is not a theorem there. */
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), src = rd('index.html');
let pass = 0, fail = 0, cases = 0;
const check = (ok, claim, nums) => { if (ok) pass++; else fail++; console.log(`${ok ? 'PASS' : 'FAIL'} — ${claim} :: ${nums}`); };
const cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
const K = new Function(cut('/* ═══ CBM-MATH-BEGIN', '/* ═══ CBM-MATH-END') + ';return {cbmChain,cbmEstimate,cbmRoot,cbmShape,cbmFreq};')();
const D = new Function(cut('/* ═══ DCL-MATH-BEGIN', '/* ═══ DCL-MATH-END') + ';return {dclExact};')();
const c = K.cbmChain(32);

/* 1 */
{ const at = src.indexOf('const PX_PM=Object.freeze('), PM = Function('return ' + src.slice(at + 'const PX_PM='.length, src.indexOf('});', at) + 2))(); let bad = 0, n = 0;
  for (const m of [2, 3, 4, 5, 6]) { const P = PM[m], top = P[P.length - 1]; n++; if (P.length - 1 !== 3 * m - 2 || top !== (m % 2 ? 1n : -1n) * c[m]) bad++; }
  cases += n; check(bad === 0, 'the integers of the beam are the leading coefficients of the chain: for m = 2 … 6 the numerator P_m of the atlas’s Fibonacci-cube laboratory has degree 3m − 2 and top coefficient (−1)^{m−1}c_m', `${[2, 3, 4, 5, 6].map(m => c[m]).join(', ')} · failures ${bad}`); }

/* 2 */
{ const M = 60, f = [1n]; for (let i = 1; i <= M + 1; i++) f.push(f[i - 1] * BigInt(i)); const C = (n, k) => f[n] / (f[k] * f[n - k]);
  const mul = (a, b) => Array.from({ length: M + 1 }, (_, n) => { let s = 0n; for (let k = 0; k <= n; k++) s += C(n, k) * a[k] * b[n - k]; return s; }), ser = g => Array.from({ length: M + 1 }, (_, n) => BigInt(g(n)));
  const cos = ser(n => n % 2 ? 0 : (n % 4 ? -1 : 1)), sin = ser(n => n % 2 ? (n % 4 === 1 ? 1 : -1) : 0), ch = ser(n => 1 - n % 2), sh = ser(n => n % 2), s1 = ser(n => +(n === 1));
  const egf = ser(() => 0); for (let m = 1; 2 * m <= M; m++) egf[2 * m] = c[m]; const den = mul(cos, ch); den[0] += 1n; const a = mul(sin, ch), b = mul(cos, sh), num = mul(s1, sh.map((x, i) => x - sin[i] + a[i] + b[i])), lhs = mul(egf, den); let bad = 0; lhs.forEach((x, i) => { if (x !== num[i]) bad++; });
  cases += M + 1; check(bad === 0, 'cantilever_egf, exactly: (Σ c_m s^{2m}/(2m)!)(1 + cos s cosh s) = s(sinh s − sin s + sin s cosh s + cos s sinh s) for every coefficient up to s^60', `${M + 1} coefficients · failures ${bad}`); }

/* 3 */
{ let bad = 0; for (let n = 0; 2 * n + 2 <= 32; n++) { cases++; if (c[2 * n + 2] !== BigInt(4 * (n + 1)) * D.dclExact('UUDD', n)) bad++; } check(bad === 0, 'chainCount_even: c_{2n+2} = 4(n+1)·a(n), with a(n) counted as permutations by the calendar laboratory', `n = 0 … 15 · failures ${bad} · 36·… : c₄ = ${c[4]} = 8 × ${D.dclExact('UUDD', 1)}`); }

/* 4 */
{ let wr = 0, wb = 0, wo = 0; const B = []; for (let k = 1; k <= 8; k++) { let x = (k - 0.5) * Math.PI + (k === 1 ? 0.3 : 0); for (let i = 0; i < 60; i++) { const g = Math.cos(x) + 1 / Math.cosh(x), d = -Math.sin(x) - Math.tanh(x) / Math.cosh(x); x -= g / d; } const b = K.cbmRoot(k); B.push(b); wr = Math.max(wr, Math.abs(b - x)); }
  for (const b of B.slice(0, 5)) { const w = x => K.cbmShape(b, x)[0], q = x => K.cbmShape(b, x)[1], h = 1e-4; const scale = Math.max(Math.abs(w(1)), 1);
    /* clamped: w(0) = w′(0) = 0; free: w″(1) = w‴(1) = 0; and w″ = β²·(second function), whose second derivative is β²w */
    wb = Math.max(wb, Math.abs(w(0)), Math.abs((w(h) - w(0)) / h) / (b * b) * 1e-2, Math.abs(q(1)), Math.abs((q(1) - q(1 - h)) / h) / (b * b) * 1e-2); for (const x of [0.2, 0.5, 0.8]) wb = Math.max(wb, Math.abs((w(x + h) - 2 * w(x) + w(x - h)) / (h * h) / (b * b) - q(x)) * 1e-2, Math.abs((q(x + h) - 2 * q(x) + q(x - h)) / (h * h) / (b * b) - w(x)) * 1e-2); void scale; }
  for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) { let s = 0; const M = 2000; for (let k = 0; k <= M; k++) s += (k === 0 || k === M ? 1 : k % 2 ? 4 : 2) * K.cbmShape(B[i], k / M)[0] * K.cbmShape(B[j], k / M)[0]; wo = Math.max(wo, Math.abs(s / (3 * M))); }
  cases += 8 + 5 + 6; check(wr < 1e-12 && wb < 1e-5 && wo < 1e-8, 'the beam: the roots of 1 + cos β cosh β agree with an independent Newton iteration, the drawn shapes solve w⁗ = β⁴w with a clamped and a free end, and different modes are orthogonal', `β = ${B.slice(0, 4).map(x => x.toFixed(10)).join(', ')} · roots ${wr.toExponential(1)} · equation ${wb.toExponential(1)} · overlap ${wo.toExponential(1)}`); }

/* 5 */
{ const b = K.cbmRoot(1), e = m => K.cbmEstimate(c, m); let down = true; for (let m = 3; m < 14; m++) if (Math.abs(e(m + 1) - b) >= Math.abs(e(m) - b)) down = false; const q8 = e(8).toFixed(10), q16 = Math.abs(e(16) - b);
  cases += 14; check(down && q8 === '1.8751031893' && src.includes('1.8751031893') && q16 < 5e-11 * 1.2 && Math.abs(e(24) - b) < 1e-14, 'numerically, the ratio of the integers walks to the first root: the error falls at every step from m = 3 to 14, m = 8 gives the quoted 1.8751031893, m = 16 agrees to about eleven digits and m = 24 to double precision', `m = 8: ${q8} · m = 16: off by ${q16.toExponential(1)} · m = 24: ${Math.abs(e(24) - b).toExponential(1)}`); }

/* 6 */
{ const b = K.cbmRoot(1), st = K.cbmFreq(b, 1, 0.01, 200e9, 7850), si = K.cbmFreq(b, 125e-6, 4e-6, 169e9, 2330), said = /8\.154 Hz/.test(src) && /352 kHz/.test(src);
  /* the same from f = (1/2π)(β/L)² √(EI/ρA) with a 3 cm wide section */
  const w = 0.03, h = 0.01, I0 = w * h ** 3 / 12, alt = (b / 1) ** 2 / (2 * Math.PI) * Math.sqrt(200e9 * I0 / (7850 * w * h));
  const R = JSON.parse(rd('docs/apex/APEX-clock-calendar-beam-sources.json')), T = R.theorems.filter(t => t.laboratory === 'cantil'), std = T.length === 4 && T.every(t => t.axioms.join() === 'propext,Classical.choice,Quot.sound');
  const lab = cut('/* ══ THE BEAM INSIDE THE RYDBERG CHAIN', '/* ══ TOWARD THE SINGULARITY'), says = T.every(t => lab.includes(t.name.split('.').pop())) && /not formalised/.test(lab) && /not a quantum simulation/.test(lab);
  const I = await import(path.join(ROOT, 'core/atlas/instruments.mjs')), run = I.INSTRUMENTS && I.INSTRUMENTS.cantil, out = run ? run({ cantil_mode: 1, cantil_length: 1, cantil_thickness: 0.01, cantil_modulus: 200e9, cantil_density: 7850, cantil_order: 8 }) : null, iOk = out && Math.abs(out.cantil_frequency - st) < 1e-9 && out.cantil_chain_number === Number(c[8]) && Math.abs(out.cantil_beta - b) < 1e-14;
  const wired = [/\{id:'cantil', category:'quant'/, /\n  cantil:\{\n    native_space:/, /\{id:'cantil447', kind:'confirms'/, /v==='cantil'\?\[/, /cbmGroup\.visible = \(v==='cantil'\);/, /if\(v==='cantil'&&!cbmObjs\)\{ cbmSetup\(\); \}/, /cantil:\{pause:\['cbmPaused','p'\]\}/, /else if\(V==='cantil'\) body = cbmPanelHTML\(\);/, /if\(V==='cantil'\)\{ cbmBind\(ctl\); \}/,
    /state\.s3view==='cantil'\)\{\n      fbsAnimT\+=labDt; updateCbm\(labDt\);/, /\['cbmAtlas','cantil',cbmGroup,/, /\n  cantil:'линейка/, /\n  cantil:'ein Lineal/, /hccGo\(\{worldId:'s3',labId:'cantil'\}\)/, /goLab\('s3','cantil'\)/, /\['cantil','pxp','exact'/, /\['cantil','descal','exact'/].map(re => re.test(src));
  const ja = fs.readdirSync(path.join(ROOT, 'data/i18n/ja')).some(f => /beam-in-the-chain/.test(f)), quick = rd('scripts/run-quick-verifiers.mjs').split('docs/verify-the-beam-in-the-chain.mjs').length - 1 === 2;
  cases += 3; check(Math.abs(st - 8.1538) < 1e-3 && Math.abs(si / 1e3 - 352) < 1 && Math.abs(alt - st) < 1e-9 && said && std && says && iOk && wired.every(Boolean) && ja && quick, 'the quoted frequencies, the source record and the wiring: a 1 m × 10 mm steel beam at 8.154 Hz and a 125 µm × 4 µm silicon one at 352 kHz; four theorems with the standard axioms; the limit marked numerical and the atoms marked as illustration; the instrument runs without a browser; declared, recorded, drawn, related, translated, run in the quick suite', `${st.toFixed(4)} Hz · ${(si / 1e3).toFixed(1)} kHz · wiring ${wired.filter(Boolean).length}/${wired.length} · said ${says} · instrument ${!!iOk} · ja ${ja} · quick ${quick}`); }

console.log(`\n${pass} passed, ${fail} failed · ${cases} deterministic cases`);
process.exit(fail ? 1 : 0);
