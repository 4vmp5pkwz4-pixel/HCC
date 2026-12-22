/* flat-null-skies.mjs — the grey band of the laboratory «Flat universes» (v4.448), reproducible.
   The question of the matched-circle search is: does the measured sky hold two rings that agree better than two rings of a sky without
   such pairs ever would? The band answers it: skies of an endless space are drawn with the angular spectrum of the measured map itself
   and searched by the very code of the page (FSK-MATH, lifted from index.html), and for every ring radius the middle 95 % of their best
   matches is kept.

     node scripts/flat-null-skies.mjs planck                the measured sky: best match per radius, spectrum
     node scripts/flat-null-skies.mjs null 0 80             eighty simulated skies, seeds 0 … 79 (about 1.3 s each)
     node scripts/flat-null-skies.mjs null 0 240 --band     the band, the largest excess of the measured sky and its global p

   The map is Planck 2018 as the page carries it, reduced to 256 × 128 pixels in Galactic coordinates and brought to mean 0, variance 1. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
export const W = 256, H = 128, LMAX = 90, DIRS = 1700, RADII = 45;
/* the page's own kernel */
export function kernel(src = rd('index.html')) {
  const a = src.indexOf('/* ═══ FSK-MATH-BEGIN'), b = src.indexOf('/* ═══ FSK-MATH-END'); if (a < 0 || b < a) throw new Error('FSK-MATH is not in index.html');
  const line = s => { const i = src.indexOf(s); if (i < 0) throw new Error(s); return src.slice(i, src.indexOf('\n', i)); };
  return new Function(src.slice(a, b) + '\n' + line('function fskNorm(') + '\n' + line('const fskBand=') + '\nreturn {FSK_SPACES,fskSpace,fskAct,fskInverse,fskImages,fskLoop,fskPairs,fskCircle,fskRoom,fskWaves,fskFieldAt,fskGrid,fskSky,fskMatch,fskSearch,fskNorm,fskBand,FSK_KEPLER};')();
}
export function measured() { const D = JSON.parse(rd('docs/apex/flat-universe-planck-256.json')), b = Buffer.from(D.int8, 'base64'), M = new Float32Array(W * H); for (let i = 0; i < M.length; i++) M[i] = b.readInt8(i) * D.unit; return M; }
export function best(F, M, mirror) { const it = F.fskSearch(M, W, H, { dirs: DIRS, radii: RADII, n: 64, mirror: !!mirror, mask: F.fskBand }); for (;;) { const r = it.next(); if (r.done) return [...r.value.best]; } }
/* spherical harmonics on the pixel centres of the map, real fields, up to LMAX */
function legendre(L, x) { const P = [], s = Math.sqrt(Math.max(0, 1 - x * x)); let pmm = Math.sqrt(1 / (4 * Math.PI));
  for (let m = 0; m <= L; m++) { if (m > 0) pmm *= -Math.sqrt((2 * m + 1) / (2 * m)) * s; const r = new Float64Array(L + 1); r[m] = pmm; if (m < L) r[m + 1] = Math.sqrt(2 * m + 3) * x * pmm;
    for (let l = m + 2; l <= L; l++) r[l] = Math.sqrt((4 * l * l - 1) / (l * l - m * m)) * (x * r[l - 1] - Math.sqrt(((l - 1) ** 2 - m * m) / (4 * (l - 1) ** 2 - 1)) * r[l - 2]); P.push(r); } return P; }
let PLM = null; const plm = () => PLM || (PLM = Array.from({ length: H }, (_, j) => legendre(LMAX, Math.cos(Math.PI * (j + 0.5) / H))));
export function spectrum(M) { const L = LMAX, re = [], im = [], P = plm(); for (let m = 0; m <= L; m++) { re.push(new Float64Array(L + 1)); im.push(new Float64Array(L + 1)); }
  for (let j = 0; j < H; j++) { const w = 2 * Math.PI / W * (Math.cos(Math.PI * j / H) - Math.cos(Math.PI * (j + 1) / H)); for (let m = 0; m <= L; m++) { let c = 0, s = 0; for (let i = 0; i < W; i++) { const f = 2 * Math.PI * m * (i + 0.5) / W; c += M[j * W + i] * Math.cos(f); s -= M[j * W + i] * Math.sin(f); } for (let l = m; l <= L; l++) { re[m][l] += w * c * P[j][m][l]; im[m][l] += w * s * P[j][m][l]; } } }
  const C = new Float64Array(L + 1); for (let l = 0; l <= L; l++) { let t = re[0][l] ** 2 + im[0][l] ** 2; for (let m = 1; m <= l; m++) t += 2 * (re[m][l] ** 2 + im[m][l] ** 2); C[l] = t / (2 * l + 1); } return C; }
