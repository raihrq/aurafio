const $=s=>document.querySelector(s);
const brl=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const day=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return d};
const fmtD=d=>d.toLocaleDateString('pt-BR',{day:'2-digit',month:'short'});
const ic={dash:'<path d="M3 12l9-9 9 9M5 10v10h14V10"/>',sales:'<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0"/>',stock:'<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',comm:'<circle cx="12" cy="12" r="9"/><path d="M15 9.5a3 3 0 0 0-3-1.5c-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2a3 3 0 0 1-3-1.5M12 6v2M12 16v2"/>'};

/* DADOS */
let seed=7;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;
const users=[{e:'admin@aurafio.com',p:'admin123',n:'Marina Teixeira',r:'Gerente',adm:true},{e:'ana@aurafio.com',p:'ana123',n:'Ana Souza',r:'Vendedora',s:'Ana Souza'}];
const sellers=[{n:'Ana Souza',t:.05},{n:'Bruno Lima',t:.06},{n:'Carla Dias',t:.05},{n:'Diego Rocha',t:.04}];
const META=14000;
const products=[
['Camisa linho slim','Camisas',189,'#c9d4e3',24],['Camiseta algodão pima','Camisetas',89,'#e8e1d3',60],['Calça alfaiataria','Calças',279,'#3b4468',14],['Jeans reto escuro','Calças',239,'#26314f',18],
['Vestido midi fluido','Vestidos',329,'#b8935a',9],['Blazer estruturado','Casacos',459,'#5a6178',6],['Saia plissada','Saias',199,'#9aa9c7',15],['Moletom canguru','Casacos',219,'#7c8296',20],
['Cinto couro','Acessórios',129,'#6b4a2f',30],['Lenço de seda','Acessórios',99,'#d9a6a0',3],['Bermuda sarja','Shorts',149,'#a3b18a',12],['Camisa social branca','Camisas',199,'#f1f1f1',0]
].map((a,i)=>({id:i,n:a[0],c:a[1],p:a[2],col:a[3],q:a[4],min:8}));
const sales=[];
for(let i=0;i<46;i++){const pr=products[Math.floor(rnd()*products.length)],q=1+Math.floor(rnd()*3);sales.push({id:1000+i,d:day(Math.floor(rnd()*30)),s:sellers[Math.floor(rnd()*4)].n,pid:pr.id,q})}
sales.sort((a,b)=>b.d-a.d);
let nextId=1100;
const rate=n=>sellers.find(s=>s.n===n).t;
const total=s=>products[s.pid].p*s.q;
let user=null,view=null;

/* ACESSO */
const store=(k,v)=>{try{v===undefined?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}};
const load=k=>{try{return sessionStorage.getItem(k)}catch(e){return null}};
function enter(u){user=u;$('#login').hidden=true;$('#app').hidden=false;
 $('#un').textContent=u.n;$('#ur').textContent=u.r;$('#av').textContent=u.n[0];
 const tabs=[['dash','Visão geral'],['sales','Vendas'],['stock','Estoque'],['comm','Comissões']];
 $('#nav').innerHTML='<div class="pill" id="pill"></div>'+tabs.map(t=>`<button data-v="${t[0]}" title="${t[1]}" aria-label="${t[1]}"><svg viewBox="0 0 24 24">${ic[t[0]]}</svg>${t[1]}</button>`).join('');
 go('dash',true)}
