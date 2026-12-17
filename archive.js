'use strict';
const el=id=>document.getElementById(id);
const count=n=>n.toLocaleString('en-US');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=u=>/^https:\/\//.test(u)?esc(u):'#';
const norm=s=>s.toLowerCase().replace(/\s+/g,' ').trim();
const space=s=>s.trim().split(/\s+/).length;
const size=20;
let data=[],results=[],byId=new Map(),searchable=new Map(),page=0,phrase='',study=false;
let reading=[],current=0;
const icon=name=>'<svg class="icon" aria-hidden="true"><use href="icons.svg?ed=3#'+name+'"/></svg>';
const clips=[
 ['ECX001',1879,'Teacher of methods','The New York Herald'],
 ['ELX047',1969,'English education','Western Washington State College'],
 ['SSX026',1973,'Sociology of education','Teachers College, Columbia University'],
 ['RAX045',1984,'Math & computer education','University of Illinois Chicago'],
 ['RAX015',1984,'Educational research','North Carolina State University'],
 ['NHX024',1970,'French teacher training','University of Hawaii, Honolulu'],
 ['ECX003',1888,'Teacher of music','New-York Tribune'],
 ['ELX102',1966,'Reading instructor','Freeport Community College'],
 ['ELX081',1972,'French teaching methods','Southwest Texas State University'],
 ['RMX084',1981,'Teacher training','Teachers College, Columbia University'],
 ['SSX008',1975,'Sex education & evaluation','Syracuse University'],
 ['RMX069',1980,'ESL program director','University of Nevada, Reno'],
 ['ECX002',1889,'Teacher of science','The Central Presbyterian'],
 ['NHX040',1971,'Spanish methodology','Edinboro State College'],
 ['ELX090',1974,'English education','SUNY Buffalo'],
 ['ELX091',1974,'Teaching English','Millersville State College'],
 ['RAX029',1987,'Secondary mathematics','Northern Kentucky University'],
 ['RMX097',1986,'Reading specialist','Oglala Lakota College']
];
const rail=el('rail'),galleryIds=clips.map(c=>c[0]);
rail.innerHTML=clips.map(([id,year,title,caption],i)=>
 '<a href="#'+id+'" class="clipping shade'+(i%6)+'" data-id="'+id+'">'+
 '<span class="mat"><span class="paper"><img '+(i<7?'':'loading="lazy" ')+'src="'+id+'.png" alt=""></span>'+
 '<span class="stamp">'+year+'</span><span class="peek">'+icon('zoom')+'</span></span>'+
 '<span class="caption">'+esc(title)+'</span><span class="origin">'+esc(caption)+'</span></a>').join('');
