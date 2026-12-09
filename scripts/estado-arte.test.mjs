import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const md=readFileSync('src/content/estado-del-arte.md','utf8');
test('State of the art covers all nine sections, appendix and references',()=>{
  for(let n=1;n<=9;n++) assert.match(md,new RegExp('^## '+n+'\\. ','m'));
  assert.match(md,/^## Anexo A\./m);assert.match(md,/^## Referencias/m);
  assert.match(md,/18 mediciones/);
  const icons=[...md.matchAll(/\/data-lens\/estado-del-arte\/icons\/([^ )]+)\.svg/g)].map(m=>m[1]);
  assert.ok(icons.length>=25);
  const script=readFileSync('scripts/estado-arte-assets.mjs','utf8');
  for(const icon of icons) assert.ok(script.includes(icon),'Missing icon mapping: '+icon);
});

test('All six figures have SVG and editable draw.io files',()=>{
 const figures=[...md.matchAll(/!\[[^\]]*\]\(\/data-lens\/estado-del-arte\/figuras\/([^ )]+)\.svg\)/g)].map(m=>m[1]);
 assert.equal(figures.length,6);
 for(const f of figures){assert.match(readFileSync('public/estado-del-arte/figuras/'+f+'.svg','utf8'),/<svg /);assert.match(readFileSync('public/estado-del-arte/figuras/'+f+'.drawio','utf8'),/<mxGraphModel/);}
});
test('PDF uses the full document and the chapter layout does not use the prototype nav',()=>{
 assert.match(readFileSync('scripts/estado-arte-pdf.mjs','utf8'),/estado-del-arte\/completo\//);
 assert.doesNotMatch(readFileSync('src/components/ResearchLayout.astro','utf8'),/SiteHeader/);
 assert.match(readFileSync('src/pages/estado-del-arte/[capitulo].astro','utf8'),/getStaticPaths/);
});
