'use strict';
/* ══ THE SKY OF THE SOLAR SYSTEM, LIFTED OUT OF THE PAGE (v4.463) ══════════════════════════════════════════════════════════════
 * One block of index.html, from the constants of the Earth's axis to the switch of the precession engine, holds the places of the planets and the Moon, their
 * poles and turns, the clock and the life of the Sun. It runs alone if it is given the few things it takes from outside. The files that test it lift it here,
 * as it stands in the page or with a fault put into it on purpose; so every one of them tests the code that the reader runs. */
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const PAGE=fs.readFileSync(path.join(__dirname,'..','..','index.html'),'utf8');
const cut=(s,a,b)=>{ const i=s.indexOf(a); if(i<0) throw new Error('not in the page: '+a); const j=s.indexOf(b,i+a.length); if(j<0) throw new Error('no end in the page: '+b); return s.slice(i,j); };
const fnOf=(s,head)=>{ const i=s.indexOf(head); if(i<0) throw new Error('not in the page: '+head); let d=0; for(let j=s.indexOf('{',i);j<s.length;j++){ if(s[j]==='{') d++; else if(s[j]==='}'&&--d===0) return s.slice(i,j+1); } throw new Error('no end: '+head); };
const BLOCK=cut(PAGE,'const LTP_S=Math.PI','/* the ACTIVE precession engine');
/* what the block takes from outside: a vector, the astronomical unit, Kepler's equation, the lag of the clock and the nodding of the axis, all from the page as well */
const KIT='const DEG=Math.PI/180, OBLIQ=23.4392911*DEG, HCC_K={au:149597870700}; class V3{ constructor(x=0,y=0,z=0){ this.x=x; this.y=y; this.z=z; } set(x,y,z){ this.x=x; this.y=y; this.z=z; return this; } clone(){ return new V3(this.x,this.y,this.z); } dot(o){ return this.x*o.x+this.y*o.y+this.z*o.z; } normalize(){ const n=Math.hypot(this.x,this.y,this.z); this.x/=n; this.y/=n; this.z/=n; return this; } } const THREE={Vector3:V3};\n'
  +fnOf(PAGE,'function raDecDir(')+'\n'+fnOf(PAGE,'function keplerE(')+'\n'+cut(PAGE,'function caLagTable(','const caTT=')+'\n'+cut(PAGE,'const caMod=','\n')+'\n'+fnOf(PAGE,'function caNut(')+'\n';
/* names: what is handed out; change: the block with a fault in it; more: further code of the page that stands on the block */
function lift(names,{change=null,more=''}={}){ let s=BLOCK; if(change){ s=change(BLOCK); if(s===BLOCK) throw new Error('the fault was not put in: the text it changes is no longer in the page'); } return vm.runInThisContext('(()=>{ '+KIT+s+'\n'+more+'\nreturn {'+names.join(',')+'};\n})()',{filename:'index.html#ephemeris'}); }
module.exports={PAGE,BLOCK,cut,fnOf,lift};
