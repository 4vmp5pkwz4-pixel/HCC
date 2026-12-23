#!/usr/bin/env node
/* ══ EVERY SIGN OF ONE HAND, EVERY CARD IN THE READER'S LANGUAGE (v4.452) ═════════════════════════════════════════════
 * A sign on a key looked different on every system: a phone painted ⚙ as a coloured picture, a desk took it from whatever font it had.
 * The keys themselves were set in the browser's own face, the Russian titles in the serif the system had, and a card of the atlas sheet
 * described a laboratory in English under a Russian or a German name. What is held here, on the page's own files and functions:
 *   1. every character of the page that a system could paint as a picture is drawn in the page's own font;
 *   2. no control, box or canvas names a face of the system alone, and the head of a panel is opaque in every theme;
 *   3. the Russian letters of the titles are in the page, right after the Latin ones, under a licence that lies in the repository;
 *   4. every laboratory has its description in Russian and in German, the cards ask for the reader's language, and a description says
 *      what the laboratory computes and not what its author went through;
 *   5. German is written with its umlauts;
 *   6. a number that carries its comma does not get a second one from the translation;
 *   7. the left column holds one panel at a time: the catalogue and the coach yield to whatever stands there;
 *   8. broken versions of 6 and 7 are caught.
 * NOT checked here: how the signs look, and whether a translation is good. */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { brotliDecompressSync } from 'node:zlib'; import { fileURLToPath } from 'node:url';
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'), rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8'), H=rd('index.html'), CSS=H.slice(0,H.indexOf('</head>')), LINES=H.split('\n').filter(l=>l.length<200000), CODE=LINES.join('\n');
let pass=0, fail=0; const ok=(claim,c,nums)=>{ if(c) pass++; else fail++; console.log(`${c?'PASS':'FAIL'} — ${claim} :: ${nums}`); };
/* the character map of an embedded face */
const cmap=b64=>{ const B=Buffer.from(b64,'base64'), n=B.readUInt16BE(12), tags=['cmap','head','hhea','hmtx','maxp','name','OS/2','post','cvt ','fpgm','glyf','loca']; let p=48, off=0; const T={}, num=()=>{ let v=0; for(;;){ const b=B[p++]; v=v*128+(b&127); if(!(b&128)) return v; } };
  for(let i=0;i<n;i++){ const b=B[p++], k=b&63, ver=b>>6; let tag=tags[k]; if(k===63){ tag=B.toString('latin1',p,p+4); p+=4; } const full=num(), moved=(k===10||k===11)?ver===0:ver!==0, len=moved?num():full; T[tag]=[off,len]; off+=len; }
  const D=brotliDecompressSync(B.subarray(p,p+B.readUInt32BE(20))), C=D.subarray(T.cmap[0],T.cmap[0]+T.cmap[1]), have=new Set(); for(let i=0;i<C.readUInt16BE(2);i++){ const o=C.readUInt32BE(4+8*i+4), fm=C.readUInt16BE(o); if(fm===12) for(let g=0;g<C.readUInt32BE(o+12);g++){ const a=C.readUInt32BE(o+16+12*g), z=C.readUInt32BE(o+20+12*g); for(let c=a;c<=z;c++) have.add(c); }
    else if(fm===4){ const q=C.readUInt16BE(o+6)/2; for(let g=0;g<q;g++){ const z=C.readUInt16BE(o+14+2*g), a=C.readUInt16BE(o+16+2*q+2*g); for(let c=a;c<=z&&c<0xffff;c++) have.add(c); } } } return have; };
const face=n=>{ const f=new RegExp(`@font-face\\{font-family:'${n}';[^}]*?unicode-range:([^;]+);\\s*src:url\\(data:font/woff2;base64,([A-Za-z0-9+/=]+)\\)`).exec(CSS); return f?{range:f[1],have:cmap(f[2]),kb:f[2].length*3/4096}:null; };
const promised=r=>r.split(',').flatMap(x=>{ const [a,b]=x.trim().slice(2).split('-').map(q=>parseInt(q,16)); return Array.from({length:(b??a)-a+1},(_,i)=>a+i); });

