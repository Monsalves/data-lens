import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
const source=await readFile('src/content/estado-del-arte.md','utf8');
const body=source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/,'');
const ids=["fundamentos","cloud","servicios-aws","ingenieria-datos","datos-ia","gobernanza","marcos","soluciones","data-lens","tidb","referencias"];
const blocks=body.split(/(?=^## )/m);
const intro=blocks.shift().trim();
if(blocks.length!==ids.length) throw new Error('Cantidad inesperada de capítulos: '+blocks.length);
const dir='src/content/estado-arte-capitulos';
await rm(dir,{recursive:true,force:true});await mkdir(dir,{recursive:true});
await mkdir('src/data',{recursive:true});
const entries=[{slug:'inicio',title:'Introducción',text:intro}];
await writeFile(dir+'/inicio.md','---\ntitle: Introducción\nslug: inicio\n---\n'+intro+'\n');
for(const [i,block] of blocks.entries()){
 const [heading,...rest]=block.trim().split('\n');
 const title=heading.slice(3);const slug=ids[i];
 entries.push({slug,title,text:rest.join('\n').replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1')});
 await writeFile(dir+'/'+slug+'.md','---\ntitle: '+JSON.stringify(title)+'\nslug: '+slug+'\n---\n'+rest.join('\n').trim()+'\n');
}
await writeFile('src/data/estado-arte-search.json',JSON.stringify(entries)+'\n');
