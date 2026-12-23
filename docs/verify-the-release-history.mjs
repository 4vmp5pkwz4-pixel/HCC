/* verify-the-release-history.mjs — the history of updates shown on entry, and the research beside it (v4.443)
   What is checked:
     1. the embedded block is exactly what data/release-history.json, data/release-current.json and data/research-feed.json give;
     2. the record is the repository's own and complete in itself: merged pull requests into main, unique, in merge order,
        every version a title names parsed; nothing open is listed as merged; the release in review is listed as open;
     3. every release the discoveries ledger records on this branch is in the history (no finding without its update);
     4. the release being built is this page's version, described in four languages, and names what is in review;
     5. the research feed reports the archive's own status labels at a pinned commit — nothing re-graded, nothing claimed;
     6. the entry card cannot get in the way: deferred past the first frame and an idle moment, once per release, never for
        automation or in XR, suppressible by ?history=0, storage wrapped so a blocked localStorage cannot break the page;
        Esc closes it, focus is kept inside and returned; it re-reads itself when the language changes;
     7. it is reachable: from the menu, from the version in the title bar, and through HCC_HISTORY.
   NOT checked here: how it looks (a browser walk does that, not this file). */
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), src = rd('index.html');
let pass = 0, fail = 0;
const check = (ok, claim, nums) => { if (ok) pass++; else fail++; console.log(`${ok ? 'PASS' : 'FAIL'} — ${claim} :: ${nums}`); };
const H = JSON.parse(rd('data/release-history.json')), C = JSON.parse(rd('data/release-current.json')), F = JSON.parse(rd('data/research-feed.json'));
const ver = (src.match(/const HCC_VERSION='([^']+)'/) || [])[1];

/* 1 */
{ let out = '', ok = true; try { out = execFileSync(process.execPath, [path.join(ROOT, 'scripts/build-release-history.mjs'), '--check'], { encoding: 'utf8' }); } catch (e) { ok = false; out = String(e.stdout || e.message); }
  check(ok, 'the history embedded in the page is exactly what the three data files give — no hand-edited or stale block', out.trim()); }

