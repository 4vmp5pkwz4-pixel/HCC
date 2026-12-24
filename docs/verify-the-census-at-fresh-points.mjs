#!/usr/bin/env node
/* ══ THE CENSUS OF LAWS, ASKED AGAIN AT POINTS IT WAS NOT FOUND ON (v4.454) ══════════════════
 * scripts/invariants.mjs finds relations in at most forty-eight answers of a laboratory. Until
 * v4.453 it called one "exact" when its worst miss was small beside the LARGEST value of the
 * sample. On a domain of many decades that lets anything pass wherever the output is small, and
 * false laws stood in the published file: V3 = 6.62·V4 for a Stirling engine, the photons
 * collected equal to snr², the golden ratio exact between two Fibonacci numbers.
 *
 * This file is a second authority. It does not load the page. It takes api/invariants.json,
 * asks the same laboratories through core/atlas/instruments.mjs at points of its own (another
 * seed, another generator) and applies every relation the census calls exact:
 *   1. laws of one output in the inputs, over the whole domain and inside a named limit
 *   2. constants, aliases (with their sign), products, sums; and the relations between two
 *      laboratories, or through a middle one, with the value carried over as the bus carries it
 * and judges every point by the terms that meet AT THAT POINT; how many points it gets does not hang on how busy the machine is (v4.459). A value that ought to be zero is
 * zero only to rounding (a winding of 1.3e-17): where one term is exactly nothing and what is
 * left is ten decades below the smallest point that has all its terms, the point agrees.
 *      and the laws found one variable at a time, whose coefficients the file gives as numbers
 *   2d. no law is a curve through as many points as it has coefficients, and no relation with two
 *      unnamed numbers in it holds to 1e-9 and no better: both are fits
 *   3. MUTATIONS: the false laws of the old census are put back and must be caught; a true law
 *      with its constant moved by one part in a million must be caught too
 *   4. the old rule is shown to pass what the new one refuses
 *   5. what the census itself withdrew is not among what it states
 */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), read = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const { INSTRUMENTS } = await import('../core/atlas/instruments.mjs');
let pass = 0, fail = 0; const ok = (n, c, d) => { c ? pass++ : fail++; console.log((c ? '  PASS — ' : '  FAIL — ') + n + (d ? ' :: ' + d : '')); };
const J = read('api/invariants.json'), M = read('api/manifest.json'), decl = new Map(M.instruments.map(i => [i.id, i])), byId = new Map(J.laboratories.map(r => [r.id, r]));
const TOL = 1e-7;   /* the file carries eight to nine digits of every coefficient */

/* a generator of its own (mulberry32), so that no point is one the finder saw */
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* the two ends of the quantum room, stated here in its own terms: k_B·T and h·c·n^{1/3} a billionth of mc² (and nothing near the speed of light), or a billion times it */
const HC = 6.62607015e-34 * 299792458, KB = 1.380649e-23, C2 = 299792458 ** 2;
const END = { qregime: { slow: q => Math.max(KB * q.temperature, HC * Math.cbrt(q.number_density)) < 1e-9 * q.mass * C2 && q.speed < 3e4, light: q => q.mass * C2 < 1e-9 * Math.min(KB * q.temperature, HC * Math.cbrt(q.number_density)) } };

