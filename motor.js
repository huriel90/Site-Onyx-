/* Onyx Scanner · motor de assinaturas protegidas (By Dev Huriel)
   As assinaturas chegam só como hashes; o nome de cada detecção só é revelado
   quando o padrão real aparece no log. */
(function(G){
const KS=0x9e3779b9;
const isW=c=>(c>=48&&c<=57)||(c>=97&&c<=122)||c===95||c>127;
const tc=c=>isW(c)||c===46||c===45||c===36;
function H(s,a,b,seed){let h1=0xdeadbeef^seed,h2=0x41c6ce57^seed;for(let i=a;i<b;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
 h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return 4294967296*(2097151&h2)+(h1>>>0)}
const flat=s=>String(s).toLowerCase().replace(/[\u200b-\u200d\u2060\ufeff]/g,'').replace(/\s+/g,' ').trim();
function runs(s){const r=[];let i=0;while(i<s.length){if(tc(s.charCodeAt(i))){let j=i;while(j<s.length&&tc(s.charCodeAt(j)))j++;r.push([i,j]);i=j}else i++}return r}
function rng(k){let a=k>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)&255}}
function xor(u,k){const r=rng(k),o=new Uint8Array(u.length);for(let i=0;i<u.length;i++)o[i]=u[i]^r();return o}
const kk=(ks,seed)=>{const t=ks.join('|');return H(t,0,t.length,seed^KS)%4294967296};
const push=(m,k,v)=>{const a=m.get(k);a?a.push(v):m.set(k,[v])};
const hasB=typeof Buffer!=='undefined';
const enc=s=>hasB?new Uint8Array(Buffer.from(s,'utf8')):new TextEncoder().encode(s);
const dec=u=>hasB?Buffer.from(u).toString('utf8'):new TextDecoder().decode(u);
const b64e=u=>hasB?Buffer.from(u).toString('base64'):btoa(String.fromCharCode(...u));
const b64d=s=>hasB?new Uint8Array(Buffer.from(s,'base64')):Uint8Array.from(atob(s),c=>c.charCodeAt(0));

// ---- usado só pela ferramenta privada (gerar.js) ----
function compileSig(p){const l=flat(p),parts=String(p).split(/\r?\n/).map(flat).filter(Boolean);
 if(parts.length>1)return{k:'m',u:parts};
 if(/\.{3}|…/.test(l)){const segs=l.split(/\.{3}|…/).map(x=>x.trim()).filter(Boolean);if(segs.length)return{k:'w',u:segs}}
 return{k:'s',u:[l]}}
function compileUnit(s,seed){const r=runs(s);if(!r.length)return null;
 if(r.length===1&&r[0][0]===0&&r[0][1]===s.length)return['i',H(s,0,s.length,seed),s.length];
 let b=null;for(const x of r)if(x[0]>0&&x[1]<s.length&&(!b||x[1]-x[0]>b[1]-b[0]))b=x;if(!b)b=r[0];
 return['a',H(s,0,s.length,seed),s.length,H(s,b[0],b[1],seed),b[0]]}
function build(list,seed){const U=[],idx=new Map(),S=[],skip=[];
 for(const sig of list){const c=compileSig(sig.pattern),ui=[],ks=[];let bad=false;
  for(const s of c.u){let j=idx.get(s);if(j===undefined){const cu=compileUnit(s,seed);if(!cu){bad=true;break}j=U.length;idx.set(s,j);U.push(cu)}ui.push(j);ks.push(H(s,0,s.length,seed^KS))}
  if(bad){skip.push(sig.name);continue}
  S.push({p:String(sig.platform).toLowerCase(),k:c.k,u:ui,e:b64e(xor(enc(JSON.stringify({n:sig.name,c:sig.category||'custom'})),kk(ks,seed)))})}
 return{data:{s:seed,U,S},skip}}

// ---- usado pelo site ----
function motor(D){const seed=D.s,U=D.U.map(([k,h,L,ah,ao],i)=>({i,k,h,L,ah,ao})),iM=new Map(),aM=new Map(),iL=new Set();
 for(const u of U)if(u.k==='i'){iL.add(u.L);push(iM,u.h,u)}else push(aM,u.ah,u);
 const open=(e,ks)=>{try{const o=JSON.parse(dec(xor(b64d(e),kk(ks,seed))));return{name:o.n,category:o.c}}catch(x){return{name:'Assinatura',category:'custom'}}};
 return plat=>{const act=D.S.filter(x=>x.p===plat).map(x=>({x,s:null,hits:[],c:0})),byU=new Map(),ring=[];
  act.forEach(a=>a.x.u.forEach(u=>push(byU,u,a)));
  return{act,feed(ln){const hit=new Map(),n=ln.length;
   const add=(u,st)=>{let o=hit.get(u.i);if(!o){o={pos:[],kh:H(ln,st,st+u.L,seed^KS)};hit.set(u.i,o)}o.pos.push(st)};
   let i=0;while(i<n){if(!tc(ln.charCodeAt(i))){i++;continue}let e=i;while(e<n&&tc(ln.charCodeAt(e)))e++;
    const am=aM.get(H(ln,i,e,seed));if(am)for(const u of am){const st=i-u.ao;if(st>=0&&st+u.L<=n&&H(ln,st,st+u.L,seed)===u.h)add(u,st)}
    if(iL.size){const S=[i],E=[e];for(let q=i;q<e;q++){const c=ln.charCodeAt(q);if(c===36){S.push(q+1);E.push(q)}else if(c===46||c===45)E.push(q)}
     for(const s of S)for(const f of E)if(f>s&&iL.has(f-s)){const m=iM.get(H(ln,s,f,seed));if(m)for(const u of m)add(u,s)}}
    i=e}
   const out=[];
   if(hit.size){const seen=new Set();for(const[ui,o]of hit)for(const a of byU.get(ui)||[]){if(seen.has(a))continue;const us=a.x.u;let ok=false,ks=null;
     if(a.x.k==='s'){ok=true;ks=[o.kh]}
     else if(a.x.k==='w'){if(us.every(x=>hit.has(x))){let at=0;ok=true;for(const x of us){const p=hit.get(x).pos.filter(p=>p>=at).sort((a,b)=>a-b)[0];if(p===undefined){ok=false;break}at=p+U[x].L}ks=us.map(x=>hit.get(x).kh)}}
     else if(ui===us[us.length-1]){ok=true;ks=[];for(let j=0;j<us.length-1;j++){const r=ring[ring.length-(us.length-1-j)],v=r&&r.get(us[j]);if(v===undefined){ok=false;break}ks.push(v)}ks.push(o.kh)}
     if(ok){seen.add(a);if(!a.s)a.s=open(a.x.e,ks);out.push(a)}}}
   let m=null;if(hit.size){m=new Map();for(const[ui,o]of hit)m.set(ui,o.kh)}ring.push(m);if(ring.length>40)ring.shift();
   return out}}}}
const API={motor,build,flat};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else G.OnyxMotor=API;
})(typeof window!=='undefined'?window:globalThis);