/* 1 */
const S=face('HCC Signs'), K=face('HCC Keys'), Y=face('HCC Cyrillic');
{ const lost=new Map(), seen=new Set(); if(S&&K) for(const m of H.matchAll(/\p{Extended_Pictographic}|\p{Emoji_Presentation}/gu)){ const c=m[0].codePointAt(0); if(m[0]==='©') continue; seen.add(c); if(!S.have.has(c)&&!K.have.has(c)) lost.set(m[0],(lost.get(m[0])||0)+1); }
  ok('every character of the page that a phone could paint as a picture is drawn in the page’s own font (the sign of copyright excepted)',!!S&&!!K&&seen.size>90&&lost.size===0,`${seen.size} such characters in use · ${S?S.have.size:0} signs in ${S?S.kb.toFixed(1):0} kB · without a drawing: ${[...lost].slice(0,8).map(([k,n])=>k+' ×'+n).join(' ')||'none'}`);
  const keysOnly=K?[...K.have].filter(c=>S.have.has(c)).length:-1; ok('six signs of the keys are operators in a text and have a face of their own, which only the keys ask for',!!K&&K.have.size===6&&keysOnly===0&&/--sans-keys:'HCC Keys',var\(--sans\);/.test(CSS)&&!/--(?:serif|sans):[^;]*'HCC Keys'/.test(CSS),K?[...K.have].map(c=>String.fromCodePoint(c)).join(' '):'no such face'); }

