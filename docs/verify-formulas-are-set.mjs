/* verify-formulas-are-set.mjs — a formula is seen as a formula and stays the text it was (v4.450)
   The laboratories write T_c, A_n^{2m} and e^{−νκt} as plain text. The page now sets such a line: index below, power above, the marks out
   of sight. What is checked, on the page's own functions:
     1. sixty lines set by hand come out as they should, numbers, knots, fractions, script letters and nested powers among them;
     2. every string of the page that holds a mark is, joined again, the string it was: nothing is lost, nothing is added;
     3. a name is not a formula: every key of the instruments, every published quantity and every file of the repository stays whole;
     4. on a canvas the pieces carry no marks, an index stands lower and a power higher than the line, both smaller, deeper ones smaller still;
     5. in the page's text the marks are still there: textContent of a set line is the line (the page's own writer, run on a small document);
     6. the order: the dictionary's observer is the older one, a change of language gives it the whole lines back first, a tap goes to the
        button and not to the index, the headset reads the line and not its pieces;
     7. broken versions of the parser are caught by 1 and 3.
   Since v4.452 a number as a machine writes it, 2.2558e-3 or 1e-7, is a formula too: seen as 2.2558·10⁻³ and 10⁻⁷, a zeroth power leaves the
   number alone, and a colour, a hash or a name with an e between its digits is none. It goes through 1, 2, 4, 5 and 7 like the others.
   NOT checked here: how it looks (a browser walk does that), and whether every formula of the page is written so that it can be told from a name. */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), H = rd('index.html');
let pass = 0, fail = 0; const check = (ok, claim, nums) => { if (ok) pass++; else fail++; console.log(`${ok ? 'PASS' : 'FAIL'} — ${claim} :: ${nums}`); };
const A = '/* ═══ FX-MATH-BEGIN ═══ */', B = '/* ═══ FX-MATH-END ═══ */', core = H.slice(H.indexOf(A), H.indexOf(B)), dom = H.slice(H.indexOf(B), H.indexOf('globalThis.HCC_FORMULAS='));
const load = (src, extra = '') => { const c = vm.createContext({ console }); vm.runInContext(src + ';globalThis.X={parse:fxParse,flat:fxFlat};' + extra, c); return c.X; };
const X = load(core), show = (P, s) => { const p = P(s); return p ? p.map(e => typeof e === 'string' ? e : e.ten !== undefined ? (e.ten ? e.ten + '↑[' + (e.minus ? '−' : '') + e.body + ']' : '') : (e.k < 0 ? '↓[' : '↑[') + show(P, e.body) + ']').join('') : s; };

