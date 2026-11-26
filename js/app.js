const KEY="folha-v1",$=s=>document.querySelector(s),p=n=>String(n).padStart(2,"0");
let S=null;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
S=S||{days:{},weeks:{},blocks:[]};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const iso=d=>d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate());
const dt=k=>{const[a,b,c]=k.split("-").map(Number);return new Date(a,b-1,c)};
const add=(k,n)=>{const d=dt(k);d.setDate(d.getDate()+n);return iso(d)};
const mon=k=>add(k,-((dt(k).getDay()+6)%7));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=(k,o)=>{const s=dt(k).toLocaleDateString("pt-AO",o);return s.charAt(0).toUpperCase()+s.slice(1)};
const today=iso(new Date()),isSun=new Date().getDay()===0;
let tab="p",cur=today,wk=isSun?add(mon(today),7):mon(today),sel=[1,2,3,4,5],fl="",fs="09:00",fe="11:00",msg="",bkv="",nc=null,fc=null,nt="";
const D=k=>S.days[k]||(S.days[k]={top:[{t:"",d:0},{t:"",d:0},{t:"",d:0}],more:[]});
const W=k=>{const w=S.weeks[k]||(S.weeks[k]={goals:["","",""],cats:[null,null,null]});w.cats=w.cats||[null,null,null];return w};
const blocksFor=k=>S.blocks.filter(b=>b.days.includes(dt(k).getDay())).sort((a,b)=>a.s<b.s?-1:1);
const NM=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
const CAT=["Família","Trabalho","Educação","Amigos","Espiritualidade","Lazer","Saúde"];
const catSel=(k,i,c)=>`<label class="cat"${c!=null?` style="--c:var(--k${c})"`:""}><span>${c!=null?CAT[c]:"+"}</span><select data-f="cat" data-k="${k}" data-i="${i}" aria-label="Categoria"><option value="">Sem categoria</option>${CAT.map((n,j)=>`<option value="${j}"${c===j?" selected":""}>${n}</option>`).join("")}</select></label>`;
const catTag=c=>c!=null?`<span class="cat" style="--c:var(--k${c})">${CAT[c]}</span>`:"";
const bal=ds=>{const n=CAT.map(()=>0);ds.forEach(k=>{const d=S.days[k];if(d)[...d.top,...d.more].forEach(o=>{if(o.t.trim()&&o.c!=null)n[o.c]++});blocksFor(k).forEach(b=>{if(b.c!=null)n[b.c]++})});
return CAT.map((c,j)=>`<div class="row"><span class="cn" style="--c:var(--k${j})">${c}</span><span>${n[j]?"|".repeat(Math.min(n[j],14))+(n[j]>14?"+":""):'<span class="sub">nada</span>'}</span></div>`).join("")};
const row=(a,i,o,ph,x)=>`<div class="row${o.d?" done":""}"><button class="chk" data-a="${a}" data-i="${i}" aria-label="${o.d?"Desmarcar":"Marcar como feito"}">${o.d?"✓":""}</button><input data-f="${a}" data-i="${i}" value="${esc(o.t)}" placeholder="${ph}" maxlength="120" aria-label="${ph||"Tarefa"}">${catSel(a,i,o.c)}${x||""}</div>`;