/* one value of an input: across its domain, or within a decade of the value the laboratory opens with, where a term of order one is not hidden by a domain of twelve decades */
const draw = (f, u, near, whole) => { const n = f.default * 10 ** (2 * u - 1), v = near && f.default && n >= f.min && n <= f.max ? n : f.min > 0 && f.max / f.min > 100 ? Math.exp(Math.log(f.min) + u * Math.log(f.max / f.min)) : f.min + u * (f.max - f.min); return whole ? Math.round(v) : v; };
/* answers of one laboratory at fresh points of its declared domain, every second one near the values it opens with */
async function answers(id, want, ms, limit, seed) {
  const I = decl.get(id), F = INSTRUMENTS[id], r = byId.get(id); if (!I || !F || !r) return null;
  const vary = new Set((r.across || {}).varied || []), ints = new Set(r.integer_inputs || []), rnd = rng(seed), out = [], t0 = Date.now(), gate = limit ? (END[id] || {})[limit] : null; if (limit && !gate) return null;
  for (let k = 0; k < want * (gate ? 4000 : 6) && out.length < want && Date.now() - t0 < ms; k++) {
    const q = {}; for (const f of I.inputs) q[f.name] = f.type !== 'number' || f.min == null || f.max == null || !(f.max > f.min) || !vary.has(f.name) ? f.default : draw(f, rnd(), k % 2 && !gate, ints.has(f.name));
    if (gate && !gate(q)) continue; let y = null; try { y = await F(q); } catch { continue; } if (y) out.push([q, y]); }
  return out; }

/* the factors a law may be written in */
const FN = [[n => n, x => x], [n => n + '²', x => x * x], [n => n + '³', x => x ** 3], [n => '√' + n, Math.sqrt], [n => n + '^{3/2}', x => x ** 1.5], [n => n + '^{5/2}', x => x ** 2.5], [n => n + '^{1/3}', Math.cbrt], [n => n + '^{2/3}', x => Math.cbrt(x * x)],
  [n => '1/' + n, x => 1 / x], [n => '1/' + n + '²', x => 1 / (x * x)], [n => '1/' + n + '³', x => x ** -3], [n => '1/' + n + '⁴', x => x ** -4], [n => '1/√' + n, x => 1 / Math.sqrt(x)], [n => n + '^{-1/3}', x => 1 / Math.cbrt(x)], [n => n + '^{-2/3}', x => 1 / Math.cbrt(x * x)], [n => n + '^{-3/2}', x => x ** -1.5],
  [n => 'ln ' + n, Math.log], [n => 'cos ' + n, Math.cos], [n => 'sin ' + n, Math.sin], [n => 'cos(' + n + '/2)', x => Math.cos(x / 2)], [n => 'sin(' + n + '/2)', x => Math.sin(x / 2)]];
const names = q => Object.keys(q).filter(k => typeof q[k] === 'number');
const factor = (tag, q) => { for (const n of names(q)) { for (const [w, f] of FN) if (w(n) === tag) return f(q[n]); for (const m of names(q)) if (tag === n + '·' + m) return q[n] * q[m]; } return NaN; };
const power = p => { const [a, b] = String(p).split('/').map(Number); return b ? a / b : a; };
const num = v => typeof v === 'number' ? v : NaN;   /* a laboratory that has nothing to say returns null, and null is not zero */
const out1 = (t, y) => t in y ? num(y[t]) : t.endsWith('²') && t.slice(0, -1) in y ? num(y[t.slice(0, -1)]) ** 2 : NaN;

/* a relation at one answer, as terms that add up to nothing when it holds; a constant that is zero is no term */
const plus = c => c ? [-c] : [], size = v => Math.abs(v);
const terms = {
  law: (l, q, y) => { const v = num(y[l.output]); if (l.kind === 'power') { let f = l.constant; for (const [k, p] of Object.entries(l.exponents)) f *= Math.pow(q[k], power(p)); return [v, -f]; }
    const head = l.law.split('=')[0].trim(); return [head.endsWith('²') ? v * v : head.endsWith('⁻¹') ? 1 / v : v, ...plus(l.constant), ...l.terms.map(k => -k.coefficient * factor(k.term, q))]; },
  constant: (c, q, y) => [num(y[c.name]), ...plus(c.value)],
  alias: (a, q, y) => a.magnitudes ? [size(num(y[a.name])), -size(num(y[a.of])) * a.factor] : [num(y[a.name]), -num(y[a.of]) * a.factor],
  /* through logarithms (v4.459): R⁸ of a shell of the ladder is beyond the largest number a machine holds, though the product it stands in is not */
  product: (p, q, y) => { let ln = 0, sg = 1; p.terms.forEach((t, i) => { const x = out1(t, y), e = p.exponents[i]; if (x < 0 && !p.magnitudes) sg *= Number.isInteger(e) ? (e % 2 ? -1 : 1) : NaN; ln += e * Math.log(size(x)); }); return [sg * Math.exp(ln), -p.value]; },
  sum: (p, q, y) => [...p.terms.map((t, i) => p.coefficients[i] * out1(t, y)), ...plus(p.value)] };
