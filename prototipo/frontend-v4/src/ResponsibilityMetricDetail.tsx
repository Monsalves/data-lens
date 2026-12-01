import React,{useEffect,useMemo,useState} from 'react';
import {type Measurement,type Report,type Recommendation,type Unit,type Scan,STATES,TYPES,fmt} from './model.ts';
import {metricView} from './metrics.ts';
import {MetricGlyph} from './MetricPreview.tsx';
import {ChoiceSelect,Glyph,type Choice} from './ui.tsx';

type Props={
 measurement:Measurement;
 report:Report;
 recommendations:Recommendation[];
 aiStatus:Scan['aiStatus'];
 onBack:()=>void;
 onOpenUnit:(m:Measurement,u:Unit,ref?:string)=>void;
 onOpenRecommendation:(r:Recommendation)=>void;
};

const categoryIcon:Record<string,string>={'Con etiquetas':'layers','Sin etiquetas':'info','Sin verificar':'info','No aplica':'info'};
const categoryLabel:Record<string,string>={'Con etiquetas':'Con etiquetas','Sin etiquetas':'Sin etiquetas','Sin verificar':'No verificado','No aplica':'No aplica'};

function RecommendationList({items,aiStatus,onOpen}:{items:Recommendation[];aiStatus:Scan['aiStatus'];onOpen:(r:Recommendation)=>void}){
 const ordered=[...items].sort((a,b)=>['high','medium','low'].indexOf(a.priority)-['high','medium','low'].indexOf(b.priority));
 if(!ordered.length)return <div className="metric-rec-empty">{aiStatus==='disabled'?'La generación de recomendaciones mediante IA no se activó en este diagnóstico.':aiStatus==='pending'?'La generación de recomendaciones está pendiente.':aiStatus==='error'?'No fue posible completar la generación de recomendaciones.':'No hay recomendaciones asociadas a esta medición.'}</div>;
 return <div className="rec-list">{ordered.map(r=><button className="rec-row" key={r.id} onClick={()=>onOpen(r)}><span className="spark"><Glyph name="spark"/></span><span><span className={'priority '+r.priority}>{({high:'Alta',medium:'Media',low:'Baja'})[r.priority]} · {r.origin==='ai'?'IA':'Referencia'}</span><b>{r.action}</b><small>{r.finding}</small></span><Glyph name="arrow" size={16}/></button>)}</div>;
}