/* 1 */
const CASES = [['T_c = 9.2 K', 'T↓[c] = 9.2 K'], ['Σ_n Tr A_n^{2m} z^n = P_m(z)/(1 − z − z²)^{m+1}', 'Σ↓[n] Tr A↓[n]↑[2m] z↑[n] = P↓[m](z)/(1 − z − z²)↑[m+1]'], ['144 words = F_12 ·', '144 words = F↓[12] ·'], ['e^{−νκt}', 'e↑[−νκt]'],
  ['ψ = e^{iθ_L}', 'ψ = e↑[iθ↓[L]]'], ['10^-34 J', '10↑[-34] J'], ['10^6', '10↑[6]'], ['(a)^2k', '(a)↑[2k]'], ['k_BT_c', 'k↓[B]T↓[c]'], ['k_B T', 'k↓[B] T'], ['k_B', 'k↓[B]'], ['2T_c/ħ', '2T↓[c]/ħ'], ['log_2 3', 'log↓[2] 3'], ['max_i x', 'max↓[i] x'], ['T^1/2 · r^-3/4', 'T↑[1/2] · r↑[-3/4]'], ['mass^-1/2 · radius^3/2', 'mass↑[-1/2] · radius↑[3/2]'], ['number_density^2/3', 'number_density↑[2/3]'], ['длина ∝ энергия^1/5 · время^2/5', 'длина ∝ энергия↑[1/5] · время↑[2/5]'],
  ['v^2/2 − aT^4/3', 'v↑[2]/2 − aT↑[4]/3'], ['x − x^3/6 + x^5/120', 'x − x↑[3]/6 + x↑[5]/120'], ['3GM^2/5R', '3GM↑[2]/5R'], ['1 − E^2/4', '1 − E↑[2]/4'],
  ['φ^(−2N)', 'φ↑[−2N]'], ['n₃^(1) = 609 250', 'n₃↑[(1)] = 609 250'], ['the rank of H^(s)', 'the rank of H↑[(s)]'], ['z_n against z_(n+1)', 'z↓[n] against z↓[n+1]'], ['C^(l+1)_(n−l)(cos θ)', 'C↑[l+1]↓[n−l](cos θ)'], ['(a^(3−γ))^(1/(3−γ))', '(a↑[3−γ])↑[1/(3−γ)]'], ['‖u‖_{L³} · SLE_κ · Mat_5(ℂ)', '‖u‖↓[L³] · SLE↓[κ] · Mat↓[5](ℂ)'], ['Symmetry_(physics)', 'Symmetry_(physics)'], ['Ω_K=0.01', 'Ω↓[K]=0.01'],
  ['E_{k,σ}·τ^{−1/2+h/3}', 'E↓[k,σ]·τ↑[−1/2+h/3]'], ['v_g(x)', 'v↓[g](x)'], ['|ψ⟩_A', '|ψ⟩↓[A]'], ['x_1^2+y_2', 'x↓[1]↑[2]+y↓[2]'], ['He^+', 'He↑[+]'], ['S^3', 'S↑[3]'], ['M^-2', 'M↑[-2]'], ['u_xxx', 'u↓[xxx]'], ['ρ_vac', 'ρ↓[vac]'], ['Y_lm', 'Y↓[lm]'],
  ['m^2/s', 'm↑[2]/s'], ['e^x', 'e↑[x]'], ['2^N−1', '2↑[N]−1'], ['(−1)^F', '(−1)↑[F]'], ['A_BT', 'A↓[BT]'], ['g^{±½}', 'g↑[±½]'], ['H_ξ', 'H↓[ξ]'], ['U(1)_Y', 'U(1)↓[Y]'], ['A^⅓·Q^¾', 'A↑[⅓]·Q↑[¾]'], ['φ^−½', 'φ↑[−½]'], ['Z_эфф = 1', 'Z↓[эфф] = 1'],
  ['the knot 5_1', 'the knot 5↓[1]'], ['ℛ_cap', 'ℛ↓[cap]'], ['𝒥_* = 0', '𝒥↓[*] = 0'], ['a*_B', 'a*↓[B]'], ['g_∂', 'g↓[∂]'], ['D_particle = 1', 'D↓[particle] = 1'], ['f_GW≈2', 'f↓[GW]≈2'], ['γ_deg.', 'γ↓[deg].'],
  /* a number as a machine writes it */
  ['2.2558e-3', '2.2558·10↑[−3]'], ['1e-7', '10↑[−7]'], ['3.20e+0', '3.20'], ['A = 1.165e+85 m²', 'A = 1.165·10↑[85] m²'], ['T_c = 9.2e-3 K', 'T↓[c] = 9.2·10↑[−3] K'], ['1e+00', '1'], ['≈ 1.0e6', '≈ 1.0·10↑[6]'], ['(4.71e+122)', '(4.71·10↑[122])'], ['from 1e-10 to 2e4', 'from 10↑[−10] to 2·10↑[4]'], ['−6.02e23 per mole', '−6.02·10↑[23] per mole'],
  /* and these are not formulas */
  ...['#1e3a5f', 'commit 9f3e7b', 'v1e5', '0x1e3', 'scan-1e5.mjs', '2e-', 'e-3', 'x2e-3y', '1.2.3e4', 'B2e4'].map(s => [s, s]),
  ...['rules_growth', 'max_temperature', 'log_lundquist', 'ATLAS_BUS', 'r_drag_model x', 'docs/s_a.mjs', 'galrot.v_observed', 'a_b_c', '_x ^2', 'f(x)^', '1_000', 'snake_case_name', 'x^{}', 'T_{max', 'v1_2', 'no marks at all', '^', '_'].map(s => [s, s])];
{ const bad = CASES.filter(([a, b]) => show(X.parse, a) !== b); check(bad.length === 0 && CASES.length >= 58, 'lines set by hand: an index, a power, both, one inside the other, signs, fractions, script letters, a knot; and names, numbers and loose marks left alone', `${CASES.length} lines · ${bad.length ? bad.slice(0, 3).map(([a]) => a + ' → ' + show(X.parse, a)).join(' | ') : 'all as expected'}`); }

