// Validate the generated vertical, including the actual combined preview artifact.
// No network requests: external references are reviewed separately.
import {readFile,stat} from 'node:fs/promises';
import {resolve,join,sep} from 'node:path';
import assert from 'node:assert/strict';
import {topics} from '../src/lib/vertical.ts';
import {measurements} from '../src/lib/vertical-mediciones.ts';
const preview=process.argv.includes('--preview');
const root=resolve('dist');
const prefix='/data-lens/';
const base=prefix+(preview?'preview/':'');
const origin='https://monsalves.github.io';
const paths=['',...topics.map(t=>'vertical/'+t.slug+'/'),...measurements.map(m=>'vertical/medicion/'+m.id.toLowerCase()+'/')];
assert.equal(paths.length,37);
const cache=new Map(),errors=[];
const html=async file=>{if(!cache.has(file))cache.set(file,await readFile(file,'utf8'));return cache.get(file);};
const attr=(tag,name)=>{const m=tag.match(new RegExp('(?:^|\\s)'+name+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))','i'));return m?(m[1]??m[2]??m[3]):null;};
const decode=s=>s.replaceAll('&amp;','&').replaceAll('&#39;',"'").replaceAll('&quot;','"');
async function target(url){
  const pathname=decodeURIComponent(url.pathname);
  if(!pathname.startsWith(prefix))throw Error('Ruta fuera de la base GitHub Pages: '+pathname);
  let file=resolve(root,pathname.slice(prefix.length));
  if(file!==root&&!file.startsWith(root+sep))throw Error('Ruta fuera del artefacto');
  if((await stat(file)).isDirectory())file=join(file,'index.html');
  if(!(await stat(file)).isFile())throw Error('No es un archivo');
  return file;
}
let refs=0,figures=0;
for(const rel of paths){
  const pageUrl=new URL(base+rel,origin);
  try{
    const file=await target(pageUrl),body=await html(file);
    assert.match(body,/<html\b[^>]*lang=["']?es(?:["'\s>])/i);
    assert.equal((body.match(/<h1(?:\s|>)/gi)||[]).length,1,'Debe existir un único h1');
    assert.ok(body.includes('id="contenido"')||body.includes('id=contenido'),'Falta el destino de navegación accesible');
    for(const tag of body.match(/<(?:a|img|script|link)\b[^>]*>/gi)||[]){
      const img=/^<img\b/i.test(tag);
      if(img){figures++;if(attr(tag,'alt')===null)errors.push(rel+': imagen sin atributo alt');}
      const raw=attr(tag,img||/^<script\b/i.test(tag)?'src':'href');
      if(!raw)continue;
      const u=new URL(decode(raw),pageUrl);
      if(u.origin!==origin)continue;
      refs++;
      try{
        const dest=await target(u);
        if(u.hash&&dest.endsWith('.html')){
          const fragment=decodeURIComponent(u.hash.slice(1));
          if(fragment&&!((await html(dest)).match(/\bid\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi)||[]).some(x=>attr(' '+x,'id')===fragment))throw Error('Ancla inexistente: '+fragment);
        }
      }catch(e){errors.push(rel+': '+raw+' — '+e.message);}
    }
  }catch(e){errors.push(rel+': '+e.message);}
}
if(errors.length){console.error(errors.join('\n'));throw Error(errors.length+' problemas en la vertical');}
console.log('Vertical validada:',paths.length,'páginas,',refs,'referencias internas,',figures,'imágenes con alt. Base:',base);
