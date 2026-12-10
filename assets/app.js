(function(){
const $=(s,r=document)=>r.querySelector(s), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pillCls={Planned:'plan',Concept:'plan',Completed:'cmp'};
const grid=$('#grid'), dlg=$('#dossier'), body=$('#dossier-body');

function card(p){return `<button class="card reveal" data-id="${p.id}" data-cat="${p.cat}" aria-haspopup="dialog">
<span class="cat-l">${esc(p.cat)}</span><span class="meta"><span class="pill ${pillCls[p.status]||''}">${p.status}</span><span class="badge ${role(p)[0]}">${role(p)[1]}</span></span><span class="meta">${esc(p.when)}</span>
<h3>${esc(p.title)}</h3><p>${esc(p.sum)}</p><span class="meta">${esc(p.kind)}</span><span class="open">Open the dossier</span></button>`}
const role=p=>/^Team/.test(p.kind)?['team','Team']:/^Individual/.test(p.kind)?['ind','Individual']:['na','Role not stated'];
const list=a=>`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
function dossier(p){
 let h=`<div class="dossier"><span class="meta"><span class="pill ${pillCls[p.status]||''}">${p.status}</span><span>${esc(p.when)}</span><span>${esc(p.kind)}</span></span><h2 id="dt">${esc(p.title)}</h2>
 <h4>Objective</h4><p>${esc(p.objective)}</p><h4>Engineering problem</h4><p>${esc(p.problem)}</p>
 <h4>Methodology</h4>${list(p.method)}<h4>Software and tools</h4><p>${p.tools.map(esc).join(', ')}</p>`;
 if(p.eq)h+=`<h4>Governing principles / key parameters</h4><p class="eq">${esc(p.eq)}</p>`;
 h+=`<h4>Results from the report</h4>${list(p.results)}`;
 if(p.table)h+=`<table><tr>${p.table.h.map(x=>`<th>${x}</th>`).join('')}</tr>${p.table.r.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
 if(p.figs)h+=`<h4>Figures</h4><div class="figs">${p.figs.map(f=>`<figure><img src="${IMG+f[0]}" alt="${esc(f[1])}" loading="lazy"><figcaption>${esc(f[1])}</figcaption></figure>`).join('')}</div>`;
 h+=`<h4>Conclusion</h4><p>${esc(p.conclusion)}</p><h4>Limitations and future scope</h4><p>${esc(p.future)}</p>`;
 if(p.flag)h+=`<div class="flag"><b>Note for verification:</b> ${esc(p.flag)}</div>`;
 h+=`<div class="btns" style="margin-top:26px;justify-content:flex-start">${p.report?`<a class="btn dk" href="${REP+encodeURI(p.report)}" download>Download Report</a><a class="btn dk" href="${REP+encodeURI(p.report)}" target="_blank" rel="noopener">View PDF</a>`:'<span class="note-s">No report available yet.</span>'}</div></div>`;
 return h}
grid.innerHTML=PROJECTS.map(card).join('');
const cats=['All',...new Set(PROJECTS.map(p=>p.cat))];
$('#filters').innerHTML=cats.map((c,i)=>`<button aria-pressed="${i==0}" data-c="${c}">${c}</button>`).join('');
$('#filters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 $('#filters').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b));
 grid.querySelectorAll('.card').forEach(c=>c.hidden=!(b.dataset.c=='All'||c.dataset.cat==b.dataset.c))});
grid.addEventListener('click',e=>{const c=e.target.closest('.card');if(!c)return;
 const p=PROJECTS.find(x=>x.id==c.dataset.id);body.innerHTML=dossier(p);dlg.showModal();dlg.scrollTop=0;dlg.setAttribute('aria-labelledby','dt')});
$('#dclose').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target==dlg)dlg.close()});
/* archive */
$('#archive').innerHTML=ARCHIVE.map(([c,docs])=>`<h3>${c}</h3>${docs.map(([f,t,d])=>{const u=REP+encodeURI(f);return `<div class="doc"><h4>${esc(t)}</h4><p>${esc(d)}</p><div class="b"><a class="btn dk sm" href="${u}" target="_blank" rel="noopener">View PDF</a><a class="btn dk sm" href="${u}" download>Download PDF</a></div></div>`}).join('')}`).join('');
/* nav */
const burger=$('.burger'),ul=$('.nav ul');
burger.onclick=()=>{const o=ul.classList.toggle('open');burger.setAttribute('aria-expanded',o)};
ul.addEventListener('click',e=>{if(e.target.tagName=='A'){ul.classList.remove('open');burger.setAttribute('aria-expanded',false)}});
/* reveal + active link */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
new MutationObserver(()=>grid.querySelectorAll('.reveal').forEach(el=>io.observe(el))).observe(grid,{childList:true});
const links=[...ul.querySelectorAll('a')],secs=links.map(a=>$(a.getAttribute('href')));
const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')=='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
secs.forEach(s=>s&&so.observe(s));
/* contact: opens a prepared Gmail draft (static site, no server) */
const TO='madireddyavinashreddy@gmail.com';
const draft=f=>({s:f.subject.value||'Portfolio enquiry',b:f.message.value+'\n\n— '+f.name.value+' ('+f.email.value+')'});
$('#cform').addEventListener('submit',e=>{e.preventDefault();const d=draft(e.target);
 window.open('https://mail.google.com/mail/?view=cm&fs=1&to='+TO+'&su='+encodeURIComponent(d.s)+'&body='+encodeURIComponent(d.b),'_blank','noopener')});
$('#mailto-alt').addEventListener('click',e=>{e.preventDefault();const f=$('#cform');if(!f.reportValidity())return;const d=draft(f);
 location.href='mailto:'+TO+'?subject='+encodeURIComponent(d.s)+'&body='+encodeURIComponent(d.b)});
})();