// Rotate the same cards through the viewport so the last step is as short as the first.
const cards=Array.from(rail.children),total=cards.length;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const scrub=document.createElement('input');
scrub.type='range';scrub.min=1;scrub.max=total;scrub.step=1;
scrub.setAttribute('aria-label','First clipping in view');
const ticks=cards.map(()=>document.createElement('i'));
el('stops').append(...ticks,scrub);
let slide=0,all=false,playing=!motion.matches,visible=false,hovered=false,sliding=null,timeout;
function columns(){return Number(getComputedStyle(rail).getPropertyValue('--cols'))||1}
function announce(){
 const width=columns(),shown=Math.floor(width);
 cards.forEach((node,i)=>{
  const distance=(i-slide+total)%total;
  node.tabIndex=all||distance<shown?0:-1;
  if(!all&&distance>=Math.ceil(width))node.setAttribute('aria-hidden','true');
  else node.removeAttribute('aria-hidden');
  ticks[i].className=distance===0?'current':distance<shown?'showing':'';
 });
 scrub.value=slide+1;
 scrub.setAttribute('aria-valuetext',(slide+1)+' of '+total+', '+clips[slide][1]+' '+clips[slide][2]);
 el('slideNo').textContent=(slide+1)+' of '+total;
}
function schedule(){
 clearTimeout(timeout);
 if(!playing||all||hovered||!visible||document.hidden||document.querySelector('dialog[open]')||rail.contains(document.activeElement))return;
 timeout=setTimeout(()=>move(1),5400);
}
function setPlay(value){
 playing=value;
 const control=el('cycle');
 control.title=playing?'Pause slideshow':'Play slideshow';
 control.setAttribute('aria-label',control.title);
 control.innerHTML=icon(playing?'pause':'play');
 schedule();
}
function finish(){
 if(!sliding)return;
 const {anim,forward}=sliding;sliding=null;
 anim.onfinish=null;anim.cancel();
 if(forward)rail.append(rail.firstElementChild);
 announce();schedule();
}
function move(sign){
 finish();
 if(all)return;
 const forward=sign>0;
 slide=(slide+sign+total)%total;
 const distance=rail.children[1].getBoundingClientRect().left-rail.children[0].getBoundingClientRect().left;
 if(!forward)rail.prepend(rail.lastElementChild);
 if(motion.matches||!rail.animate){
  if(forward)rail.append(rail.firstElementChild);
  announce();schedule();
 }else{
  const frames=[{transform:'translateX(0)'},{transform:'translateX(-'+distance+'px)'}];
  const anim=rail.animate(forward?frames:frames.reverse(),{duration:playing?860:470,easing:'cubic-bezier(.22,.7,.24,1)',fill:'both'});
  sliding={anim,forward};anim.onfinish=finish;
 }
}
function arrange(){
 finish();
 const sequence=all?cards:cards.slice(slide).concat(cards.slice(0,slide));
 rail.replaceChildren(...sequence);
 announce();schedule();
}
el('grid').onclick=()=>{
 finish();all=!all;
 el('gallery').classList.toggle('all',all);
 el('grid').setAttribute('aria-expanded',String(all));
 el('grid').innerHTML=all?icon('strip')+'Slideshow':icon('grid')+'View all '+total;
 el('sliders').hidden=el('tracker').hidden=all;
 arrange();
};
el('cycle').onclick=()=>setPlay(!playing);
el('prev').onclick=()=>{setPlay(false);move(-1)};
el('next').onclick=()=>{setPlay(false);move(1)};
scrub.oninput=()=>{
 const target=Number(scrub.value)-1;
 setPlay(false);finish();slide=target;arrange();
};
el('window').onpointerenter=e=>{if(e.pointerType==='mouse'){hovered=true;schedule()}};
el('window').onpointerleave=()=>{hovered=false;schedule()};
rail.onfocusin=()=>setPlay(false);
rail.onkeydown=e=>{
 const from=galleryIds.indexOf(e.target.closest('a')?.dataset.id);
 if(from<0||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();setPlay(false);finish();
 const dir=e.key==='ArrowLeft'?-1:1,next=(from+dir+total)%total;
 if(!all&&(next-slide+total)%total>=Math.floor(columns())){
  move(dir);
  cards[next].removeAttribute('aria-hidden');
  cards[next].focus({preventScroll:true});
 }else cards[next].focus();
};
let startPoint=null,swiped=false;
rail.addEventListener('pointerdown',e=>{
 swiped=false;
 if(all||e.button!==0||!e.isPrimary)return;
 startPoint={x:e.clientX,y:e.clientY};
});
rail.addEventListener('pointermove',e=>{
 if(!startPoint||all)return;
 const delta=e.clientX-startPoint.x;
 if(Math.abs(delta)>35&&Math.abs(delta)>Math.abs(e.clientY-startPoint.y)){
  swiped=true;startPoint=null;setPlay(false);move(delta<0?1:-1);
 }
});
rail.ondragstart=e=>e.preventDefault();
for(const ev of ['pointerup','pointercancel'])window.addEventListener(ev,()=>{startPoint=null});
rail.addEventListener('click',e=>{
 if(swiped&&e.detail>0){e.preventDefault();e.stopImmediatePropagation();swiped=false}
},true);
document.addEventListener('visibilitychange',schedule);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(rail);
new ResizeObserver(()=>{finish();announce()}).observe(rail);
for(const d of document.querySelectorAll('dialog'))new MutationObserver(schedule).observe(d,{attributes:true,attributeFilter:['open']});
motion.addEventListener('change',()=>{finish();setPlay(!motion.matches)});
announce();setPlay(playing);
const menu=el('menu');
menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{
 if(!menu.contains(e.target))menu.setAttribute('aria-expanded','false');
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){menu.click();menu.focus()}
});
for(const b of document.querySelectorAll('[data-open]'))b.onclick=()=>el(b.dataset.open).showModal();
for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{
 if(e.target!==d)return;
 const box=d.getBoundingClientRect();
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)d.close();
});
async function copy(b,text){
 const label=b.innerHTML;
 try{await navigator.clipboard.writeText(text);b.textContent='Copied'}
 catch{window.prompt('Copy this text',text)}
 setTimeout(()=>b.innerHTML=label,1800);
}
el('copy').onclick=()=>copy(el('copy'),el('ref').innerText);