export function ResponsibilityMetricDetail({measurement,report,recommendations,aiStatus,onBack,onOpenUnit,onOpenRecommendation}:Props){
 const view=metricView(measurement,report);
 const [query,setQuery]=useState('');
 const [tagFilter,setTagFilter]=useState('all');
 const [typeFilter,setTypeFilter]=useState('all');
 const [page,setPage]=useState(0);
 const pageSize=8;
 const resources=useMemo(()=>new Map<string,Report['resources'][number]>(report.resources.map(r=>[r.resource_id,r] as const)),[report.resources]);
 const categories=useMemo(()=>['Con etiquetas','Sin etiquetas','Sin verificar','No aplica'].filter(c=>view.rows.some(r=>r.category===c)),[view.rows]);
 const filterOptions:Choice[]=[{value:'all',label:'Todos',icon:'layers'},...categories.map(c=>({value:c,label:categoryLabel[c]??c,icon:categoryIcon[c]??'layers'}))];
 const resourceTypes=useMemo(()=>[...new Set(view.rows.map(row=>resources.get(row.ref??'')?.type??'unknown'))].sort((a,b)=>(TYPES[a]??'No identificado').localeCompare(TYPES[b]??'No identificado','es')),[view.rows,resources]);
 const typeOptions:Choice[]=[{value:'all',label:'Todos los tipos',icon:'layers'},...resourceTypes.map(type=>({value:type,label:TYPES[type]??(type==='unknown'?'No identificado':type),icon:type==='knowledge_base'?'database':type.includes('bucket')?'folder':type==='vector_index'?'layers':'file'}))];
 const filtered=view.rows.filter(row=>{
  const resource=resources.get(row.ref??'');
  const keys=Array.isArray(row.unit.facts.custom_tag_keys)?row.unit.facts.custom_tag_keys.join(' '):'';
  const haystack=[row.name,TYPES[resource?.type??'']??resource?.type??'',resource?.region??'',keys,row.ref??''].join(' ').toLocaleLowerCase('es');
  return (tagFilter==='all'||row.category===tagFilter)&&(typeFilter==='all'||(resource?.type??'unknown')===typeFilter)&&haystack.includes(query.toLocaleLowerCase('es'));
 });
 const pages=Math.max(1,Math.ceil(filtered.length/pageSize));
 const currentPage=Math.min(page,pages-1);
 const pageRows=filtered.slice(currentPage*pageSize,currentPage*pageSize+pageSize);
 useEffect(()=>setPage(0),[query,tagFilter,typeFilter]);
 const segments=view.segments??[];
 const segmentTotal=segments.reduce((sum,s)=>sum+s.value,0);
 const chartAvailable=segments.length>0&&segmentTotal>0;
 const summaryItems=view.stats.slice(0,2);
 const totalConsidered=summaryItems[0]?.value;
 const distributionComplete=typeof totalConsidered==='number'&&segmentTotal===totalConsidered;
 const percentageBase=distributionComplete?totalConsidered as number:segmentTotal;
 const selectedSegment=segments.find(s=>s.name===tagFilter)??segments.find(s=>s.name==='Con etiquetas')??segments[0];
 const hasSelectedSegment=segments.some(s=>s.name===tagFilter);
 const selectedPercent=selectedSegment&&percentageBase>0?Math.round(selectedSegment.value/percentageBase*100):null;
 let chartOffset=0;
 const chartArcs=segments.map(segment=>{
  const share=segmentTotal>0?segment.value/segmentTotal*100:0;
  const arc={...segment,share,offset:chartOffset};
  chartOffset+=share;
  return arc;
 });
 const unavailable=measurement.status==='NOT_MEASURED'||measurement.status==='NOT_APPLICABLE';
 return <section className="responsibility-detail" style={{'--metric-accent':'#7951bd'} as React.CSSProperties}>
  <nav className="detail-breadcrumb" aria-label="Ruta de navegación">
   <button className="link" onClick={onBack}><Glyph name="back" size={14}/> Diagnóstico · Responsabilidad</button>
   <span>/</span><b>Etiquetado de recursos</b>
  </nav>
  <header className="responsibility-hero">
   <div className="responsibility-title">
    <span className="responsibility-icon"><MetricGlyph name="tag"/></span>
    <div><span className="eyebrow">{measurement.measurement_id} · RESPONSABILIDAD</span><h1>Etiquetado de recursos</h1><p>Identifica qué recursos tienen etiquetas personalizadas registradas y cuáles no pudieron verificarse.</p></div>
   </div>
   <span className={'status '+measurement.status}><i/>{STATES[measurement.status]}</span>
  </header>
  {!unavailable&&<section className="metric-recommendations-section tag-recommendations-top"><div className="detail-section-heading"><div><h2>Recomendaciones</h2><p>Acciones asociadas a esta medición.</p></div><span className="ai-marker"><Glyph name="spark" size={14}/> IA</span></div><RecommendationList items={recommendations} aiStatus={aiStatus} onOpen={onOpenRecommendation}/></section>}
  {!unavailable&&<section className="tag-distribution-section">
   <div className="detail-section-heading">
    <div><h2>Distribución del etiquetado</h2><p><b>{fmt(summaryItems[0]?.value)}</b> recursos considerados <span>·</span> <b>{fmt(summaryItems[1]?.value)}</b> verificados</p></div>
   </div>
   {chartAvailable&&selectedSegment?<div className="tag-distribution-layout">
    <div className="tag-detail-donut">
     <svg viewBox="0 0 230 230" role="img" aria-label={'Distribución del etiquetado: '+segments.map(segment=>segment.name+' '+fmt(segment.value)).join(', ')}>
      <circle cx="115" cy="115" r="87" pathLength="100" stroke="#edf1f5" strokeWidth="25" fill="none"/>
      {chartArcs.map(segment=><circle key={segment.name} cx="115" cy="115" r="87" pathLength="100" stroke={segment.color} strokeWidth="25" strokeLinecap="round" fill="none" strokeDasharray={Math.max(0,segment.share-.7)+' 100'} strokeDashoffset={-segment.offset} opacity={tagFilter==='all'||!hasSelectedSegment||tagFilter===segment.name?1:.2} transform="rotate(-90 115 115)"/>)}
      <text x="115" y="108" textAnchor="middle" fill="#243b53" fontSize="35" fontWeight="700">{selectedPercent===null?'—':selectedPercent+'%'}</text>
      <text x="115" y="132" textAnchor="middle" fill="#62758a" fontSize="12">{selectedSegment.name}</text>
      <text x="115" y="151" textAnchor="middle" fill="#8290a6" fontSize="10">{fmt(selectedSegment.value)} recursos</text>
     </svg>
    </div>
    <div className="tag-distribution-pills">
     {segments.map(segment=>{
      const percent=percentageBase>0?Math.round(segment.value/percentageBase*100):null;
      const icon=segment.name==='Con etiquetas'?'tag':segment.name==='Sin etiquetas'?'minus':'info';
      const tone=segment.name==='Con etiquetas'?'blue':segment.name==='Sin etiquetas'?'slate':'amber';
      const active=tagFilter===segment.name;
      return <button type="button" className={'tag-category-pill '+tone+(active?' active':'')} key={segment.name} onClick={()=>setTagFilter(active?'all':segment.name)} aria-pressed={active}>
       <span className="tag-category-icon"><Glyph name={icon} size={17}/></span>
       <span className="tag-category-copy"><b>{segment.name}</b><small>{percent===null?'Conteo observado':percent+'% del total considerado'}</small></span>
       <strong>{fmt(segment.value)}</strong>
      </button>;
     })}
    </div>
   </div>:<div className="metric-rec-empty">No hay datos suficientes para construir una distribución sin estimar valores.</div>}
   <div className="tag-distribution-footer"><span>{tagFilter==='all'?'Selecciona una categoría para filtrar los recursos de la tabla.':'La tabla está filtrada por '+tagFilter+'.'}</span>{tagFilter!=='all'&&<button type="button" onClick={()=>setTagFilter('all')}>Mostrar todos</button>}</div>
  </section>}
  {unavailable?<section className="panel detail-unavailable"><h2>Esta medición no dispone de resultados verificables</h2><p>{measurement.reason_codes?.join(' · ')||'No se dispone de evidencia suficiente para esta medición.'}</p>{measurement.limitations?.length>0&&<ul>{measurement.limitations.map((x,i)=><li key={i}>{x}</li>)}</ul>}</section>:<section className="tag-resource-section">
   <div className="detail-section-heading resource-heading"><div><h2>Recursos evaluados</h2><p>{filtered.length} de {view.rows.length} recursos · selecciona uno para consultar su evidencia.</p></div></div>
   <div className="tag-table-tools">
    <label className="search"><Glyph name="search" size={15}/><input aria-label="Buscar recursos" placeholder="Buscar por nombre, tipo o etiqueta…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    <div className="tag-filter"><ChoiceSelect label="Etiquetado" value={tagFilter} onChange={setTagFilter} options={filterOptions}/></div>
    <div className="tag-filter"><ChoiceSelect label="Tipo de recurso" value={typeFilter} onChange={setTypeFilter} options={typeOptions}/></div>
   </div>
   <div className="tag-table-scroll"><table className="tag-table"><thead><tr><th>Recurso</th><th>Tipo</th><th>Etiquetas personalizadas</th><th>Verificación</th><th aria-label="Abrir detalle"/></tr></thead><tbody>{pageRows.map(row=>{
    const resource=resources.get(row.ref??'');
    const keys=Array.isArray(row.unit.facts.custom_tag_keys)?row.unit.facts.custom_tag_keys.filter((x:any)=>typeof x==='string'):[];
    const tagCount=row.unit.facts.custom_tag_count;
    const category=row.category??'Sin verificar';
    const isVerified=row.unit.facts.tags_read===true;
    const maxVisible=Math.min(3,typeof tagCount==='number'?Math.max(0,tagCount):3);
    const visibleKeys=keys.slice(0,maxVisible);
    const extraTags=Math.max(0,(typeof tagCount==='number'?tagCount:keys.length)-visibleKeys.length);
    const verification=row.unit.status==='NOT_APPLICABLE'?'No aplica':row.unit.status==='NOT_MEASURED'?'No medido':row.unit.status==='PARTIALLY_MEASURED'?'Parcial':isVerified?'Verificado':'Sin verificar';
    const verificationClass=verification==='Verificado'?'verified':verification==='Parcial'?'partial':verification==='No aplica'?'not-applicable':verification==='No medido'?'not-measured':'unverified';
    return <tr key={row.unit.unit_id} onClick={()=>onOpenUnit(measurement,row.unit,row.ref)}>
     <td><button className="tag-resource-name" onClick={e=>{e.stopPropagation();onOpenUnit(measurement,row.unit,row.ref)}}><span className="tag-resource-icon"><Glyph name={resource?.type==='knowledge_base'?'database':resource?.type?.includes('bucket')?'folder':resource?.type==='vector_index'?'layers':'file'}/></span><span><b>{row.name}</b><small>{resource?.region??'Región no informada'}</small></span></button></td>
     <td><span className="tag-resource-type">{TYPES[resource?.type??'']??resource?.type??'No identificado'}</span></td>
     <td>{category==='No aplica'?<span className="tag-unknown">No aplica</span>:isVerified?(category==='Con etiquetas'?<div className="tag-chips">{visibleKeys.length?visibleKeys.map((key:string)=><span key={key}>{key}</span>):<span>{fmt(tagCount)} etiquetas</span>}{extraTags>0&&<small>+{extraTags}</small>}</div>:<span className="tag-none">Sin etiquetas</span>):<span className="tag-unknown">No verificadas</span>}</td>
     <td><span className={'tag-check-state '+verificationClass}>{verification}</span></td>
     <td><button className="icon-button" aria-label={'Abrir '+row.name} onClick={e=>{e.stopPropagation();onOpenUnit(measurement,row.unit,row.ref)}}><Glyph name="arrow" size={15}/></button></td>
    </tr>;
   })}</tbody></table></div>
   {!filtered.length&&<div className="metric-rec-empty">No hay recursos que coincidan con los filtros seleccionados.</div>}
   <div className="tag-pagination"><span>{filtered.length?'Mostrando '+(currentPage*pageSize+1)+'–'+Math.min((currentPage+1)*pageSize,filtered.length)+' de '+filtered.length:'0 resultados'}</span><div><button className="secondary compact" disabled={currentPage===0} onClick={()=>setPage(currentPage-1)}>Anterior</button><span>Página {currentPage+1} de {pages}</span><button className="secondary compact" disabled={currentPage>=pages-1} onClick={()=>setPage(currentPage+1)}>Siguiente</button></div></div>
  </section>}
 </section>;
}
