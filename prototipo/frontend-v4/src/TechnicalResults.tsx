import React from 'react';
import {fmt,label,isNum,type Unit,type Measurement,type Report} from './model.ts';
import {Glyph} from './ui.tsx';

type Entry=[string,unknown];
type DetailTable={title:string;columns:string[];rows:unknown[][]};
type Result={lead?:unknown;label:string;description:string;fields:Entry[];tables?:DetailTable[];note?:string};
const array=(v:unknown):any[]=>Array.isArray(v)?v:[];
const object=(v:unknown):Record<string,any>=>v&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,any>:{};
const count=(v:unknown)=>Array.isArray(v)?v.length:null;
const first=(...v:unknown[])=>v.find(x=>x!==null&&x!==undefined)??null;
const finiteCount=(v:unknown)=>isNum(v)&&Number.isInteger(v)&&v>=0?v:null;
const percent=(n:unknown,d:unknown)=>isNum(n)&&isNum(d)&&d>0&&n>=0&&n<=d?fmt(n/d*100)+'%':null;
const enumNames:Record<string,string>={customer_managed:'Gestionada por cliente',aws_managed:'Gestionada por AWS',aws_owned:'Propiedad de AWS',service_owned:'Gestionada por el servicio',managed:'Administrado',MANAGED:'Administrado',unknown:'Sin verificar',not_configured:'No configurado',full:'Completa',partial:'Parcial',none:'Ninguna',verified:'Verificada',configured:'Configurada',potential:'Potencial',unresolved:'Sin resolver',VECTOR:'Vectorial',S3_VECTORS:'S3 Vectors',OPENSEARCH_SERVERLESS:'OpenSearch Serverless',DELETE:'Eliminar',RETAIN:'Conservar',COMPLETE:'Completa',FAILED:'Fallida',STOPPED:'Detenida',IN_PROGRESS:'En curso'};
const display=(v:unknown):string=>v===null||v===undefined||v===''?'—':typeof v==='string'?enumNames[v]??v:typeof v==='boolean'?(v?'Sí':'No'):Array.isArray(v)?v.length?v.map(x=>typeof x==='object'?'Elemento registrado':display(x)).join(', '):'Ninguno observado':typeof v==='object'?'Configuración registrada':fmt(v);
const name=(report:Report,v:unknown)=>typeof v==='string'&&v?label(report,v):null;
const strategy=(v:unknown)=>typeof v==='string'?v:first(object(v).strategy,object(v).type,object(v).parsing_strategy,object(v).chunking_strategy,object(v).origin);
const model=(v:unknown)=>typeof v==='string'?v.split('/').pop():null;
const row=(...x:unknown[])=>x;
const getIndicator=(u:Unit,k:string)=>u.indicators?.find(i=>i.key===k)?.value??null;
const observed=(u:Unit,k:string,alt=k)=>first(u.facts[k],getIndicator(u,alt));
const reference=(u:Unit)=>u.facts.resource_ref??u.facts.source_ref??u.facts.kb_ref??u.facts.role_ref??u.facts.index_ref??(u.scope_refs.length===1?u.scope_refs[0]:null);
export function unitDescribesResource(m:Measurement,u:Unit,id:string):boolean{
 if(!id)return false;
 if(m.measurement_id==='CUM-02')return array(u.facts.locations).some(x=>x?.resource_ref===id);
 if(m.measurement_id==='VIS-04-M01')return u.facts.kb_ref===id||u.facts.source_ref===id;
 if(m.measurement_id==='CAL-08')return [u.facts.resource_ref,u.facts.kb_ref,u.facts.storage_ref,u.facts.index_ref].some(x=>x===id)||u.scope_refs.length===1&&u.scope_refs[0]===id;
 if(m.measurement_id==='SEG-07'&&Array.isArray(u.facts.event_coverage))return u.facts.event_coverage.some((x:any)=>x?.resource_ref===id);
 // A unit mentioning several resources is not automatically evidence about every resource.
 return reference(u)===id;
}
export function unitResult(m:Measurement,u:Unit,report:Report,resourceId:string):Result{
 const f=u.facts;
 if(u.status==='NOT_APPLICABLE'||u.status==='NOT_MEASURED')return {label:u.status==='NOT_APPLICABLE'?'No aplica':'Sin evidencia suficiente',description:'No se presentan valores estimados para esta unidad.',fields:[],note:'Consulta los motivos y limitaciones en la sección de evidencia.'};
 const field=(...entries:Entry[])=>entries;
 switch(m.measurement_id){
 case 'VIS-02-M01':{
  if(f.document_metadata){
   return {lead:first(f.documents_with_custom_metadata),label:'Objetos con metadatos propios',description:'Resultado de la muestra consultada.',fields:field(['Tamaño de muestra',f.sample_size],['Objetos consultados',f.queried_count],['Método de muestreo',f.sampling_method],['Origen',name(report,f.source_ref)]),note:'La muestra no representa necesariamente todo el origen documental.'};
  }
  const opts=array(f.optional_fields);
  return {lead:f.additional_present_count,label:'Campos adicionales observados',description:'Descripción y campos opcionales registrados.',fields:field(['Campos básicos',f.basic_fields],['Soporte de campos',typeof f.field_support==='string'?f.field_support:null]),tables:Array.isArray(f.optional_fields)?[{title:'Campos opcionales',columns:['Campo','Presencia','Valor observado'],rows:opts.map(x=>row(x.field??x.key,x.present,typeof x.value_preview==='string'?x.value_preview:null))}]:[],note:'Se comprueba la presencia de información descriptiva, no su exactitud.'};
 }
 case 'VIS-02-M02':{
  const d=finiteCount(f.eligible_pdf_count),n=finiteCount(f.matched_pdf_count),p=f.listing_complete===true&&f.filter_resolution==='resolved'?percent(n,d):null;
  return {lead:p,label:'PDF con metadata.json asociado',description:p===null?'Cobertura no calculable con la evidencia disponible.':'Coincidencia por nombre en el origen evaluado.',fields:field(['PDF elegibles',d],['Con archivo asociado',n],['Sin archivo asociado',f.unmatched_pdf_count],['JSON huérfanos',f.orphan_sidecar_count],['Listado completo',f.listing_complete],['Resolución de filtros',f.filter_resolution]),tables:Array.isArray(f.pairs_sample)?[{title:'Muestra de asociaciones',columns:['Documento','Archivo asociado'],rows:array(f.pairs_sample).slice(0,20).map(x=>row(first(x.pdf_key,x.pdf,x.document_key,x.source_key),first(x.sidecar_key,x.metadata_key,x.metadata_json))) }]:[],note:'La existencia del archivo no acredita su contenido ni su utilización.'};
 }
 case 'VIS-04-M01':{
  const e=object(f.embeddings);
  return {label:'Configuración de procesamiento',description:'Configuración observada para esta Knowledge Base y origen.',fields:field(['Tipo de Knowledge Base',f.kb_type],['Origen',name(report,f.source_ref)],['Tipo de origen',f.source_type],['Parsing',strategy(f.parsing)],['Chunking',strategy(f.chunking)],['Transformaciones',Array.isArray(f.transformations)?count(f.transformations):strategy(f.transformations)],['Formatos',f.formats],['Modelo de embeddings',first(model(e.model_arn),e.model_id,e.origin)],['Dimensiones',e.dimensions],['Tipo de datos',e.data_type]),note:'Un valor administrado por el servicio no equivale a una configuración explícitamente comprobada.'};
 }
 case 'VIS-05-M02':return {lead:count(f.logging_destinations),label:'Destinos de registro asociados',description:'Configuraciones y asociaciones observadas.',fields:field(['Alarmas asociadas',count(f.alarms)],['Asociación completa',f.association_complete]),tables:[...(Array.isArray(f.logging_destinations)?[{title:'Destinos de registro',columns:['Destino','Retención (días)'],rows:array(f.logging_destinations).map(x=>row(first(name(report,x.resource_ref),x.destination_arn,x.log_group_name,x.type),x.retention_days))}]:[]),...(Array.isArray(f.alarms)?[{title:'Alarmas',columns:['Nombre o métrica','Acciones activas'],rows:array(f.alarms).map(x=>row(first(x.alarm_name,x.name,x.metric,x.metric_name),x.actions_enabled))}]:[])],note:'La asociación no acredita la cobertura de todos los errores de ingesta.'};
 case 'CAL-02':{
  const age=isNum(f.hours_since_complete)&&f.hours_since_complete>=0?fmt(f.hours_since_complete/24)+' días':null;
  const job=object(f.latest_complete_job);
  return {lead:age,label:'Antigüedad desde la última ingesta completa',description:'Antigüedad referida al momento del diagnóstico.',fields:field(['Última ingesta completa',first(job.finished_at,job.updated_at,job.completed_at)],['Último cambio en origen',f.latest_source_change_at],['PDF elegibles',f.eligible_pdf_count],['Cambios posteriores',f.modified_after_finish_count],['Cambios durante la ingesta',f.modified_during_job_count],['Historial completo',f.history_complete],['Listado completo',f.listing_complete],['Filtros resueltos',f.filters_resolved]),note:'No demuestra la versión efectiva de cada documento en el índice.'};
 }
 case 'CAL-04':return {lead:f.indexed_count,label:'PDF indexados confirmados',description:'Mínimo confirmado según los estados consultados.',fields:field(['PDF elegibles',f.eligible_pdf_count],['Estados verificados',f.status_verified_count],['Estados desconocidos',f.status_unknown_count],['Sin correspondencia en Bedrock',f.unmatched_bedrock_count]),note:'Un estado desconocido no significa fallo ni documento no indexado.'};
 case 'CAL-07':{
  const jobs=array(f.jobs),n=first(f.job_count,getIndicator(u,'jobs_in_window'),count(f.jobs));
  const complete=first(f.complete_job_count,object(f.status_counts).COMPLETE,Array.isArray(f.jobs)?jobs.filter(x=>x.status==='COMPLETE').length:null);
  return {lead:n,label:'Ejecuciones observadas',description:'Historial dentro de la ventana evaluada.',fields:field(['Ventana (días)',f.window_days],['Completas',complete],['Ejecuciones comparables',f.comparable_jobs_count],['Documentos consultados',first(f.scanned_sum,f.documents_scanned)],['Documentos fallidos',first(f.failed_sum,f.documents_failed)],['Completas con errores documentales',f.complete_with_doc_errors],['Ejecuciones activas',f.active_count]),tables:Array.isArray(f.jobs)?[{title:'Ejecuciones registradas',columns:['Estado','Duración (s)','Documentos fallidos'],rows:jobs.slice(0,20).map(j=>row(j.status,j.duration_seconds,first(j.documents_failed,j.statistics?.numberOfDocumentsFailed)))}]:[],note:'Una ejecución completa puede contener errores documentales. Se muestran hasta 20 ejecuciones en la tabla.'};
 }
 case 'CAL-08':return {label:'Configuración del índice vectorial',description:'Información observable según la tecnología de almacenamiento.',fields:field(['Almacenamiento',first(f.storage_type,f.vector_store_type)],['Índice',name(report,f.index_ref)],['Dimensiones esperadas',f.expected_dimensions],['Dimensiones observadas',first(f.observed_dimensions,f.dimensions,f.configuration?.dimension)],['Tipo de datos esperado',f.expected_data_type],['Tipo de datos observado',first(f.observed_data_type,f.data_type)],['Compatibilidad',first(f.compatibility,f.configuration_status)],['Vectores',first(f.count,f.vector_count)],['Presencia',f.presence],['Visibilidad directa',f.direct_visibility]),note:'La falta de visibilidad directa no implica que el índice esté vacío.'};
 case 'SEG-01-06':return {label:'Cifrado en reposo',description:'Configuración y gestión de claves observadas.',fields:field(['Algoritmo',first(f.algorithm,f.encryption_algorithm)],['Ámbito de cifrado',f.encryption_scope],['Gestión de clave',f.key_management],['Clave asociada',name(report,f.key_ref)],['Rotación',first(f.rotation,f.key_details?.rotation_enabled)],['Estado de clave',first(f.key_details?.key_state,f.key_details?.state)],['Reglas configuradas',count(f.configured_rules)]),note:'El cifrado por defecto y el cifrado de objetos observados no son necesariamente iguales.'};
 case 'SEG-02':{
  const deny=observed(u,'explicit_deny_insecure_transport','explicit_transport_deny_observed');
  return {label:'Política de transporte',description:deny===true?'Se observó una denegación explícita del transporte inseguro.':deny===false?'No se observó una denegación explícita.':'No se pudo determinar la denegación explícita.',fields:field(['Política presente',f.policy_present],['Denegación explícita',deny],['Cobertura de bucket',f.bucket_scope_covered],['Cobertura de objetos',f.object_scope_covered],['Restricciones de versión TLS',typeof f.tls_version_restrictions==='object'?count(f.tls_version_restrictions):f.tls_version_restrictions],['Declaraciones observadas',count(f.secure_transport_deny_statements)]),note:'La política no acredita tráfico efectivo sin cifrar.'};
 }
 case 'SEG-03':{
  const b=object(f.public_access_block),combined=object(b.combined);
  const flags=Object.entries(combined).filter(([,v])=>typeof v==='boolean');
  return {label:'Configuración de exposición pública',description:'Bloqueos y políticas observados en este recurso.',fields:field(['Bloqueo público',typeof f.public_access_block==='boolean'?f.public_access_block:first(f.native_public_block,flags.length===4?flags.every(([,v])=>v===true):null)],['Política presente',f.policy_present],['Política pública',first(f.policy_is_public,f.policy_public)],['Propiedad de objetos',first(f.object_ownership,f.ownership)],['Principales externos',count(f.external_principals)]),tables:flags.length?[{title:'Bloqueos combinados observados',columns:['Control','Configurado'],rows:flags.map(([k,v])=>row(k,v))}]:[],note:'Una configuración observada no acredita acceso efectivo.'};
 }
 case 'SEG-04':return {lead:first(f.policy_count,count(f.policies)),label:'Políticas del rol',description:'Permisos registrados para la identidad evaluada.',fields:field(['Declaraciones con comodines',first(f.wildcard_statement_count,getIndicator(u,'wildcard_statement_count'))],['Rol compartido',f.shared_role],['Declaraciones de confianza',count(f.trust_statements)],['Funciones vinculadas',f.linked_functions]),tables:Array.isArray(f.policies)?[{title:'Políticas observadas',columns:['Política','Declaraciones'],rows:array(f.policies).map(p=>row(first(p.name,p.policy_name,p.policy_arn),count(p.statements)))}]:[],note:'Un comodín requiere interpretar acciones, recursos y condiciones; no equivale a incumplimiento.'};
 case 'SEG-07':{
  const coverage=array(f.event_coverage).filter(x=>x?.resource_ref===resourceId);
  const hasGrouped=Array.isArray(f.event_coverage);
  const state=(v:unknown)=>v===true?'Configurado':v===false?'No observado':'Sin verificar';
  const entries=[['Gestión','Lectura','management_read'],['Gestión','Escritura','management_write'],['Datos','Lectura','data_read'],['Datos','Escritura','data_write']];
  const normalize=(x:unknown)=>typeof x==='string'?x.toLowerCase().replace(/[^a-z]/g,''):'';
  const grouped=(cat:string,op:string)=>{
   const matches=coverage.filter(x=>{const c=normalize(x.event_category),o=normalize(x.operation_class);return (cat==='Gestión'?['management','gestion'].includes(c):['data','datos'].includes(c))&&(op==='Lectura'?['read','readonly','lectura'].includes(o):['write','writeonly','escritura'].includes(o))});
   if(!matches.length)return null;
   if(matches.some(x=>x.configured===true))return true;
   return matches.every(x=>x.configured===false)?false:null;
  };
  const direct=f.resource_ref===resourceId||(u.scope_refs.length===1&&u.scope_refs[0]===resourceId);
  const trailRefs=hasGrouped?coverage.flatMap(x=>array(x.active_trail_refs)).filter(x=>typeof x==='string'):array(first(f.trail_refs,f.trails)).map(x=>typeof x==='string'?x:first(x?.trail_ref,x?.trail_arn,x?.arn)).filter(x=>typeof x==='string');
  const uniqueTrails=[...new Set(trailRefs as string[])];
  const trailCount=hasGrouped?coverage.length&&coverage.every(x=>Array.isArray(x.active_trail_refs))?uniqueTrails.length:null:direct?count(first(f.trail_refs,f.trails)):null;
  return {label:'Cobertura de eventos del recurso',description:'Configuración de auditoría registrada al momento del diagnóstico.',fields:field(['Trails registrados para el recurso',trailCount],...(uniqueTrails.length&& (hasGrouped||direct)?[['Trails identificados',uniqueTrails.map(x=>label(report,x))] as Entry]:[])),tables:[{title:'Eventos de gestión y datos',columns:['Categoría','Operación','Cobertura observada'],rows:entries.map(([cat,op,k])=>row(cat,op,state(hasGrouped?grouped(cat,op):direct?observed(u,k):null)))}],note:'No observado indica que no se identificó la configuración en el alcance consultado. No acredita ausencia de registros ni incumplimiento.'};
 }
 case 'SEG-08':return {label:'Protección frente a malware',description:'Cobertura de los prefijos del origen evaluado.',fields:field(['Cobertura',first(f.prefix_coverage,f.coverage,getIndicator(u,'prefix_coverage'))],['Planes asociados',count(f.plans)],['Planes relevantes',f.relevant_plan_count],['Disponibilidad del servicio',f.service_availability],['Prefijos del origen',f.source_prefixes],['Motivo de cobertura',f.coverage_reason]),tables:Array.isArray(f.plans)?[{title:'Planes registrados',columns:['Estado','Prefijo'],rows:array(f.plans).map(p=>row(first(p.status,p.state),p.prefix))}]:[],note:'La cobertura no acredita ausencia de malware.'};
 case 'CUM-01':{
  const macie=object(f.macie),occ=object(macie.occurrences_by_data_type);
  return {label:'Clasificación declarada y sensibilidad',description:'Información declarada y hallazgos de Macie, separados.',fields:field(['Claves de clasificación',f.classification_tags],['Disponibilidad de Macie',macie.availability],['Consulta completa',macie.query_complete],['Hallazgos',macie.finding_count],['Documentos únicos',macie.unique_documents]),tables:Object.keys(occ).length?[{title:'Tipos de datos detectados',columns:['Tipo','Ocurrencias'],rows:Object.entries(occ).map(([k,v])=>row(k,v))}]:[],note:'Cero hallazgos no acredita ausencia de datos sensibles. No se presentan contenidos personales detectados.'};
 }
 case 'CUM-02':{
  const loc=array(f.locations).filter(x=>x?.resource_ref===resourceId);
  return {label:'Residencia y localización',description:'Localizaciones identificadas específicamente para este recurso.',fields:field(['Localizaciones registradas',loc.length]),tables:[{title:'Ubicaciones observadas',columns:['Rol','Región','País','Certeza'],rows:loc.map(x=>row(x.role,x.region,x.country,x.certainty))}],note:'Una localización configurada no acredita transferencia efectiva ni cumplimiento jurídico.'};
 }
 case 'CUM-06':{
  const lifecycle=object(f.s3_lifecycle);
  return {label:'Retención y ciclo de vida',description:'Configuraciones observadas en las capas del origen.',fields:field(['Reglas S3',count(lifecycle.rules)],['Versionado',lifecycle.versioning_status],['Object Lock',lifecycle.object_lock],['Eliminación en KB',f.kb_deletion_policy],['Respaldos',count(f.backup_retention)],['Registros',count(f.logs_retention)]),tables:[...(Array.isArray(lifecycle.rules)?[{title:'Reglas de ciclo de vida',columns:['Identificador','Estado','Expiración (días)'],rows:array(lifecycle.rules).map(r=>row(first(r.id,r.ID),first(r.status,r.Status),first(r.expiration?.days,r.Expiration?.Days)))}]:[]),...(Array.isArray(f.backup_retention)?[{title:'Retención de respaldos',columns:['Destino','Eliminación (días)'],rows:array(f.backup_retention).map(r=>row(name(report,r.resource_ref),r.delete_after_days))}]:[]),...(Array.isArray(f.logs_retention)?[{title:'Retención de registros',columns:['Destino','Retención (días)'],rows:array(f.logs_retention).map(r=>row(name(report,r.resource_ref),r.retention_days))}]:[])],note:'Los períodos de las distintas capas no se suman.'};
 }
 default:return {label:'Resultado de la unidad',description:'Consulta los datos originales en la evidencia técnica.',fields:[]};
 }
}
export function ContextualTechnicalResult({measurement,unit,report,resourceId}:{measurement:Measurement;unit:Unit;report:Report;resourceId:string}){
 const result=unitResult(measurement,unit,report,resourceId);
 return <div className="sheet-result-content">
  <div className="sheet-result-lead"><span className={'sheet-result-number '+(result.lead===undefined?'sheet-result-symbol':'')}>{result.lead===undefined?<Glyph name="file" size={25}/>:display(result.lead)}</span><div><h3>{result.label}</h3><p>{result.description}</p></div></div>
  {result.fields.length>0&&<div className="sheet-inline-fields">{result.fields.map(([k,v],i)=><div className="sheet-field" key={k+'-'+i}><span>{k}</span><b>{display(v)}</b></div>)}</div>}
  {result.tables?.map((t,i)=><div className="sheet-data-section" key={i}><h4>{t.title}</h4>{t.rows.length>0?<div className="sheet-table-scroll"><table className="sheet-data-table"><thead><tr>{t.columns.map((col,j)=><th key={j}>{col}</th>)}</tr></thead><tbody>{t.rows.map((r,j)=><tr key={j}>{r.map((v,k)=><td key={k}>{display(v)}</td>)}</tr>)}</tbody></table></div>:<p className="sheet-muted">Ningún elemento registrado.</p>}</div>)}
  {result.note&&<small className="sheet-muted">{result.note}</small>}
 </div>
}
