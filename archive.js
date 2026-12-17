'use strict';
const el=id=>document.getElementById(id);
const count=n=>n.toLocaleString('en-US');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=u=>/^https:\/\//.test(u)?esc(u):'#';
const norm=s=>s.toLowerCase().replace(/\s+/g,' ').trim();
const space=s=>s.trim().split(/\s+/).length;
const size=20;
let data=[],results=[],byId=new Map(),searchable=new Map(),page=0,slide=0,phrase='',study=false;
const clips=[
 ['ECX001','Teacher of methods','The New York Herald · 1879'],
 ['ECX003','Teacher of music','New-York Tribune · 1888'],
 ['ECX002','Teacher of science','The Central Presbyterian · 1889']
];
function clipping(step){
 slide=(slide+step+clips.length)%clips.length;
 const [id,role,source]=clips[slide];
 const img=el('clip').querySelector('img');
 img.src=id+'.png';img.alt=role+', '+source;
 el('slideNo').textContent='0'+(slide+1)+' / 03';
 el('clip').href=el('clipName').href='#'+id;
 el('clipName').innerHTML=esc(role)+'<small>'+esc(source)+'</small>';
}
el('prev').onclick=()=>clipping(-1);
el('next').onclick=()=>clipping(1);
for(const b of document.querySelectorAll('[data-open]'))b.onclick=()=>el(b.dataset.open).showModal();
for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{
 if(e.target!==d)return;
 const box=d.getBoundingClientRect();
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)d.close();
});
async function copy(b,text){
 const label=b.textContent;
 try{await navigator.clipboard.writeText(text);b.textContent='Copied ✓'}
 catch{window.prompt('Copy this text',text)}
 setTimeout(()=>b.textContent=label,1800);
}
el('copy').onclick=()=>copy(el('copy'),el('ref').innerText);
function showRecord(r){
 const dlg=el('notice');
 const clip=clips.some(c=>c[0]===r.id)?'<img src="'+r.id+'.png" alt="Original newspaper clipping">':'';
 const tags=[r.field,r.scope,r.known_bundle==='1'?'Multiple openings':'',count(space(r.text))+' words'].filter(Boolean);
 const more=[['Date basis',r.date_basis],['Review note',r.review_note],['Field evidence',r.field_evidence],['Mailbox',r.mailbox],['Message number',r.message_number],['Wayback capture',r.wayback_capture],['Collection batch',r.origin],['Public text SHA-256',r.text_sha256]];
 el('record').innerHTML='<p class="kicker">'+esc(r.id)+' &nbsp; / &nbsp; '+esc(r.date)+'</p>'+
  '<h2 id="recordTitle">'+esc(r.role)+'</h2><strong>'+esc(r.institution)+'</strong>'+
  '<div>'+esc(r.source)+'</div><p class="tags">'+tags.map(esc).join(' · ')+'</p>'+
  '<div class="actions"><a target="_blank" rel="noopener" class="primary" href="'+link(r.source_url)+'">'+(r.mailbox?'Open collection':'View source')+' ↗</a>'+
  '<button id="copyUrl">Copy record link</button><button id="one">Export row ↓</button></div>'+
  (r.mailbox?'<p class="muted">Find message '+esc(r.message_number)+' in '+esc(r.mailbox)+'.</p>':'')+
  '<div class="extract">'+highlight(r.text)+'</div>'+clip+
  '<details><summary>Source details and notes</summary>'+more.filter(a=>a[1]).map(([k,v])=>'<p><b>'+esc(k)+'</b><br>'+esc(v)+'</p>').join('')+
  (r.retrieval_url?'<a href="'+link(r.retrieval_url)+'" target="_blank" rel="noopener">Source file ↗</a>':'')+'</details>';
 el('copyUrl').onclick=()=>copy(el('copyUrl'),location.href);
 el('one').onclick=()=>exportCsv([r],r.id);
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function openHash(){
 const r=byId.get(location.hash.slice(1));
 if(r)showRecord(r);
 else if(el('notice').open)el('notice').close();
}
window.addEventListener('hashchange',openHash);
el('notice').addEventListener('close',()=>{
 if(byId.has(location.hash.slice(1)))history.replaceState(null,'',location.pathname+location.search);
});
function highlight(s){
 if(!phrase||phrase.length>150)return esc(s);
 const re=new RegExp(phrase.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/ /g,'\\s+'),'ig');
 let out='',start=0;
 for(const m of s.matchAll(re)){
  out+=esc(s.slice(start,m.index))+'<mark>'+esc(m[0])+'</mark>';
  start=m.index+m[0].length;
 }
 return out+esc(s.slice(start));
}
function exportCsv(rows,label){
 if(!rows.length)return;
 const columns=Object.keys(rows[0]);
 const csv=v=>'"'+v.replace(/"/g,'""')+'"';
 const body=rows.map(r=>columns.map(k=>csv(r[k])).join(','));
 const url=URL.createObjectURL(new Blob(['\ufeff'+[columns.join(','),...body].join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='education-faculty-'+label+'.csv';a.click();
 setTimeout(()=>URL.revokeObjectURL(url),3000);
}
el('save').onclick=()=>exportCsv(results,results.length);
function render(scroll=false){
 const subset=results.slice(page*size,(page+1)*size);
 el('count').textContent=(study?'Publication study · ':'')+count(results.length)+' '+(results.length===1?'notice':'notices');
 el('save').disabled=!results.length;
 el('list').innerHTML=subset.map(r=>'<button class="item" data-id="'+esc(r.id)+'"><span class="date">'+esc(r.date)+'<span class="eid">'+esc(r.id)+'</span></span>'+
  '<span><span class="role">'+highlight(r.role)+'</span><span class="inst">'+highlight(r.institution)+'</span></span>'+
  '<span class="src">'+esc(r.source)+'<small>'+esc([r.scope,r.known_bundle==='1'?'Multiple openings':''].filter(Boolean).join(' · '))+'</small></span><span class="arr" aria-hidden="true">↗</span></button>').join('')||
  '<p>'+(el('from').value>el('to').value?'Choose a start year before the end year.':'No matches. Try a shorter phrase or clear the filters.')+'</p>';
 el('paging').hidden=results.length<=size;
 el('page').textContent='Page '+(page+1)+' of '+Math.ceil(results.length/size);
 el('back').disabled=!page;el('forward').disabled=(page+1)*size>=results.length;
 if(scroll)el('count').parentElement.scrollIntoView();
}
el('list').onclick=e=>{
 const b=e.target.closest('button[data-id]');if(!b)return;
 history.pushState(null,'','#'+b.dataset.id);showRecord(byId.get(b.dataset.id));
};
el('back').onclick=()=>{page--;render(true)};
el('forward').onclick=()=>{page++;render(true)};
function filter(){
 phrase=norm(el('q').value);page=0;
 const value=id=>el(id).value;
 const source=value('source'),field=value('field'),scope=value('scope'),start=value('from'),end=value('to');
 const single=el('single').checked,long=el('long').checked;
 results=data.filter(r=>r.year>=start&&r.year<=end&&(!source||r.source===source)&&(!field||r.field===field)
  &&(!scope||(r.scope||'uncoded')===scope)&&(!single||r.known_bundle==='0')&&(!long||searchable.get(r.id).words>=100)
  &&(!phrase||searchable.get(r.id).text.includes(phrase)));
 if(value('sort')==='new')results.reverse();
 if(value('sort')==='az')results.sort((a,b)=>a.institution.localeCompare(b.institution));
 render();
}
function clearFilters(){
 for(const id of ['q','source','field','scope'])el(id).value='';
 el('sort').value='old';el('from').value='1879';el('to').value='2026';
 el('single').checked=el('long').checked=false;study=false;
}
el('reset').onclick=()=>{clearFilters();filter()};
el('pilot').onclick=()=>{
 el('compare').close();clearFilters();study=true;
 el('from').value='1966';el('to').value='1970';el('source').value='MLA';
 el('field').value='English education';el('scope').value='Focus';el('single').checked=true;
 filter();el('browse').scrollIntoView();
};
for(const id of ['from','to','source','field','scope','single','long','sort','q']){
 el(id).addEventListener(id==='q'?'input':'change',()=>{if(id!=='sort')study=false;filter()});
}
function setup(){
 byId=new Map(data.map(r=>[r.id,r]));
 for(const r of data)searchable.set(r.id,{words:space(r.text),text:norm([r.id,r.institution,r.role,r.text].join(' '))});
 for(let yr=1879;yr<=2026;yr++)for(const id of ['from','to'])el(id).add(new Option(yr,yr));
 for(const id of ['source','field']){
  for(const s of [...new Set(data.map(r=>r[id]).filter(Boolean))].sort((a,b)=>a.localeCompare(b)))el(id).add(new Option(s,s));
 }
 const totals=Array.from({length:16},(_,i)=>data.filter(r=>Math.floor(+r.year/10)===187+i).length);
 totals.forEach((n,i)=>{
  const y=1870+i*10,b=document.createElement('button');
  b.innerHTML='<b>'+count(n)+'</b><i style="height:'+(n?Math.max(3,74*n/Math.max(...totals)):0)+'px"></i>'+y+'s';
  b.disabled=!n;b.setAttribute('aria-label',y+'s, '+n+' notices');
  b.onclick=()=>{clearFilters();el('from').value=String(Math.max(1879,y));el('to').value=String(Math.min(2026,y+9));filter()};
  el('bars').append(b);
 });
 el('pilot').disabled=false;clearFilters();filter();openHash();
}
async function start(){
 try{
  const res=await fetch('notices.jsonl');if(!res.ok)throw Error('Data unavailable');
  data=(await res.text()).trim().split('\n').map(line=>JSON.parse(line));
  if(data.length!==3067)throw Error('Incomplete file');
  setup();
 }catch(error){
  el('count').textContent='The reader could not load the data.';
  el('list').innerHTML='<p><a href="notices.csv" download>Download the CSV</a> or visit the <a href="https://devanwaltonai-blip.github.io/education-faculty-archive/">online reader</a>. Local copies need a web server.</p>';
  console.error(error);
 }
}
start();
