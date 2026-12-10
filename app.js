const $=s=>document.querySelector(s);const SCAN=OnyxMotor.motor(window.ONYX_SIGS||{s:0,U:[],S:[]});let plat='android',sigs=[];
const flat=s=>String(s).toLowerCase().replace(/[\u200b-\u200d\u2060\ufeff]/g,'').replace(/\s+/g,' ').trim();
const IDENT=/^[\w.$\-\u00c0-\uffff]+$/,IRR=/[^\S ]|  |[\u200b-\u200d\u2060\ufeff]/;
const isW=c=>(c>=48&&c<=57)||(c>=97&&c<=122)||c===95||c>127;
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function compile(p){const l=flat(p),parts=String(p).split(/\r?\n/).map(flat).filter(Boolean);
 if(parts.length>1)return{k:'m',l:parts.join(' '),parts,last:parts[parts.length-1]};
 if(/\.{3}|…/.test(l)){const segs=l.split(/\.{3}|…/).map(x=>x.trim()).filter(Boolean);if(segs.length)return{k:'w',l,segs}}return{k:IDENT.test(l)?'i':'p',l}}
function bOk(t,a,e){const b=a>0?t.charCodeAt(a-1):0,n=e<t.length?t.charCodeAt(e):0;return!(b&&(isW(b)||b===46||b===45))&&!(n&&isW(n))}
function match(m,lower,ln,win){
 if(m.k==='i'){let at=0;while((at=lower.indexOf(m.l,at))!==-1){const e=at+m.l.length;if(bOk(lower,at,e))return true;at=e}return false}
 if(m.k==='p')return ln.includes(m.l);
 if(m.k==='m')return ln.includes(m.last)&&win.slice(-(m.parts.length+1)).join(' ').includes(m.l);
 let at=0;for(const s of m.segs){const i=ln.indexOf(s,at);if(i<0)return false;at=i+s.length}return true}
function load(){sigs=(window.ONYX_SIGS?ONYX_SIGS.S:[]).map(x=>({platform:x.p}));cnt()}
function cnt(){const n=sigs.filter(s=>s.platform===plat).length;$('#sc').textContent=n+' assinatura'+(n===1?'':'s')+' · '+(plat==='ios'?'iOS':'Android')}
// ---- acesso (portão de interface; a proteção real exige servidor) ----
const HASH={client:'97b5078bed110b9a50dae106e2eb38c0b12f33054219eda22a9de6f2a361bc5f',admin:'fbbe8ab26224e098a0cf03e1d3fc2d7d972b098b369a0f1008d9639d7857d8b7'};
let role='client',me=null;
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const ss=(k,v)=>{try{return v===undefined?sessionStorage.getItem(k):v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){return null}};
const ls=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},lw=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
document.querySelectorAll('#rt button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#rt button').forEach(x=>x.classList.remove('on'));b.classList.add('on');role=b.dataset.r;$('#er').textContent=''});
async function login(){const k=await sha(role+'|'+$('#u').value.trim().toLowerCase()+'|'+$('#pw').value.trim().toLowerCase());
 if(k!==HASH[role]){$('#er').textContent='Usuário ou senha incorretos.';$('#lg .glass').animate([{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'none'}],{duration:260});return}
 ss('onyx-role',role);welcome(role)}