/* one sky of an endless space: independent Gaussian amplitudes with the spectrum C, monopole and dipole left out */
export function endless(F, C, seed) { let s = seed * 2654435761 >>> 0 || 1; const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }, g = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()); for (let i = 0; i < 20; i++) rnd();
  const L = LMAX, re = [], im = [], P = plm(), M = new Float32Array(W * H); for (let m = 0; m <= L; m++) { re.push(new Float64Array(L + 1)); im.push(new Float64Array(L + 1)); for (let l = Math.max(2, m); l <= L; l++) { const k = Math.sqrt(C[l]); if (m === 0) re[0][l] = k * g(); else { re[m][l] = k * g() / Math.SQRT2; im[m][l] = k * g() / Math.SQRT2; } } }
  for (let j = 0; j < H; j++) { const c = new Float64Array(L + 1), q = new Float64Array(L + 1); for (let m = 0; m <= L; m++) for (let l = Math.max(2, m); l <= L; l++) { c[m] += re[m][l] * P[j][m][l]; q[m] += im[m][l] * P[j][m][l]; }
    for (let i = 0; i < W; i++) { let v = c[0]; for (let m = 1; m <= L; m++) { const f = 2 * Math.PI * m * (i + 0.5) / W; v += 2 * (c[m] * Math.cos(f) - q[m] * Math.sin(f)); } M[j * W + i] = v; } }
  return F.fskNorm(M, W, H); }
/* the largest excess over the simulated mean, in standard deviations, over ring radii 12° … 82°; p = how often an endless sky does better */
export function judge(planck, nulls) { const n = RADII, a0 = 5, a1 = 40, mean = [], sd = [], lo = [], hi = []; for (let a = 0; a < n; a++) { const v = nulls.map(r => r[a]).sort((x, y) => x - y), m = v.reduce((x, y) => x + y, 0) / v.length, q = f => { const t = f * (v.length - 1), i = Math.floor(t); return v[i] + (t - i) * ((v[i + 1] ?? v[i]) - v[i]); }; mean.push(m); sd.push(Math.sqrt(v.reduce((x, y) => x + (y - m) ** 2, 0) / (v.length - 1)) || 1); lo.push(q(0.025)); hi.push(q(0.975)); }
  const z = r => { let b = [-9, 0]; for (let a = a0; a <= a1; a++) { const t = (r[a] - mean[a]) / sd[a]; if (t > b[0]) b = [t, a]; } return b; }, P = z(planck), up = nulls.filter(r => z(r)[0] >= P[0]).length;
  return { skies: nulls.length, largestExcessSigma: P[0], atRadiusDeg: 2 * (P[1] + 1), globalP: (1 + up) / (1 + nulls.length), lo, hi, radiiAboveBand: planck.filter((s, a) => s > hi[a] + 1e-9 && a < n - 1).length }; }
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const F = kernel(), M = measured(), B = best(F, M), C = spectrum(M), mode = process.argv[2] || 'planck', r3 = v => v.map(x => +x.toFixed(3));
  if (mode === 'planck') console.log(JSON.stringify({ best: r3(B), spectrum: [...C].slice(2, 12).map(x => +x.toPrecision(3)) }));
  else { const a = +(process.argv[3] || 0), n = +(process.argv[4] || 20), N = []; for (let i = 0; i < n; i++) N.push(best(F, endless(F, C, a + i))); const J = judge(B, N); console.log(JSON.stringify(process.argv.includes('--band') ? { ...J, lo: r3(J.lo), hi: r3(J.hi) } : { ...J, lo: undefined, hi: undefined })); } }
