import {type Measurement,type Report,type Unit,fmt,isNum,label,TYPES} from './model.ts';
import {metricView,type Cell,type Row} from './metrics.ts';

export type SummaryCategory={name:string;value:Cell;tone:'blue'|'slate'|'amber'|'unknown'};
export type EvidenceSummary={categories:SummaryCategory[];denominator?:number|null;scope:string;heading:string;kind:'donut'|'counts';note?:string};
export type EvidenceRow={unit:Unit;ref:string;name:string;type:string;region:string;cells:Cell[];categories:string[]};
export type EvidenceTable={heading:string;columns:string[];rows:EvidenceRow[]};
const known=(v:unknown):v is number=>isNum(v)&&v>=0&&Number.isInteger(v);
const count=(v:unknown):number|null=>known(v)?v:null;
const scalar=(v:unknown):Cell=>typeof v==='string'||typeof v==='boolean'||isNum(v)?v:null;
const applicable=(u:Unit)=>u.status!=='NOT_APPLICABLE';
const readable=(u:Unit)=>applicable(u)&&u.status!=='NOT_MEASURED';
const observed=(u:Unit,k:string,indicator=k)=>readable(u)?u.facts[k]??u.indicators?.find(i=>i.key===indicator)?.value??null:null;
const sum=(u:Unit[],k:string):number|null=>u.length>0&&u.every(x=>readable(x)&&known(x.facts[k]))?u.reduce((a,x)=>a+x.facts[k],0):null;
const array=(v:unknown):any[]=>Array.isArray(v)?v:[];
const unique=(v:string[])=>[...new Set(v.filter(Boolean))];
const refOf=(u:Unit)=>String(u.facts.resource_ref??u.facts.source_ref??u.facts.kb_ref??u.facts.role_ref??u.facts.index_ref??u.scope_refs[0]??'');
const encryptionEligible=(u:Unit)=>applicable(u)&&(u.facts.encryption_scope==='storage'||(u.facts.encryption_scope===undefined&&(u.facts.key_management!==undefined||u.facts.algorithm!==undefined)));
const keyCategory=(u:Unit)=>!applicable(u)?'No aplica':!readable(u)?'Sin verificar':u.facts.key_management==='customer_managed'?'Gestión cliente':['service_owned','aws_managed','aws_owned'].includes(u.facts.key_management)?'Gestión AWS / servicio':'Sin verificar';
const transportCategory=(u:Unit)=>{if(!applicable(u))return 'No aplica';const v=observed(u,'explicit_deny_insecure_transport','explicit_transport_deny_observed');return v===true?'Denegación observada':v===false?'Sin denegación observada':'Sin verificar'};
const malwareCategory=(u:Unit)=>{if(!applicable(u))return 'No aplica';const v=readable(u)?u.facts.prefix_coverage??u.facts.coverage??u.indicators?.find(i=>i.key==='prefix_coverage')?.value:null;return v==='full'?'Completa':v==='partial'?'Parcial':v==='none'?'Ninguna':'Sin verificar'};
const categoryFor=(id:string,u:Unit)=>id==='SEG-01-06'?keyCategory(u):id==='SEG-02'?transportCategory(u):malwareCategory(u);
const friendly=(v:Cell):Cell=>typeof v==='string'?({'customer_managed':'Gestionada por cliente','service_owned':'Gestionada por servicio','aws_managed':'Gestionada por AWS','aws_owned':'Propiedad de AWS','full':'Completa','partial':'Parcial','none':'Ninguna','unknown':'Sin verificar','verified':'Verificada','configured':'Configurada','potential':'Potencial','unresolved':'Sin resolver','not_configured':'No configurado','MANAGED':'Administrado','S3_VECTORS':'S3 Vectors','VECTOR':'Vectorial'} as Record<string,string>)[v]??v:v;
const headings:Record<string,string>={
 'CAL-02':'Frescura al momento del diagnóstico','CAL-04':'Cobertura de indexación','CAL-07':'Ejecuciones y errores','CAL-08':'Estado del almacenamiento vectorial',
 'SEG-01-06':'Gestión de claves de cifrado','SEG-02':'Política de transporte','SEG-03':'Configuración de exposición pública','SEG-04':'Identidades y políticas','SEG-07':'Auditoría observada','SEG-08':'Cobertura de protección',
 'CUM-01':'Clasificación y detección','CUM-02':'Localizaciones identificadas','CUM-06':'Configuración de retención'
};
const tableTitles:Record<string,string>={
 'CAL-02':'Orígenes evaluados','CAL-04':'Cobertura por origen','CAL-07':'Ingestas por origen','CAL-08':'Almacenamientos vectoriales',
 'SEG-01-06':'Recursos y cifrado','SEG-02':'Políticas por recurso','SEG-03':'Configuración de acceso público','SEG-04':'Roles y políticas evaluados','SEG-07':'Cobertura de eventos por recurso','SEG-08':'Protección por origen',
 'CUM-01':'Clasificación y hallazgos por recurso','CUM-02':'Localizaciones de recursos','CUM-06':'Retención por origen'
};
export function remainingSummary(m:Measurement,report:Report):EvidenceSummary{
 const id=m.measurement_id,v=metricView(m,report),units=m.units.filter(applicable);
 const scope=fmt(units.length)+' unidades consideradas';
 const result=(categories:SummaryCategory[],denominator?:number|null):EvidenceSummary=>({kind:denominator!==undefined?'donut':'counts',categories,denominator,scope,heading:headings[id]??'Resultados observados',note:v.note});
 const c=(name:string,value:Cell,tone:SummaryCategory['tone']='blue'):SummaryCategory=>({name,value,tone});
 if(id==='CAL-04'){
  const d=sum(units,'eligible_pdf_count'),i=sum(units,'indexed_count'),verified=sum(units,'status_verified_count'),unknown=sum(units,'status_unknown_count');
  return {...result([c('Indexados confirmados',i),c('Otros estados verificados',verified!==null&&i!==null&&verified>=i?verified-i:null,'slate'),c('Sin verificar',unknown,'amber')],d),scope:fmt(d)+' PDF elegibles · '+fmt(verified)+' estados verificados',note:d===0?'No hay PDF elegibles.':v.note};
 }
 if(['SEG-01-06','SEG-02','SEG-08'].includes(id)){
  const relevant=id==='SEG-01-06'?units.filter(encryptionEligible):units;
  const labels=id==='SEG-01-06'?['Gestión cliente','Gestión AWS / servicio','Sin verificar']:id==='SEG-02'?['Denegación observada','Sin denegación observada','Sin verificar']:['Completa','Parcial','Ninguna','Sin verificar'];
  const tones:SummaryCategory['tone'][]=id==='SEG-08'?['blue','amber','slate','unknown']:['blue','slate','amber'];
  return {...result(labels.map((name,i)=>c(name,relevant.filter(u=>categoryFor(id,u)===name).length,tones[i])),relevant.length),scope:fmt(relevant.length)+(id==='SEG-08'?' orígenes considerados':' unidades de recurso consideradas')};
 }
 if(id==='CAL-08'){
  const observedTypes=unique(units.filter(readable).map(u=>String(u.facts.storage_type??u.facts.vector_store_type??'')));
  return {...result([c('Unidades consideradas',units.length),c('Tecnologías identificadas',observedTypes.length,'slate')]),scope:observedTypes.length?observedTypes.map(x=>fmt(friendly(x))).join(' · '):'Tecnología no informada'};
 }
 if(id==='SEG-03'){
  const rows=v.rows.filter(r=>applicable(r.unit));
  return result([c('Recursos considerados',rows.length),c('Bloqueo público observado',rows.filter(r=>readable(r.unit)&&r.cells[0]===true).length,'slate'),c('Bloqueo sin verificar',rows.filter(r=>!readable(r.unit)||typeof r.cells[0]!=='boolean').length,'amber')]);
 }
 if(id==='CUM-02'){
  const regions=unique(v.rows.filter(r=>readable(r.unit)&&typeof r.cells[1]==='string').map(r=>String(r.cells[1])));
  return {...result([c('Regiones identificadas',regions.length),c('Localizaciones observadas',v.rows.filter(r=>readable(r.unit)&&typeof r.cells[1]==='string').length,'slate')]),scope:regions.length?regions.slice(0,4).join(' · ')+(regions.length>4?' · +'+(regions.length-4):''):'Regiones no informadas'};
 }
 if(id==='CUM-06'){
  return result([c('Orígenes considerados',units.length),c('Orígenes con reglas S3',units.filter(u=>readable(u)&&Array.isArray(u.facts.s3_lifecycle?.rules)&&u.facts.s3_lifecycle.rules.length>0).length,'slate'),c('Reglas S3 sin verificar',units.filter(u=>!readable(u)||!Array.isArray(u.facts.s3_lifecycle?.rules)).length,'amber')]);
 }
 return result(v.stats.map((s,i)=>c(s.label,s.value==='No calculable'?null:scalar(s.value),i===0?'blue':i===1?'slate':'amber')));
}
export function remainingTable(m:Measurement,report:Report):EvidenceTable{
 const id=m.measurement_id,v=metricView(m,report);
 const make=(r:Row,extra?:Cell[]):EvidenceRow=>{
  const ref=r.ref??refOf(r.unit),resource=report.resources.find(x=>x.resource_id===ref);
  const u=r.unit;
  const cells=(extra??r.cells).map(c=>readable(u)?friendly(scalar(c)):null);
  let categories:string[]=[];
  if(['SEG-01-06','SEG-02','SEG-08'].includes(id))categories=[id==='SEG-01-06'&&!encryptionEligible(u)?'Fuera de distribución':categoryFor(id,u)];
  if(id==='CAL-04'&&readable(u)){
   const f=u.facts,i=count(f.indexed_count),verified=count(f.status_verified_count),unknown=count(f.status_unknown_count);
   categories=[...(i!==null&&i>0?['Indexados confirmados']:[]),...(i!==null&&verified!==null&&verified>i?['Otros estados verificados']:[]),...(unknown===null||unknown>0||i===null||verified===null?['Sin verificar']:[])];
  }else if(id==='CAL-04')categories=[applicable(u)?'Sin verificar':'No aplica'];
  return {unit:u,ref,name:r.name,type:TYPES[resource?.type??'']??resource?.type??'No identificado',region:resource?.region??'Región no informada',cells,categories};
 };
 let columns=v.columns,rows=v.rows.map(r=>make(r));
 if(id==='CAL-04'){
  columns=['PDF elegibles','Indexados confirmados','Estados verificados','Sin verificar'];
  rows=v.rows.map(r=>make(r,[scalar(r.unit.facts.eligible_pdf_count),scalar(r.unit.facts.indexed_count),scalar(r.unit.facts.status_verified_count),scalar(r.unit.facts.status_unknown_count)]));
 }
 if(id==='CAL-08'){
  columns=['Almacenamiento','Dimensiones esperadas','Dimensiones observadas','Vectores','Configuración'];
  rows=v.rows.map(r=>make(r,[r.cells[0],scalar(r.unit.facts.expected_dimensions),r.cells[1],r.cells[2],r.cells[3]]));
 }
 if(id==='SEG-02')rows=v.rows.map(r=>make(r,[r.cells[0]===true?'Observada':r.cells[0]===false?'No observada':null]));
 if(id==='SEG-07')rows=v.rows.map(r=>make(r,r.cells.map(c=>c===true?'Configurado':c===false?'No observado':c)));
 if(id==='SEG-08')rows=v.rows.map(r=>make(r,[scalar(r.cells[0]),r.cells[1]]));
 if(id==='CUM-02'){
  columns=['Rol','Región','País','Certeza'];
  rows=v.rows.map(r=>{
   const l=array(r.unit.facts.locations).find(x=>x.resource_ref===r.ref&&x.role===r.cells[0]&&x.region===r.cells[1]);
   return make(r,[r.cells[0],r.cells[1],scalar(l?.country),r.cells[2]]);
  });
 }
 return {heading:tableTitles[id]??'Recursos evaluados',columns,rows};
}
