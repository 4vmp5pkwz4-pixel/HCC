/* A FIELD TAKES ITS LETTERS (v4.450). A reader reported: the search in the settings panel does not work, one cannot even type words.
   Measured on the released page with real presses and real key strokes in a window of 1280 × 800: of the 13 text fields the trial could reach,
   11 lost the focus at the press itself, and only the palette and the release history took a word. Four causes, each repaired in the page and
   each run here on the page's own functions, taken out of index.html and set on a small stand-in for the document (no browser, no package);
   beside a rule stands the version that was broken, and it has to fail:

     1. after a press the focus was given back to the first control of the panel with the same data attributes — a field has none, and the first
        control without any was the magnifier's own key;
     2. the panel was drawn anew under a reader who was writing, and by the page's own checks in the first seconds after the arrival;
     3. a field left by a press on something else sends its «change» between the press and the click, and the panel drawn anew at that moment
        had lost the pressed thing: the first press after every written word went nowhere;
     4. on a phone the sheet with the field stood under the keyboard. */
import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (ok, claim, nums) => { if (ok) pass++; else fail++; console.log(`${ok ? 'PASS' : 'FAIL'} — ${claim} :: ${nums}`); };
const cut = (from, to) => { const i = SRC.indexOf(from); if (i < 0) throw new Error('marker not found: ' + from.slice(0, 70)); const j = SRC.indexOf(to, i + from.length); if (j < 0) throw new Error('end marker not found: ' + to.slice(0, 70)); return SRC.slice(i, j); };
const swap = (text, a, b) => { if (!text.includes(a)) throw new Error('the broken version cannot be made, the page no longer reads: ' + a.slice(0, 80)); return text.replace(a, () => b); };