const say = { law: l => l.law, constant: c => `${c.name} = ${c.value}`, alias: a => a.magnitudes ? `|${a.name}| = |${a.of}| × ${a.factor}` : `${a.name} = ${a.of} × ${a.factor}`, product: p => p.terms.map((t, i) => t + '^' + p.exponents[i]).join(' · ') + ' = ' + p.value, sum: p => p.terms.map((t, i) => p.coefficients[i] + '·' + t).join(' + ') + ' = ' + p.value };
const judge = (kind, r, A) => { const T = A.map(([q, y]) => terms[kind](r, q, y)).filter(L => L.every(Number.isFinite)), S = T.map(L => L.reduce((s, v) => s + Math.abs(v), 0)), full = S.filter((s, t) => s > 0 && !T[t].includes(0)), least = full.length ? Math.min(...full) : Math.max(0, ...S);
  let bad = 0, worst = 0; T.forEach((L, t) => { if (!(S[t] > 0) || (kind === 'constant' && S[t] < 1e-12) || (L.includes(0) && S[t] <= 1e-10 * least)) return; const d = Math.abs(L.reduce((s, v) => s + v, 0)) / S[t]; worst = Math.max(worst, d); if (d > TOL) bad++; }); return { n: T.length, bad, worst }; };

/* 1, 2 · everything the census calls exact */
const tally = { law: [0, 0], constant: [0, 0], alias: [0, 0], product: [0, 0], sum: [0, 0] }, wrong = [], unasked = []; let labs = 0, points = 0, inLimits = 0; const kept = {};
for (const r of J.laboratories) { const a = r.across || {}, sets = [[null, a]].concat((r.limits || []).map(l => [l.limit, { laws: l.laws }]));
  for (const [limit, S] of sets) { const rel = [...(S.laws || []).filter(l => l.exact).map(l => ['law', l]), ...(S.constants || []).filter(c => c.exact).map(c => ['constant', c]), ...(S.aliases || []).map(c => ['alias', c]), ...(S.products || []).filter(p => p.exact).map(p => ['product', p]), ...(S.sums || []).filter(p => p.exact).map(p => ['sum', p])]; if (!rel.length) continue;
    const A = await answers(r.id, 28, limit ? 1200 : 220, limit, 40961 + r.id.length * 977); if (!A || A.length < 5) { unasked.push(`${r.id}${limit ? ' (' + limit + ')' : ''} ${rel.length}`); continue; }
    labs++; points += A.length; if (['disp', 'he', 'photon'].includes(r.id)) kept[r.id] = A;
    for (const [kind, x] of rel) { const g = judge(kind, x, A); if (g.n < 5) { unasked.push(`${r.id}.${x.output || x.name || kind}`); continue; } tally[kind][0]++; if (limit) inLimits++; if (g.bad) { tally[kind][1]++; wrong.push(`${r.id}${limit ? ' (' + limit + ')' : ''}: ${say[kind](x)} — misses ${g.bad} of ${g.n}`); } } } }
const asked = Object.values(tally).reduce((s, t) => s + t[0], 0);
ok('EVERY EXACT RELATION OF THE CENSUS HOLDS AT EVERY FRESH POINT: laws, constants, aliases with their signs, products and sums, each judged by the terms that meet at the point and not by the largest value of a sample',
  asked > 500 && !wrong.length, wrong.length ? `${wrong.length} WRONG: ${wrong.slice(0, 8).join(' | ')}` : `${asked} relations of ${labs} laboratories at ${points} answers: ` + Object.entries(tally).map(([k, t]) => `${t[0]} ${k === 'alias' ? 'aliases' : k + 's'}`).join(', '));
