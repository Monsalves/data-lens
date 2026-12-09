import { createServer } from 'node:http';
import { readFile, mkdir, stat } from 'node:fs/promises';
import { resolve, extname, sep, join } from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
const base = '/data-lens/';
const root = resolve('dist');
const pdf = join(root,'descargas','Estado_del_arte_Data_Lens.pdf');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
let chrome = process.env.CHROME_BIN;
for(const candidate of ['google-chrome','google-chrome-stable','chromium','chromium-browser']){
  if(chrome) break;
  try{ chrome=execFileSync('which',[candidate],{encoding:'utf8'}).trim(); }catch{}
}
if(!chrome){
  if(process.env.CI) throw new Error('Chromium/Chrome is required to generate the complete PDF in CI');
  console.warn('Chrome not installed; use Print / save as PDF in the browser for local preview.');
  process.exit(0);
}
await mkdir(join(root,'descargas'),{recursive:true});
const server=createServer(async(req,res)=>{
  try {
    const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(!path.startsWith(base)){res.writeHead(404).end();return;}
    let file=resolve(root,path.slice(base.length));
    if(file!==root&&!file.startsWith(root+sep)){res.writeHead(403).end();return;}
    if((await stat(file)).isDirectory()) file=join(file,'index.html');
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(await readFile(file));
  }catch{res.writeHead(404).end();}
});
await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok);});
try{
  const url='http://127.0.0.1:'+server.address().port+base+'estado-del-arte/completo/';
  await new Promise((ok,fail)=>{
    const child=spawn(chrome,['--headless','--no-sandbox','--disable-dev-shm-usage','--no-pdf-header-footer','--print-to-pdf='+pdf,'--virtual-time-budget=3000',url],{stdio:'inherit'});
    const timer=setTimeout(()=>{child.kill('SIGKILL');fail(new Error('PDF rendering timed out'));},60000);
    child.once('error',e=>{clearTimeout(timer);fail(e);});
    child.once('exit',code=>{clearTimeout(timer);code===0?ok():fail(new Error('Chrome exited '+code));});
  });
  const bytes=await readFile(pdf);
  if(bytes.subarray(0,5).toString()!=='%PDF-'||bytes.length<20000) throw new Error('PDF missing or invalid');
  console.log('Complete state-of-the-art PDF generated:',bytes.length,'bytes');
}finally{await new Promise(ok=>server.close(ok));}
