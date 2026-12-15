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

test('All documented figures have SVG and editable draw.io files',()=>{
 const figures=[...md.matchAll(/!\[[^\]]*\]\(\/data-lens\/estado-del-arte\/figuras\/([^ )]+)\.svg\)/g)].map(m=>m[1]);
 assert.ok(figures.length>=17,'Missing documented figures');
 assert.equal(new Set(figures).size,figures.length,'Duplicate figure asset');
 for(const required of ['tidb-distribucion','tidb-flujo-analitico','arquitectura-tidb','tidb-replicas-selectivas','tidb-aws-zero-etl']) assert.ok(figures.includes(required),'Missing TiDB figure: '+required);
 const ids=[...md.matchAll(/!\[Figura (\d+)\./g)].map(m=>Number(m[1]));
 assert.deepEqual(ids,Array.from({length:figures.length},(_,i)=>i+1),'Figure numbering must be sequential');
 for(const f of figures){assert.match(readFileSync('public/estado-del-arte/figuras/'+f+'.svg','utf8'),/<svg /);assert.match(readFileSync('public/estado-del-arte/figuras/'+f+'.drawio','utf8'),/<mxGraphModel/);}
});
test('PDF uses the full document and the chapter layout does not use the prototype nav',()=>{
 assert.match(readFileSync('scripts/estado-arte-pdf.mjs','utf8'),/estado-del-arte\/completo\//);
 assert.doesNotMatch(readFileSync('src/components/ResearchLayout.astro','utf8'),/SiteHeader/);
 assert.match(readFileSync('src/pages/estado-del-arte/[capitulo].astro','utf8'),/getStaticPaths/);
});

test('Expanded foundations include explanations and explicit trade-offs',()=>{
 for(const topic of ['Cómo funcionan los principales modelos','Comparación de motores y tecnologías concretas','Índices, particiones, réplicas y respaldos','Plano de administración y plano de datos','Ejemplo de transformación de datos'])assert.ok(md.includes(topic),topic);
 for(const name of ['PostgreSQL','MySQL','MariaDB','Microsoft SQL Server','Oracle Database','IBM Db2','MongoDB','Apache Cassandra','ClickHouse','pgvector'])assert.ok(md.includes('**'+name+'**')||md.includes('**'+name+' /'));
 assert.match(md,/^46\. AWS\./m);
});

test('Data Lens design includes the six consolidated architecture figures',()=>{
 for(const n of ["f04-c4-contexto-v1.1","f05-c4-contenedores-v1.1","f06-c4-componentes-v1.1","f07-despliegue-aws-v1.1","f08-flujo-diagnostico-v1.0","f09-diseno-recomendador-v1.0"]) assert.ok(md.includes(n+'.svg'),n);
 assert.match(md,/Ventajas y limitaciones por modelo/);
 assert.doesNotMatch(md,/^\*\*Ventajas:\*\*/m);
 assert.match(md,/cliente MCP del backend/);
 assert.match(md,/no una certificación de la implementación final/);
});

test('Indicator derivation uses the report figures and a grounded calculation example',()=>{
 assert.match(md,/f02-embudo-indicadores-v1\.0\.svg/);
 assert.match(md,/cal-02-operacionalizacion-v1\.0\.svg/);
 assert.match(md,/20 \/ 100 × 100 = 20 %/);
 assert.match(md,/ListIngestionJobs/);assert.match(md,/ListObjectsV2/);
 assert.match(md,/retiró los dos enriquecimientos opcionales/);
});
