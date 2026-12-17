export {};
const input=document.querySelector<HTMLInputElement>('#metric-search');
const drawer=document.querySelector<HTMLDialogElement>('#metric-drawer');
const body=document.querySelector<HTMLElement>('#metric-drawer-body');
const select=document.querySelector<HTMLSelectElement>('#metric-select');
const prev=document.querySelector<HTMLButtonElement>('[data-metric-prev]');
const next=document.querySelector<HTMLButtonElement>('[data-metric-next]');
const full=document.querySelector<HTMLAnchorElement>('#metric-full');
const position=document.querySelector<HTMLElement>('#metric-position');
const all=document.querySelector<HTMLButtonElement>('[data-all-pillars]');
const filters=Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-pillar]'));
const groups=Array.from(document.querySelectorAll<HTMLElement>('.metric-group'));
const rows=Array.from(document.querySelectorAll<HTMLAnchorElement>('a[data-metric]'));
const key='vertical:catalogue:'+location.pathname;
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const idOf=(a:HTMLAnchorElement)=>new URL(a.href).pathname.split('/').filter(Boolean).at(-1)||'';
let pillar='all',current='',trigger:HTMLAnchorElement|null=null,request:AbortController|null=null;
const cache=new Map<string,HTMLElement>();
if(input&&drawer&&body&&select&&prev&&next&&full&&position&&all){
try{const saved=JSON.parse(sessionStorage.getItem(key)||'{}');if(typeof saved.pillar==='string')pillar=saved.pillar;if(typeof saved.query==='string')input.value=saved.query}catch{}
if(/^#[0-4]$/.test(location.hash))pillar=location.hash.slice(1);
if(!filters.some(a=>a.dataset.pillar===pillar))pillar='all';
all.hidden=false;
function save(){try{sessionStorage.setItem(key,JSON.stringify({pillar,query:input!.value}))}catch{}}
function visible(){return rows.filter(a=>!a.hidden&&!a.closest<HTMLElement>('.metric-group')?.hidden)}
function filter(){const q=normalize(input!.value.trim());let n=0;for(const g of groups){let count=0;for(const a of g.querySelectorAll<HTMLAnchorElement>('[data-metric]')){a.hidden=!!q&&!normalize(a.dataset.metric||'').includes(q);if(!a.hidden)count++;}g.hidden=count===0||(pillar!=='all'&&g.dataset.group!==pillar);if(!g.hidden)n+=count;}
for(const a of filters){if(a.dataset.pillar===pillar)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');}all!.setAttribute('aria-pressed',String(pillar==='all'));const empty=document.querySelector<HTMLElement>('#metric-empty');if(empty)empty.hidden=n!==0;save();}
function setPillar(p:string){pillar=p;filter();if(/^#[0-4]$/.test(location.hash)){const u=new URL(location.href);u.hash='';history.replaceState(history.state,'',u);}}
filters.forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();setPillar(a.dataset.pillar||'all')}));
all.addEventListener('click',()=>setPillar('all'));input.addEventListener('input',filter);
function available(){const list=visible();return list.some(a=>idOf(a)===current)?list:rows;}
function controls(){const list=available(),i=list.findIndex(a=>idOf(a)===current);select!.replaceChildren(...list.map(a=>{const option=document.createElement('option');option.value=idOf(a);option.textContent=(a.querySelector('.pill')?.textContent||'')+' · '+(a.querySelector('h3')?.textContent||'');return option;}));select!.value=current;prev!.disabled=i<=0;next!.disabled=i<0||i>=list.length-1;position!.textContent=(i+1)+' de '+list.length+' mediciones';const a=rows.find(a=>idOf(a)===current);if(a)full!.href=a.href;}
function urlFor(id:string){const u=new URL(location.href);if(id)u.searchParams.set('medicion',id);else u.searchParams.delete('medicion');return u;}
async function render(id:string){const row=rows.find(a=>idOf(a)===id);if(!row)return;current=id;controls();request?.abort();const controller=new AbortController();request=controller;body!.scrollTop=0;body!.setAttribute('aria-busy','true');body!.textContent='Cargando detalle…';try{let article=cache.get(id);if(!article){const response=await fetch(row.href,{signal:controller.signal});if(!response.ok)throw Error('HTTP '+response.status);const doc=new DOMParser().parseFromString(await response.text(),'text/html');const original=doc.querySelector<HTMLElement>('.metric-detail');if(!original)throw Error('Detalle no disponible');article=original;cache.set(id,article);}if(controller.signal.aborted||current!==id||!drawer!.open)return;const copy=document.importNode(article,true);const title=copy.querySelector('h1');if(title){const h=document.createElement('h2');h.className='metric-title';h.textContent=title.textContent;title.replaceWith(h);}copy.querySelectorAll<HTMLElement>('[id]').forEach(el=>{const old=el.id;el.id='drawer-'+old;copy.querySelectorAll<HTMLAnchorElement>('a[href="#'+old+'"]').forEach(a=>a.href='#drawer-'+old);});body!.replaceChildren(copy);body!.scrollTop=0;body!.removeAttribute('aria-busy');}catch(e){if(controller.signal.aborted)return;body!.removeAttribute('aria-busy');body!.textContent='No se pudo cargar el detalle. Puedes abrir la página completa desde el enlace superior.';}}
function open(id:string,write=true,origin?:HTMLAnchorElement){if(!rows.some(a=>idOf(a)===id))return;const already=drawer!.open;if(!already){trigger=origin||rows.find(a=>idOf(a)===id)||null;drawer!.showModal();drawer!.querySelector<HTMLButtonElement>('[data-drawer-close]')?.focus();}if(write){if(already)history.replaceState(history.state,'',urlFor(id));else history.pushState({...history.state,verticalMetric:true},'',urlFor(id));}void render(id);}
function clear(){request?.abort();current='';if(drawer!.open)drawer!.close();}
function close(){if(!drawer!.open)return;if(history.state?.verticalMetric){history.back();}else{history.replaceState(history.state,'',urlFor(''));clear();}}
drawer.querySelector('[data-drawer-close]')?.addEventListener('click',close);drawer.addEventListener('cancel',e=>{e.preventDefault();close()});
drawer.addEventListener('click',e=>{if(e.target===drawer){const r=drawer!.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
drawer.addEventListener('close',()=>{trigger?.focus({preventScroll:true});});
window.addEventListener('popstate',()=>{const id=new URL(location.href).searchParams.get('medicion');if(id&&rows.some(a=>idOf(a)===id))open(id,false);else clear();});
rows.forEach(a=>a.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();open(idOf(a),true,a)}));
select.addEventListener('change',()=>open(select!.value));prev.addEventListener('click',()=>{const list=available(),i=list.findIndex(a=>idOf(a)===current);if(i>0)open(idOf(list[i-1]));});next.addEventListener('click',()=>{const list=available(),i=list.findIndex(a=>idOf(a)===current);if(i>=0&&i<list.length-1)open(idOf(list[i+1]));});
body.addEventListener('click',e=>{const a=(e.target as Element).closest<HTMLAnchorElement>('a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const href=a.getAttribute('href')||'';if(href.startsWith('#drawer-')){e.preventDefault();const target=document.getElementById(href.slice(1));if(target)body!.scrollTo({top:body!.scrollTop+target.getBoundingClientRect().top-body!.getBoundingClientRect().top-12});return;}const match=rows.find(r=>r.href===a.href);if(match){e.preventDefault();open(idOf(match));}});
filter();const initial=new URL(location.href).searchParams.get('medicion');if(initial)open(initial,false);
}