ok('and the laws inside a limit are among them, asked inside that limit as this file states it', inLimits >= 10, `${inLimits} laws in a limit · not asked here (a laboratory that needs a browser, or too few answers): ${unasked.length}`);

/* 2b · between two laboratories, and through a middle one: the first is asked in its domain, the value it publishes goes into the next, converted where the bus converts */
{ const L = M.bus.links, link = (a, b) => L.find(l => l.from === a && l.to === b), paths = [...J.across_the_bus.map(r => [r, [link(r.from, r.to)]]), ...J.through_a_middle_laboratory.map(r => [r, r.chain.map(c => link(...c.split('→')))])], bad = [], absent = []; let n = 0, ways = 0;
  for (const [r, path] of paths) { const rel = [...(r.aliases || []).map(c => ['alias', c]), ...(r.products || []).filter(p => p.exact).map(p => ['product', p]), ...(r.sums || []).filter(p => p.exact).map(p => ['sum', p])]; if (!rel.length) continue; const name = r.chain ? r.chain.join(' ⇒ ') : r.from + '→' + r.to;
    if (path.some(l => !l)) { bad.push(name + ': no such link'); continue; } const first = path[0].from.split('.')[0], A = [];
    if (path.some(l => !INSTRUMENTS[l.to.split('.')[0]])) { absent.push(name); continue; }
    for (const [q, y0] of await answers(first, 60, 1500, null, 7717 + n) || []) { const y = Object.fromEntries(Object.entries(y0).map(([k, v]) => [first + '.' + k, v])); let whole = true;
      for (const l of path) { const [lab, input] = l.to.split('.'), f = decl.get(lab).inputs.find(i => i.name === input), v = y[l.from] * (l.converted ? l.scale : 1); if (!(v >= f.min && v <= f.max)) { whole = false; break; }
        let z = null; try { z = await INSTRUMENTS[lab]({ ...Object.fromEntries(decl.get(lab).inputs.map(i => [i.name, i.default])), [input]: v }); } catch { } if (!z) { whole = false; break; } for (const k in z) y[lab + '.' + k] = z[k]; }
      if (whole) A.push([q, y]); if (A.length >= 16) break; }
    if (A.length < 5) { absent.push(name); continue; } ways++; for (const [kind, x] of rel) { const g = judge(kind, x, A); if (g.n < 5 && !g.bad) { absent.push(`${name} (${say[kind](x)}: ${g.n} points)`); continue; } n++; if (g.bad) bad.push(`${name}: ${say[kind](x)} — misses ${g.bad} of ${g.n}`); } }
  ok('AND SO DO THE RELATIONS BETWEEN LABORATORIES, two in a row or three: the value one publishes is carried into the next as the bus carries it', n > 40 && !bad.length, bad.length ? `${bad.length} WRONG: ${bad.slice(0, 6).join(' | ')}` : `${n} relations on ${ways} ways · not walked here: ${absent.length}`); }