function showRecord(r){
 const dlg=el('notice'),hasScan=galleryIds.includes(r.id);
 const scan=hasScan?'<figure><button class="scan" id="enlarge" aria-label="Enlarge original scan"><img src="'+r.id+'.png" alt="Scan of the '+esc(r.source)+' notice"><span>'+icon('zoom')+' Enlarge</span></button>'+
 '<figcaption>'+esc(r.source)+' · '+esc(r.date)+' · Original scan</figcaption></figure>':'';
 const tags=[r.field,r.scope,r.known_bundle==='1'?'Multiple openings':'',count(space(r.text))+' words'].filter(Boolean);
 const more=[['Date basis',r.date_basis],['Review note',r.review_note],['Field evidence',r.field_evidence],['Mailbox',r.mailbox],['Message number',r.message_number],['Wayback capture',r.wayback_capture],['Collection batch',r.origin],['Public text SHA-256',r.text_sha256]];

 el('position').textContent=(reading===galleryIds?'Clipping ':'Notice ')+count(current+1)+' of '+count(reading.length);
 el('older').disabled=el('newer').disabled=reading.length<=1;
 el('record').innerHTML='<p class="kicker">'+esc(r.id)+' <span class="diamond"></span> '+esc(r.date)+'</p>'+
  '<h2 id="recordTitle">'+esc(r.role)+'</h2><p class="byline">'+esc(r.institution)+'</p>'+
  '<div class="meta">'+esc(r.source)+' · '+tags.map(esc).join(' · ')+'</div>'+scan+
  '<h3 class="micro">Notice text</h3><div class="extract">'+highlight(r.text)+'</div>'+
  '<div class="actions"><a target="_blank" rel="noopener" class="primary" href="'+link(r.source_url)+'">'+icon('book')+(r.mailbox?'Open collection':'View source')+'</a>'+
  '<button id="copyUrl">'+icon('share')+'Copy link</button><button id="one">'+icon('download')+'Export row</button></div>'+
  (r.mailbox?'<p>Find message '+esc(r.message_number)+' in '+esc(r.mailbox)+'.</p>':'')+
  '<details><summary>Source details and notes</summary>'+more.filter(a=>a[1]).map(([k,v])=>'<p><b>'+esc(k)+'</b><br>'+esc(v)+'</p>').join('')+
  (r.retrieval_url?'<a href="'+link(r.retrieval_url)+'" target="_blank" rel="noopener">Source file</a>':'')+'</details>';
 if(hasScan)el('enlarge').onclick=()=>{
  el('large').src=el('fullscan').href=r.id+'.png';el('large').alt=r.role;
  el('zoomTitle').textContent=r.id+' · '+r.year;el('zoom').showModal();
  el('canvas').scrollLeft=el('canvas').scrollTop=0;
 };
 el('copyUrl').onclick=()=>copy(el('copyUrl'),location.href);
 el('one').onclick=()=>exportCsv([r],r.id);
 if(!dlg.open)dlg.showModal();
 dlg.scrollTop=0;
}
function read(id,ids,push=true){
 reading=ids;current=ids.indexOf(id);
 if(push)history[el('notice').open?'replaceState':'pushState']({reader:true},'','#'+id);
 showRecord(byId.get(id));
}
function turn(n){
 const id=reading[(current+n+reading.length)%reading.length];
 read(id,reading);
}
el('older').onclick=()=>turn(-1);
el('newer').onclick=()=>turn(1);
el('notice').onkeydown=e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}
};
el('surprise').onclick=el('again').onclick=()=>{
 let i=Math.floor(Math.random()*data.length);
 if(data[i].id===reading[current])i=(i+1)%data.length;
 read(data[i].id,data.map(r=>r.id));
};
rail.onclick=e=>{
 const a=e.target.closest('a');
 if(!a||!byId.size||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();read(a.dataset.id,galleryIds);
};
function openHash(){
 const id=location.hash.slice(1);
 if(byId.has(id))read(id,galleryIds.includes(id)?galleryIds:data.map(r=>r.id),false);
 else if(el('notice').open)el('notice').close();
}
window.addEventListener('hashchange',openHash);
el('notice').addEventListener('close',()=>{
 if(!byId.has(location.hash.slice(1)))return;
 if(history.state?.reader)history.back();
 else history.replaceState(null,'',location.pathname+location.search);
});
function highlight(s){
 if(!phrase)return esc(s);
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

function snippet(r){
 const text=r.text.replace(/\s+/g,' ').trim();
 const pos=phrase?text.toLowerCase().indexOf(phrase):-1;
 const start=pos>57?text.lastIndexOf(' ',pos-36)+1:0;
 const end=Math.max(start+145,pos+phrase.length+44);
 const cut=text.indexOf(' ',end);
 return (start?'… ':'')+highlight(text.slice(start,cut<0?undefined:cut))+(cut<0?'':'…');
}
function render(scroll=false){
 const subset=results.slice(page*size,(page+1)*size);
 el('count').textContent=(study?'Publication study · ':'')+count(results.length)+' '+(results.length===1?'notice':'notices');
 el('save').disabled=!results.length;
 el('list').innerHTML=subset.map(r=>'<a class="item" data-id="'+esc(r.id)+'" href="#'+esc(r.id)+'">'+
  '<span class="date">'+esc(r.year)+'<span class="eid">'+highlight(r.id)+'</span></span>'+
  '<span><span class="role">'+highlight(r.role)+'</span><span class="inst">'+highlight(r.institution)+'</span>'+
  '<span class="fragment">'+snippet(r)+'</span></span>'+
  '<span class="src">'+esc(r.source)+'<small>'+esc([r.date,r.scope,r.known_bundle==='1'?'Multiple openings':''].filter(Boolean).join(' · '))+'</small></span>'+
  '<span class="readicon">'+icon(galleryIds.includes(r.id)?'papers':'book')+'</span></a>').join('')||
  '<p>'+(el('from').value>el('to').value?'Choose a start year before the end year.':'No matches. Try a shorter phrase or clear the filters.')+'</p>';
 el('paging').hidden=results.length<=size;
 el('page').textContent='Page '+(page+1)+' of '+Math.ceil(results.length/size);
 el('back').disabled=!page;el('forward').disabled=(page+1)*size>=results.length;
 if(scroll){el('count').focus({preventScroll:true});el('count').parentElement.scrollIntoView()}
}
el('list').onclick=e=>{
 const a=e.target.closest('a[data-id]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();read(a.dataset.id,results.map(r=>r.id));
};
const refine=el('refine');
const narrow=matchMedia('(max-width: 740px)');
function setRefine(open){
 refine.setAttribute('aria-expanded',String(open));
 el('facets').hidden=!open;
 updateFilterLabel();
}
refine.onclick=()=>setRefine(el('facets').hidden);
narrow.addEventListener('change',()=>setRefine(!narrow.matches));
let pendingSearch=false;
function browse(){
 filter();setRefine(!narrow.matches);
 el('count').focus({preventScroll:true});el('browse').scrollIntoView();
}
el('quick').onsubmit=e=>{
 e.preventDefault();
 if(!data.length){pendingSearch=true;el('browse').scrollIntoView();return}
 const query=el('find').value;
 clearFilters();el('q').value=query;browse();
};
el('back').onclick=()=>{page--;render(true)};
el('forward').onclick=()=>{page++;render(true)};
function updateFilterLabel(){
 const active=[];
 if(el('from').value!=='1879'||el('to').value!=='2026')active.push(['years',el('from').value+'–'+el('to').value]);
 for(const id of ['source','field','scope']){
  const box=el(id);if(box.value)active.push([id,box.selectedOptions[0].text]);
 }
 for(const id of ['textOnly','single','long'])if(el(id).checked)active.push([id,el(id).parentElement.textContent.trim()]);
 const open=!el('facets').hidden;
 refine.querySelector('span').textContent=open?'Hide filters':active.length?'Filters ('+active.length+')':'Filters';
 el('choices').hidden=open||!active.length;
 el('choices').innerHTML=active.map(([id,v])=>'<button data-clear="'+id+'" aria-label="Remove filter '+esc(v)+'">'+esc(v)+icon('close')+'</button>').join('');
}
el('choices').onclick=e=>{
 const id=e.target.closest('button')?.dataset.clear;
 if(!id)return;
 if(id==='years'){el('from').value='1879';el('to').value='2026'}
 else if(el(id).type==='checkbox')el(id).checked=false;
 else el(id).value='';
 study=false;filter();refine.focus({preventScroll:true});
};
function filter(){
 updateFilterLabel();
 el('find').value=el('q').value;phrase=norm(el('q').value);page=0;
 const value=id=>el(id).value;
 const source=value('source'),field=value('field'),scope=value('scope'),start=value('from'),end=value('to');
 const column=el('textOnly').checked?'extract':'text';
 const single=el('single').checked,long=el('long').checked;
 results=data.filter(r=>r.year>=start&&r.year<=end&&(!source||r.source===source)&&(!field||r.field===field)
  &&(!scope||(r.scope||'uncoded')===scope)&&(!single||r.known_bundle==='0')&&(!long||searchable.get(r.id).words>=100)
  &&(!phrase||searchable.get(r.id)[column].includes(phrase)));
 if(value('sort')==='new')results.reverse();
 if(value('sort')==='az')results.sort((a,b)=>a.institution.localeCompare(b.institution));
 render();
}
function clearFilters(){
 for(const id of ['q','source','field','scope'])el(id).value='';
 el('sort').value='old';el('from').value='1879';el('to').value='2026';
 el('textOnly').checked=el('single').checked=el('long').checked=false;study=false;
}
el('reset').onclick=()=>{clearFilters();filter()};
el('pilot').onclick=()=>{
 el('compare').close();clearFilters();study=true;
 el('from').value='1966';el('to').value='1970';el('source').value='MLA';
 el('field').value='English education';el('scope').value='Focus';el('single').checked=true;
 browse();
};
for(const id of ['from','to','source','field','scope','textOnly','single','long','sort','q']){
 el(id).addEventListener(id==='q'?'input':'change',()=>{if(id!=='sort')study=false;filter()});
}
const compact=matchMedia('(max-width: 975px)');
function fitHint(){
 el('find').placeholder=compact.matches?'Search the archive':'Search a phrase, institution, or role';
}
compact.addEventListener('change',fitHint);
fitHint();
function setup(){
 byId=new Map(data.map(r=>[r.id,r]));
 for(const r of data)searchable.set(r.id,{words:space(r.text),extract:norm(r.text),text:norm([r.id,r.institution,r.role,r.text].join(' '))});
 for(let yr=1879;yr<=2026;yr++)for(const id of ['from','to'])el(id).add(new Option(yr,yr));
 for(const id of ['source','field']){
  for(const s of [...new Set(data.map(r=>r[id]).filter(Boolean))].sort((a,b)=>a.localeCompare(b)))el(id).add(new Option(s,s));
 }
 const totals=Array.from({length:16},(_,i)=>data.filter(r=>Math.floor(+r.year/10)===187+i).length);
 totals.forEach((n,i)=>{
  const y=1870+i*10,b=document.createElement('button');
  b.innerHTML='<b>'+count(n)+'</b><i style="height:'+(n?Math.max(3,74*n/Math.max(...totals)):0)+'px"></i>'+y+'s';
  b.disabled=!n;b.setAttribute('aria-label',y+'s, '+n+' notices');
  b.onclick=()=>{clearFilters();el('from').value=String(Math.max(1879,y));el('to').value=String(Math.min(2026,y+9));browse()};
  el('bars').append(b);
 });
 buildCharts();setRefine(!narrow.matches);
 el('surprise').disabled=el('pilot').disabled=false;
 clearFilters();
 if(pendingSearch)el('quick').requestSubmit();else filter();
 openHash();
}
// Charts use the full collection. Search only notice text when opening matches.
function buildCharts(){
 const periods=Array.from({length:8},(_,index)=>{
  const start=index?1950+10*index:1879,end=index?Math.min(start+9,2026):1959;
  const label=index?start+'s':'Pre-1960';
  const rows=data.filter(r=>+r.year>=start&&+r.year<=end).map(r=>searchable.get(r.id));
  const lengths=rows.map(r=>r.words).sort((a,b)=>a-b),mid=(rows.length-1)/2;
  const median=(lengths[Math.floor(mid)]+lengths[Math.ceil(mid)])/2;
  return {start,end,label,rows,median};
 });
 const top=100*Math.ceil(Math.max(...periods.map(p=>p.median))/100);
 function select(p,term){
  clearFilters();el('from').value=String(p.start);el('to').value=String(p.end);
  el('textOnly').checked=!!term;el('q').value=term;browse();
 }
 function bar(id,p,value,height,description,term){
  const b=document.createElement('button');
  b.type='button';b.title=description;
  b.setAttribute('aria-label',description+(term?' · Browse matching notices':' · Browse this period'));
  b.innerHTML='<span class="scale"><span class="column" style="height:'+height+'%"><b>'+esc(value)+'</b></span></span><span>'+p.label+'</span>';
  b.onclick=()=>select(p,term);el(id).append(b);
 }
 function draw(){
  const term=el('term').value;
  el('mentions').replaceChildren();
  const selected=periods.map(p=>{
   const n=p.rows.filter(r=>r.extract.includes(term)).length;
   return {...p,n,share:n*100/p.rows.length};
  });
  const pct=v=>v===0?'0%':v<1?'<1%':Math.round(v)+'%';
  for(const p of selected){
   bar('mentions',p,pct(p.share),p.share,p.label+' · '+count(p.n)+' of '+count(p.rows.length)+' notices contain “'+term+'” ('+pct(p.share)+')',term);
  }
  const peak=selected.reduce((a,b)=>a.share>=b.share?a:b);
  el('termNote').textContent='Highest share in the '+peak.label+' · '+count(peak.n)+' of '+count(peak.rows.length)+' notices';
  el('figures').onclick=()=>exportCsv(selected.map(p=>({
   start_year:String(p.start),end_year:String(p.end),term,notices:String(p.rows.length),
   matching_texts:String(p.n),share_percent:p.share.toFixed(3),median_words:String(p.median)
  })),'charts-'+term.replaceAll(' ','-'));
 }
 for(const p of periods){
  bar('lengths',p,count(p.median),p.median*100/top,p.label+' · Median of '+count(p.median)+' words in '+count(p.rows.length)+' notices','');
 }
 const eighties=periods.find(p=>p.start===1980),nineties=periods.find(p=>p.start===1990);
 if(nineties.median>3*eighties.median)el('lengthNote').textContent='Median word count more than tripled from the 1980s to the 1990s.';
 el('term').onchange=draw;
 el('figures').disabled=el('term').disabled=false;draw();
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