function enter(r){me=r;$('#lg').hidden=true;$('#app').hidden=false;$('#bd').hidden=r!=='admin';$('#adm').hidden=r!=='admin';$('#pw').value='';if(r==='admin')adminUI();else $('#adm').innerHTML=''}
$('#gb').onclick=login;$('#pw').onkeydown=e=>{if(e.key==='Enter')login()};$('#u').onkeydown=e=>{if(e.key==='Enter')$('#pw').focus()};
$('#out').onclick=()=>{ss('onyx-role',null);me=null;$('#adm').innerHTML='';$('#res').innerHTML='';$('#app').hidden=true;$('#lg').hidden=false};
function logScan(n,f,l,d){const h=ls('onyx-hist',[]);h.unshift({t:Date.now(),n:n.slice(0,60),f,l,r:me,d:(d||[]).slice(0,12)});lw('onyx-hist',h.slice(0,300));if(me==='admin')hist()}
// ---- painel do administrador (só é montado depois do login ADM) ----
function adminUI(){const a=$('#adm');a.innerHTML=`<h2>👑 Painel do Administrador</h2>
<div class="stats"><div><b id="s2">0</b><span>scans</span></div><div><b id="s3">0</b><span>detectados</span></div><div><b id="s4">0%</b><span>taxa</span></div></div>
<div class="stats" style="margin-top:10px"><div><b id="s5">0</b><span>hoje</span></div><div><b id="s6">0</b><span>limpos</span></div><div><b id="s1">0</b><span>assinaturas</span></div></div>
<h3 class="ah">🔥 Mais detectadas</h3><div id="top"></div>
<h3 class="ah">📜 Histórico</h3>
<div class="af"><input id="hq" placeholder="Buscar arquivo ou detecção…"><select id="hf"><option value="">Todos</option><option value="d">Detectados</option><option value="l">Limpos</option></select></div>
<div id="hl"></div>
<div class="ab"><button class="btn" id="hx">⬇️ Exportar histórico</button><button class="btn" id="hc">🗑️ Limpar histórico</button><button class="btn" id="ho">🚪 Sair</button></div>
<p class="an">🔒 Assinaturas: edite no PC com <b>gerar.js</b>. 🔐 Evidências: abra os códigos ONYX2 no <b>abrir-logs.html</b>.</p>`;
 $('#hq').oninput=hist;$('#hf').onchange=hist;
 $('#hc').onclick=()=>{const b=$('#hc');if(b.dataset.k){lw('onyx-hist',[]);hist();b.textContent='🗑️ Limpar histórico';delete b.dataset.k}else{b.dataset.k=1;b.textContent='Toque de novo para confirmar';setTimeout(()=>{if(b.dataset.k){delete b.dataset.k;b.textContent='🗑️ Limpar histórico'}},3000)}};
 $('#hx').onclick=()=>{const h=ls('onyx-hist',[]),csv='data;arquivo;linhas;deteccoes;nomes\n'+h.map(x=>[new Date(x.t).toLocaleString('pt-BR'),x.n,x.l,x.f,(x.d||[]).join(' | ')].map(v=>'"'+String(v).replace(/"/g,"'")+'"').join(';')).join('\n'),u=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'})),k=document.createElement('a');k.href=u;k.download='onyx-historico.csv';document.body.appendChild(k);k.click();k.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)};
 $('#ho').onclick=()=>{try{sessionStorage.clear()}catch(e){}location.reload()};
 list();hist()}
function hist(){const h=ls('onyx-hist',[]),q=($('#hq')?.value||'').toLowerCase(),fl=$('#hf')?.value||'',d0=new Date().setHours(0,0,0,0),det=h.filter(x=>x.f).length;
 $('#s2').textContent=h.length;$('#s3').textContent=det;$('#s4').textContent=(h.length?Math.round(det/h.length*100):0)+'%';$('#s5').textContent=h.filter(x=>x.t>=d0).length;$('#s6').textContent=h.length-det;
 const t={};h.forEach(x=>(x.d||[]).forEach(n=>t[n]=(t[n]||0)+1));const tp=Object.entries(t).sort((a,b)=>b[1]-a[1]).slice(0,5);
 $('#top').innerHTML=tp.map(([n,v])=>`<div class="row"><b>${esc(n)}</b><span style="color:var(--bad)">${v}×</span></div>`).join('')||'<div class="row"><small>Nenhuma detecção ainda.</small></div>';
 const v=h.filter(x=>(!fl||(fl==='d'?x.f:!x.f))&&(!q||(x.n+' '+(x.d||[]).join(' ')).toLowerCase().includes(q)));
 $('#hl').innerHTML=v.slice(0,30).map(x=>`<div class="row"><b>${esc(x.n)}<br><small>${new Date(x.t).toLocaleString('pt-BR')} · ${(x.l||0).toLocaleString('pt-BR')} linhas${x.d&&x.d.length?' · '+esc(x.d.slice(0,3).join(', ')):''}</small></b><span style="color:var(${x.f?'--bad':'--ok'})">${x.f?x.f+' detecção(ões)':'Limpo'}</span></div>`).join('')||'<div class="row"><small>Nada encontrado.</small></div>'}
function save(){lw('onyx-sigs',sigs);cnt();list()}
function list(){if(me!=='admin')return;$('#s1').textContent=sigs.length}
if(ss('onyx-role'))setTimeout(()=>enter(ss('onyx-role')));
document.querySelectorAll('#app .tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#app .tabs button').forEach(x=>x.classList.remove('on'));b.classList.add('on');plat=b.dataset.p;$('#res').innerHTML='';$('#hint').textContent=plat==='ios'?'.tar.gz ou .zip do sysdiagnose (iOS)':'.zip ou .txt do bugreport (Android)';cnt()});
const drop=$('#drop'),fi=$('#f');drop.onclick=()=>fi.click();
['dragover','dragenter'].forEach(e=>drop.addEventListener(e,v=>{v.preventDefault();drop.classList.add('dr')}));
['dragleave','drop'].forEach(e=>drop.addEventListener(e,v=>{v.preventDefault();drop.classList.remove('dr')}));
drop.addEventListener('drop',v=>v.dataTransfer.files[0]&&run(v.dataTransfer.files[0]));fi.onchange=()=>fi.files[0]&&run(fi.files[0]);
const msg=t=>{$('#res').innerHTML='<div class="hit">'+t+'</div>'};
const BIN=/\.(png|jpe?g|gif|webp|bmp|ico|mp4|mp3|wav|ogg|so|dex|odex|vdex|art|oat|apk|ipa|ttf|otf|woff2?|heic|mov|m4a|aac|caf|zip|gz|tgz|bz2|7z|sqlite|db)$/i;
const cu=(el,n)=>{const t0=performance.now();(function f(x){const p=Math.min(1,(x-t0)/800);el.textContent=Math.round(n*p).toLocaleString('pt-BR');if(p<1)requestAnimationFrame(f)})(t0)};
async function* lines(blob){const r=blob.stream().getReader(),d=new TextDecoder('utf-8');let buf='',n=0;
 for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;buf+=d.decode(value,{stream:true});const p=buf.split(/\r?\n/);buf=p.pop();for(const l of p)yield[l,n];if(buf.length>4e6){yield[buf.slice(0,4e6),n];buf=''}}
 if(buf)yield[buf,n]}
async function* tarEntries(rs){const r=rs.getReader();let q=[],ql=0;
 const fill=async n=>{while(ql<n){const x=await r.read();if(x.done)return false;q.push(x.value);ql+=x.value.length}return true};
 const take=n=>{const o=new Uint8Array(n);let i=0;while(i<n){const c=q[0],k=Math.min(n-i,c.length);o.set(c.subarray(0,k),i);i+=k;if(k===c.length)q.shift();else q[0]=c.subarray(k)}ql-=n;return o};
 const skip=async n=>{while(n>0){const k=Math.min(n,1<<22);if(!await fill(k))return false;take(k);n-=k}return true};
 const dec=new TextDecoder('latin1');let ln=null;
 for(;;){if(!await fill(512))return;const h=take(512);if(!h[0])return;
  const s=(a,b)=>dec.decode(h.subarray(a,b)).split('\0')[0];
  const size=parseInt(s(124,136).trim(),8)||0,t=String.fromCharCode(h[156]),pad=(512-size%512)%512;
  if(t==='L'){if(!await fill(size+pad))return;ln=new TextDecoder().decode(take(size+pad).subarray(0,size)).split('\0')[0];continue}
  const name=ln||(s(345,500)?s(345,500)+'/':'')+s(0,100);ln=null;
  if((t!=='0'&&t!=='\0')||BIN.test(name)||size>268435456){if(!await skip(size+pad))return;continue}
  const parts=[];let left=size;while(left>0){const k=Math.min(left,1<<22);if(!await fill(k))return;parts.push(take(k));left-=k}
  if(!await skip(pad))return;yield{name,blob:new Blob(parts)}}}
async function* entries(file){const n=file.name;
 if(/\.zip$/i.test(n)){const z=await JSZip.loadAsync(file);for(const e of Object.values(z.files)){if(e.dir||BIN.test(e.name))continue;yield{name:e.name,blob:await e.async('blob')}}}
 else if(/\.(tar\.gz|tgz|tar)$/i.test(n)){let s=file.stream();if(!/\.tar$/i.test(n))s=s.pipeThrough(new DecompressionStream('gzip'));yield*tarEntries(s)}
 else yield{name:n,blob:file,single:true}}
let busy=false;
async function run(file){if(busy)return;fi.value='';
 const dev=plat==='android'?'Android (Bugreport)':'iOS (Sysdiagnose)';
 if(plat==='android'&&/sysdiagnose|\.tgz$|\.tar\.gz$/i.test(file.name))return msg('Esse arquivo parece ser um <b>Sysdiagnose (iOS)</b>. Troque para a aba iOS para escanear.');
 if(plat==='ios'&&/bugreport|dumpstate/i.test(file.name)&&!/sysdiagnose/i.test(file.name))return msg('Esse arquivo parece ser um <b>Bugreport (Android)</b>. Troque para a aba Android para escanear.');
 const eng=SCAN(plat),act=eng.act;
 if(!act.length)return msg('Nenhuma assinatura ativa para '+dev+' neste aparelho. Fale com o administrador.');
 busy=true;document.documentElement.classList.add("busy");$('#res').innerHTML='';const rd=$('#rd');rd.hidden=false;
 const multi=false,size=file.size||1,k=/\.(zip|gz|tgz)$/i.test(file.name)?5:1,t0=performance.now();
 let nl=0,hits=0,files=0,prev=0,win=[];
 const ui=pos=>{const p=Math.min(97,(prev+pos)/(size*k)*100);rd.querySelector('.rg').style.setProperty('--v',p);$('#pc').textContent=Math.round(p)+'%';$('#ll').textContent=nl.toLocaleString('pt-BR');$('#hh').textContent=hits;$('#ff').textContent=files};
 try{for await(const it of entries(file)){const base=it.name.split('/').pop();
   if(plat==='android'&&!it.single&&(!/^(bugreport|dumpstate|dumpsys)/i.test(base)||/(^|\/)(fs|proto)\//i.test(it.name)))continue;
   files++;$('#fn').textContent=base.slice(0,44);win=[];
   for await(const[line,pos]of lines(it.blob)){nl++;const low=line.toLowerCase(),ln=IRR.test(low)?flat(low):low;
    if(multi){win.push(ln);if(win.length>14)win.shift()}
    for(const a of eng.feed(ln)){if(!a.c)hits++;a.c++;if(a.hits.length<5)a.hits.push([it.name,nl,line.trim().slice(0,220)])}
    if(nl%3000===0){ui(pos);await new Promise(r=>setTimeout(r))}}
   prev+=it.blob.size}
 }catch(e){busy=false,document.documentElement.classList.remove("busy");rd.hidden=true;return msg('Não consegui ler esse arquivo. Envie o .zip, .tar.gz ou .txt correto.')}
 ui(size*k);$('#pc').textContent='100%';await new Promise(r=>setTimeout(r,450));rd.hidden=true;busy=false,document.documentElement.classList.remove("busy");
 const found=act.filter(a=>a.c).sort((a,b)=>b.c-a.c),sec=((performance.now()-t0)/1000).toFixed(1);logScan(file.name,found.length,nl,found.map(a=>a.s.name));
 const isA=me==='admin',rid=Math.random().toString(36).slice(2,8).toUpperCase(),when=new Date().toLocaleString('pt-BR'),plt=dev.split(' ')[0];
 const pv={id:rid,t:Date.now(),plat:dev,file:file.name,lines:nl,found:found.slice(0,40).map(a=>({n:a.s.name,c:a.s.category||'custom',k:a.c,h:a.hits}))};
 let code='';if(found.length){try{code=await mkCode({...pv,found:pv.found.map(f=>({...f,h:f.h.slice(0,3)}))})}catch(e){}}
 const cats={};found.forEach(a=>{const c=a.s.category||'custom';cats[c]=(cats[c]||0)+a.c});const mx=Math.max(1,...Object.values(cats));
 const rep=`ONYX SCANNER · ${dev}\nRelatório #${rid} · ${when}\nArquivo: ${file.name}\nVeredito: ${found.length?'DETECTADO ('+found.length+')':'LIMPO'}\n`+found.map(a=>`- ${a.s.name} [${a.s.category||'custom'}] ${a.c}x`).join('\n');
 $('#res').innerHTML=`<div class="rp"><div class="rh"><div class="gm mini" style="--u:.22"><s class="ha"></s><div class="sc"><div class="k3"><s class="co"></s><s class="co c2"></s><b class="f up o" style="--k:0;--r:0deg"><i></i></b><b class="f up e" style="--k:1;--r:90deg"><i></i></b><b class="f up o" style="--k:2;--r:180deg"><i></i></b><b class="f up e" style="--k:3;--r:270deg"><i></i></b><b class="f lo o" style="--k:0;--r:0deg"><i></i></b><b class="f lo e" style="--k:1;--r:90deg"><i></i></b><b class="f lo o" style="--k:2;--r:180deg"><i></i></b><b class="f lo e" style="--k:3;--r:270deg"><i></i></b><b class="f gd" style="--k:0;--r:0deg"><i></i></b><b class="f gd" style="--k:1;--r:90deg"><i></i></b><b class="f gd" style="--k:2;--r:180deg"><i></i></b><b class="f gd" style="--k:3;--r:270deg"><i></i></b></div></div></div><div><b>RELATÓRIO ONYX</b><small>#${rid} · ${when}</small></div><span class="chip">${plt}</span></div>
 <div class="verd ${found.length?'bad':'ok'}"><div class="big">${found.length?'⚠️':'✅'}</div><div><h2>${found.length?'Detectado':'Limpo'}</h2><p>${found.length?found.length+' assinatura(s) encontrada(s) em '+dev:'Nenhuma assinatura de '+dev+' encontrada'}</p></div></div>
 <div class="stats"><div><b data-n="${nl}">0</b><span>linhas</span></div><div><b data-n="${found.length}">0</b><span>detectada(s)</span></div><div><b data-n="${files}">0</b><span>arquivo(s) · ${sec}s</span></div></div>
 
 <div style="margin-top:12px"><button class="btn" id="cp">Copiar relatório</button>${code?' <button class="btn" id="cc">Copiar código para o administrador</button>':''}</div>
 ${code?'<small style="color:var(--mu);display:block;margin-top:8px">Envie o código ao administrador para a análise das evidências.</small>':''}
 ${found.length?Object.entries(found.reduce((g,a)=>{const c=(a.s.category||'outros').toLowerCase();(g[c]=g[c]||[]).push(a);return g},{})).sort((x,y)=>y[1].length-x[1].length).map(([c,arr])=>`<div class="grp"><div class="gh"><span>${esc(c)}</span><em>${arr.length}</em></div>${arr.map(a=>`<div class="hit"><h3>${esc(a.s.name)}<em>${a.c}×</em></h3></div>`).join('')}</div>`).join(''):''}</div>`;
 if(code)$('#cc').onclick=async()=>{try{await navigator.clipboard.writeText(code);$('#cc').textContent='Código copiado ✓'}catch(e){$('#cc').textContent='Não foi possível copiar'}};
 document.querySelectorAll('#res [data-n]').forEach(e=>cu(e,+e.dataset.n));
 $('#cp').onclick=async()=>{try{await navigator.clipboard.writeText(rep);$('#cp').textContent='Copiado ✓'}catch(e){$('#cp').textContent='Não foi possível copiar'}}}
// ---- código de evidências: trancado com a chave pública; só a chave privada do dono abre ----
const PUB={"kty": "RSA", "n": "xyKjan7wYbCQj-mcWM1HZVuCdlV1-riGKW7gIYr29RK1OgxNtquK4afOyYFaL0EY0z5C0rQgF6ms4hECLHNcepkS2uZAfVsNkIUbAYgYff5rVdS_Mk0x0bCjiS9toqDzExylh48zeKOBVPeqws88SENr2jNRYQvIJ7sveHhAlOLeQzkTkGTUM5NJjoSpVQvCtrBAkCVkga3eIdV6TDXhNUmNtj2-ncG01I8RpoQFkrSsOlHJuztikPFe-tfk8vlgnqD2NHZIdqlvB-uZw0hUdnxehaVZ4D1kPOOPv_OeDq4WpFW5HQB7ebTm1QCmtS3ykIAU1kTozYLiNhh1Zhg2gpLBKBAnPT4oiSnd5HLypTZg5vZRCQ45xAjXKOR_K3Meeib6gwRbG_Vn_bAOOOIu2QCLseAy499kcrecwS6DLMD3ETNcT7gnpmymt-gEEo-FHEzrFrsYrM6bxUqCkspV1vuB9tMVKALVz5aal8wfgFEOR8pmrYw52IXIxune-I1f", "e": "AQAB"};
async function mkCode(o){const z=new Uint8Array(await new Response(new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());const S=crypto.subtle,pk=await S.importKey('jwk',{...PUB,alg:'RSA-OAEP-256',ext:true},{name:'RSA-OAEP',hash:'SHA-256'},false,['encrypt']);const ak=await S.generateKey({name:'AES-GCM',length:256},true,['encrypt']),iv=crypto.getRandomValues(new Uint8Array(12));const ct=new Uint8Array(await S.encrypt({name:'AES-GCM',iv},ak,z)),wk=new Uint8Array(await S.encrypt({name:'RSA-OAEP'},pk,await S.exportKey('raw',ak)));const all=new Uint8Array(wk.length+12+ct.length);all.set(wk);all.set(iv,wk.length);all.set(ct,wk.length+12);let t='';for(let i=0;i<all.length;i+=8192)t+=String.fromCharCode(...all.subarray(i,i+8192));return 'ONYX2.'+btoa(t)}
// ---- animações de entrada ----
function welcome(r){const w=$('#wl');w.querySelector('p').textContent=r==='admin'?'Bem-vindo, Dono':'Acesso liberado';w.hidden=false;w.classList.remove('out');setTimeout(()=>{enter(r);w.classList.add('out');setTimeout(()=>{w.hidden=true},650)},1500)}
const endIntro=()=>{const i=$('#intro');if(i&&!i.classList.contains('out')){i.classList.add('out');setTimeout(()=>i.remove(),700)}};
$('#intro').onclick=endIntro;setTimeout(endIntro,ss('onyx-role')?0:2600);
// fundo animado de partículas
const cv=$('#fx'),cx=cv.getContext('2d');let W,H,P=[];
function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight;P=Array.from({length:Math.min(document.documentElement.classList.contains('lite')?14:(W<700?18:40),W/14|0)},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.3,vy:(Math.random()-.5)*.3}))}
let lt=0,pt=0,fs=0,fc=0,mon=true;const HT=document.documentElement.classList;
function dr(t){return;if(document.hidden){pt=0;setTimeout(dr,600);return}
 if(typeof busy!=='undefined'&&busy){HT.add('busy');pt=0;setTimeout(dr,400);return}HT.remove('busy');
 if(mon&&!document.getElementById('intro')){if(pt){fs+=t-pt;fc++}pt=t;if(fc>=90){mon=false;if(fs/fc>26&&!HT.contains('lite')){HT.add('lite');rs()}}}
 if(t-lt<32){requestAnimationFrame(dr);return}lt=t;
 cx.clearRect(0,0,W,H);cx.fillStyle='#c084fc99';for(const p of P){p.x=(p.x+p.vx+W)%W;p.y=(p.y+p.vy+H)%H;cx.fillRect(p.x,p.y,1.6,1.6)}
 cx.strokeStyle='rgba(139,92,246,.13)';cx.beginPath();
 for(let i=0;i<P.length;i++){const a=P[i];for(let j=i+1;j<P.length;j++){const b=P[j],dx=a.x-b.x,dy=a.y-b.y;if(dx*dx+dy*dy<12100){cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y)}}}
 cx.stroke();requestAnimationFrame(dr)}
addEventListener('visibilitychange',()=>HT.toggle('paused',document.hidden));
addEventListener('resize',rs);rs();requestAnimationFrame(dr);load();