/* 2c · laws found one variable at a time, with the coefficients the file gives as numbers */
const XY = (tag, v) => tag === '1' ? 1 : tag === '(−1)^y' ? (Math.round(v) % 2 ? -1 : 1) : factor(tag.replace(/y/g, 'x'), { x: v });
const coef = (c, x) => { if (typeof c === 'number') return c; if (!c) return NaN; if ('power' in c) return c.constant * Math.pow(x, c.power); let v = c.constant; for (const [t, b] of c.terms) v += b * XY(t, x); return c.of === '²' ? (c.negative ? -1 : 1) * Math.sqrt(v) : c.of === '⁻¹' ? 1 / v : v; };
const lawAt = (l, x, y, v) => l.mode === 'basis' ? [...l.terms.map(t => coef('coefficient' in t ? t.coefficient : Math.round(x) % 2 ? t.odd : t.even, x) * XY(t.basis, y)), -v] : [...l.numerator.map((c, j) => coef(c, x) * y ** j), ...l.denominator.map((c, j) => -v * coef(c, x) * y ** j)];
const sepPoints = new Map(); async function pairs(id, l, want, ms) { const key = id + '|' + l.inner + '|' + l.outer; if (sepPoints.has(key)) return sepPoints.get(key); const I = decl.get(id), a = I.inputs.find(f => f.name === l.inner), b = I.inputs.find(f => f.name === l.outer), ints = new Set(byId.get(id).integer_inputs || []), rnd = rng(90001 + key.length * 31), out = [], t0 = Date.now(), base = Object.fromEntries(I.inputs.map(f => [f.name, f.default]));
  for (let k = 0; k < want * 5 && out.length < want && Date.now() - t0 < ms; k++) { const x = draw(b, rnd(), k % 2, ints.has(l.outer)), y = draw(a, rnd(), k & 2, ints.has(l.inner)); let z = null; try { z = await INSTRUMENTS[id]({ ...base, [l.outer]: x, [l.inner]: y }); } catch { continue; } if (z) out.push([x, y, z]); }
  sepPoints.set(key, out); return out; }
const judgeSep = (l, P) => { const T = P.map(([x, y, z]) => lawAt(l, x, y, num(z[l.output]))).filter(t => t.every(Number.isFinite)); let bad = 0, worst = 0; const S = T.map(t => t.reduce((s, v) => s + Math.abs(v), 0)), top = Math.max(0, ...S); T.forEach((t, i) => { if (!(S[i] > 0)) return; const d = Math.abs(t.reduce((s, v) => s + v, 0)) / S[i]; worst = Math.max(worst, d); if (d > TOL) bad++; }); return { n: T.length, bad, worst }; };
{ const bad = [], absent = []; let n = 0; const all = J.laboratories.flatMap(r => (Array.isArray(r.separable) ? r.separable : []).map(l => [r.id, l]));
  for (const [id, l] of all) { if (!INSTRUMENTS[id]) { absent.push(id); continue; } const g = judgeSep(l, await pairs(id, l, 16, 150)); if (g.n < 5) { absent.push(id + '.' + l.output); continue; } n++; if (g.bad) bad.push(`${id}: ${l.law} — misses ${g.bad} of ${g.n}, by ${g.worst.toExponential(0)}`); }
  ok('AND SO DO THE LAWS FOUND ONE VARIABLE AT A TIME, half of the points within a decade of the values a laboratory opens with', n > 100 && !bad.length, bad.length ? `${bad.length} WRONG: ${bad.slice(0, 6).join(' | ')}` : `${n} laws · not asked here: ${absent.length}`);
  /* what stood there before: the strong-shock limit, written as if it held for every shock */
  const old = [['rmhd', { output: 'pressure_jump', mode: 'basis', inner: 'mach', outer: 'B', terms: [{ basis: 'y²', coefficient: 1.25 }], law: 'pressure_jump = 5/4·mach²' }], ['imp', { output: 'vswr', mode: 'basis', inner: 'z_real', outer: 'z_imag', terms: [{ basis: 'y', coefficient: 1 }], law: 'vswr = z_real' }], ['cyc', { output: 'mercury_perihelion_rate', mode: 'basis', inner: 'semi_major_axis', outer: 'eccentricity', terms: [{ basis: '1/y', coefficient: { constant: 0, terms: [['x²', -4.19511e-13]], of: '⁻¹' } }], law: 'mercury_perihelion_rate = 1/(−4.19511e-13·e²)·1/a' }]], M3 = []; for (const [id, l] of old) M3.push([id, l, judgeSep(l, await pairs(id, l, 24, 600))]);
  const jump = all.find(([id, l]) => id === 'rmhd' && l.output === 'pressure_jump'), g = jump && judgeSep(jump[1], await pairs('rmhd', jump[1], 24, 600));
  ok('MUTATION — three laws that were true only for a strong shock, a large impedance and no orbit at all are caught, and the shock condition of Rankine and Hugoniot that took the place of the first stands', M3.every(([, , q]) => q.n >= 5 && q.bad > q.n / 3) && !!g && !g.bad, M3.map(([id, l, q]) => `${id}: ${l.law} misses ${q.bad} of ${q.n}`).join(' · ') + (jump ? ` · now ${jump[1].law}` : ' · no law for the pressure jump')); }

