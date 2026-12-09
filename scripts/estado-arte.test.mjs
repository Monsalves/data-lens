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