/* 2 */
{ const alone=[]; for(const l of LINES) for(const m of l.matchAll(/(?:font:|font-family:|\.font\s*=\s*[`'"]|font\s*=\s*[`'"])[^;`}]*?(?:system-ui|\bInter\b|Arial|Helvetica|-apple-system|Georgia|Times New)[^;`}]*/g)) if(!/HCC |var\(--(?:sans|serif)/.test(m[0])) alone.push(m[0].slice(0,60));
  const keys=/:where\(button,input,select,textarea,summary,optgroup\)\{font-family:var\(--sans\)\}/.test(CSS); ok('no control, box or canvas is left to a face of the system: a key takes the family of the page and nothing names a system face alone',keys&&alone.length===0,`rule for the keys ${keys?'found':'missing'} · alone: ${alone.slice(0,3).join(' | ')||'none'}`);
  const heads=[...CSS.matchAll(/(body\.day )?\.panel \.panelRail\{background:linear-gradient\(180deg,(rgba?\([^)]*\)) 0%,(rgba?\([^)]*\)) (\d+)%/g)]; ok('the head of a panel is opaque in every theme, so that what scrolls under it does not show between its keys',heads.length>=3&&heads.some(h=>h[1])&&heads.some(h=>!h[1])&&heads.every(h=>[h[2],h[3]].every(c=>c.startsWith('rgb('))&&+h[4]>=80),`${heads.length} heads · solid down to ${heads.map(h=>h[4]+' %').join(', ')}`); }

/* 3 */
{ const want=Y?promised(Y.range):[], letters=[...'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюя№'].map(c=>c.codePointAt(0)), miss=letters.filter(c=>!Y||!Y.have.has(c)||!want.includes(c)), fam=[...CSS.matchAll(/--serif:([^;]+);/g)].map(m=>m[1]), after=fam.filter(f=>/'Cinzel','HCC Cyrillic'/.test(f)).length, lic='docs/licenses/Cormorant-OFL.txt', text=fs.existsSync(path.join(ROOT,lic))?rd(lic):'';
  ok('the Russian letters of the titles are in the page, right after the Latin capitals they were drawn beside, and their licence is in the repository',miss.length===0&&fam.length>=2&&after===fam.length&&/SIL OPEN FONT LICENSE Version 1\.1/i.test(text)&&/Cormorant/.test(text)&&CSS.includes(lic),`${letters.length-miss.length}/${letters.length} letters in ${Y?Y.kb.toFixed(1):0} kB · ${after}/${fam.length} families · licence ${text.length} characters`); }

/* 4 */
const object=(from)=>{ const i=H.indexOf(from); if(i<0) return null; let j=H.indexOf('{',i), d=0, q=''; const a=j; for(;j<H.length;j++){ const c=H[j]; if(q){ if(c==='\\') j++; else if(c===q) q=''; continue; } if(c==="'"||c==='"'||c==='`'){ q=c; continue; } if(c==='/'&&H[j+1]==='*'){ j=H.indexOf('*/',j)+1; continue; } if(c==='{') d++; else if(c==='}'&&--d===0) break; } return vm.runInNewContext('('+H.slice(a,j+1)+')'); };
{ const D=object('const LAB_DESC_I18N='), M=JSON.parse(rd('api/manifest.json')), ids=(M.laboratories||M.labs||[]).map(l=>l.id), s3=ids.filter(id=>D&&(D.ru[id]||D.de[id])), noRu=s3.filter(id=>!/[а-яё]/i.test(D.ru[id]||'')), noDe=s3.filter(id=>!(D.de[id]||'').length||/[а-яё]/i.test(D.de[id])), card=(H.match(/function labCardLine\(L\)\{[\s\S]*?\n[^\n]*\n/)||[''])[0];
  ok('every laboratory has its description in Russian and in German',!!D&&s3.length>=170&&noRu.length===0&&noDe.length===0,`${s3.length} laboratories of ${ids.length} · without Russian: ${noRu.join(' ')||'none'} · without German: ${noDe.join(' ')||'none'}`);
  const run=(lang,L,dict={})=>vm.runInNewContext(card+';labCardLine(L)',{state:{lang},LAB_DESC_EXTRA:{},LAB_DESC_I18N:D,esc:x=>x,hccTx:(s,l)=>dict[s]||s,L}); let foreign=0, n=0; for(const id of s3){ n++; if(!/[а-яё]/i.test(run('ru',{id,description:'an English sentence'}))) foreign++; if(/an English sentence/.test(run('de',{id,description:'an English sentence'}))) foreign++; }
  const silent=run('ja',{id:'nobody',description:'an English sentence'})==='', japanese=run('ja',{id:'nobody',description:'an English sentence'},{'an English sentence':'日本語の文'}).includes('日本語'), english=run('en',{id:s3[0],description:'an English sentence'}).includes('an English sentence'), used=H.split('${labCardLine(').length-1;
  ok('a card shows the description in the reader’s language, or none: never the English one under a translated name',!!card&&foreign===0&&silent&&japanese&&english&&used>=1,`${n} cards in two languages, ${foreign} in the wrong one · without a translation: ${silent?'silent':'English'} · used in ${used} places`);
  const bad=[...H.matchAll(/purpose:'((?:[^'\\]|\\.)*)'/g)].map(m=>m[1]).filter(t=>/\b(?:the atlas (?:had|got|drew|said|never)|used to say|got (?:it )?wrong|no account of|until v\d)\b/i.test(t)); ok('a description says what the laboratory computes, not what its author went through',bad.length===0,`${bad.length} descriptions that tell a story: ${bad.slice(0,2).map(t=>t.slice(0,60)).join(' | ')||'none'}`); }

/* 5 */
{ const rx=/(?<![A-Za-zÄÖÜäöüß_.$])(?:[Ff]uer|[Uu]eber[a-z]*|[A-Za-zäöüß]*(?:koenn|moeg|groess|naech|waehr|laeng|staend|flaech|hoeh|loesch|loesung|oeffn|schoen|pruef|fuehr|kruemm|zurueck|wuerd|muess|kuerz|stoer|gehoer|koerper|stueck|aender|zaehl|traeg|haeng|guelt|verfueg|spaet|kraeft|waerm|phaere|spruen|luecke|durchgaeng|verhaelt|itaet|gewoehn|abstaend)[a-zäöüß]*|FUER|FUENF|TUER|UEBRIG|UEBER[A-ZÄÖÜ]*|[A-ZÄÖÜ]*(?:KOENN|GROESS|LAENG|FLAECH|LUECK|MUESS|KUERZ|TRAEG|HAELT|ERKLAER|DUERF|RUECK|SCHOEPF|NAEH|FLUESS)[A-ZÄÖÜ]*)(?![A-Za-zÄÖÜäöüß_])/g, found=new Map(); for(const m of CODE.matchAll(rx)) found.set(m[0],(found.get(m[0])||0)+1); const umlauts=(CODE.match(/[äöüß]/g)||[]).length;
  ok('German is written with its umlauts, not with two letters for one',found.size===0&&umlauts>5000,`${umlauts} umlauts in the code · words spelled round them: ${[...found.keys()].slice(0,8).join(' ')||'none'}`); }

/* 6 */
const txSrc=(()=>{ const a=H.indexOf('const HCC_TX_NUM='), z=H.indexOf('function hccTxSplit('); return a>0&&z>a?H.slice(a,z):''; })();
const speak=(src,dict,text)=>{ const c=vm.createContext({console,document:{getElementById:()=>({textContent:JSON.stringify(dict)})},hccTx:s=>s}); vm.runInContext("let HCC_TX_DICT=null, HCC_TX_PATS=null, HCC_TX_JA=null, HCC_TX_PATS_JA=null;"+src+';globalThis.go=hccTxPiece;',c); return c.go(text,'ru'); };
const COMMA=[['One contour: nλ³ = 1, where the waves meet','Один контур: nλ³ = 1, где волны'],['One contour: nλ³ = 12,500, where the waves meet','Один контур: nλ³ = 12,500, где волны'],['One contour: nλ³ = 1 where the waves meet','Один контур: nλ³ = 1, где волны']], DICT={t:{'One contour: nλ³ = {#} where the waves meet':['Один контур: nλ³ = {#}, где волны','']},p:[['the {*} of {#} rings','{*} колец, {#}, вместе','']]};
const commas=src=>{ try { return COMMA.filter(([a,b])=>speak(src,DICT,a)!==b).length+(speak(src,DICT,'the sum of 7, rings')==='x'?1:0); } catch(e){ return -1; } };
{ const n=commas(txSrc); ok('a number that carries its comma does not get a second one from the translation, and one that has none gets the comma of the language',!!txSrc&&n===0,n<0?'the page’s own lookup did not run':`${COMMA.length-n}/${COMMA.length} lines · «${speak(txSrc,DICT,COMMA[0][0])}»`); }

/* 7 */
const colSrc=(H.match(/const HCC_COLUMN=\[[^\]]*\];\nfunction hccColumnRect\(\)\{[\s\S]*?\n[^\n]*\n[^\n]*return best; \}/)||[''])[0];
const column=(src,W,coarse,boxes)=>vm.runInNewContext(src+';hccColumnRect()',{innerWidth:W,matchMedia:()=>({matches:coarse}),document:{getElementById:id=>boxes[id]?{hidden:false,box:boxes[id],getBoundingClientRect:()=>{ const [left,top,width,height]=boxes[id]; return {left,top,width,height,right:left+width,bottom:top+height}; }}:null},getComputedStyle:()=>({display:'block'})});
const COLS=[[1440,false,{navPanel:[14,143,360,682]},374],[1440,false,{atlasNav:[14,137,396,682],hud:[400,700,600,80]},410],[1440,false,{xrCheck:[1054,143,372,682]},null],[1440,false,{},null],[1440,false,{info:[14,143,0,0]},null],[800,false,{navPanel:[14,143,360,682]},null],[1440,true,{navPanel:[14,143,360,682]},null]];
const cols=src=>{ try { return COLS.filter(([W,c,b,want])=>{ const r=column(src,W,c,b); return (r?r.right:null)!==want; }).length; } catch(e){ return -1; } };
{ const n=cols(colSrc), W={'the folded catalogue yields':/body\.col-taken #labPanel\[data-collapsed="1"\]\{visibility:hidden;pointer-events:none\}/.test(CSS),'the open one stands beside':/const rc=r0\|\|hccColumnRect\(\);/.test(H)&&/beside=\(rc\.top-topBand\)<320/.test(H),'the coach yields':/body\.ctl-shown #atlasCoach\{visibility:hidden\}/.test(CSS)&&/body\.coach-under #atlasCoach\{visibility:hidden\}/.test(CSS)&&/classList\.toggle\('coach-under',u\)/.test(H),'the free stage knows every panel':/const INQ_OCCLUDERS=\[[^\]]*'navPanel','atlasNav'[^\]]*'xrCheck'/.test(H),'a sheet’s handle is in its head':/\.panel > \.panelRail:not\(:has\(> \.sheetGrip\)\)::before\{/.test(CSS)}, no=Object.entries(W).filter(([,v])=>!v).map(([k])=>k);
  ok('the left column holds one panel at a time: the catalogue folds away or stands beside, the coach steps aside',!!colSrc&&n===0&&no.length===0,`${COLS.length-Math.max(0,n)}/${COLS.length} arrangements · ${Object.keys(W).length-no.length}/${Object.keys(W).length} rules${no.length?' · missing: '+no.join(', '):''}`); }

/* 8 */
{ const cut=(src,a,b)=>src.split(a).length===2?src.replace(a,()=>b):null, V=[['a comma after the number whatever it carries',cut(txSrc,"return n.endsWith(',')?n:n+c;",'return n+c;'),commas],['the comma of the language lost',cut(txSrc,"return n.endsWith(',')?n:n+c;",'return n;'),commas],['a panel of the right side taken for the column',cut(colSrc,'r.left<60&&',''),cols],['a phone treated as a desk',cut(colSrc,"innerWidth<=900||matchMedia('(pointer:coarse)').matches",'false'),cols],['a closed panel counted',cut(colSrc,'&&r.width>=200&&r.height>=160',''),cols]], res=V.map(([k,src,f])=>[k,src===null?null:f(src)!==0]);
  ok('broken versions are caught and the page’s own is not',res.every(([,r])=>r===true),res.map(([k,r])=>`${r===true?'✓':r===null?'(not found)':'✗'} ${k}`).join(', ')); }
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail?1:0);