/* 2d · a curve through as many points as it has coefficients is no law: an input that can only be 1, 2, 3 or 4 offers four points, however many answers are taken beside it */
{ const many = (r, l) => [...new Set(l.terms.flatMap(t => decl.get(r.id).inputs.filter(f => f.type === 'number' && FN.some(([w]) => t.term.split('·').some(q => q === w(f.name))))))].reduce((n, f) => n * ((r.integer_inputs || []).includes(f.name) ? Math.floor(f.max) - Math.ceil(f.min) + 1 : Infinity), 1);
  const thin = (r, l) => l.kind === 'sum' && many(r, l) < l.terms.length + 2, unnamed = c => { for (let q = 1; q <= 12; q++) if (Math.abs(c * q - Math.round(c * q)) < 1e-6 * q * Math.max(1, Math.abs(c))) return false; return true; }, fit = p => p.exact && p.spread >= 1e-12 && p.coefficients.filter(unnamed).length >= 2;
  const L = J.laboratories.flatMap(r => [...((r.across || {}).laws || []), ...(r.limits || []).flatMap(l => l.laws || [])].filter(l => l.exact).map(l => [r, l])), curves = L.filter(([r, l]) => thin(r, l)), sums = J.laboratories.flatMap(r => ((r.across || {}).sums || []).map(p => [r, p])), fits = sums.filter(([, p]) => fit(p));
  const lock = byId.get('s3lock'), old = { kind: 'sum', law: 'rigidity_gap = 0.45796 − 0.123287·k^{3/2} + 1.46972·k − 0.137727·k^{-3/2}', terms: ['k^{3/2}', 'k', 'k^{-3/2}'].map(term => ({ term })) }, now = (lock.across.laws || []).find(l => l.output === 'weight_same'), pair = { exact: true, spread: 8.8e-10, coefficients: [1, -53.2256673545809, 16.6727319907906] };
  ok('NO LAW IS A CURVE THROUGH AS MANY POINTS AS IT HAS COEFFICIENTS, and no relation with two unnamed numbers holds to a billionth and no better; MUTATION — the four-term curve through the four levels of the locked spinor, and a parabola between two numbers of an attractor, both of the kind the census once printed as laws, are caught, while k/(k + 2), three points for two coefficients and one to spare, stands',
    L.length > 200 && !curves.length && !fits.length && thin(lock, old) && fit(pair) && !!now && !thin(lock, now), [...curves.map(([r, l]) => r.id + ': ' + l.law), ...fits.map(([r, p]) => r.id + ': ' + say.sum(p))].slice(0, 5).join(' | ') || `${L.length} laws and ${sums.length} sums looked at` + (now ? ` · ${now.law}` : ' · no law for weight_same')); }

/* 3 · mutations: what the old census said, put back */
const old = [['he', 'sum', { terms: ['V3', 'V4'], coefficients: [1, -6.6201], value: 0 }], ['photon', 'sum', { terms: ['photons_collected', 'snr²'], coefficients: [1, -1], value: 0 }], ['anyon', 'sum', { terms: ['dim_to_tau', 'dim_to_vacuum'], coefficients: [1, -(1 + Math.sqrt(5)) / 2], value: 0 }], ['disp', 'law', { output: 'phase_velocity', kind: 'sum', law: 'phase_velocity² = 1/k²', constant: 0, terms: [{ term: '1/k²', coefficient: 1 }] }]];
const A3 = []; for (const [id, kind, x] of old) { const A = kept[id] || await answers(id, 60, 1500, null, 7); A3.push([id, kind, x, A, judge(kind, x, A || [])]); }
ok('MUTATION — four false relations of the published census are put back, and each is caught', A3.every(([, , , , g]) => g.n >= 10 && g.bad > 0), A3.map(([id, k, x, , g]) => `${id}: ${say[k](x)} misses ${g.bad} of ${g.n}`).join(' · '));
{ const l = (byId.get('disp').across.laws || []).find(x => x.output === 'phase_velocity'), A = kept.disp || [], t = l && judge('law', l, A), moved = l && judge('law', { ...l, terms: l.terms.map((k, i) => i ? k : { ...k, coefficient: k.coefficient * (1 + 1e-6) }) }, A);
  ok('MUTATION — the true law of the same output, phase_velocity² = 1/k² + 1, holds; moved by one part in a million it does not', !!l && t.bad === 0 && t.n >= 10 && moved.bad > 0, l ? `${l.law}: worst ${t.worst.toExponential(1)} · moved: misses ${moved.bad} of ${moved.n}` : 'the law is missing'); }