$('#lf').addEventListener('submit',e=>{e.preventDefault();
 const u=users.find(x=>x.e===$('#em').value.trim().toLowerCase()&&x.p===$('#pw').value);
 if(!u){$('#er').textContent='E-mail ou senha incorretos. Confira os dados e tente de novo.';const f=$('#lf');f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake');return}
 store('u',u.e);enter(u)});
document.querySelectorAll('.demo button').forEach(b=>b.onclick=()=>{$('#em').value=b.dataset.u;$('#pw').value=b.dataset.p;$('#pw').focus()});
$('#out').onclick=()=>{store('u');user=null;view=null;document.body.dataset.v='login';$('#app').hidden=true;$('#login').hidden=false;$('#pw').value='';$('#er').textContent=''};
$('#nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.v!==view)go(b.dataset.v)});

/* DADOS FILTRADOS */
const mySales=()=>user.adm?sales:sales.filter(s=>s.s===user.s);
const titles={dash:['Visão geral','Resumo dos últimos 30 dias'],sales:['Vendas','Histórico de vendas registradas'],stock:['Estoque','Controle de peças e reposição'],comm:['Comissões','Ganhos por vendedor nos últimos 30 dias']};

/* TROCA DE ABAS COM EFEITO */
const order=['dash','sales','stock','comm'];
function go(v,first){
 const apply=()=>{view=v;document.body.dataset.v=v;
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  $('#pill').style.transform=`translateY(${order.indexOf(v)*48}px)`;
  $('#ttl').textContent=titles[v][0];$('#sub').textContent=titles[v][1];
  $('#act').innerHTML=(v==='sales'||v==='dash')?'<button class="btn brass" id="nv">+ Nova venda</button>':'';
  const nv=$('#nv');if(nv)nv.onclick=openSale;
  const box=$('#views');box.innerHTML=`<div class="view" id="vw">${R[v]()}</div>`;
  const vw=$('#vw');[...vw.children].forEach((c,i)=>c.style.setProperty('--i',i));vw.classList.add('enter');box.scrollTop=0;
  vw.querySelectorAll('[data-count]').forEach(countUp);bind(v)};
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(first||reduce||!view){apply();return}
 $('#ctxt').textContent=titles[v][0];
 const c=$('#curtain'),dir=order.indexOf(v)>order.indexOf(view)?1:-1;
 const a=c.animate([{transform:`translateX(${-101*dir}%)`},{transform:'translateX(0)',offset:.45},{transform:'translateX(0)',offset:.55},{transform:`translateX(${101*dir}%)`}],{duration:900,easing:'cubic-bezier(.65,0,.25,1)'});
 view=v;setTimeout(apply,430);
}
function countUp(el){const to=+el.dataset.count,money=el.dataset.m==='1',t0=performance.now();
 const f=t=>{const p=Math.min(1,(t-t0)/1100),e=1-Math.pow(1-p,4),v=to*e;el.textContent=money?brl(v):Math.round(v);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}

/* TELAS */
const R={
dash(){const ms=mySales(),rev=ms.reduce((a,s)=>a+total(s),0),pcs=ms.reduce((a,s)=>a+s.q,0),com=ms.reduce((a,s)=>a+total(s)*rate(s.s),0);
 const days=[...Array(14)].map((_,i)=>{const d=day(13-i);return{d,v:ms.filter(s=>s.d.toDateString()===d.toDateString()).reduce((a,s)=>a+total(s),0)}});
 const mx=Math.max(...days.map(x=>x.v),1);
 const top={};ms.forEach(s=>top[s.pid]=(top[s.pid]||0)+s.q);
 const tp=Object.entries(top).sort((a,b)=>b[1]-a[1]).slice(0,5);
 const low=products.filter(p=>p.q<=p.min).sort((a,b)=>a.q-b.q);
 return `<div class="grid4">
 <div class="card kpi"><small>${user.adm?'Receita':'Minhas vendas'}</small><div class="v" data-count="${rev}" data-m="1">0</div><div class="d">${ms.length} pedidos</div></div>
 <div class="card kpi"><small>Peças vendidas</small><div class="v" data-count="${pcs}">0</div><div class="d">últimos 30 dias</div></div>
 <div class="card kpi"><small>Ticket médio</small><div class="v" data-count="${rev/(ms.length||1)}" data-m="1">0</div><div class="d">por pedido</div></div>
 <div class="card kpi"><small>${user.adm?'Comissões a pagar':'Minha comissão'}</small><div class="v" data-count="${com}" data-m="1">0</div><div class="d">calculada sobre vendas</div></div></div>
 <div class="grid2"><div class="card"><h3>Vendas por dia <small style="font-family:var(--sans);font-weight:500;color:var(--mut)">últimos 14 dias</small></h3>
  <div class="bars">${days.map((x,i)=>`<div class="bar" title="${fmtD(x.d)}: ${brl(x.v)}"><i style="--k:${i};height:${x.v/mx*85}%"></i>${x.d.getDate()}</div>`).join('')}</div></div>
  <div class="card"><h3>Mais vendidos</h3><div class="list">${tp.map(([id,q])=>`<div class="row"><span class="sw" style="background:${products[id].col}"></span><div><b>${products[id].n}</b><small>${products[id].c}</small></div><div class="r"><b>${q}</b><small>peças</small></div></div>`).join('')||'<small>Sem vendas no período.</small>'}</div></div></div>
 <div class="card" style="margin-top:16px"><h3>Atenção ao estoque</h3><div class="list">${low.map(p=>`<div class="row"><span class="sw" style="background:${p.col}"></span><div><b>${p.n}</b><small>${p.c}</small></div><div class="r"><span class="chip ${p.q?'low':'out'}">${p.q?p.q+' restantes':'Esgotado'}</span></div></div>`).join('')}</div></div>`},

sales(){return `<div class="tools"><input id="q" type="search" placeholder="Buscar por produto ou vendedor"><select id="f"><option value="">Todos os vendedores</option>${sellers.map(s=>`<option>${s.n}</option>`).join('')}</select></div>
 <div class="card tw"><table><thead><tr><th>Pedido</th><th>Data</th><th>Produto</th><th>Vendedor</th><th class="num">Qtd</th><th class="num">Total</th></tr></thead><tbody id="tb"></tbody></table></div>`},

stock(){const ok=products.filter(p=>p.q>p.min).length,lw=products.filter(p=>p.q>0&&p.q<=p.min).length,ou=products.filter(p=>!p.q).length,val=products.reduce((a,p)=>a+p.q*p.p,0);
 return `<div class="grid4"><div class="card kpi"><small>Peças em estoque</small><div class="v" data-count="${products.reduce((a,p)=>a+p.q,0)}">0</div></div>
 <div class="card kpi"><small>Valor em estoque</small><div class="v" data-count="${val}" data-m="1">0</div></div>
 <div class="card kpi"><small>Estoque baixo</small><div class="v" data-count="${lw}">0</div></div>
 <div class="card kpi"><small>Esgotados</small><div class="v" data-count="${ou}">0</div></div></div>
 <div class="tools" style="margin-top:16px"><input id="q" type="search" placeholder="Buscar produto ou categoria"></div>
 <div class="card tw"><table><thead><tr><th>Produto</th><th>Preço</th><th>Nível</th><th class="num">Qtd</th><th>Status</th>${user.adm?'<th class="num">Repor</th>':''}</tr></thead><tbody id="tb"></tbody></table></div>`},

comm(){const rows=sellers.filter(s=>user.adm||s.n===user.s).map(s=>{const ms=sales.filter(x=>x.s===s.n),rev=ms.reduce((a,x)=>a+total(x),0);return{...s,rev,n:s.n,pcs:ms.reduce((a,x)=>a+x.q,0),c:rev*s.t}});
 const tot=rows.reduce((a,r)=>a+r.c,0),last=mySales().slice(0,8);
 return `<div class="grid4" style="grid-template-columns:repeat(${user.adm?3:2},1fr)"><div class="card kpi"><small>${user.adm?'Total de comissões':'Minha comissão'}</small><div class="v" data-count="${tot}" data-m="1">0</div></div>
 <div class="card kpi"><small>Base de vendas</small><div class="v" data-count="${rows.reduce((a,r)=>a+r.rev,0)}" data-m="1">0</div></div>
 ${user.adm?`<div class="card kpi"><small>Meta por vendedor</small><div class="v">${brl(META)}</div></div>`:`<div></div>`.replace('<div></div>','')}</div>
 <div class="card tw" style="margin-top:16px"><table><thead><tr><th>Vendedor</th><th class="num">Peças</th><th class="num">Vendas</th><th class="num">Taxa</th><th>Meta</th><th class="num">Comissão</th></tr></thead><tbody>
 ${rows.map(r=>{const p=Math.min(100,r.rev/META*100);return `<tr><td><div class="prod"><span class="av" style="width:32px;height:32px;font-size:13px">${r.n[0]}</span><b>${r.n}</b></div></td><td class="num">${r.pcs}</td><td class="num">${brl(r.rev)}</td><td class="num">${(r.t*100).toFixed(0)}%</td>
 <td><div class="meter brass" title="${p.toFixed(0)}% da meta"><i style="width:${p}%"></i></div></td><td class="num"><b>${brl(r.c)}</b></td></tr>`}).join('')}</tbody></table></div>
 <div class="card" style="margin-top:16px"><h3>Últimas comissões geradas</h3><div class="list">${last.map(s=>`<div class="row"><span class="sw" style="background:${products[s.pid].col}"></span><div><b>${products[s.pid].n}</b><small>${s.s} · ${fmtD(s.d)} · ${brl(total(s))}</small></div><div class="r"><b style="color:var(--ok)">+ ${brl(total(s)*rate(s.s))}</b></div></div>`).join('')}</div></div>`}
};

/* INTERAÇÕES POR TELA */
function bind(v){
 if(v==='sales'){const draw=()=>{const q=$('#q').value.toLowerCase(),f=$('#f').value;
  const rows=mySales().filter(s=>(!f||s.s===f)&&(products[s.pid].n+s.s).toLowerCase().includes(q));
  $('#tb').innerHTML=rows.map(s=>`<tr><td>#${s.id}</td><td>${fmtD(s.d)}</td><td><div class="prod"><span class="sw" style="background:${products[s.pid].col};width:26px;height:26px"></span>${products[s.pid].n}</div></td><td>${s.s}</td><td class="num">${s.q}</td><td class="num"><b>${brl(total(s))}</b></td></tr>`).join('')||'<tr><td colspan="6" style="text-align:center;color:var(--mut)">Nenhuma venda encontrada. Ajuste a busca ou o filtro.</td></tr>'};
  $('#q').oninput=draw;$('#f').onchange=draw;if(!user.adm){$('#f').hidden=true}draw()}
 if(v==='stock'){const draw=()=>{const q=$('#q').value.toLowerCase();
  $('#tb').innerHTML=products.filter(p=>(p.n+p.c).toLowerCase().includes(q)).map(p=>{const st=!p.q?'out':p.q<=p.min?'low':'ok',pc=Math.min(100,p.q/30*100);
  return `<tr><td><div class="prod"><span class="sw" style="background:${p.col}"></span><div><b>${p.n}</b><br><small style="color:var(--mut)">${p.c}</small></div></div></td><td>${brl(p.p)}</td>
  <td><div class="meter ${st}"><i style="width:${pc}%"></i></div></td><td class="num"><b>${p.q}</b></td><td><span class="chip ${st}">${{ok:'Em estoque',low:'Baixo',out:'Esgotado'}[st]}</span></td>
  ${user.adm?`<td class="num"><button class="mini" data-r="${p.id}" aria-label="Repor 10 unidades de ${p.n}">+10</button></td>`:''}</tr>`}).join('')};
  $('#q').oninput=draw;draw();
  $('#tb').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;products[b.dataset.r].q+=10;toast('Estoque reposto: +10 em '+products[b.dataset.r].n);draw()}}
}

/* NOVA VENDA */
function openSale(){
 $('#sp').innerHTML=products.map(p=>`<option value="${p.id}" ${p.q?'':'disabled'}>${p.n} · ${brl(p.p)} (${p.q} em estoque)</option>`).join('');
 $('#ss').innerHTML=sellers.map(s=>`<option>${s.n}</option>`).join('');
 if(!user.adm){$('#ss').value=user.s;$('#ssw').hidden=true}else $('#ssw').hidden=false;
 $('#sq').value=1;$('#se').textContent='';$('#dlg').showModal()}
$('#sc').onclick=()=>$('#dlg').close();
$('#sf').addEventListener('submit',e=>{const p=products[+$('#sp').value],q=+$('#sq').value;
 if(!(q>=1)||q>p.q){e.preventDefault();$('#se').textContent=`Quantidade inválida. Há ${p.q} peças disponíveis de ${p.n}.`;return}
 p.q-=q;sales.unshift({id:nextId++,d:day(0),s:user.adm?$('#ss').value:user.s,pid:p.id,q});
 toast('Venda registrada: '+brl(p.p*q));go(view==='sales'||view==='dash'?view:'sales',true)});
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2800)}

const saved=load('u');if(saved){const u=users.find(x=>x.e===saved);if(u)enter(u)}
