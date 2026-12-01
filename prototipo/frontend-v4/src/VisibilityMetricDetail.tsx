import React,{useEffect,useState} from 'react';
import {type Measurement,type Report,type Unit,type Recommendation,type Scan,fmt,isNum,STATES,TYPES,label} from './model.ts';
import {metricView,type Cell} from './metrics.ts';
import {ChoiceSelect,Glyph,pillarColors} from './ui.tsx';
import {remainingSummary,remainingTable,type EvidenceSummary,type SummaryCategory} from './RemainingMetricViews.ts';

type Category=SummaryCategory;
const colors={blue:'#285bd7',slate:'#a7b5ca',amber:'#d09a3c',unknown:'#64748b'};
const validCount=(v:unknown):v is number=>isNum(v)&&v>=0&&Number.isInteger(v);
const asCount=(v:unknown)=>validCount(v)?v:null;
const obj=(v:unknown):Record<string,any>=>v&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,any>:{};
const arr=(v:unknown):any[]=>Array.isArray(v)?v:[];
const refOf=(u:Unit):string=>u.facts.resource_ref??u.facts.source_ref??u.facts.kb_ref??u.scope_refs[0]??'';
const eligible=(u:Unit)=>u.status!=='NOT_APPLICABLE';
const readable=(u:Unit)=>eligible(u)&&u.status!=='NOT_MEASURED';
const countArray=(u:Unit,k:string)=>readable(u)&&Array.isArray(u.facts[k])?u.facts[k].length:null;
const textValue=(v:unknown):string|null=>typeof v==='string'&&v.length?v:null;
const configValue=(v:unknown,keys:string[]):string|null=>{
 if(typeof v==='string')return v==='unknown'?'No informado':v==='managed'?'Administrado':v;
 const data=obj(v);
 for(const k of keys){const x=textValue(data[k]);if(x)return x;}
 return data.origin==='managed'?'Administrado':data.origin==='unknown'?'No informado':null;
};
const modelName=(v:unknown)=>{const t=textValue(v);return t?t.split('/').pop()??t:null};
const knownSum=(units:Unit[],key:string)=>units.length&&units.every(u=>readable(u)&&validCount(u.facts[key]))?units.reduce((n,u)=>n+u.facts[key],0):null;
const distinctRefs=(units:Unit[],key:string)=>new Set(units.map(u=>textValue(u.facts[key])).filter(Boolean)).size;
type VisSummary=EvidenceSummary;
export function visibilitySummary(m:Measurement,report:Report):VisSummary{
 if(!m.measurement_id.startsWith('VIS-'))return remainingSummary(m,report);
 const v=metricView(m,report),units=m.units.filter(eligible);
 switch(m.measurement_id){
  case 'VIS-02-M01':{
   const descriptive=units.filter(u=>!u.facts.document_metadata);
   const verified=descriptive.filter(u=>readable(u)&&validCount(u.facts.additional_present_count));
   const yes=verified.filter(u=>u.facts.additional_present_count>0).length;
   const no=verified.length-yes;
   return {kind:'donut',heading:'Descripción de recursos',categories:[{name:'Con campos adicionales',value:yes,tone:'blue'},{name:'Solo campos básicos',value:no,tone:'slate'},{name:'Sin verificar',value:descriptive.length-verified.length,tone:'amber'}],denominator:descriptive.length,scope:fmt(descriptive.length)+' recursos considerados · '+fmt(verified.length)+' verificados',note:'Las muestras de metadatos de objetos se consultan aparte.'};
  }
  case 'VIS-02-M02':{
   const d=knownSum(units,'eligible_pdf_count'),yes=knownSum(units,'matched_pdf_count'),no=knownSum(units,'unmatched_pdf_count');
   const complete=units.length>0&&units.every(u=>readable(u)&&u.facts.listing_complete===true&&u.facts.filter_resolution==='resolved');
   return {kind:'donut',heading:'Archivos metadata.json',categories:[{name:'Con metadata.json',value:yes,tone:'blue'},{name:'Sin metadata.json',value:no,tone:'slate'}],denominator:complete?d:null,scope:fmt(d)+' PDF elegibles · '+fmt(units.length)+' orígenes considerados',note:d===0&&complete?'No hay PDF elegibles.':!complete?'No se acredita un listado completo con filtros resueltos.':'Se comprueba la existencia por nombre, no el contenido ni su uso.'};
  }
  case 'VIS-04-M01':return {kind:'counts',heading:'Configuración observada',categories:[{name:'Knowledge Bases consideradas',value:asCount(v.stats[0]?.value),tone:'blue'},{name:'Orígenes identificados',value:distinctRefs(units,'source_ref'),tone:'slate'}],scope:fmt(units.length)+' unidades de configuración',note:'Configuración declarada, no evidencia de uso efectivo.'};
  default:return {kind:'counts',heading:'Observabilidad de Knowledge Bases',categories:[{name:'Destinos de registro asociados',value:asCount(v.stats[0]?.value),tone:'blue'},{name:'Alarmas asociadas',value:asCount(v.stats[1]?.value),tone:'slate'}],scope:fmt(distinctRefs(units,'kb_ref'))+' Knowledge Bases identificadas',note:'Una asociación no acredita cobertura de errores de ingesta.'};
 }
}
export function VisibilitySummary({measurement,report,compact=false,selected='all',onSelect}:{measurement:Measurement;report:Report;compact?:boolean;selected?:string;onSelect?:(s:string)=>void}){
 const s=visibilitySummary(measurement,report);
 const d=s.denominator;
 const complete=s.kind==='donut'&&validCount(d)&&d>0&&s.categories.every(c=>validCount(c.value))&&s.categories.reduce((a,c)=>a+(validCount(c.value)?c.value:0),0)===d;
 const current=s.categories.find(c=>c.name===selected)??s.categories[0];
 const pct=(v:Cell)=>complete&&validCount(v)?fmt(Math.round(v/d!*1000)/10)+'%':'—';
 let offset=0;
 const arcs=complete?s.categories.map(c=>{const share=Number(c.value)/d!*100;const gap=s.categories.filter(x=>Number(x.value)>0).length>1?Math.min(.7,share*.12):0;const a={...c,length:share-gap,offset:offset+gap/2};offset+=share;return a}):[];
 return <div className={'tag-composition visibility-composition '+(compact?'tag-composition-detail':'tag-composition-preview')+(s.kind==='counts'?' vis-counts':'')+(!measurement.measurement_id.startsWith('VIS-')?' extended-composition':'')}>
  <div className="tag-composition-body">
   {s.kind==='donut'&&<div className="tag-composition-chart"><svg viewBox="0 0 160 160" role="img" aria-label={complete?s.categories.map(c=>c.name+': '+fmt(c.value)).join(', '):'Distribución no calculable'}>
    <circle cx="80" cy="80" r="63" stroke="#e6edf4" strokeWidth="17" fill="none"/>
    {arcs.filter(a=>Number(a.value)>0).map(a=><circle key={a.name} cx="80" cy="80" r="63" pathLength="100" stroke={colors[a.tone]} strokeWidth="17" fill="none" strokeDasharray={a.length+' 100'} strokeDashoffset={-a.offset} transform="rotate(-90 80 80)" opacity={selected==='all'||selected===a.name||!s.categories.some(c=>c.name===selected)?1:.22}/>)}
    <text x="80" y="78" textAnchor="middle" fill="#243b53" fontSize="29" fontWeight="700">{pct(current?.value??null)}</text>
    <text x="80" y="94" textAnchor="middle" fill="#526980" fontSize="10">{complete?'Del total':d===0?'Sin elementos':'No calculable'}</text>
    {complete&&current&&<text x="80" y="108" textAnchor="middle" fill="#526980" fontSize="9">{fmt(current.value)} de {fmt(d)}</text>}
   </svg></div>}
   <div className="tag-composition-categories">{s.categories.map(c=>{
    const contents=<><strong className="tag-composition-number">{fmt(c.value)}</strong><span className="tag-composition-copy"><b>{c.name}</b><small>{s.kind==='donut'?(complete?pct(c.value)+' del total':c.value===null?'Sin evidencia':'Conteo observado'):c.value===null?'Sin evidencia':typeof c.value==='string'?'Valor observado':'Conteo observado'}</small></span></>;
    return onSelect&&s.kind==='donut'?<button type="button" className={'tag-composition-category '+c.tone+(selected===c.name?' active':'')} key={c.name} aria-pressed={selected===c.name} onClick={()=>onSelect(selected===c.name?'all':c.name)}>{contents}</button>:<div className={'tag-composition-category '+c.tone} key={c.name}>{contents}</div>;
   })}</div>
  </div>
  <div className="tag-composition-scope">{s.scope}</div>
  {s.kind==='donut'&&!complete&&<small className="tag-composition-note">{s.note??'Distribución no calculable.'}</small>}
 </div>
}
type VisRow={unit:Unit;ref:string;name:string;type:string;region:string;cells:Cell[];categories:string[]};
function visibilityRows(m:Measurement,report:Report):{heading:string;columns:string[];rows:VisRow[]}{
 if(!m.measurement_id.startsWith('VIS-'))return remainingTable(m,report);
 const make=(u:Unit,cells:Cell[],categories:string[]=[],ref=refOf(u)):VisRow=>{const r=report.resources.find(x=>x.resource_id===ref);return {unit:u,ref,name:label(report,ref),type:TYPES[r?.type??'']??r?.type??'No identificado',region:r?.region??'Región no informada',cells,categories}};
 const units=m.units;
 switch(m.measurement_id){
  case 'VIS-02-M01':return {heading:'Recursos evaluados',columns:['Campos adicionales','Metadatos observados'],rows:units.filter(u=>!u.facts.document_metadata).map(u=>{
   const n=readable(u)?asCount(u.facts.additional_present_count):null;
   const fields=readable(u)?arr(u.facts.optional_fields).filter(x=>x?.present===true).map(x=>textValue(x.field??x.key)).filter(Boolean):[];
   return make(u,[n,fields.length?fields.join(', '):null],[!eligible(u)?'No aplica':n===null?'Sin verificar':n>0?'Con campos adicionales':'Solo campos básicos']);
  })};
  case 'VIS-02-M02':return {heading:'Orígenes documentales',columns:['PDF elegibles','Con metadata.json','Sin metadata.json','JSON huérfanos'],rows:units.map(u=>{
   const c=(k:string)=>readable(u)?asCount(u.facts[k]):null;
   const yes=c('matched_pdf_count'),no=c('unmatched_pdf_count');
   return make(u,[c('eligible_pdf_count'),yes,no,c('orphan_sidecar_count')],[...(yes!==null&&yes>0?['Con metadata.json']:[]),...(no!==null&&no>0?['Sin metadata.json']:[]),...(!eligible(u)?['No aplica']:yes===null||no===null?['Sin verificar']:[])]);
  })};
  case 'VIS-04-M01':return {heading:'Configuración por Knowledge Base y origen',columns:['Origen','Tipo de KB','Parsing','Chunking','Embeddings','Dimensiones'],rows:units.map(u=>{
   const f=u.facts,e=obj(f.embeddings);
   return make(u,readable(u)?[textValue(f.source_ref)?label(report,f.source_ref):null,textValue(f.kb_type),configValue(f.parsing,['strategy','type','parsing_strategy']),configValue(f.chunking,['strategy','type','chunking_strategy']),modelName(e.model_arn)??configValue(e,['model_id']),asCount(e.dimensions)]:[null,null,null,null,null,null],[],textValue(f.kb_ref)??refOf(u));
  })};
  default:return {heading:'Knowledge Bases evaluadas',columns:['Destinos de registro','Alarmas asociadas'],rows:units.map(u=>make(u,[countArray(u,'logging_destinations'),countArray(u,'alarms')],[],textValue(u.facts.kb_ref)??refOf(u)))};
 }
}
type DetailProps={measurement:Measurement;report:Report;title:string;question:string;recommendations:Recommendation[];aiStatus:Scan['aiStatus'];onBack:()=>void;onOpenUnit:(m:Measurement,u:Unit,ref?:string)=>void;onOpenRecommendation:(r:Recommendation)=>void;recommendationContent?:React.ReactNode};
export function VisibilityMetricDetail({measurement:m,report,title,question,onBack,onOpenUnit,recommendations,recommendationContent}:DetailProps){
 const table=visibilityRows(m,report),summary=visibilitySummary(m,report);
 const [query,setQuery]=useState(''),[category,setCategory]=useState('all'),[type,setType]=useState('all'),[state,setState]=useState('all'),[page,setPage]=useState(0);
 useEffect(()=>setPage(0),[query,category,type,state]);
 const filtered=table.rows.filter(r=>(category==='all'||r.categories.includes(category))&&(type==='all'||r.type===type)&&(state==='all'||r.unit.status===state)&&[r.name,r.type,r.region,...r.cells.map(fmt)].join(' ').toLocaleLowerCase('es').includes(query.toLocaleLowerCase('es')));
 const categories=[...new Set([...summary.categories.filter(()=>summary.kind==='donut').map(x=>x.name),...table.rows.flatMap(r=>r.categories)])];
 const types=[...new Set(table.rows.map(r=>r.type))];
 const states=[...new Set(table.rows.map(r=>r.unit.status))];
 const pages=Math.max(1,Math.ceil(filtered.length/8)),p=Math.min(page,pages-1);
 const unavailable=m.status==='NOT_MEASURED'||m.status==='NOT_APPLICABLE';
 const samples=m.measurement_id==='VIS-02-M01'?m.units.filter(u=>u.facts.document_metadata):[];
 const pillar=m.measurement_id.startsWith('VIS-')?1:m.measurement_id.startsWith('CAL-')?2:m.measurement_id.startsWith('SEG-')?3:4;
 const pillarName=['Responsabilidad','Visibilidad','Calidad','Seguridad','Cumplimiento y privacidad'][pillar];
 const icon=pillar===1?(m.measurement_id==='VIS-04-M01'?'layers':m.measurement_id==='VIS-05-M02'?'quality':'file'):pillar===2?'quality':pillar===3?'shield':'privacy';
 return <section className={'responsibility-detail visibility-detail standard-metric-detail pillar-detail-'+pillar} style={{'--pillar':pillarColors[pillar],'--metric-accent':pillarColors[pillar]} as React.CSSProperties}>
  <nav className="detail-breadcrumb"><button className="link" onClick={onBack}><Glyph name="back" size={14}/> Diagnóstico · {pillarName}</button><span>/</span><b>{title}</b></nav>
  <header className="responsibility-hero"><div className="responsibility-title"><span className="responsibility-icon"><Glyph name={icon} size={22}/></span><div><span className="eyebrow">{m.measurement_id} · {pillarName.toLocaleUpperCase('es')}</span><h1>{title}</h1><p>{question}</p></div></div><span className={'status '+m.status}><i/>{STATES[m.status]}</span></header>
  <section className="metric-recommendations-section tag-recommendations-top"><div className="detail-section-heading"><div><h2>Recomendaciones</h2><p>Acciones asociadas a esta medición.</p></div>{recommendations.some(r=>r.origin==='ai')&&<span className="ai-marker"><Glyph name="spark" size={14}/> IA</span>}</div>{recommendationContent}</section>
  {!unavailable&&<section className="tag-distribution-section compact-tag-distribution"><div className="compact-tag-heading"><h2>{summary.heading}</h2><p>{summary.kind==='donut'?(['VIS-02-M02','CAL-04'].includes(m.measurement_id)?'Filtra orígenes con elementos de la categoría.':'Selecciona una categoría para filtrar los recursos.'):summary.note}</p>{category!=='all'&&<button className="link" onClick={()=>setCategory('all')}>Mostrar todos</button>}</div><VisibilitySummary measurement={m} report={report} compact selected={category} onSelect={setCategory}/></section>}
  {unavailable&&<section className="panel detail-unavailable"><h2>{m.status==='NOT_APPLICABLE'?'No aplica al alcance':'Evidencia no disponible'}</h2><p>{m.reason_codes?.join(' · ')||'No se dispone de evidencia suficiente para esta medición.'}</p>{m.limitations?.map((x,i)=><small key={i}>{x}</small>)}</section>}
  <section className="tag-resource-section">
   <div className="detail-section-heading resource-heading"><div><h2>{table.heading} <span className="tag-table-count">({filtered.length})</span></h2><p>{filtered.length} de {table.rows.length} unidades · selecciona el nombre para consultar su evidencia.</p></div></div>
   <div className="tag-table-tools vis-table-tools">
    <label className="search tag-search"><Glyph name="search" size={15}/><input aria-label="Buscar recursos" placeholder="Buscar recurso o configuración…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    {categories.length>0&&<div className="tag-filter"><span className="tag-filter-caption">Categoría</span><ChoiceSelect label="Categoría" value={category} onChange={setCategory} options={[{value:'all',label:'Todas las categorías'},...categories.map(x=>({value:x,label:x}))]}/></div>}
    <div className="tag-filter"><span className="tag-filter-caption">Tipo de recurso</span><ChoiceSelect label="Tipo de recurso" value={type} onChange={setType} options={[{value:'all',label:'Todos los tipos'},...types.map(x=>({value:x,label:x}))]}/></div>
    <div className="tag-filter"><span className="tag-filter-caption">Verificación</span><ChoiceSelect label="Verificación" value={state} onChange={setState} options={[{value:'all',label:'Todos los estados'},...states.map(x=>({value:x,label:STATES[x]}))]}/></div>
   </div>
   <div className="tag-table-scroll"><table className="tag-table vis-evidence-table"><thead><tr><th>Recurso</th><th>Tipo</th>{table.columns.map(x=><th key={x}>{x}</th>)}<th>Verificación</th><th aria-label="Abrir detalle"/></tr></thead><tbody>{filtered.slice(p*8,(p+1)*8).map((r,i)=><tr key={r.unit.unit_id+'-'+i} onClick={()=>onOpenUnit(m,r.unit,r.ref)}>
    <td><button className="tag-resource-name" onClick={e=>{e.stopPropagation();onOpenUnit(m,r.unit,r.ref)}}><span className="tag-resource-icon"><Glyph name={r.type==='Knowledge Base'?'database':r.type.includes('Bucket')?'folder':'file'}/></span><span><b>{r.name}</b><small>{r.region}</small></span></button></td><td><span className="tag-resource-type">{r.type}</span></td>
    {r.cells.map((c,j)=><td key={j} className={typeof c==='number'?'vis-numeric':''}>{c===null||c===undefined?<span className="vis-unknown">—</span>:fmt(c)}</td>)}
    <td><span className={'tag-check-state '+(r.unit.status==='MEASURED'?'verified':r.unit.status==='PARTIALLY_MEASURED'?'partial':r.unit.status==='NOT_APPLICABLE'?'not-applicable':'not-measured')}>{STATES[r.unit.status]}</span></td>
    <td><button className="icon-button" aria-label={'Abrir '+r.name} onClick={e=>{e.stopPropagation();onOpenUnit(m,r.unit,r.ref)}}><Glyph name="arrow" size={15}/></button></td>
   </tr>)}</tbody></table></div>
   {!filtered.length&&<div className="metric-rec-empty">No hay unidades que coincidan con los filtros.</div>}
   <div className="tag-pagination"><span>{filtered.length?'Mostrando '+(p*8+1)+'–'+Math.min((p+1)*8,filtered.length)+' de '+filtered.length:'0 resultados'}</span><div><button className="secondary compact" disabled={p===0} onClick={()=>setPage(p-1)}>Anterior</button><span>Página {p+1} de {pages}</span><button className="secondary compact" disabled={p>=pages-1} onClick={()=>setPage(p+1)}>Siguiente</button></div></div>
   <small className="vis-table-note">— = información no disponible. {summary.note}</small>
  </section>
  {m.measurement_id==='CAL-07'&&m.units.some(u=>readable(u)&&Array.isArray(u.facts.jobs)&&u.facts.jobs.length>0)&&<section className="tag-resource-section"><div className="resource-heading"><h2>Historial de ejecuciones observado</h2><p>Estados registrados en las unidades consultadas.</p></div><div className="tag-table-scroll"><table className="tag-table"><thead><tr><th>Origen</th><th>Ejecución</th><th>Estado</th><th>Duración (s)</th><th>Documentos consultados</th><th>Fallidos</th></tr></thead><tbody>{m.units.filter(readable).flatMap(u=>arr(u.facts.jobs).slice(0,20).map((j,i)=><tr key={u.unit_id+'-'+i}><td><button className="link" onClick={()=>onOpenUnit(m,u,refOf(u))}>{label(report,refOf(u))}</button></td><td>{fmt(j.ingestion_job_id??j.job_id??null)}</td><td>{fmt(j.status)}</td><td>{fmt(j.duration_seconds)}</td><td>{fmt(j.documents_scanned??j.statistics?.numberOfDocumentsScanned)}</td><td>{fmt(j.documents_failed??j.statistics?.numberOfDocumentsFailed)}</td></tr>))}</tbody></table></div><small className="vis-table-note">Hasta 20 ejecuciones por unidad; el detalle de evidencia conserva los datos originales.</small></section>}
  {samples.length>0&&<section className="tag-resource-section"><div className="resource-heading"><h2>Muestras de metadatos de objetos</h2><p>Observaciones separadas de las descripciones de recursos.</p></div><div className="tag-table-scroll"><table className="tag-table"><thead><tr><th>Origen</th><th>Muestra</th><th>Consultados</th><th>Con metadatos propios</th><th>Verificación</th></tr></thead><tbody>{samples.map(u=><tr key={u.unit_id}><td><button className="link" onClick={()=>onOpenUnit(m,u,refOf(u))}>{label(report,refOf(u))}</button></td><td>{fmt(u.facts.sample_size)}</td><td>{fmt(u.facts.queried_count)}</td><td>{fmt(u.facts.documents_with_custom_metadata)}</td><td>{STATES[u.status]}</td></tr>)}</tbody></table></div></section>}
 </section>
}
