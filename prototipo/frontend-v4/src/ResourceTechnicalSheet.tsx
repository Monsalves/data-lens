import React from 'react';
import {CATALOG,PILLARS,STATES,TYPES,fmt,label,type Measurement,type Unit,type Report,type Recommendation,type Scan} from './model.ts';
import {Glyph,pillarColors} from './ui.tsx';
import {ContextualTechnicalResult,unitDescribesResource,unitResult} from './TechnicalResults.tsx';

type Props={report:Report;resourceId:string;context?:{measurement:Measurement;unit:Unit};preferredMeasurement?:string;showResourceResults?:boolean;recommendations:Recommendation[];aiStatus:Scan['aiStatus']};
const resourceService:Record<string,string>={knowledge_base:'Amazon Bedrock',agent:'Amazon Bedrock',runtime:'Amazon Bedrock AgentCore',gateway:'Amazon Bedrock AgentCore',s3_bucket:'Amazon S3',vector_bucket:'Amazon S3 Vectors',aoss_collection:'Amazon OpenSearch Serverless',kms_key:'AWS KMS',iam_role:'AWS IAM',trail:'AWS CloudTrail',log_group:'Amazon CloudWatch Logs',backup_vault:'AWS Backup'};
const iconFor=(type?:string)=>type==='knowledge_base'?'database':type?.includes('bucket')?'folder':type==='iam_role'?'shield':type==='agent'||type==='runtime'?'bot':type==='vector_index'||type==='aoss_collection'?'layers':'file';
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
export function ResourceTechnicalSheet({report,resourceId,context:initialContext,preferredMeasurement,showResourceResults=false,recommendations,aiStatus}:Props){
 const resource=report.resources.find(r=>r.resource_id===resourceId);
 const type=resource?.type??'',service=knownText(resource?.service)??resourceService[type]??null;
 const candidates=report.measurements.flatMap(measurement=>measurement.units.filter(unit=>unitDescribesResource(measurement,unit,resourceId)).map(unit=>({measurement,unit})));
 const roleIds=showResourceResults?Array.from(new Set(report.relationships.filter(e=>['verified','configured'].includes(e.certainty)&&e.from_resource_id===resourceId&&e.to_resource_id&&report.resources.some(r=>r.resource_id===e.to_resource_id&&r.type==='iam_role')).map(e=>e.to_resource_id!))):[];
 const roleMeasurement=report.measurements.find(m=>m.measurement_id==='SEG-04');
 const roleResults=roleIds.map(id=>({id,resource:report.resources.find(r=>r.resource_id===id),units:roleMeasurement?.units.filter(u=>unitDescribesResource(roleMeasurement,u,id))??[]}));
 const roleEvidenceRefs=roleResults.flatMap(r=>[...(r.resource?.evidence_refs??[]),...r.units.flatMap(u=>u.evidence_refs??[])]);
 const contexts=initialContext?[initialContext]:candidates;
 const preferred=preferredMeasurement?candidates.filter(x=>x.measurement.measurement_id===preferredMeasurement):[];
 const context=initialContext??(preferred.length===1?preferred[0]:undefined);
 const cat=context?CATALOG.find(c=>c[0]===context.measurement.measurement_id):undefined;
 const color=cat?pillarColors[cat[1]]:'#64788e';
 const evidenceRefs=new Set([...roleEvidenceRefs,...(resource?.evidence_refs??[]),...(context?.unit.evidence_refs??(showResourceResults?candidates:preferred).flatMap(x=>x.unit.evidence_refs??[]))]);
 const evidence=report.evidence.filter(e=>typeof e.evidence_id==='string'&&evidenceRefs.has(e.evidence_id));
 const recs=recommendations.filter(r=>{
  const explicit=r.resource_refs.includes(resourceId);
  const unit=r.resource_refs.length===0&&(context?[context]:contexts).some(x=>r.measurement_refs.includes(x.measurement.measurement_id)&&r.unit_refs.includes(x.unit.unit_id)&&x.unit.scope_refs.length===1&&x.unit.scope_refs[0]===resourceId);
  return Boolean(explicit||unit)&&(!context||r.measurement_refs.includes(context.measurement.measurement_id));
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

  </div>{resource?.arn&&<div className="sheet-arn"><SummaryField name="ARN" value={resource.arn}/></div>}</section>
  {!context&&preferred.length>1&&<section className="sheet-context"><div className="sheet-section-heading"><h3>Localización del recurso</h3><small>CUM-02</small></div>{preferred.map(x=><div key={x.unit.unit_id} className="sheet-result"><ContextualTechnicalResult measurement={x.measurement} unit={x.unit} report={report} resourceId={resourceId}/></div>)}</section>}
  {context&&<section className="sheet-context"><div className="sheet-section-heading"><h3>Resultado de evaluación del recurso</h3><small>{context.measurement.measurement_id}</small></div><div className="sheet-result">
   <div className="sheet-result-header"><div><Glyph name={context.measurement.measurement_id==='RES-01-M01'?'tag':cat?.[1]===2?'quality':cat?.[1]===3?'shield':cat?.[1]===4?'privacy':'file'} size={19}/><b>{contextTitle}</b></div><span className={'status '+context.unit.status}><i/>{STATES[context.unit.status]}</span></div>
   {context.measurement.measurement_id==='RES-01-M01'?<TagResult unit={context.unit}/>:<ContextualTechnicalResult measurement={context.measurement} unit={context.unit} report={report} resourceId={resourceId}/>}
  </div></section>}
  {showResourceResults&&roleResults.length>0&&<section className="sheet-section sheet-identity-access">
   <div className="sheet-section-heading"><h3><Glyph name="shield" size={17}/> Identidad y acceso</h3><small>{roleResults.length} {roleResults.length===1?'rol asociado':'roles asociados'}</small></div>
   {roleResults.map(role=><div key={role.id} className="sheet-role-card">
    <div className="sheet-role-heading"><span className="sheet-role-icon"><Glyph name="shield" size={21}/></span><div><small>Rol IAM asociado</small><b>{label(report,role.id)}</b>{role.resource?.arn&&<small className="sheet-role-arn">{role.resource.arn}</small>}</div></div>
    {role.units.length>0&&roleMeasurement?role.units.map(u=>{
     const known=u.status==='MEASURED'||u.status==='PARTIALLY_MEASURED';
     const result=known?unitResult(roleMeasurement,u,report,role.id):null;
     const wildcard=result?.fields.find(([k])=>k==='Declaraciones con comodines')?.[1];
     const notes=[...new Set([...(u.reason_codes??[]),...(u.limitations??[])])];
     return <div key={u.unit_id} className="sheet-role-result">
      <div className="sheet-role-status"><small>Evaluación del rol · SEG-04</small><span className={'status '+u.status}><i/>{STATES[u.status]}</span></div>
      <div className="sheet-field-grid"><SummaryField name="Políticas identificadas" value={result?.lead}/><SummaryField name="Declaraciones con comodines" value={wildcard}/><SummaryField name="Rol compartido" value={known?u.facts.shared_role:null}/></div>
      <details className="sheet-individual-result"><summary><span className="sheet-individual-copy"><b>Permisos y evidencia del rol</b><small>{notes.length?notes.length+' observaciones registradas':'Consultar configuración observada'}</small></span><Glyph name="chevron" size={14}/></summary>
       <ContextualTechnicalResult measurement={roleMeasurement} unit={u} report={report} resourceId={role.id}/>
       {notes.length>0&&<div className="sheet-unit-notes"><b>Observaciones y limitaciones del rol</b>{notes.map((n,j)=><p key={j}>{n}</p>)}</div>}
       <div className="sheet-unit-original"><EvidenceDisclosure title="Evidencia original del rol" data={u.facts}/></div>
      </details>
     </div>
    }):<p className="sheet-muted">Rol asociado identificado, sin evaluación individual de permisos disponible.</p>}
    {recommendations.filter(r=>r.resource_refs.includes(role.id)||(!r.resource_refs.length&&r.measurement_refs.includes('SEG-04')&&role.units.some(u=>u.scope_refs.length===1&&u.scope_refs[0]===role.id&&r.unit_refs.includes(u.unit_id)))).map(r=><div className="sheet-role-recommendation" key={r.id}><small className={'priority '+r.priority}>Recomendación del rol · {({high:'Alta',medium:'Media',low:'Baja'})[r.priority]} · {r.origin==='ai'?'IA':'Ilustrativa'}</small><b>{r.action}</b><small>{r.finding}</small><small>{r.reason}</small></div>)}
   </div>)}
   <small className="sheet-muted">Los resultados corresponden al rol asociado, no a una prueba de acceso efectivo del recurso.</small>
  </section>}
  {showResourceResults&&!initialContext&&<section className="sheet-section sheet-resource-results">
   <div className="sheet-section-heading"><h3>Resultados individuales</h3><small>{new Set(candidates.map(x=>x.measurement.measurement_id)).size} mediciones</small></div>
   <p className="sheet-muted">Evidencia atribuible a este recurso. Los estados indican disponibilidad de información, no cumplimiento.</p>
   {!candidates.length?<div className="sheet-empty">No hay mediciones individuales identificadas para este recurso.</div>:PILLARS.map((pillar,i)=>{
    const items=candidates.filter(x=>CATALOG.find(c=>c[0]===x.measurement.measurement_id)?.[1]===i);
    if(!items.length)return null;
    return <div className="sheet-pillar-results" key={pillar} style={{'--sheet-accent':pillarColors[i]} as React.CSSProperties}>
     <h4><span/>{pillar}</h4>
     {items.map(({measurement,unit})=>{
      const cat=CATALOG.find(c=>c[0]===measurement.measurement_id);
      const isTag=measurement.measurement_id==='RES-01-M01';
      const available=unit.status!=='NOT_MEASURED'&&unit.status!=='NOT_APPLICABLE';
      const result=isTag?null:unitResult(measurement,unit,report,resourceId);
      const lead=isTag?(available&&unit.facts.tags_read===true?countValue(unit.facts.custom_tag_count):null):result?.lead;
      const notes=[...new Set([...(unit.reason_codes??[]),...(unit.limitations??[])])];
      return <details className="sheet-individual-result" key={measurement.measurement_id+'-'+unit.unit_id}>
       <summary><span className="sheet-individual-copy"><b>{cat?.[2]??measurement.title}</b><small>{isTag?(lead===null?'Etiquetado no verificable':fmt(lead)+' etiquetas personalizadas'):result?.label??'Resultado observado'}{!isTag&&lead!==undefined&&lead!==null?' · '+fmt(lead):''}</small>{notes.length>0&&<small className="sheet-individual-observations">{notes.length} {notes.length===1?'observación registrada':'observaciones registradas'}</small>}</span><span className={'status '+unit.status}><i/>{STATES[unit.status]}</span><Glyph name="chevron" size={14}/></summary>
       {isTag?<TagResult unit={unit}/>:<ContextualTechnicalResult measurement={measurement} unit={unit} report={report} resourceId={resourceId}/>}
       {notes.length>0&&<div className="sheet-unit-notes"><b>Observaciones y limitaciones de la unidad</b>{notes.map((n,j)=><p key={j}>{n}</p>)}</div>}
       <div className="sheet-unit-original"><EvidenceDisclosure title="Evidencia original de esta unidad" data={unit.facts}/>{Boolean(unit.indicators?.length)&&<EvidenceDisclosure title="Indicadores originales" data={unit.indicators}/>}</div>
      </details>
     })}
    </div>
   })}
  </section>}
  <section className="sheet-section"><h3>Recomendaciones del recurso</h3>
   {recs.length?<div className="sheet-recs">{recs.map(r=><div key={r.id} className="sheet-rec sheet-rec-static"><span className="sheet-rec-icon"><Glyph name={r.origin==='ai'?'spark':'info'} size={19}/></span><span><small className={'priority '+r.priority}>{({high:'Alta',medium:'Media',low:'Baja'})[r.priority]} · {r.origin==='ai'?'IA':'Ilustrativa'}</small><b>{r.action}</b><small>{r.finding}</small><small className="sheet-rec-reason">{r.reason}</small></span></div>)}</div>:<div className="sheet-empty">{aiStatus==='disabled'?'No se activó la generación de recomendaciones.':aiStatus==='pending'?'Generación de recomendaciones pendiente.':aiStatus==='error'?'No se completó la generación de recomendaciones.':'No hay recomendaciones específicas registradas para este recurso y contexto.'}</div>}
  </section>
  <details className="sheet-evidence"><summary><Glyph name="file" size={18}/><b>Evidencia técnica y limitaciones</b><Glyph name="chevron" size={15}/></summary><div className="sheet-evidence-body">
   {context&&<><h4>Motivos y limitaciones de la unidad</h4><p>{context.unit.reason_codes?.join(' · ')||'Sin motivos adicionales registrados.'}</p><p>{context.unit.limitations?.join(' · ')||'Sin limitaciones adicionales registradas.'}</p><EvidenceDisclosure title="Datos originales de la unidad" data={context.unit.facts}/>{Boolean(context.unit.indicators?.length)&&<EvidenceDisclosure title="Indicadores originales" data={context.unit.indicators}/>}</>}
   {resource?.attributes&&<EvidenceDisclosure title="Atributos registrados del recurso" data={resource.attributes}/>}
   <h4>Consultas de evidencia</h4>{evidence.length?evidence.map((e,i)=><EvidenceDisclosure key={e.evidence_id??i} title={[e.service,e.operation,e.outcome].filter(Boolean).join(' · ')||String(e.evidence_id)} data={e}/>):<p>No hay evidencia individual incluida en esta fotografía.</p>}
   {report.limitations.length>0&&<><h4>Limitaciones del diagnóstico</h4>{report.limitations.map((l,i)=><p key={i}>{l}</p>)}</>}
  </div></details>
 </article>
}
