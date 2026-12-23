#!/usr/bin/env node
/* ══ THE INTERFACE IS MADE OF THE SAME THINGS AS THE SCENE (v4.451) ════════════════════════════════════════════════════
 * Asked: refined materials in everything, premium, exact. The plates and the keys have an edge of metal lit from the upper left —
 * gold above and on the left, silver below and on the right — as the solids in the scene are lit; what is switched on is gilded and
 * stays readable; the signs on the keys come from one font drawn with one pen. This file holds what can be counted: the gold of the
 * style sheet has the hue of measured gold, the words on it have their contrast by night and by day over the darkest and the
 * brightest scene, no edge is a mixture a browser drops (three colours in color-mix had left three plates framed in white), and every
 * sign that the font promises is in the font. */
import { readFileSync } from 'node:fs'; import { brotliDecompressSync } from 'node:zlib'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const SRC=readFileSync(join(dirname(fileURLToPath(import.meta.url)),'..','index.html'),'utf8'), CSS=SRC.slice(0,SRC.indexOf('</head>')); let pass=0, fail=0;
const ok=(n,c,d)=>{ if(c){ pass++; console.log('  PASS — '+n+(d?' :: '+d:'')); } else { fail++; console.log('  FAIL — '+n+(d?' :: '+d:'')); } };
/* ── colour ── */
const hex=s=>{ s=s.slice(1); if(s.length===3) s=[...s].map(c=>c+c).join(''); return [0,2,4].map(i=>parseInt(s.slice(i,i+2),16)).concat(1); }, col=s=>s[0]==='#'?hex(s):(m=>[+m[0],+m[1],+m[2],m[3]===undefined?1:+m[3]])(s.match(/[\d.]+/g));
const cols=s=>(s.match(/#[0-9a-f]{3,6}\b|rgba?\([^)]*\)/gi)||[]).map(col), over=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1), lin=c=>{ c/=255; return c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4; }, lum=c=>0.2126*lin(c[0])+0.7152*lin(c[1])+0.0722*lin(c[2]);
const contrast=(a,b)=>{ const x=lum(a), y=lum(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); }, hue=([r,g,b])=>{ const a=Math.max(r,g,b), i=Math.min(r,g,b), d=a-i; return d===0?0:60*(a===r?((g-b)/d+6)%6:a===g?(b-r)/d+2:(r-g)/d+4); };
const enc=x=>255*(x<=0.0031308?12.92*x:1.055*Math.pow(Math.min(1,x),1/2.4)-0.055), val=(n,from=0)=>{ const m=new RegExp('--'+n+':([^;}]+)').exec(CSS.slice(from)); if(!m) throw new Error('--'+n); return m[1]; };
const M=new Function('return '+/const HCC_METAL=Object\.freeze\((\{[^}]*\})\)/.exec(SRC)[1])(), au=hue(M.gold.map(enc));
/* ── the edge: lit from the upper left ── */
const at=CSS.indexOf('--edge-t:'), day=CSS.indexOf('body.day{--edge-t:'); const E=k=>col(val(k,at)), warm=c=>c[0]-c[2];
ok('by night every edge is gold where the light falls and silver where it does not',warm(E('edge-t'))>40&&warm(E('edge-l'))>60&&warm(E('edge-r'))<-20&&warm(E('edge-b'))<-20&&warm(E('key-t'))>40&&warm(E('key-l'))>60&&warm(E('key-r'))<-20&&warm(E('key-b'))<-20&&E('edge-t')[3]>E('edge-b')[3],`above ${val('edge-t',at)} · below ${val('edge-b',at)}`);
ok('by day too the plates have four edges of their own',day>0&&['edge-t','edge-l','edge-r','edge-b','key-t','key-l','key-r','key-b'].every(k=>val(k,day).startsWith('rgba')));
{ const stops=[...cols(val('gild',at)).slice(0,3),...cols(val('ball',at)).slice(3,6),...cols(val('rail',at)).slice(1,2),...cols(val('gild-day',CSS.indexOf('--gild-day:'))).slice(1,3)], off=Math.max(...stops.map(c=>Math.abs(hue(c)-au))); ok('the gold of the sheet has the hue of gold as it was measured',off<9,`gold under daylight ${au.toFixed(1)}° · ${stops.length} tones, the farthest ${off.toFixed(1)}° away`); }
/* ── what is switched on can be read ── */
{ const g=cols(val('gild',at)), ink=[0xff,0xee,0xc8,1], base=[11,14,22,.95]; let low=99; for(const bg of [[0,0,0,1],[128,128,128,1],[255,255,255,1]]) for(const s of g) low=Math.min(low,contrast(ink,over(s,over(base,bg)))); ok('a gilded key keeps its words by night, over the darkest and the brightest scene',/background:var\(--gild\),rgba\(11,14,22,\.95\)/.test(CSS)&&CSS.includes('color:#ffeec8;')&&low>4.5,`contrast at least ${low.toFixed(1)} : 1`); }
{ const g=cols(val('gild-day',CSS.indexOf('--gild-day:'))), low=Math.min(...g.map(s=>contrast(hex('#2f2308'),s))); ok('and by day it is dark ink on polished gold',low>6.5,`contrast at least ${low.toFixed(1)} : 1`); }
/* ── under a bright sky no plate is a dark patch ── */
{ const plates=['#hccInspector','#panelDock','#contextRail','#lbTip'], r=/html body\.daysky #hccInspector,[^{]*\{background:linear-gradient\(178deg,(rgba\([^)]*\)),(rgba\([^)]*\))\);color:(#[0-9a-f]{6})/.exec(CSS), low=r?Math.min(...[r[1],r[2]].map(c=>contrast(hex(r[3]),over(col(c),[120,170,220,1])))):0; ok('under a bright sky the plates that float on it are paper with ink on it',!!r&&plates.every(p=>r[0].includes(p))&&low>7,`${plates.join(' ')} · contrast ${low.toFixed(1)} : 1`); }
/* ── no edge that a browser drops ── */
{ const bad=[...CSS.matchAll(/border(?:-(?:top|right|bottom|left))?(?:-color)?:[^;}]*color-mix\(([^;}]*)\)/g)].filter(m=>{ let d=0, n=1; for(const c of m[1]){ if(c==='(') d++; else if(c===')'){ if(d===0) break; d--; } else if(c===','&&d===0) n++; } return n>3; }); ok('no edge is a mixture of three colours — a browser mixes two and drops the rest of the line',bad.length===0,bad.map(m=>m[0].slice(0,90)).join(' | ')); }
/* ── the signs ── */
{ const f=/@font-face\{font-family:'HCC Signs';[^}]*?unicode-range:([^;]+);\s*src:url\(data:font\/woff2;base64,([A-Za-z0-9+/=]+)\)/.exec(CSS); if(!f) throw new Error('the font of the signs is not in the page');
  const want=f[1].split(',').map(x=>parseInt(x.trim().slice(2),16)), B=Buffer.from(f[2],'base64'), n=B.readUInt16BE(12), tags=['cmap','head','hhea','hmtx','maxp','name','OS/2','post','cvt ','fpgm','glyf','loca']; let p=48, off=0; const T={}; const num=()=>{ let v=0; for(;;){ const b=B[p++]; v=v*128+(b&127); if(!(b&128)) return v; } };
  for(let i=0;i<n;i++){ const b=B[p++], k=b&63, ver=b>>6; let tag=tags[k]; if(k===63){ tag=B.toString('latin1',p,p+4); p+=4; } const full=num(), moved=(k===10||k===11)?ver===0:ver!==0, len=moved?num():full; T[tag]=[off,len]; off+=len; }
  const D=brotliDecompressSync(B.subarray(p,p+B.readUInt32BE(20))), C=D.subarray(T.cmap[0],T.cmap[0]+T.cmap[1]), have=new Set(); for(let i=0;i<C.readUInt16BE(2);i++){ const o=C.readUInt32BE(4+8*i+4), fm=C.readUInt16BE(o); if(fm===12) for(let g=0;g<C.readUInt32BE(o+12);g++){ const a=C.readUInt32BE(o+16+12*g), z=C.readUInt32BE(o+20+12*g); for(let c=a;c<=z;c++) have.add(c); } else if(fm===4){ const s=C.readUInt16BE(o+6)/2; for(let g=0;g<s;g++){ const z=C.readUInt16BE(o+14+2*g), a=C.readUInt16BE(o+16+2*s+2*g); for(let c=a;c<=z&&c<0xffff;c++) have.add(c); } } }
  const lost=want.filter(c=>!have.has(c)); ok('every sign the font promises is drawn in it',want.length>=50&&lost.length===0,`${want.length} signs in ${(B.length/1024).toFixed(1)} kB${lost.length?' · missing '+lost.map(c=>String.fromCodePoint(c)).join(' '):''}`);
  const first=[...CSS.matchAll(/--(?:serif|sans):'([^']+)'/g)].map(m=>m[1]); ok('and it stands first in every family of the page, so that no system emoji comes before it',first.length>=4&&first.every(x=>x==='HCC Signs'),`${first.length} families`);
  const keys=['⚙','⌕','🧭','⋯','◱','👁','↺','⏱','▶','⏸','✕','☀','☾','🥽','🌐','📷','🔗']; ok('the keys that every reader meets are among them',keys.every(k=>have.has(k.codePointAt(0))),keys.join(' ')); }
console.log(`${pass} passed, ${fail} failed`); process.exit(fail?1:0);