/* 2 */
const lines = H.split('\n').filter(l => l.length < 200000), whole = p => p.map(e => typeof e === 'string' ? e : e.open + e.body + e.close).join('');
{ let n = 0, set = 0, broken = 0, empty = 0, first = ''; for (const l of lines) for (const m of l.matchAll(/'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`|"((?:[^"\\]|\\.)*)"|>([^<>`]{2,300})</g)) { const s = m[1] ?? m[2] ?? m[3] ?? m[4]; if (!/[_^]|\de[+\-−]?\d/.test(s) || s.length > 4000) continue; n++; const p = X.parse(s); if (!p) continue; set++; if (whole(p) !== s) { broken++; first ||= s.slice(0, 80); } if (p.some(e => typeof e !== 'string' && !e.body)) empty++; }
  check(n > 5000 && set > 2500 && broken === 0 && empty === 0, 'every string of the page that holds a mark is, joined again, the string it was, and no index or power is empty', `${n} strings with a mark · ${set} with a formula in them · ${broken} changed${first ? ' (' + first + ')' : ''} · ${empty} empty`); }

/* 3 */
const M = JSON.parse(rd('api/manifest.json')), names = new Set();
{ for (const l of [...M.instruments, ...M.instruments_v2]) { names.add(l.id); for (const q of [...(l.inputs || []), ...(l.outputs || [])]) names.add(q.name); }
  for (const k of M.bus.links) { names.add(k.from); names.add(k.to); }
  for (const l of lines) for (const m of l.matchAll(/ATLAS_BUS\.pub\('([^']+)'/g)) names.add(m[1]);
  for (const d of ['docs', 'scripts', 'data/i18n']) for (const f of fs.readdirSync(path.join(ROOT, d))) names.add(d + '/' + f);
  const keys = [...names].filter(k => /_/.test(k)), wrong = keys.filter(k => /[A-Za-z0-9]{2,}_|\./.test(k) && X.parse(k));
  check(keys.length > 200 && wrong.length === 0, 'a name is not a formula: the inputs and outputs of the instruments, the quantities on the shared bus and the files of the repository are left whole', `${keys.length} names with an underscore · set by mistake: ${wrong.length ? wrong.slice(0, 5).join(', ') : 'none'}`); }

/* 4 */
{ let n = 0, bad = 0; for (const [a] of CASES) { const R = X.flat(a), P = X.parse(a); if (!R !== !P) bad++; if (!R) continue; n++; if (R.some(([t, , q]) => !t || !(q > 0 && q <= 1))) bad++; const plain = P.map(e => typeof e === 'string' ? e : e.ten !== undefined ? (e.ten ? e.ten + (e.minus ? '−' : '') + e.body : '') : show(X.parse, e.body).replace(/[↓↑][[]|]/g, '')).join(''); if (R.map(e => e[0]).join('') !== plain) bad++; }
  const L = X.flat('A_n^{2m}'), D = X.flat('e^{iθ_L}'); const lev = L[0][1] === 0 && L[1][1] < 0 && L[2][1] > 0 && L[1][2] < 1 && L[2][2] < 1, deep = D.at(-1)[2] < D[1][2] && D.at(-1)[1] < D[1][1] && D.at(-1)[1] > 0;
  check(bad === 0 && lev && deep, 'on a canvas the pieces carry no marks; an index stands lower and a power higher than the line, both smaller, an index of a power smaller still and lower than it', `${n} lines painted piece by piece · levels ${L.map(e => e[1]).join(', ')} · sizes ${D.map(e => +e[2].toFixed(2)).join(', ')}`); }

/* 5 — a document of a few lines is enough for the page's own writer */
class Node0 { constructor(tag) { this.tag = tag; this.kids = []; this.className = ''; this.at = {}; } append(x) { this.kids.push(x); } setAttribute(k, v) { this.at[k] = v; } set textContent(t) { this.kids = [t]; } get textContent() { return this.kids.map(k => typeof k === 'string' ? k : k.textContent).join(''); }
  get seen() { return this.className === 'fxm' ? '' : this.className === 'fxt' ? this.at['data-t'] : (this.className === 'fxn' ? '−' : '') + this.kids.map(k => typeof k === 'string' ? k : k.seen).join(''); }   /* the style sheet writes ·10 and the minus */ all(t) { return this.kids.flatMap(k => typeof k === 'string' ? [] : [...(k.tag === t ? [k] : []), ...k.all(t)]); } }
{ const c = vm.createContext({ document: { createElement: t => new Node0(t) }, console }), fillSrc = (dom.match(/function fxFill\(el,P\)\{[\s\S]*?\n[^\n]*el\.append\(x\); \} \}/) || [''])[0]; let bad = 0, n = 0, left = 0;
  if (fillSrc) { vm.runInContext(core + ';' + fillSrc + ';globalThis.go=(el,s)=>{ const P=fxParse(s); if(P) fxFill(el,P); return !!P; };', c); for (const [a, b] of CASES) { const el = new Node0('span'); if (!c.go(el, a)) continue; n++; if (el.textContent !== a) bad++; if (el.seen !== b.replace(/[↓↑][[]|]/g, '')) left++; if (el.all('sub').length !== (b.match(/↓\[/g) || []).length || el.all('sup').length !== (b.match(/↑\[/g) || []).length) left++; } }
  check(!!fillSrc && n > 40 && bad === 0 && left === 0, 'textContent of a set line is the line itself, marks and all; what is seen has none of them, and an index or a power for each', `${n} lines written into a small document · text changed ${bad} · seen wrongly ${left}`); }

/* 6 */
{ const at = s => H.indexOf(s), once = s => at(s) >= 0 && H.indexOf(s, at(s) + 1) < 0; const W = {
    'the dictionary first': at('const HCC_TX_OBS=new MutationObserver(') > 0 && at('const HCC_TX_OBS=new MutationObserver(') < at('const FX_OBS=new MutationObserver('),
    'whole lines before a new language': once("try{ fxUnset(); if(was!=='en'||HCC_TX_LANG!=='en') hccTxTree(document.body); }"),
    'the dictionary keeps out of a set line': /h\.setAttribute\('data-no-tx',''\)/.test(dom) && /HCC_TX_SKIP='[^']*\[data-no-tx\]/.test(H),
    'the English line is remembered': /h\._fxEn=rec&&rec\[1\]===v\?rec\[0\]:null/.test(dom),
    'a tap goes to the button': /\.fx\{pointer-events:none\}/.test(H),
    'the style sheet writes ·10 and the minus': /\.fxt::before\{content:attr\(data-t\)\}\.fxn::before\{content:'\\2212'\}/.test(H),
    'marks have no size but are there': /\.fxm\{font-size:0;letter-spacing:0/.test(H) && !/\.fxm\{[^}]*display:none/.test(H),
    'code and fields are left alone': /const FX_SKIP='script,style,textarea,code,pre,svg,math,\.katex,option,\[contenteditable\],\.fx,\[data-no-fx\]'/.test(dom),
    'the headset reads the line': once("if(n.className==='fx') return n.textContent;"),
    'every canvas': once('fxCanvas(CanvasRenderingContext2D.prototype)'),
    'the page tests itself': /ok\('formulas are set as formulas/.test(H) };
  const no = Object.entries(W).filter(([, v]) => !v).map(([k]) => k), quick = rd('scripts/run-quick-verifiers.mjs').split('docs/verify-formulas-are-set.mjs').length - 1 === 2;
  check(no.length === 0 && quick, 'the order on the page: the dictionary has its turn first and gets whole lines back on a change of language; a tap goes to the button; the headset reads the line; every canvas paints it', `${Object.keys(W).length - no.length}/${Object.keys(W).length}${no.length ? ' · missing: ' + no.join(', ') : ''} · quick suite ${quick}`); }

/* 7 */
{ const cut = (a, b) => { if (core.split(a).length !== 2) return null; return core.replace(a, () => b); }; const V = {
    'names taken for formulas': cut("if(!/^\\d*[A-Za-z]$/.test(w)&&!word&&", "if(false&&"),
    'a word before a long tail taken for a function': cut('body.length>(word?3:', 'body.length>(word?12:'),
    'a closing brace lost': cut("close='}'; end=q+1; }", "close=''; end=q+1; }"),
    'index and power exchanged': cut("k:c==='_'?-1:1", "k:c==='_'?1:-1"),
    'Boltzmann’s constant swallows the temperature': cut("(p==='k'?/^B(?=T)/.exec(r):null)||", ''),
    'the text after the last formula dropped': cut('if(last<s.length) out.push(s.slice(last)); return out;', 'return out;'),
    'round brackets left in the power': cut("open=c+'('; body=b; close=')';", "body='('+b+')';"),
    'half of a square taken for a power': cut('+m[2]%2||', '1||'),
    'the root taken for a division': cut("(c==='^'&&fxPart(s,i,r))||m[0]", 'm[0]'),
    'an unclosed brace set all the same': cut('if(q>=s.length||q===i+2||q-i>48) continue;', 'if(q===i+2||q-i>48) continue;'),
    'a zeroth power left in sight': cut("ten:zero?'':one?'10':'·10'", "ten:one?'10':'·10'"),
    'a name taken for a number': cut("||(a>0&&/[A-Za-z_#.\\d]/.test(s[a-1]))", ''),
    'the sign of the power lost': cut("minus:!zero&&m[1]!==''&&m[1]!=='+'", 'minus:false') };
  const res = Object.entries(V).map(([k, src]) => { if (!src) return [k, null]; let P; try { P = load(src).parse; } catch (e) { return [k, true]; } let off = false; try { off = CASES.some(([a, b]) => show(P, a) !== b || (P(a) && whole(P(a)) !== a)); } catch (e) { off = true; } return [k, off]; });
  check(res.every(([, r]) => r === true), 'broken versions are caught and the page’s own is not', res.map(([k, r]) => `${r === true ? '✓' : r === null ? '(not found)' : '✗'} ${k}`).join(', ')); }

console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