/* 4 · the old rule passes what the new one refuses */
{ const [, , x, A] = A3[3], v = A.map(([q, y]) => [y.phase_velocity ** 2, 1 / q.k ** 2]), top = Math.max(...v.map(p => p[0])), oldRule = Math.max(...v.map(([a, b]) => Math.abs(a - b))) / top, small = A.map(([q]) => q.k).sort((a, b) => a - b)[0];
  const wide = [1e-4, 1e-3, 0.01, 0.1, 1, 2].map(k => [1 / k ** 2 + 1, 1 / k ** 2]), was = Math.max(...wide.map(([a, b]) => Math.abs(a - b))) / Math.max(...wide.map(p => p[0])), is = Math.max(...wide.map(([a, b]) => Math.abs(a - b) / (a + b)));
  ok('THE OLD RULE, SHOWN: with k from 10⁻⁴ to 2 the false law 1/k² differs from the true 1/k² + 1 by one part in a hundred million of the largest value and by a third of the value itself at the other end; divided by the largest value it looks exact', was < 1.1e-8 && is > 0.1 && oldRule > 0, `beside the largest value ${was.toExponential(1)} · at its own point ${is.toFixed(2)} · in this file's own sample k starts at ${small.toExponential(1)}`); }

/* 5 · withdrawn is withdrawn */
{ const W = [...J.laboratories.flatMap(r => [r.across, r.along, { withdrawn: (r.separable_withdrawn || []).map(w => ({ text: w.law })) }]), ...J.across_the_bus, ...J.through_a_middle_laboratory].flatMap(a => ((a || {}).withdrawn || []).map(w => [a, w])), still = W.filter(([a, w]) => { const all = [...(a.laws || []).map(say.law), ...(a.constants || []).filter(c => c.exact).map(say.constant)]; return all.includes(w.text); });
  ok('what the census found on forty-eight answers and lost on fresh ones is recorded by name and is not stated as a law', J.counts.withdrawn_at_fresh_answers === W.length && !still.length && /every exact relation is then applied/.test((J.method || {}).fresh || ''), `${W.length} withdrawn: ${W.slice(0, 6).map(([, w]) => w.text).join(' · ') || 'none'}`); }

/* 6 · the page does the same before it shows a relation, and the script before it writes one */
{ const SRC = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), INV = fs.readFileSync(path.join(ROOT, 'scripts', 'invariants.mjs'), 'utf8');
  ok('the wiring: one rule judges every point in the page (invWorst), laws, sums and coefficients pass through it, and what was found is applied to answers with another seed in the panel and in the census',
    /function invWorst\(T,M\)\{/.test(SRC) && (SRC.match(/invWorst\(\[/g) || []).length >= 4 && /function invFresh\(id,along,limit,A,rounds,done\)\{/.test(SRC) && /find:\(id,along,limit,rounds\)=>/.test(SRC) && /invFresh\(id,along,null,A,1,/.test(SRC) && /const ROUNDS = 4;/.test(INV) && /HCC_INVARIANTS\.find\(id, along, limit, rounds\)/.test(INV)); }

console.log(`\n  ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
