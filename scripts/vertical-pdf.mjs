// Build the reading edition from the same generated chapter and metric pages.
import {createServer} from 'node:http';
import {readFile,mkdir,stat,rm} from 'node:fs/promises';
import {resolve,join,extname,sep} from 'node:path';
import {spawn,execFileSync} from 'node:child_process';
import {areas,topics} from '../src/lib/vertical.ts';
import {measurements} from '../src/lib/vertical-mediciones.ts';
import assert from 'node:assert/strict';

const preview=process.argv.includes('--preview');
const root=resolve('dist'),prefix='/data-lens/',base=prefix+(preview?'preview/':'');
const site='https://monsalves.github.io';
const edition=join(root,preview?'preview':'','descargas');
const output=join(edition,'Vertical_de_Datos.pdf');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let chrome=process.env.CHROME_BIN;
for(const candidate of ['google-chrome','google-chrome-stable','chromium','chromium-browser']){
 if(chrome)break;
 try{chrome=execFileSync('which',[candidate],{encoding:'utf8'}).trim()}catch{}
}
assert.ok(chrome,'Chrome/Chromium is required to generate the reading edition');
const metricPath=m=>'vertical/medicion/'+m.id.toLowerCase()+'/';
const entries=[...topics.map(t=>({id:t.slug,path:'vertical/'+t.slug+'/',title:t.title})),...measurements.map(m=>({id:m.id.toLowerCase(),path:metricPath(m),title:m.title}))];
const bodies=new Map();
for(const entry of entries){
 const file=join(root,preview?'preview':'',entry.path,'index.html');
 const source=await readFile(file,'utf8');
 const match=source.match(/<main\b[^>]*\bid=["']contenido["'][^>]*>([\s\S]*?)<\/main>/i);
 assert.ok(match,'Missing main content: '+file);
 const body=match[1].replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<dialog\b[^>]*>[\s\S]*?<\/dialog>/gi,'');
 assert.ok(body.includes('<h1'),'Missing chapter title: '+entry.id);
 bodies.set(entry.id,body);
}
const chapters=areas.map((a,i)=>'<section class="part"><div class="part-label">PARTE '+(i+1)+'</div><h1>'+esc(a.title)+'</h1><p>'+esc(a.description)+'</p></section>'+a.topics.map(t=>'<article class="chapter" id="chapter-'+esc(t.slug)+'" data-source="'+base+'vertical/'+esc(t.slug)+'/">'+bodies.get(t.slug)+'</article>').join('')).join('');
const appendix='<section class="part"><div class="part-label">ANEXO</div><h1>Catálogo de mediciones E6 v1.1</h1><p>Fichas de las 18 mediciones, agrupadas por pilar.</p></section>'+measurements.map(m=>'<article class="chapter metric-chapter" id="chapter-'+esc(m.id.toLowerCase())+'" data-source="'+base+metricPath(m)+'">'+bodies.get(m.id.toLowerCase())+'</article>').join('');
const toc=areas.map((a,i)=>'<h2>Parte '+(i+1)+' · '+esc(a.title)+'</h2><ol>'+a.topics.map(t=>'<li><a href="#chapter-'+esc(t.slug)+'">'+esc(t.title)+'</a></li>').join('')+'</ol>').join('')+'<h2>Anexo · Catálogo de mediciones</h2><ol>'+measurements.map(m=>'<li><a href="#chapter-'+esc(m.id.toLowerCase())+'">'+esc(m.id+' · '+m.title)+'</a></li>').join('')+'</ol>';
const css=`
@page{size:A4;margin:19mm 19mm 20mm;@bottom-left{content:"Vertical de Datos";font:8pt Arial;color:#64748b}@bottom-right{content:counter(page);font:8pt Arial;color:#64748b}}
@page :first{@bottom-left{content:none}@bottom-right{content:none}}
:root{color-scheme:light;font-family:Arial,"Liberation Sans",sans-serif;color:#202a35;background:#fff;font-size:10.5pt;line-height:1.53;--ink:#202a35;--muted:#536475;--line:#dce4eb;--accent:#275e82}
*{box-sizing:border-box}body{margin:0}a{color:#245b7a;text-decoration:none;overflow-wrap:anywhere}p{margin:0 0 8pt;text-align:justify;hyphens:auto;orphans:3;widows:3}
h1,h2,h3,h4{font-weight:700;line-height:1.24;color:#17364b;text-align:left;break-after:avoid;page-break-after:avoid}h1{font-size:20pt;margin:0 0 12pt}h2{font-size:14pt;margin:17pt 0 7pt}h3{font-size:11.5pt;margin:12pt 0 5pt}h4{font-size:10.5pt;margin:10pt 0 5pt}
.cover{height:238mm;display:flex;flex-direction:column;justify-content:center;border-top:5pt solid #275e82;break-after:page;page-break-after:always}.cover h1{font-size:34pt;line-height:1.12;letter-spacing:-.8pt;max-width:145mm}.cover .subtitle{font-size:15pt;color:#536475;max-width:140mm;text-align:left}.cover .edition{margin-top:28mm;color:#536475;font-size:10pt}.cover .overline,.part-label{letter-spacing:1.5pt;font-size:9pt;font-weight:700;color:#275e82;margin-bottom:10pt}
.toc{break-after:page;page-break-after:always}.toc h2{font-size:12pt;margin:12pt 0 4pt}.toc ol{margin:4pt 0 9pt;padding-left:18pt}.toc li{margin:2pt 0}.part{break-before:page;page-break-before:always;padding:10mm 0 4mm;border-top:3pt solid #275e82}.part h1{font-size:25pt}.part+.chapter{break-before:auto;page-break-before:auto}.chapter{break-before:page;page-break-before:always}.chapter>.eyebrow,.metric-detail>.eyebrow{font-size:8pt;letter-spacing:.7pt;text-transform:uppercase;font-weight:700;color:#275e82;margin-bottom:6pt}.lead{font-size:11.5pt;color:#435567;text-align:justify}.chapter section{margin:12pt 0;break-inside:auto}
.tiles,.sequence,.timeline,.models,.stack,.principles,.services,.metric-list,.reading,.indicators,.split,.tags{display:block!important}.tile,.sequence article,.timeline article,.principles article,.services article,.reading article,.metric-detail .indicators div,.metric{display:block;padding:7pt 0;border:0;border-bottom:.5pt solid #dce4eb;break-inside:auto;page-break-inside:auto}.tile h3,.sequence h3{margin-top:5pt}.tile p,.metric p{font-size:10.5pt}.example,.note,.caution,.relation{border-left:2pt solid #83a2b7;padding:6pt 9pt;margin:8pt 0;background:#f4f7fa;break-inside:auto}.note p:last-child,.example p:last-child,.caution p:last-child{margin-bottom:0}.small,.pill,.count,.number,.step,.num,.ordinal{color:#536475;font-size:9pt}.count{font-size:14pt;font-weight:700}.step,.number,.num,.ordinal{font-weight:700;margin-right:5pt}.paper,.sample,pre{background:#f2f5f8;padding:7pt;white-space:pre-wrap;overflow-wrap:anywhere;font-size:9pt}
figure{margin:10pt 0 13pt;break-inside:avoid;page-break-inside:avoid;text-align:center}figure img{max-width:100%;width:auto;height:auto;max-height:145mm;object-fit:contain}figcaption{text-align:left;color:#536475;font-size:8.5pt;margin-top:5pt}img:not(figure img){max-width:32pt;max-height:32pt;vertical-align:middle}table{width:100%;border-collapse:collapse;table-layout:auto;font-size:9pt;margin:8pt 0;overflow-wrap:anywhere}thead{display:table-header-group}th,td{border:.5pt solid #dce4eb;padding:5pt;vertical-align:top;text-align:left}th{background:#eaf1f6;color:#17364b;font-weight:700}tr{break-inside:avoid;page-break-inside:avoid}.table-scroll{overflow:visible!important;max-width:100%;border:0}.flow{display:block;color:#435567;font-size:9pt;margin:7pt 0}.flow span{padding:0 3pt}.glossary dt{font-weight:700;break-after:avoid}.glossary dd{margin:0 0 7pt;text-align:justify}.sources,.reference-list{font-size:9pt}.sources li,.reference-list li{margin:3pt 0}ul,ol{padding-left:18pt;margin:4pt 0 8pt}li{margin:3pt 0;orphans:2;widows:2}.print-subheading{font-size:12pt;font-weight:700;color:#17364b;margin:12pt 0 5pt;break-after:avoid}.print-subheading small{display:block;font-size:9pt;font-weight:400;color:#536475}.print-details{margin:9pt 0 13pt}.metric-chapter .metric-detail{display:block}.metric-chapter .metric-title{font-size:18pt}.metric-chapter .metric-detail .indicators p{margin:0}
@media screen{body{max-width:180mm;margin:20px auto;padding:15px}}
`;
const routeMap=Object.fromEntries(entries.map(e=>[base+e.path,'chapter-'+e.id]));
const documentHtml='<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Vertical de Datos — edición de lectura</title><style>'+css+'</style></head><body><section class="cover"><div class="overline">DATA LENS · BASE DE CONOCIMIENTO</div><h1>Vertical de Datos</h1><p class="subtitle">Fundamentos, gobernanza, evaluación y aplicación práctica</p><p class="edition">Edición de lectura consolidada · 4 áreas, 18 capítulos y 18 fichas de mediciones</p></section><section class="toc"><h1>Índice</h1>'+toc+'</section>'+chapters+appendix+'<script>(function(){const routes='+JSON.stringify(routeMap)+';const site='+JSON.stringify(site)+';for(const article of document.querySelectorAll(".chapter")){const source=article.dataset.source;const scope=article.id+"-";article.querySelectorAll("dialog,script,style,.breadcrumbs,.pager,.jump,.metric-return,.metric-nav,.zoom-button,.open-label,button,input,select,label[for],#metric-empty,#term-empty").forEach(e=>e.remove());article.querySelectorAll("[hidden]").forEach(e=>{if(e.matches("p[id$=empty]"))e.remove();else e.removeAttribute("hidden")});article.querySelectorAll("details").forEach(d=>{const block=document.createElement("div");block.className="print-details";const summary=d.querySelector(":scope > summary");if(summary){const h=document.createElement("div");h.className="print-subheading";h.innerHTML=summary.innerHTML;block.append(h);summary.remove();}while(d.firstChild)block.append(d.firstChild);d.replaceWith(block)});article.querySelectorAll("[id]").forEach(e=>e.id=scope+e.id);article.querySelectorAll("a[href]").forEach(a=>{const raw=a.getAttribute("href");if(raw.startsWith("#")){a.href="#"+scope+raw.slice(1);return;}const u=new URL(raw,new URL(source,location.origin));if(u.origin===location.origin){if(routes[u.pathname])a.href="#"+routes[u.pathname]+(u.hash?"-"+decodeURIComponent(u.hash.slice(1)):"");else a.href=site+u.pathname+u.search+u.hash;}});article.querySelectorAll("img").forEach(i=>{const raw=i.getAttribute("src");if(raw)i.src=new URL(raw,new URL(source,location.origin)).href;i.loading="eager";});}document.querySelectorAll(".chapter .metric-list a.metric").forEach(a=>a.style.textDecoration="none");})();<\/script></body></html>';
const printPath=base+'descargas/_vertical-print.html';
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpeg':'image/jpeg','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{try{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(pathname===printPath){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(documentHtml);return;}if(!pathname.startsWith(prefix))throw Error('base');let file=resolve(root,pathname.slice(prefix.length));if(file!==root&&!file.startsWith(root+sep))throw Error('path');if((await stat(file)).isDirectory())file=join(file,'index.html');res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(await readFile(file));}catch{res.writeHead(404).end();}});
await mkdir(edition,{recursive:true});await rm(output,{force:true});
await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok);});
try{
 const url='http://127.0.0.1:'+server.address().port+printPath;
 await new Promise((ok,fail)=>{const child=spawn(chrome,['--headless','--no-sandbox','--disable-dev-shm-usage','--no-pdf-header-footer','--print-to-pdf='+output,'--virtual-time-budget=8000',url],{stdio:'inherit'});const timeout=setTimeout(()=>{child.kill('SIGKILL');fail(Error('PDF rendering timed out'));},90000);child.once('error',e=>{clearTimeout(timeout);fail(e)});child.once('exit',code=>{clearTimeout(timeout);code===0?ok():fail(Error('Chrome exited '+code))});});
 const bytes=await readFile(output);assert.equal(bytes.subarray(0,5).toString(),'%PDF-');assert.ok(bytes.length>50000,'PDF is unexpectedly small');
 let extractor;try{extractor=execFileSync('which',['pdftotext'],{encoding:'utf8'}).trim()}catch{}
 if(extractor){const text=execFileSync(extractor,[output,'-'],{encoding:'utf8',maxBuffer:20*1024*1024});for(const m of measurements)assert.ok(text.includes(m.id),'Missing metric '+m.id);assert.ok(text.includes('Vertical de Datos'));assert.ok(text.includes('TiDB'));assert.ok(text.includes('Soberanía'));console.log('PDF text check: all 18 metric IDs and main subjects present.');}
 let info;try{info=execFileSync('which',['pdfinfo'],{encoding:'utf8'}).trim()}catch{}
 if(info)console.log(execFileSync(info,[output],{encoding:'utf8'}).split('\n').filter(l=>/^(Pages|Page size|File size):/.test(l)).join('\n'));
 console.log('Reading edition generated:',output,bytes.length,'bytes; 18 chapters and 18 metric pages.');
}finally{await new Promise(ok=>server.close(ok));}