function vP(){
  const d=D(cur),bl=blocksFor(cur);
  return `<div class="nav"><button data-a="day" data-n="-1" aria-label="Dia anterior">‹</button>${cur===today?"":'<button class="lnk" data-a="day" data-n="0">Voltar a hoje</button>'}<button data-a="day" data-n="1" aria-label="Dia seguinte">›</button></div>
<h1>${fmt(cur,{weekday:"long",day:"numeric",month:"long"})}</h1>
<h2>Prioritizar</h2><p class="hint">As 3 coisas que tornam este dia bem passado.</p>
${d.top.map((o,i)=>row("top",i,o,"Prioridade "+(i+1))).join("")}
<h2>Também hoje</h2>
${d.more.map((o,i)=>row("more",i,o,"",`<button class="x" data-a="rm" data-i="${i}" aria-label="Apagar">×</button>`)).join("")}
<div class="row"><input data-f="new" value="${esc(nt)}" placeholder="Acrescentar tarefa…" maxlength="120" aria-label="Nova tarefa">${catSel("new",0,nc)}</div>
<h2>Tempo protegido</h2>
${bl.length?bl.map(b=>`<div class="row"><span class="hl pv">${b.s}–${b.e} ${esc(b.label)}</span>${catTag(b.c)}</div>`).join(""):'<p class="hint">Nada reservado. Em Proteger, reserve tempo para o que importa.</p>'}`;
}
function vS(){
  const w=W(wk),ds=[0,1,2,3,4,5,6].map(i=>add(wk,i));
  return `<div class="nav"><button data-a="wk" data-n="-1" aria-label="Semana anterior">‹</button><span>${fmt(wk,{day:"numeric",month:"short"})} a ${fmt(ds[6],{day:"numeric",month:"short"})}</span><button data-a="wk" data-n="1" aria-label="Semana seguinte">›</button></div>
<h1>Planear</h1>
<p class="hint">${isSun&&wk>today?"Hoje é domingo: bom dia para planear a semana.":"Defina o essencial e toque num dia para o preparar."}</p>
<h2>As 3 coisas desta semana</h2>
${w.goals.map((g,i)=>`<div class="row"><input data-f="goal" data-i="${i}" value="${esc(g)}" placeholder="Objetivo ${i+1}" maxlength="120" aria-label="Objetivo ${i+1}">${catSel("goal",i,w.cats[i])}</div>`).join("")}
<h2>Dias</h2>
${ds.map(k=>{const d=S.days[k],pv=d?d.top.map(o=>o.t.trim()).filter(Boolean).join("; "):"";return `<button class="row dayrow" data-a="open" data-k="${k}"><b class="dn">${fmt(k,{weekday:"short"})} ${dt(k).getDate()}</b><span class="pv${k===today?" hl":""}">${esc(pv)||"Livre"}</span></button>`}).join("")}
<h2>Equilíbrio da semana</h2>${bal(ds)}<p class="hint">Conta tarefas e blocos da semana. Uma linha vazia mostra o que está a ficar de fora.</p>`;
}
function vB(){
  return `<h1>Proteger</h1><p class="hint">Reserve blocos fixos para o que importa. Aparecem em Prioritizar, nos dias escolhidos.</p>
<h2>Novo bloco</h2>
<div class="row"><input data-f="fl" value="${esc(fl)}" placeholder="Ex.: trabalho profundo" maxlength="60" aria-label="Nome do bloco">${catSel("blk",0,fc)}</div>
<div class="chips">${[1,2,3,4,5,6,0].map(n=>`<button class="chip${sel.includes(n)?" on":""}" data-a="chip" data-n="${n}" aria-pressed="${sel.includes(n)}">${NM[n]}</button>`).join("")}</div>
<div class="row tm"><input type="time" data-f="fs" value="${fs}" aria-label="Início"><span>às</span><input type="time" data-f="fe" value="${fe}" aria-label="Fim"><button class="go" data-a="addb">Reservar</button></div>
${msg?`<p class="hint">${msg}</p>`:""}
<h2>Blocos reservados</h2>
${S.blocks.length?S.blocks.map(b=>`<div class="row"><span class="hl pv">${esc(b.label)}</span><button class="x" data-a="delb" data-id="${b.id}" aria-label="Apagar bloco">×</button></div><div class="row sub">${b.s}–${b.e}, ${b.days.slice().sort((a,c)=>(a||7)-(c||7)).map(n=>NM[n]).join(" ")}${b.c!=null?", "+CAT[b.c]:""}</div>`).join(""):'<p class="hint">Ainda não há blocos.</p>'}
<h2>Cópia de segurança</h2><p class="hint">Os dados ficam só neste navegador. Exporte de vez em quando.</p>
<div class="row"><button class="lnk" data-a="exp">Exportar</button><button class="lnk" data-a="imp">Importar</button></div>
<textarea data-f="bk" aria-label="Dados para exportar ou importar" placeholder="Cole aqui os dados para importar">${esc(bkv)}</textarea>`;
}
function render(){
  $("#app").innerHTML={p:vP,s:vS,b:vB}[tab]();
  document.querySelectorAll(".tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===tab));
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-a]");if(!b)return;
  const a=b.dataset.a,i=+b.dataset.i,n=+b.dataset.n;
  if(a==="tab"){tab=b.dataset.t;msg="";window.scrollTo(0,0)}
  else if(a==="top"){const o=D(cur).top[i];o.d=o.d?0:1;save()}
  else if(a==="more"){const o=D(cur).more[i];o.d=o.d?0:1;save()}
  else if(a==="rm"){D(cur).more.splice(i,1);save()}
  else if(a==="day"){cur=n?add(cur,n):today}
  else if(a==="wk"){wk=add(wk,7*n)}
  else if(a==="open"){cur=b.dataset.k;tab="p";window.scrollTo(0,0)}
  else if(a==="chip"){sel=sel.includes(n)?sel.filter(x=>x!==n):[...sel,n]}
  else if(a==="addb"){
    if(!fl.trim())msg="Dê um nome ao bloco.";
    else if(!sel.length)msg="Escolha pelo menos um dia.";
    else if(!fs||!fe||fs>=fe)msg="A hora de fim deve ser depois do início.";
    else{S.blocks.push({id:Date.now().toString(36),label:fl.trim(),days:sel.slice(),s:fs,e:fe,c:fc});save();fl="";fc=null;msg="Bloco reservado."}
  }
  else if(a==="delb"){S.blocks=S.blocks.filter(x=>x.id!==b.dataset.id);save()}
  else if(a==="exp"){
    bkv=JSON.stringify(S);msg="Copie estes dados e guarde-os num lugar seguro.";
    try{navigator.clipboard.writeText(bkv).then(()=>{msg="Dados copiados. Guarde-os num lugar seguro.";render()})}catch(err){}
  }
  else if(a==="imp"){
    try{const o=JSON.parse($("#bk").value);if(!o||typeof o.days!=="object"||!Array.isArray(o.blocks))throw 0;S={days:o.days,weeks:o.weeks||{},blocks:o.blocks};save();bkv="";msg="Dados importados."}
    catch(err){msg="Os dados colados não são válidos."}
  }
  render();
});
document.addEventListener("input",e=>{
  const t=e.target,f=t.dataset.f,i=+t.dataset.i;if(!f)return;
  if(f==="top")D(cur).top[i].t=t.value;
  else if(f==="more")D(cur).more[i].t=t.value;
  else if(f==="goal")W(wk).goals[i]=t.value;
  else if(f==="fl")fl=t.value;
  else if(f==="fs")fs=t.value;
  else if(f==="fe")fe=t.value;
  else if(f==="bk")bkv=t.value;
  else if(f==="new")nt=t.value;
  if(f!=="new")save();
});
const addMore=(t,focus)=>{
  const v=t.value.trim();if(!v)return;
  t.value="";nt="";D(cur).more.push({t:v,d:0,c:nc});nc=null;save();render();
  if(focus){const n=$("[data-f=new]");n&&n.focus()}
};
document.addEventListener("keydown",e=>{
  if(e.key!=="Enter"||!e.target.matches("input"))return;
  e.preventDefault();
  if(e.target.dataset.f==="new")addMore(e.target,true);else e.target.blur();
});
document.addEventListener("change",e=>{
  const t=e.target,f=t.dataset.f;
  if(f==="new")addMore(t,false);
  else if(f==="cat"){
    const v=t.value===""?null:+t.value,k=t.dataset.k,i=+t.dataset.i;
    if(k==="top")D(cur).top[i].c=v;else if(k==="more")D(cur).more[i].c=v;else if(k==="goal")W(wk).cats[i]=v;else if(k==="new")nc=v;else fc=v;
    save();render();
  }
});
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
render();
