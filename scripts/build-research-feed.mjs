#!/usr/bin/env node
/* build-research-feed.mjs — the newest research beside the history of updates (v4.443)
   Reads the public FBS3R research archive's own catalogue (MANUSCRIPT_CATALOG.json) at a pinned commit and keeps the APEX
   records: the current working manuscripts, the earlier APEX manuscript versions and the review. For each it keeps what the
   catalogue itself says about status — verification scope, novelty, publication status — and links to the file at that
   commit. Nothing is re-graded here: the atlas reports the archive's own labels, and says that peer review is pending.
     node scripts/build-research-feed.mjs --archive DIR     (a checkout of github.com/FBS3R/FBS3R-Research-Archive)
   writes data/research-feed.json. */
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const a = process.argv.indexOf('--archive'); if (a < 0) { console.error('usage: --archive DIR'); process.exit(2); }
const DIR = process.argv[a + 1];
const commit = execFileSync('git', ['-C', DIR, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const cat = JSON.parse(fs.readFileSync(path.join(DIR, 'MANUSCRIPT_CATALOG.json'), 'utf8'));
const url = p => `https://github.com/FBS3R/FBS3R-Research-Archive/blob/${commit}/` + p.split('/').map(encodeURIComponent).join('/');
const texTitle = p => { try { const t = fs.readFileSync(path.join(DIR, p), 'utf8'), m = t.match(/\\title\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}/); return m ? m[1].replace(/\\texorpdfstring\{(?:[^{}]|\{[^{}]*\})*\}\{([^{}]*)\}/g, '$1').replace(/\\\\(\[[^\]]*\])?/g, ' ').replace(/\\[a-zA-Z]+\s*/g, '').replace(/[{}$]/g, '').replace(/\s+/g, ' ').trim() : null; } catch (e) { return null; } };
const dateOf = p => { const m = String(p).match(/(\d{4})_(\d{2})_(\d{2})/); return m ? `${m[1]}-${m[2]}-${m[3]}` : null; };
const apex = cat.entries.filter(e => e.kind !== 'legacy_preprint_directory');
const items = apex.map(e => {
  const p = e.path || (e.source && e.source.path) || '';
  let texPath = /\.tex$/.test(p) ? p : (e.source && e.source.path) || null;
  if (!texPath && p && fs.existsSync(path.join(DIR, p)) && fs.statSync(path.join(DIR, p)).isDirectory()) {
    const tex = fs.readdirSync(path.join(DIR, p)).filter(f => /\.tex$/.test(f)).sort(); if (tex.length) texPath = p + '/' + tex[tex.length - 1]; }
  const pdf = e.pdf && typeof e.pdf === 'object' && e.pdf.path ? e.pdf.path : (texPath ? texPath.replace(/\.tex$/, '.pdf') : null);
  const title = (e.title && e.title.trim()) || (texPath && texTitle(texPath)) || e.title_from_filename || e.id;
  return { id: e.id, date: e.date || dateOf(p) || e.revision_date || null, title, kind: e.kind, version: e.version || null,
    verification: e.verification || null, scope: e.verification_scope || null, novelty: e.novelty || null, publication: e.publication_status || null,
    link: url(pdf && fs.existsSync(path.join(DIR, pdf)) ? pdf : p) };
}).sort((x, y) => (y.date || '').localeCompare(x.date || '') || x.id.localeCompare(y.id));
/* manuscripts already in the archive but newer than its catalogue: listed with that fact as their only label (v4.446) —
   the archive has not assigned them a status, so none is invented here */
/* a manuscript whose folder carries citation data with a DOI has been published by its authors: the feed says where, which version
   and when, takes the day of publication as its date, and still says that it is not peer-reviewed (v4.450) */
const cited = d => { let c; try { c = fs.readFileSync(path.join(DIR, d, 'CITATION.cff'), 'utf8'); } catch (e) { return null; } const g = k => (c.match(new RegExp('^' + k + ':\\s*"?([^"\\n]+?)"?\\s*$', 'm')) || [])[1] || null; const doi = g('doi');
  return doi && /^10\.\d{4,9}\/\S+$/.test(doi) ? { doi, version: g('version'), date: g('date-released'), license: g('license'), title: g('title') } : null; };
const known = JSON.stringify(cat.entries);
const MS = path.join(DIR, 'APEX/Manuscripts');
const fresh = fs.existsSync(MS) ? fs.readdirSync(MS).filter(d => fs.statSync(path.join(MS, d)).isDirectory() && !known.includes('APEX/Manuscripts/' + d)).flatMap(d => {
  const rel = 'APEX/Manuscripts/' + d, tex = fs.readdirSync(path.join(MS, d)).filter(f => /\.tex$/.test(f) && !/_preprint\.tex$/.test(f)).sort();
  if (!tex.length) return [];
  const texPath = rel + '/' + tex[0], pdf = texPath.replace(/\.tex$/, '.pdf'), date = dateOf(d);
  if (!date || (cat.as_of && date < cat.as_of)) return [];
  const pub = cited(rel), late = `In the archive after its catalogue of ${cat.as_of}; the archive has not yet assigned it a status`;
  return [{ id: 'apex:uncatalogued:' + d, date: pub && pub.date || date, title: pub && pub.title || texTitle(texPath) || d, kind: 'uncatalogued_manuscript', version: pub ? pub.version : null,
    verification: 'NOT_YET_IN_ARCHIVE_CATALOGUE', scope: pub ? `Published by its authors on Zenodo as a preprint, version ${pub.version}, ${pub.date}, ${pub.license}; not peer-reviewed. ${late}` : late, novelty: null,
    publication: pub ? { status: 'PREPRINT_WITH_DOI', doi: pub.doi, version: pub.version, date: pub.date } : null,
    link: url(fs.existsSync(path.join(DIR, pdf)) ? pdf : texPath) }];
}) : [];
items.unshift(...fresh); items.sort((x, y) => (y.date || '').localeCompare(x.date || '') || x.id.localeCompare(y.id));
const doc = { schema: 'hcc.research-feed/1', archive: 'https://github.com/FBS3R/FBS3R-Research-Archive', commit, catalogue_as_of: cat.as_of,
  authorship: 'Andrei Preece and Boris Batenin — AI-assisted working manuscripts; independent peer review pending (the archive\'s own statement)',
  counts: cat.counts, items };
fs.writeFileSync(path.join(ROOT, 'data/research-feed.json'), JSON.stringify(doc, null, 1) + '\n');
console.log(`research feed: ${items.length} APEX records at ${commit.slice(0, 12)} (catalogue as of ${cat.as_of})`);
for (const it of items) console.log(' ', it.date, it.id.slice(0, 40), '|', it.title.slice(0, 80), '|', it.verification);