/* ── the stand-in: elements, focus, events and a clock, no more of each than the functions ask for ── */
function world() {
  const W = { docL: {}, winL: {}, timers: [], now: 0, id: 0 };
  const one = (e, s) => { s = s.trim(); if (s === '*') return true; const m = s.match(/^([a-z]*)((?:[.#][\w-]+)*)$/i); if (!m) throw new Error('selector? ' + s); if (m[1] && e.tagName !== m[1].toUpperCase()) return false;
    return (m[2].match(/[.#][\w-]+/g) || []).every(x => x[0] === '#' ? e.id === x.slice(1) : e.cls.has(x.slice(1))); };
  class El { constructor(tag, o = {}, kids = []) { this.tagName = tag.toUpperCase(); this.id = o.id || ''; this.type = o.type || (tag === 'input' ? 'text' : ''); this.cls = new Set((o.cls || '').split(' ').filter(Boolean)); this.dataset = { ...(o.data || {}) };
      this.text = o.text || ''; this.value = o.value || ''; this.scrollTop = 0; this.scrollLeft = 0; this.kids = []; this.parentElement = null; this.own = {}; this.offsetHeight = 0;
      this.style = { props: {}, setProperty(k, v) { this.props[k] = v; }, getPropertyValue(k) { return this.props[k] || ''; }, removeProperty(k) { delete this.props[k]; } };
      const c = this.cls; this.classList = { add: k => c.add(k), remove: k => c.delete(k), contains: k => c.has(k), toggle: (k, on) => { (on === undefined ? !c.has(k) : on) ? c.add(k) : c.delete(k); } }; for (const k of kids) this.append(k); }
    append(k) { k.parentElement = this; this.kids.push(k); } appendChild(k) { this.append(k); } after(k) { const P = this.parentElement; k.parentElement = P; P.kids.splice(P.kids.indexOf(this) + 1, 0, k); }
    remove() { const P = this.parentElement; if (!P) return; P.kids.splice(P.kids.indexOf(this), 1); this.parentElement = null; if (W.document.activeElement === this || this.contains(W.document.activeElement)) W.document.activeElement = W.body; }
    fill(kids) { for (const k of [...this.kids]) k.remove(); for (const k of kids) this.append(k); }
    get isConnected() { for (let e = this; e; e = e.parentElement) if (e === W.body) return true; return false; }
    get textContent() { return this.text + this.kids.map(k => k.textContent).join(' '); } set textContent(v) { this.text = v; this.kids = []; } set innerHTML(v) { this.html = v; }
    contains(n) { for (let e = n; e; e = e.parentElement) if (e === this) return true; return false; }
    closest(s) { for (let e = this; e; e = e.parentElement) if (s.split(',').some(x => one(e, x))) return e; return null; } matches(s) { return s.split(',').some(x => one(this, x)); }
    all(out = []) { for (const k of this.kids) { out.push(k); k.all(out); } return out; }
    querySelectorAll(s) { if (s.startsWith(':scope > ')) return this.kids.filter(k => one(k, s.slice(9))); return this.all().filter(e => s.split(',').some(x => one(e, x))); } querySelector(s) { return this.querySelectorAll(s)[0] || null; }
    setAttribute() {} getBoundingClientRect() { return { height: this.offsetHeight, top: 0, bottom: 0 }; } getClientRects() { return [1]; }
    addEventListener(t, f, o) { (this.own[t] = this.own[t] || []).push([f, o && o.once]); }
    focus() { const D = W.document, was = D.activeElement; if (was === this || !this.isConnected) return; D.activeElement = this; if (was && was !== W.body) { W.fire('blur', was, true); W.fire('focusout', was); } W.fire('focusin', this); } }
  W.El = El; W.body = new El('body'); const add = L => (t, f) => { (L[t] = L[t] || []).push(f); };
  W.document = { activeElement: W.body, body: W.body, addEventListener: add(W.docL), getElementById: id => W.body.all().find(e => e.id === id) || null, querySelectorAll: s => W.body.querySelectorAll(s), createElement: t => new El(t), createTreeWalker: () => ({ nextNode: () => null }) }; W.addEventListener = add(W.winL);
  W.fire = (type, target, ownOnly) => { const was = globalThis.event, e = { type, target, isTrusted: true, preventDefault() {}, stopPropagation() {} }; globalThis.event = e; try { if (!ownOnly) for (const f of [...(W.winL[type] || []), ...(W.docL[type] || [])]) f(e);
      const L = target.own[type] || []; for (const x of [...L]) { if (x[1]) L.splice(L.indexOf(x), 1); x[0](e); } if (target['on' + type]) target['on' + type](e); } finally { globalThis.event = was; } };
  W.setTimeout = (f, ms = 0) => { W.timers.push({ at: W.now + ms, id: ++W.id, f }); return W.id; }; W.clearTimeout = id => { W.timers = W.timers.filter(t => t.id !== id); };
  W.wait = ms => { const end = W.now + ms; for (;;) { const t = W.timers.filter(t => t.at <= end).sort((a, b) => a.at - b.at || a.id - b.id)[0]; if (!t) break; W.timers.splice(W.timers.indexOf(t), 1); W.now = Math.max(W.now, t.at); t.f(); } W.now = end; };
  /* a press as a mouse makes it: the focus moves on mousedown, a field that is left and was written in says «change» there, the click comes only if the pressed thing still stands */
  W.press = (target, hold = 90) => { W.fire('pointerdown', target); W.fire('mousedown', target); const a = W.document.activeElement; if (a !== W.body && a !== target && a._dirty) { a._dirty = false; W.fire('change', a); }
    if (target.isConnected && /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(target.tagName)) target.focus(); W.wait(hold); W.fire('pointerup', target); W.fire('mouseup', target); if (target.isConnected) W.fire('click', target); W.wait(30); };
  W.type = word => { for (const c of word) { const a = W.document.activeElement; W.fire('keydown', a === W.body ? W.body : a); if (a.tagName === 'INPUT') { a.value += c; a._dirty = true; W.fire('input', a); } W.wait(60); } return W.document.activeElement; };
  return W; }

const HOLD = cut('const PANEL_HOLD={', '/* ══ THE ATTACHED INSTRUMENTS COME BACK'), CTL = cut('let CTL_DEFER=null, CTL_FORCE=false;', 'function buildCtl(){');
const page = (W, hold, ctlCode, env) => new Function('document', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'addEventListener', 'ctl', 'state', 'env', `${hold}\nlet LAST_CTL_CONTEXT='';\n${ctlCode}
  function buildCtl(){ if(buildCtlDeferred()) return; if(CTL_PRESS.build){ clearTimeout(CTL_PRESS.build); CTL_PRESS.build=0; } LAST_CTL_CONTEXT=ctlContext(); env.built++; env.draw(); }
  return { PANEL_HOLD, panelRenderGuard, panelTwin, panelWrites, readerWrites, buildCtl, seen(){ LAST_CTL_CONTEXT=ctlContext(); } };`)(W.document, W.setTimeout, W.clearTimeout, f => W.setTimeout(f, 16), W.addEventListener, env.ctl, env.state, env);
/* a Controls panel: the magnifier's key first, a slider, the search, a second field and a button */
const panel = (hold = HOLD, ctlCode = CTL) => { const W = world(), { El } = W, ctl = new El('div', { id: 'ctl', cls: 'panel' }); W.body.append(ctl); const env = { ctl, state: { mode: 's3', s3view: 'rules' }, built: 0, clicks: 0, word: '' };
  env.draw = () => { const keep = W.document.activeElement.id; const q = new El('input', { id: 'invQ', type: 'text', value: env.word }); q.oninput = () => { env.word = q.value; }; q.onchange = () => env.api.buildCtl(); const b = new El('button', { id: 'go' }); b.onclick = () => env.clicks++;
    ctl.fill([new El('button', { cls: 'ctlFindBtn' }), new El('input', { type: 'range', data: { base: '1' } }), new El('input', { cls: 'ctlFind', type: 'search' }), q, new El('input', { cls: 'precBox', data: { prec: 'eta' } }), new El('input', { cls: 'precBox', data: { prec: 'zeta' } }), b]);
    if (keep && ctl.querySelector('#' + keep)) ctl.querySelector('#' + keep).focus(); };
  env.api = null; env.draw(); env.api = page(W, hold, ctlCode, env); env.api.seen(); env.W = W; env.find = () => ctl.querySelector('.ctlFind'); env.q = () => ctl.querySelector('#invQ'); env.go = () => ctl.querySelector('#go'); return env; };

/* ── 1. PRESS, THEN WRITE ── */
{ const run = hold => { const P = panel(hold), f = P.find(); P.W.press(f); P.W.type('скорость'); return { on: P.W.document.activeElement === f, text: f.value }; };
  const now = run(HOLD);
  /* the release as it was: every pointerup let go of whatever was held and gave the focus to the first control with the same data */
  let old = swap(HOLD, 'if(panelWrites(PANEL_HOLD.el)){', 'if(false){');
  old = swap(old, 'if(panel&&had&&!leaving&&!held.isConnected) panelRefocus(panelTwin(panel,held),caret,value);', "if(panel&&held){ const key=JSON.stringify(held.dataset||{}); for(const c of panel.querySelectorAll('input,select,textarea,button')) if(JSON.stringify(c.dataset||{})===key){ c.focus(); break; } }");
  const was = run(old);
  check(now.on && now.text === 'скорость' && !was.on && was.text === '', 'a field that is pressed keeps the focus and takes every letter of the word', `now «${now.text}» in the field · with the released rule «${was.text}», the focus on the magnifier's key`); }
{ const P = panel(), f = P.find(); let drawn = 0; P.W.press(f); P.W.type('ско'); const kept = P.api.panelRenderGuard(P.ctl, () => drawn++) === false; P.W.wait(3000); const during = drawn; P.W.type('рость'); P.W.document.activeElement = P.W.body; P.W.fire('focusout', f); P.W.wait(100); const soon = drawn; P.W.wait(400);
  check(kept && during === 0 && f.value === 'скорость' && soon === 0 && drawn === 1, 'a drawing that arrives while the field is written in is remembered, not dropped, and done once after the field is left', `drawn ${during} times in 3 s of writing, ${drawn} time after it, not sooner than the press that took the focus has done its work`);
  const S = panel(), r = S.ctl.querySelectorAll('input')[0]; let n = 0; S.W.fire('pointerdown', r); S.api.panelRenderGuard(S.ctl, () => n++); const held = n; S.W.fire('pointerup', r);
  check(held === 0 && n === 1, 'and a slider is let go when the finger is: what waited for it is drawn at once', `during the drag ${held}, on release ${n}`); }
{ const P = panel(), A = P.ctl.querySelectorAll('.precBox'), t = P.api.panelTwin(P.ctl, { tagName: 'INPUT', type: 'text', id: '', dataset: { prec: 'zeta' } }), none = P.api.panelTwin(P.ctl, { tagName: 'INPUT', type: 'text', id: '', dataset: {} });
  check(t === A[1] && none === null, 'after a rebuild the focus goes to the control with the same name or the same data of its own, and to none when there is no such thing', 'the box of ζ is found among two boxes · a field that nothing tells apart is left alone'); }

/* ── 2. THE PANEL IS NOT DRAWN ANEW UNDER THE WORD ── */
{ const run = code => { const P = panel(HOLD, code), f = P.find(); P.W.press(f); P.W.type('спи'); const b0 = P.built; P.api.buildCtl(); P.W.wait(2000); const during = P.built - b0; const still = f.isConnected; if (still) P.W.type('н'); P.W.document.activeElement = P.W.body; P.W.fire('blur', f, true); P.W.fire('focusout', f); P.W.wait(1500); return { during, after: P.built - b0, still, text: f.value }; };
  const now = run(CTL), was = run(swap(CTL, 'text=panelWrites(ae);', 'text=false;'));
  check(now.during === 0 && now.still && now.text === 'спин' && now.after === 1 && was.during >= 1 && !was.still, 'what a clock, a frame or the page\'s own check wants redrawn waits until the reader leaves the field, and is then done once', `drawn during the writing: now ${now.during}, before ${was.during} · after it ${now.after} · the word «${now.text}»`); }
{ const P = panel(), f = P.find(); P.W.press(f); const b0 = P.built; f.oninput = () => P.api.buildCtl(); P.W.type('a'); const own = P.built - b0; const Q = panel(), g = Q.find(); Q.W.press(g); const c0 = Q.built; Q.state.s3view = 'nclock'; Q.api.buildCtl(); const moved = Q.built - c0; const R = panel(), h0 = R.built; R.api.buildCtl();
  check(own === 1 && moved === 1 && R.built - h0 === 1, 'what the reader\'s own key asks for is done at once, another laboratory brings its own controls at once, and nobody waits when nothing is written', `own key ${own} · another laboratory ${moved} · nothing in focus ${R.built - h0}`); }

/* ── 3. THE FIRST PRESS AFTER WRITING ── */
{ const run = code => { const P = panel(HOLD, code), q = P.q(); P.W.press(q); P.W.type('hopf'); const b0 = P.built; P.W.press(P.go()); P.W.wait(200); return { clicks: P.clicks, built: P.built - b0, word: P.q().value }; };
  const now = run(CTL), was = run(swap(CTL, 'if(CTL_PRESS.on&&ev&&ev.isTrusted', 'if(false&&ev&&ev.isTrusted'));
  check(now.clicks === 1 && now.built === 1 && now.word === 'hopf' && was.clicks === 0, 'a button pressed right after a word was written does its work the first time, and the panel is drawn anew straight after it', `presses that arrived: now ${now.clicks} of 1, before ${was.clicks} of 1 · the panel drawn ${now.built} time`);
  const two = panel(), q = two.q(), f = two.find(); two.W.press(q); two.W.type('hopf'); two.W.press(f, 40); const focused = two.W.document.activeElement;
  check(two.built === 1 && focused !== q && two.q().value === 'hopf', 'and from one field to another: the word stays, and the panel does not hand the reader back to the field they left', `the word «${two.q().value}» · the focus not on the first field`); }

/* ── 4. THE PAGE'S OWN CHECKS KEEP THEIR HANDS OFF ── */
{ const driver = cut("const HCC_SUITE={state:'pending'", '\n  try{ requestAnimationFrame(()=>requestAnimationFrame(()=>post(start))); }catch(e){ setTimeout(start,0); }\n}') + '\n  try{ requestAnimationFrame(()=>requestAnimationFrame(()=>post(start))); }catch(e){ setTimeout(start,0); }\n}';
  const run = (code, hand, writing) => { const L = {}, Q = [], env = { now: 0, shut: 0, steps: 0, writes: false, asked: 0 }; const card = { id: 'selCard', isConnected: true, style: { display: 'none' } }, P = [card];
    const api = new Function('env', 'performance', 'requestAnimationFrame', 'setTimeout', 'addEventListener', 'removeEventListener', 'document', `let LAB_BROWSER_OPEN=false, LAB_BROWSER_FOLDED=false, activePanelId='ctl', SELF_TESTS=[]; const MessageChannel=undefined; const controls=undefined;
      const readerWrites=()=>{ env.asked++; return env.writes; }; function labBrowserFold(v){ LAB_BROWSER_FOLDED=v; } function labBrowserApplyVisibility(){} function syncPanelDeck(){} function requestHierarchyLayout(){}
      function* hccLateSelfTestSteps(){} function hccLateSelfTestSeal(){} function hccSuiteReport(){} function buildInfo(){}
      function* hccSelfTestSteps(){ const T=(HCC_SUITE.T=[]); for(let i=0;i<40;i++){ yield; env.steps++; env.now+=3; if(i===20){ LAB_BROWSER_OPEN=false; activePanelId='selCard'; document.card.style.display='block'; } T.push({name:'s'+i,pass:true,detail:''}); } return T; }
      ${code}\n return { go:hccSuiteAfterFirstFrame, S:HCC_SUITE, open(){ LAB_BROWSER_OPEN=true; }, get cat(){ return LAB_BROWSER_OPEN; }, get active(){ return activePanelId; } };`)
      (env, { now: () => env.now }, f => Q.push(f), f => Q.push(f), (t, f) => (L[t] = L[t] || []).push(f), (t, f) => { L[t] = (L[t] || []).filter(x => x !== f); }, { card, activeElement: null, body: {}, querySelectorAll: () => P });
    api.go(); let g = 0, held = null; while (Q.length && g++ < 5000) { if (g === 5 && hand) { for (const f of L.pointerdown || []) f({ isTrusted: true, type: 'pointerdown' }); for (const f of L.pointerup || []) f({ isTrusted: true, type: 'pointerup' }); api.open(); }
      if (writing && g === 7) { env.writes = true; held = env.steps; } if (writing && g === 60) { writing = env.steps - held; env.writes = false; } env.now += 20; Q.shift()(); }
    return { cat: api.cat, active: api.active, card: card.style.display, state: api.S.state, steps: env.steps, writing, left: Object.values(L).every(x => !x.length) }; };
  const now = run(driver, true), was = run(swap(driver, 'const back=keeps(),', 'const back=null,'), true), wr = run(driver, true, true);
  check(now.state === 'done' && now.steps === 40 && now.cat && now.active === 'ctl' && now.card === 'none' && !was.cat && now.left, 'a check that opens a card for a moment gives back what the reader had open: the catalogue stays, the panel stays, and the listeners are taken off at the end', `the catalogue after the checks: now ${now.cat ? 'open' : 'SHUT'}, before ${was.cat ? 'open' : 'shut'} · ${now.steps} steps`);
  check(wr.state === 'done' && wr.steps === 40 && wr.writing === 0, 'while a word is being written the checks stand still, and they finish afterwards', `${wr.writing} steps in 53 turns of writing · ${wr.steps} of 40 in the end`); }

/* ── 5. A PHONE'S KEYBOARD ── */
{ const code = cut('function syncVisualViewport(){', '\n}\n') + '\n}'; const run = (vv, inner) => { const css = {}, cls = {}; const cl = { toggle: (k, on) => { cls[k] = !!on; }, remove() {} };
    new Function('window', 'document', 'innerHeight', 'innerWidth', 'phoneLandscape', 'matchMedia', 'requestRendererResize', 'sheetPublishBudget', 'labPublishBudget', 'landscapeColumnLayout', code + ';syncVisualViewport();')({ visualViewport: vv }, { documentElement: { style: { setProperty: (k, v) => { css[k] = v; } }, classList: cl }, body: { classList: cl } }, inner, 390, () => false, () => ({ matches: true }), () => {}, () => {}, () => {}, () => {}); return { kb: css['--keyboard-h'], vh: css['--vh100'], open: cls['keyboard-open'] }; };
  const a = run({ height: 506, offsetTop: 0, scale: 1 }, 844), b = run({ height: 422, offsetTop: 60, scale: 2 }, 844), c = run({ height: 844, offsetTop: 0, scale: 1 }, 844);
  check(a.kb === '338px' && a.vh === '506px' && a.open && b.kb === '0px' && !b.open && c.kb === '0px', 'a keyboard is what the visible part has lost, and a page enlarged with two fingers is not taken for one', `506 of 844 px in sight: keyboard ${a.kb} · enlarged twice: ${b.kb}`);
  const css = SRC.slice(0, SRC.indexOf('<body')), ids = s => (s.match(/#[\w-]+/g) || []).length; let most = 0, who = ''; for (const m of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) { if (!/(^|[;\s])bottom:[^;]*!important/.test(m[2])) continue; for (const s of m[1].replace(/\/\*[\s\S]*?\*\//g, '').split(',')) if (/#ctl|\.panel|#labPanel|#info/.test(s) && !/kbHere/.test(s) && ids(s) > most) { most = ids(s); who = s.trim().slice(0, 60); } }
  const rule = css.match(/html body\.keyboard-open :is\(([^,]*),\.panel\)\.kbHere\{([^}]*)\}/);
  check(rule && ids(rule[1]) > most && /bottom:calc\(\(var\(--keyboard-h\) \+ 6px\)/.test(rule[2]) && /max-height:calc\(\(var\(--vh100\)/.test(rule[2]) && /classList\.add\('kbHere'\)/.test(SRC), 'the panel that holds the field stands on the keyboard and is no taller than what is left of the screen, over every other rule that places a panel', `its selector weighs ${rule ? ids(rule[1]) : 0} names, the heaviest of the others ${most} (${who})`); }

{ const css = SRC.slice(0, SRC.indexOf('<body')), rule = css.match(/html\.ios :is\(([^,]*),body\) :is\(input:not\([^)]*\),textarea,select\)\{font-size:max\(16px,calc\(16px\/var\(--fz,1\)\)\)!important\}/), ids = s => (s.match(/#[\w-]+/g) || []).length; let most = 0, who = '';
  for (const m of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) { if (!/font-size:[^;]*!important/.test(m[2])) continue; for (const s of m[1].replace(/\/\*[\s\S]*?\*\//g, '').split(',')) if (/(input|select|textarea|Sel|Find|precBox|Search|Pick)[^\s>+~]*$/.test(s.trim()) && !/html\.ios/.test(s) && ids(s) > most) { most = ids(s); who = s.trim().slice(0, 60); } }
  check(rule && ids(rule[1]) > most && /if\(ios\) document\.documentElement\.classList\.add\('ios'\)/.test(SRC) && !/maximum-scale\s*=/.test(SRC) && !/user-scalable\s*=/.test(SRC), 'an iPhone does not enlarge the page when a field is touched, because its letters are 16 px, and not because the reader is forbidden to enlarge it', `16 px over every other size of a field (weight ${rule ? ids(rule[1]) : 0} against ${most}${who ? ', ' + who : ''}) · the scale of the page is left free`); }

/* ── 6. WHAT THE SEARCH FINDS ── */
{ const code = cut('function ctlSections(root){', '\nfunction ctlFinderHTML(){'); const W = world(), { El } = W; const S = (t, o = {}) => new El('div', { cls: 'sect', text: t, ...o }); const secs = [S('Три цвета и обмен цветов'), S('Три уровня'), S('Звёздный ветер'), S('Скорость ВРАЩЕНИЯ')], count = new El('span', { id: 'ctlFindCount' }), row = new El('div', { cls: 'ctlFind' }, [count]), root = new El('div', { id: 'ctl' }, [row, ...secs]); W.body.append(root);
  const env = { q: '', mode: 's3', open: false }; const api = new Function('document', 'CTL_FIND', 'state', 'CSS', 'Highlight', 'NodeFilter', 'getComputedStyle', 'hccDriftBadge', 'hccTxt', 'esc', 'TT', 'panelIsOpen', code + '\nreturn { ctlApplyFilter, ctlFindFold };')(W.document, env, { mode: 's3' }, undefined, undefined, { SHOW_TEXT: 4 }, () => ({ getPropertyValue: () => '1' }), () => {}, (e, t) => { e.textContent = t; }, s => s, a => a, () => true);
  const find = q => { env.q = q; api.ctlApplyFilter(root); return secs.map((s, i) => s.style.display === 'none' ? '' : i + 1).join(''); };
  const r = { two: find('цвета три'), one: find('три'), yo: find('звездный'), up: find('вращения'), none: find('вихрь'), all: find('') };
  check(r.two === '1' && r.one === '12' && r.yo === '3' && r.up === '4' && r.none === '' && r.all === '1234', 'several words are looked for in any order, ё and е are one letter, capitals do not matter, and an empty field brings everything back', JSON.stringify(r)); }
{ const mark = /::highlight\(ctl-hit\)\{/.test(SRC) && /CSS\.highlights\.set\('ctl-hit',new Highlight\(\.\.\.CTL_HITS\.list\)\)/.test(SRC), next = /if\(e\.key==='Enter'\)\{ e\.preventDefault\(\); ctlHitGo\(root,e\.shiftKey\?-1:1\); return; \}/.test(SRC), pal = /function openP\(q\)\{[^}]*input\.value=typeof q==='string'\?q:''/.test(SRC) && /CMDK\.open\(CTL_FIND\.q\.trim\(\)\)/.test(SRC), cat = /#labPanel > \.labFind\{position:sticky/.test(SRC) && /body\.cat-open #helpFab,body\.cat-open #dockFab/.test(SRC), num = /if\(r\.id\) box\.dataset\.prec=r\.id;/.test(SRC) && /if\(box\._moves\) return;/.test(SRC);
  check(mark && next && pal && cat && num, 'and in the page: the words found are painted, Enter goes to the next, the word can be taken on to the whole atlas, the catalogue\'s search stays in sight with no key lying over it, and a number half written survives a rebuild', `painted ${mark} · Enter ${next} · whole atlas ${pal} · catalogue ${cat} · number ${num}`); }
console.log(`\n${pass} passed, ${fail} failed`); if (fail) process.exit(1);
