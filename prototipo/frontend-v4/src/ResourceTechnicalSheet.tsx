import React,{useState} from 'react';
import {CATALOG,STATES,TYPES,fmt,label,type Measurement,type Unit,type Report,type Recommendation,type Scan} from './model.ts';
import {Glyph,pillarColors,ChoiceSelect} from './ui.tsx';
import {ContextualTechnicalResult,unitDescribesResource} from './TechnicalResults.tsx';

type Props={report:Report;resourceId:string;context?:{measurement:Measurement;unit:Unit};preferredMeasurement?:string;recommendations:Recommendation[];aiStatus:Scan['aiStatus'];onOpenRelated:(id:string)=>void;onOpenRecommendation:(r:Recommendation)=>void};
const resourceService:Record<string,string>={knowledge_base:'Amazon Bedrock',agent:'Amazon Bedrock',runtime:'Amazon Bedrock AgentCore',gateway:'Amazon Bedrock AgentCore',s3_bucket:'Amazon S3',vector_bucket:'Amazon S3 Vectors',aoss_collection:'Amazon OpenSearch Serverless',kms_key:'AWS KMS',iam_role:'AWS IAM',trail:'AWS CloudTrail',log_group:'Amazon CloudWatch Logs',backup_vault:'AWS Backup'};
const iconFor=(type?:string)=>type==='knowledge_base'?'database':type?.includes('bucket')?'folder':type==='iam_role'?'shield':type==='agent'||type==='runtime'?'bot':type==='vector_index'||type==='aoss_collection'?'layers':'file';
const relationLabels:Record<string,string>={has_data_source:'Origen de datos',reads_from_bucket:'Origen documental',uses_role:'Rol asociado',uses_vector_storage:'Almacenamiento vectorial',contains_index:'Índice vectorial',encrypted_by:'Clave de cifrado',delivers_logs_to:'Destino de registros',backup_destination:'Destino de respaldo',uses_kb:'Knowledge Base asociada'};
const certaintyLabels:Record<string,string>={verified:'Verificada',configured:'Configurada',potential:'Potencial',unresolved:'Sin resolver'};
const knownText=(v:unknown)=>typeof v==='string'&&v.trim()?v:null;
const countValue=(v:unknown)=>typeof v==='number'&&Number.isInteger(v)&&v>=0?v:null;
function SummaryField({name,value}:{name:string;value:unknown}){return <div className="sheet-field"><span>{name}</span><b>{value===null||value===undefined||value===''?'No informado':fmt(value)}</b></div>}
function EvidenceDisclosure({title,data}:{title:string;data:unknown}){return <details className="sheet-raw"><summary>{title}</summary><pre>{JSON.stringify(data,null,2)}</pre></details>}
function TagResult({unit}:{unit:Unit}){
 const f=unit.facts,applicable=unit.status!=='NOT_APPLICABLE',read=applicable&&unit.status!=='NOT_MEASURED'&&f.tags_read===true;
 const count=read?countValue(f.custom_tag_count):null;
 const keys=read&&Array.isArray(f.custom_tag_keys)?[...new Set(f.custom_tag_keys.filter((k:unknown):k is string=>typeof k==='string'&&k.length>0))]:[];
 const awsKeys=read&&Array.isArray(f.aws_generated_tag_keys)?[...new Set(f.aws_generated_tag_keys.filter((k:unknown):k is string=>typeof k==='string'&&k.length>0))]:null;
 return <div className="sheet-result-content">
  <div className="sheet-result-lead"><span className="sheet-result-number">{fmt(count)}</span><div><h3>Etiquetas personalizadas</h3><p>{!applicable?'No aplica a este recurso.':!read?'No se pudo verificar el etiquetado.':count===null?'Lectura registrada, cantidad no informada.':count===0?'No se observaron etiquetas personalizadas.':'Lectura de etiquetas registrada.'}</p></div></div>
  <div className="sheet-inline-fields"><SummaryField name="Lectura de etiquetas" value={!applicable?'No aplica':read?'Realizada':'No verificada'}/>{knownText(f.tag_support)&&<SummaryField name="Soporte de etiquetas" value={f.tag_support}/>}</div>
  {keys.length>0?<div className="sheet-tag-list"><h4>Claves observadas</h4><div className="sheet-tag-chips">{keys.map(k=><span key={k}>{k}</span>)}</div>{count!==null&&count>keys.length&&<small>{count-keys.length} claves adicionales sin nombre informado.</small>}</div>:read&&count!==0?<p className="sheet-muted">No se informaron nombres de claves.</p>:null}
  {awsKeys!==null&&awsKeys.length>0&&<div className="sheet-tag-list"><h4>Etiquetas generadas por AWS</h4><div className="sheet-tag-chips neutral">{awsKeys.map(k=><span key={k}>{k}</span>)}</div></div>}
  <small className="sheet-muted">Las etiquetas registradas no acreditan por sí solas la identidad del responsable. Se muestran las claves disponibles en el diagnóstico, no valores supuestos.</small>
 </div>
}
export function ResourceTechnicalSheet({report,resourceId,context:initialContext,preferredMeasurement,recommendations,aiStatus,onOpenRelated,onOpenRecommendation}:Props){
 const resource=report.resources.find(r=>r.resource_id===resourceId);
 const type=resource?.type??'',service=knownText(resource?.service)??resourceService[type]??null;
 const candidates=report.measurements.flatMap(measurement=>measurement.units.filter(unit=>unitDescribesResource(measurement,unit,resourceId)).map(unit=>({measurement,unit})));
 const contextKey=(x:{measurement:Measurement;unit:Unit})=>x.measurement.measurement_id+'::'+x.unit.unit_id;
 const contexts=initialContext?[initialContext,...candidates.filter(x=>contextKey(x)!==contextKey(initialContext))]:candidates;
 const [selected,setSelected]=useState(()=>initialContext?contextKey(initialContext):preferredMeasurement&&contexts.filter(x=>x.measurement.measurement_id===preferredMeasurement).length===1?contextKey(contexts.find(x=>x.measurement.measurement_id===preferredMeasurement)!):'general');
 const context=contexts.find(x=>contextKey(x)===selected);
 const cat=context?CATALOG.find(c=>c[0]===context.measurement.measurement_id):undefined;
 const color=cat?pillarColors[cat[1]]:'#64788e';
 const edges=report.relationships.filter(e=>e.from_resource_id===resourceId||e.to_resource_id===resourceId);
 const related=edges.flatMap(e=>{const id=e.from_resource_id===resourceId?e.to_resource_id:e.from_resource_id;return id&&id!==resourceId?[{edge:e,id,resource:report.resources.find(r=>r.resource_id===id)}]:[]});
 const directlyLinked=related.filter(x=>['verified','configured'].includes(x.edge.certainty)&&x.resource?.type==='knowledge_base');
 const evidenceRefs=new Set([...(resource?.evidence_refs??[]),...(context?.unit.evidence_refs??[])]);
 const evidence=report.evidence.filter(e=>typeof e.evidence_id==='string'&&evidenceRefs.has(e.evidence_id));
 const recs=recommendations.filter(r=>{
  const explicit=r.resource_refs.includes(resourceId);
  const unit=r.resource_refs.length===0&&(context?[context]:contexts).some(x=>r.measurement_refs.includes(x.measurement.measurement_id)&&r.unit_refs.includes(x.unit.unit_id)&&x.unit.scope_refs.length===1&&x.unit.scope_refs[0]===resourceId);
  return Boolean(explicit||unit)&&(!context||r.measurement_refs.includes(context.measurement.measurement_id)||r.unit_refs.includes(context.unit.unit_id));
 }).sort((a,b)=>['high','medium','low'].indexOf(a.priority)-['high','medium','low'].indexOf(b.priority));
 const contextTitle=cat?.[2]??context?.measurement.title;
 return <article className="technical-sheet" style={{'--sheet-accent':color} as React.CSSProperties}>
  <header className="sheet-identity">
   <span className={'sheet-resource-icon '+(type==='s3_bucket'?'s3-icon':'')}><Glyph name={iconFor(type)} size={28}/></span>
   <div><span className="sheet-overline">Ficha técnica del recurso</span><h2>{label(report,resourceId)}</h2><p>{[service,TYPES[type]??(type||'Tipo no informado')].filter(Boolean).join(' · ')}</p><small><Glyph name="globe" size={14}/> {resource?.region??'Región no informada'}</small></div>
  </header>
  <section className="sheet-general"><h3>Información general</h3><div className="sheet-field-grid">
   <SummaryField name="Servicio" value={service}/><SummaryField name="Tipo de recurso" value={TYPES[type]??(type||null)}/>
   <SummaryField name="Región" value={resource?.region}/><SummaryField name="Identificador" value={resourceId||null}/>
   {directlyLinked.length>0&&<div className="sheet-field sheet-wide-field"><span>Knowledge Bases relacionadas</span>{[...new Set(directlyLinked.map(r=>r.id))].map(id=><button className="link" key={id} onClick={()=>onOpenRelated(id)}>{label(report,id)}</button>)}</div>}
  </div>{resource?.arn&&<div className="sheet-arn"><SummaryField name="ARN" value={resource.arn}/></div>}</section>
  {contexts.length>0&&<div className="sheet-context-selector"><label>Contexto de evaluación</label><ChoiceSelect label="Contexto de evaluación" value={selected} onChange={setSelected} options={[{value:'general',label:'Información general'},...contexts.map(x=>({value:contextKey(x),label:(CATALOG.find(c=>c[0]===x.measurement.measurement_id)?.[2]??x.measurement.title)+(contexts.filter(y=>y.measurement.measurement_id===x.measurement.measurement_id).length>1?' · '+(x.unit.facts.source_ref?label(report,x.unit.facts.source_ref):x.unit.unit_id):''),group:x.measurement.pillar}))]}/></div>}
  {context&&<section className="sheet-context"><div className="sheet-section-heading"><h3>Resultado de evaluación</h3><small>{context.measurement.measurement_id}</small></div><div className="sheet-result">
   <div className="sheet-result-header"><div><Glyph name={context.measurement.measurement_id==='RES-01-M01'?'tag':cat?.[1]===2?'quality':cat?.[1]===3?'shield':cat?.[1]===4?'privacy':'file'} size={19}/><b>{contextTitle}</b></div><span className={'status '+context.unit.status}><i/>{STATES[context.unit.status]}</span></div>
   {context.measurement.measurement_id==='RES-01-M01'?<TagResult unit={context.unit}/>:<ContextualTechnicalResult measurement={context.measurement} unit={context.unit} report={report} resourceId={resourceId}/>}
  </div></section>}
  <section className="sheet-section"><div className="sheet-section-heading"><h3>Recursos relacionados</h3><small>{related.length} relaciones</small></div>
   {related.length?<div className="sheet-relations">{related.map(({edge,id,resource:r})=><button key={edge.relationship_id} className="sheet-related-row" onClick={()=>onOpenRelated(id)} disabled={!r}><span className="sheet-related-icon"><Glyph name={iconFor(r?.type)} size={18}/></span><span className="sheet-related-copy"><b>{label(report,id)}</b><small>{relationLabels[edge.relation_type]??edge.relation_type.replaceAll('_',' ')} · {edge.from_resource_id===resourceId?'Saliente':'Entrante'}</small></span><span className="sheet-certainty">{certaintyLabels[edge.certainty]??edge.certainty}</span><Glyph name="arrow" size={15}/></button>)}</div>:<div className="sheet-empty">No hay relaciones directas registradas en el alcance actual.</div>}
  </section>
  <section className="sheet-section"><h3>Recomendaciones del recurso</h3>
   {recs.length?<div className="sheet-recs">{recs.map(r=><button key={r.id} className="sheet-rec" onClick={()=>onOpenRecommendation(r)}><span className="sheet-rec-icon"><Glyph name={r.origin==='ai'?'spark':'info'} size={19}/></span><span><small className={'priority '+r.priority}>{({high:'Alta',medium:'Media',low:'Baja'})[r.priority]} · {r.origin==='ai'?'IA':'Ilustrativa'}</small><b>{r.action}</b><small>{r.finding}</small></span><Glyph name="arrow" size={15}/></button>)}</div>:<div className="sheet-empty">{aiStatus==='disabled'?'No se activó la generación de recomendaciones.':aiStatus==='pending'?'Generación de recomendaciones pendiente.':aiStatus==='error'?'No se completó la generación de recomendaciones.':'No hay recomendaciones específicas registradas para este recurso y contexto.'}</div>}
  </section>
  <details className="sheet-evidence"><summary><Glyph name="file" size={18}/><b>Evidencia técnica y limitaciones</b><Glyph name="chevron" size={15}/></summary><div className="sheet-evidence-body">
   {context&&<><h4>Motivos y limitaciones de la unidad</h4><p>{context.unit.reason_codes?.join(' · ')||'Sin motivos adicionales registrados.'}</p><p>{context.unit.limitations?.join(' · ')||'Sin limitaciones adicionales registradas.'}</p><EvidenceDisclosure title="Datos originales de la unidad" data={context.unit.facts}/>{Boolean(context.unit.indicators?.length)&&<EvidenceDisclosure title="Indicadores originales" data={context.unit.indicators}/>}</>}
   {resource?.attributes&&<EvidenceDisclosure title="Atributos registrados del recurso" data={resource.attributes}/>}
   <h4>Consultas de evidencia</h4>{evidence.length?evidence.map((e,i)=><EvidenceDisclosure key={e.evidence_id??i} title={[e.service,e.operation,e.outcome].filter(Boolean).join(' · ')||String(e.evidence_id)} data={e}/>):<p>No hay evidencia individual incluida en esta fotografía.</p>}
   {report.limitations.length>0&&<><h4>Limitaciones del diagnóstico</h4>{report.limitations.map((l,i)=><p key={i}>{l}</p>)}</>}
  </div></details>
 </article>
}
