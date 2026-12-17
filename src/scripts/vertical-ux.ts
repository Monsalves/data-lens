export {};
const root=document.documentElement;
const main=document.querySelector<HTMLElement>('#contenido');
const media=matchMedia('(max-width:800px)');
const smallIndex=matchMedia('(max-width:1180px)');
const toggle=document.querySelector<HTMLButtonElement>('#sidebar-toggle');
const sidebar=document.querySelector<HTMLElement>('#vertical-sidebar');
const scrim=document.querySelector<HTMLButtonElement>('.sidebar-scrim');
const storage={get:(key:string,local=false)=>{try{return (local?localStorage:sessionStorage).getItem(key)}catch{return null}},set:(key:string,value:string,local=false)=>{try{(local?localStorage:sessionStorage).setItem(key,value)}catch{}}};
const themeButton=document.querySelector<HTMLButtonElement>('#theme-toggle');
function updateTheme(){const dark=root.dataset.theme==='dark';themeButton?.setAttribute('aria-pressed',String(dark));themeButton?.setAttribute('aria-label',dark?'Activar modo claro':'Activar modo oscuro');}
themeButton?.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';storage.set('vertical-theme',root.dataset.theme,true);updateTheme();});
window.addEventListener('pageshow',()=>{const stored=storage.get('vertical-theme',true);if(stored)root.dataset.theme=stored;updateTheme();});
window.addEventListener('storage',e=>{if(e.key==='vertical-theme'){root.dataset.theme=e.newValue==='dark'?'dark':'light';updateTheme();}});
updateTheme();
const key='vertical:page:'+location.pathname;
const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function updateNav(){const open=media.matches?root.dataset.mobileNav==='open':root.dataset.sidebar!=='closed';toggle?.setAttribute('aria-expanded',String(open));if(sidebar)sidebar.inert=!open;if(scrim)scrim.hidden=!(media.matches&&open);}
function closeMobile(){delete root.dataset.mobileNav;updateNav();}
toggle?.addEventListener('click',()=>{if(media.matches){if(root.dataset.mobileNav==='open')closeMobile();else{root.dataset.mobileNav='open';updateNav();sidebar?.querySelector<HTMLElement>('summary')?.focus();}}else{root.dataset.sidebar=root.dataset.sidebar==='closed'?'open':'closed';storage.set('vertical-sidebar',root.dataset.sidebar,true);updateNav();}});
scrim?.addEventListener('click',()=>{closeMobile();toggle?.focus()});
media.addEventListener('change',()=>{closeMobile();updateNav()});
sidebar?.addEventListener('click',e=>{if((e.target as Element).closest('a'))closeMobile()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.dataset.mobileNav==='open'){closeMobile();toggle?.focus()}});
updateNav();
const navDetails=Array.from(sidebar?.querySelectorAll<HTMLDetailsElement>('details[data-area]')||[]);
const navSaved=storage.get('vertical:nav');
if(navSaved){try{const states=JSON.parse(navSaved);navDetails.forEach(d=>{if(d.querySelector('[aria-current=page]'))d.open=true;else if(typeof states[d.dataset.area||'']==='boolean')d.open=states[d.dataset.area||''];});}catch{}}
navDetails.forEach(d=>d.addEventListener('toggle',()=>storage.set('vertical:nav',JSON.stringify(Object.fromEntries(navDetails.map(x=>[x.dataset.area,x.open]))))));
const pageDetails=Array.from(main?.querySelectorAll<HTMLDetailsElement>('details')||[]);
const inputs=Array.from(main?.querySelectorAll<HTMLInputElement>('input[type=search]')||[]);
function persist(){storage.set(key,JSON.stringify({details:pageDetails.map(d=>d.open),inputs:inputs.map(i=>i.value),scroll:window.scrollY}));}
function restore(){const saved=storage.get(key);if(!saved)return;try{const state=JSON.parse(saved);pageDetails.forEach((d,i)=>{if(typeof state.details?.[i]==='boolean')d.open=state.details[i]});inputs.forEach((input,i)=>{if(typeof state.inputs?.[i]==='string'){input.value=state.inputs[i];input.dispatchEvent(new Event('input',{bubbles:true}));}});const fromCatalogue=document.querySelector('.shell')?.getAttribute('data-topic')==='mediciones'&&new URL(document.referrer||location.href).pathname.includes('/vertical/medicion/');if(!location.hash&&fromCatalogue&&typeof state.scroll==='number')requestAnimationFrame(()=>window.scrollTo(0,state.scroll));}catch{}}
window.addEventListener('pagehide',persist);window.addEventListener('pageshow',()=>restore());
pageDetails.forEach(d=>d.addEventListener('toggle',persist));inputs.forEach(i=>i.addEventListener('input',persist));
const search=document.querySelector<HTMLDialogElement>('#global-search');
const searchInput=document.querySelector<HTMLInputElement>('#global-query');
const searchOpen=document.querySelector<HTMLButtonElement>('#global-search-open');
const results=Array.from(search?.querySelectorAll<HTMLAnchorElement>('[data-search]')||[]);
function filterSearch(){const q=norm(searchInput?.value.trim()||'');let n=0;for(const a of results){a.hidden=!!q&&!norm(a.dataset.search||'').includes(q);if(!a.hidden)n++;}const status=document.querySelector('#global-status');if(status)status.textContent=n===0?'Sin resultados':n+' resultados · temas y mediciones';}
function showSearch(){if(!search||search.open||document.querySelector('dialog[open]'))return;search.showModal();filterSearch();searchInput?.focus();}
searchOpen?.addEventListener('click',showSearch);searchInput?.addEventListener('input',filterSearch);
searchInput?.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();results.find(a=>!a.hidden)?.focus();}else if(e.key==='Enter'){e.preventDefault();results.find(a=>!a.hidden)?.click();}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();showSearch()}else if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!(e.target as HTMLElement).closest('input,textarea,select,[contenteditable]')){e.preventDefault();showSearch()}});
search?.addEventListener('close',()=>searchOpen?.focus({preventScroll:true}));
for(const dialog of document.querySelectorAll<HTMLDialogElement>('dialog:not(.metric-drawer)')){dialog.addEventListener('keydown',e=>{if(e.key==='Escape'&&dialog.open){e.preventDefault();e.stopPropagation();dialog.close();}});dialog.querySelector('[data-close]')?.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});}
const toc=document.querySelector<HTMLElement>('#reading-index');
const tocLinks=document.querySelector<HTMLElement>('#reading-links');
const headings=Array.from(main?.querySelectorAll<HTMLHeadingElement>('h2')||[]).filter(h=>!h.closest('details,dialog,.metric-group .metric-list'));
if(toc&&tocLinks&&headings.length>=3&&document.querySelector('.shell')?.getAttribute('data-topic')){
const used=new Set(Array.from(document.querySelectorAll('[id]')).map(el=>el.id));
const links=headings.map((h,i)=>{if(!h.id){let id='lectura-'+norm(h.textContent||'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(used.has(id))id+='-'+i;h.id=id;used.add(id);}const a=document.createElement('a');a.href='#'+h.id;a.textContent=h.textContent?.trim()||'Sección';tocLinks.append(a);return a;});
toc.hidden=false;const detail=toc.querySelector('details');if(detail)detail.open=!smallIndex.matches;
smallIndex.addEventListener('change',()=>{if(detail)detail.open=!smallIndex.matches});
let pending=false;function active(){pending=false;const top=media.matches?95:110;let i=0;headings.forEach((h,j)=>{if(h.getClientRects().length&&h.getBoundingClientRect().top<=top)i=j});links.forEach((a,j)=>{a.hidden=!headings[j].getClientRects().length;if(i===j)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});}
window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(active)}},{passive:true});main?.addEventListener('input',()=>requestAnimationFrame(active));main?.addEventListener('click',()=>requestAnimationFrame(active));window.addEventListener('pageshow',()=>requestAnimationFrame(active));active();
}
const viewer=document.querySelector<HTMLDialogElement>('#figure-viewer');
const figureImage=document.querySelector<HTMLImageElement>('#figure-image');
const figureCaption=document.querySelector<HTMLElement>('#figure-caption');
const figureSize=document.querySelector<HTMLButtonElement>('#figure-size');
let figureTrigger:HTMLButtonElement|null=null;
function resetSize(){figureSize?.setAttribute('aria-pressed','false');if(figureSize)figureSize.textContent='Ampliar';viewer?.querySelector('.figure-stage')?.classList.remove('original');}
figureSize?.addEventListener('click',()=>{const on=figureSize.getAttribute('aria-pressed')!=='true';figureSize.setAttribute('aria-pressed',String(on));figureSize.textContent=on?'Ajustar a ventana':'Ampliar';viewer?.querySelector('.figure-stage')?.classList.toggle('original',on)});
viewer?.addEventListener('close',()=>{resetSize();figureTrigger?.focus({preventScroll:true})});
main?.querySelectorAll<HTMLElement>('figure.figure').forEach(figure=>{const img=figure.querySelector<HTMLImageElement>('img');const caption=figure.querySelector('figcaption');if(!img||!caption||!viewer||!figureImage||!figureCaption)return;const button=document.createElement('button');button.type='button';button.className='zoom-button';button.textContent='Ampliar figura';button.addEventListener('click',()=>{figureTrigger=button;figureImage.src=img.currentSrc||img.src;figureImage.alt=img.alt;figureCaption.textContent=Array.from(caption.childNodes).filter(n=>n!==button).map(n=>n.textContent).join('').trim();resetSize();viewer.showModal();viewer.querySelector<HTMLButtonElement>('[data-close]')?.focus();});caption.append(button);});