/* 2 */
{ const nums = H.merged.map(e => e.n), uniq = new Set(nums).size === nums.length, ordered = H.merged.every((e, i) => !i || H.merged[i - 1].at <= e.at);
  const openN = new Set(H.open.map(e => e.n)), disjoint = nums.every(n => !openN.has(n));
  const vOk = H.merged.every(e => (e.v === null) === !(/^\s*v?\d+\.\d+/.test(e.title) || /\(v\d+\.\d+/.test(e.title)));
  const review = C.in_review ? H.open.find(e => e.n === C.in_review.pr) : true;
  check(uniq && ordered && disjoint && vOk && review && /^https:\/\/github\.com\//.test(H.repository) && H.counts.merged === H.merged.length,
    'the record is the repository’s own: every pull request merged into main once, in merge order, its version read from its title; nothing open is listed as merged; the release in review is listed as open',
    `${H.merged.length} merged (${H.merged.filter(e => e.v).length} with a version) from ${H.merged[0].at.slice(0, 10)} · ${H.open.length} open · ${C.in_review ? '#' + C.in_review.pr + ' open' : 'nothing held in review'} · read ${H.fetched_at.slice(0, 10)}`); }

/* 3 */
{ const ledgerV = [...new Set([...src.matchAll(/\{id:'[a-z0-9]+', kind:'(?:found|confirms|revises|tested)', domain:'[a-z]+', v:'(\d+\.\d+)\.\d+'/g)].map(m => m[1]))];
  const have = new Set(H.merged.flatMap(e => [...e.title.matchAll(/v(\d+\.\d+)/g)].map(m => m[1]))), current = C.version.split('.').slice(0, 2).join('.'), inBuild = new Set((C.versions || []).concat(current));
  const missing = ledgerV.filter(v => !inBuild.has(v) && !have.has(v));
  check(missing.length === 0 && ledgerV.length > 20, 'every release the discoveries ledger records on this branch appears in the history — no finding without the update that brought it',
    `${ledgerV.length} ledger versions · missing ${missing.length ? missing.join(', ') : 'none'}`); }

/* 4 */
{ const langs = ['en', 'ru', 'de', 'ja'], full = o => langs.every(l => typeof o[l] === 'string' && o[l].length > 10);
  check(C.version === ver && full(C.title) && C.highlights.length >= 3 && C.highlights.every(full) && (!C.in_review || full(C.in_review)) && /^\d{4}-\d{2}-\d{2}$/.test(C.date),
    'the release being built is this page’s version, titled and described in English, Russian, German and Japanese, and it names what is in review and not part of it',
    `v${C.version} (page v${ver}) · ${C.highlights.length} highlights · ${C.in_review ? 'in review v' + C.in_review.versions + ' #' + C.in_review.pr : 'nothing held in review'}`); }

/* 5 */
{ const statuses = new Set(F.items.map(i => i.verification)), pinned = F.items.every(i => i.link.includes('/blob/' + F.commit + '/'));
  const honest = /peer review pending/.test(F.authorship) && !/proved by|discovery confirmed/i.test(JSON.stringify(F));
  check(F.items.length >= 3 && pinned && honest && /^[0-9a-f]{40}$/.test(F.commit) && [...statuses].every(Boolean),
    'the research feed reports the archive’s own catalogue at a pinned commit, with its own status labels (partial Lean, analytic proof, audits not reassessed, priority not established) and the statement that peer review is pending — nothing re-graded',
    `${F.items.length} APEX records at ${F.commit.slice(0, 12)} · statuses: ${[...statuses].join(', ')}`); }

/* 6 */
{ const mod = src.slice(src.indexOf('/* ══ THE HISTORY OF UPDATES, ON ENTRY'), src.indexOf('globalThis.HCC_HISTORY=Object.freeze('));
  const deferred = /requestIdleCallback/.test(mod) && /addEventListener\('load'/.test(mod) && /setTimeout\(go,1500\)/.test(mod);
  const guards = /navigator\.webdriver/.test(mod) && /isPresenting/.test(mod) && /q==='0'/.test(mod) && /seen\.v===HCC_VERSION/.test(mod);
  const storage = /try\{ const s=localStorage\.getItem/.test(mod) && /try\{ const H=HCC_RELEASE_HISTORY[^]*?localStorage\.setItem[^]*?\}catch\(e\)\{\}/.test(mod);
  const a11y = /aria-modal','true'/.test(mod) && /e\.key==='Escape'/.test(mod) && /e\.key==='Tab'/.test(mod) && /lastFocus\.focus/.test(mod);
  const lang = /HCC_HISTORY\.isOpen\(\)\) HCC_HISTORY\.render\(\)/.test(src);
  const tt4 = (mod.match(/TT\('[^']*','[^']*','[^']*','[^']*'\)/g) || []).length;
  check(deferred && guards && storage && a11y && lang && tt4 > 15,
    'the entry card cannot get in the way: after the first frame and an idle moment, once per release, never for automation or in XR, off with ?history=0; storage failures cannot break the page; Esc closes it, Tab stays inside, focus returns; it re-reads itself in a new language; its words are in four languages',
    `deferred ${deferred} · guards ${guards} · storage ${storage} · a11y ${a11y} · language ${lang} · four-language strings ${tt4}`); }

/* 7 */
{ const menu = /id="historyBtn"[^>]*>🕘/.test(src) && /getElementById\('historyBtn'\)/.test(src), mark = /\.buildMark'\); if\(b\)\{ b\.setAttribute\('role','button'\)/.test(src);
  const api = /globalThis\.HCC_HISTORY=Object\.freeze\(\{open:/.test(src);
  const quick = rd('scripts/run-quick-verifiers.mjs').split('docs/verify-the-release-history.mjs').length - 1 === 2;
  check(menu && mark && api && quick, 'it is reachable from the menu, from the version in the title bar and through HCC_HISTORY, and the quick suite runs this file', `menu ${menu} · title bar ${mark} · api ${api} · quick ${quick}`); }

/* 8 */
{ const T = JSON.parse(rd('data/release-titles.json')), minor = v => String(v).split('.').slice(0, 2).join('.'), last = H.merged.slice(-6).filter(e => e.v), whole = t => t && ['en', 'ru', 'de', 'ja'].every(l => t[l] && t[l].length > 12) && /[а-яё]/i.test(t.ru) && /[ぁ-んァ-ン一-龯]/.test(t.ja);
  const named = t => last.filter(e => whole(t[minor(e.v)])).length, less = { ...T }; delete less[minor(last[last.length - 1].v)];
  check(named(T) === last.length && whole(T[minor(C.version)]) && named(less) < last.length && /function hccHistTitle\(title,v\)/.test(src) && src.includes('<div>${esc(hccHistTitle(title,v))}</div>'),
    'the newest releases are called what the atlas called them, in the reader’s language: a pull request has only its English title. MUTATION — one release without its four titles is caught',
    `${last.map(e => e.v).join(', ')} · ${Object.keys(T).length} releases with a title in four languages`); }

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
