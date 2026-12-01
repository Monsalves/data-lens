import React from 'react';
import {type Measurement,type Report,fmt,STATES} from './model.ts';
import {metricView} from './metrics.ts';
import {Glyph} from './ui.tsx';

// Copy describes the measurement, never a finding. Values always come from the existing E6 view adapter.
export const metricPresentation:Record<string,{icon:string;question:string;labels?:string[];columns?:number[];bar?:boolean}>={
 'RES-01-M01':{icon:'tag',question:'¿Qué recursos tienen etiquetas personalizadas registradas?',labels:['Recursos considerados','Verificados','Con etiquetas propias'],bar:true},
 'VIS-02-M01':{icon:'file',question:'¿Los recursos tienen descripciones o campos adicionales a los básicos?',labels:['Recursos verificados','Con campos adicionales']},
 'VIS-02-M02':{icon:'filepair',question:'¿Los PDF de origen tienen su archivo metadata.json asociado?',labels:['PDF elegibles','Con metadata.json']},
 'VIS-04-M01':{icon:'settings',question:'¿Cómo se configura el procesamiento y los embeddings de cada KB?',labels:['Knowledge Bases'],columns:[0,1]},
 'VIS-05-M02':{icon:'activity',question:'¿Qué destinos de registro y alarmas están asociados a las KB?',labels:['Destinos de registro','Alarmas asociadas']},
 'CAL-02':{icon:'clock',question:'¿Cuánto tiempo ha pasado desde la ingesta y qué documentos cambiaron?',labels:['Mayor antigüedad','Cambios posteriores','Proporción de cambios']},
 'CAL-04':{icon:'index',question:'¿Cuántos PDF elegibles están confirmados como indexados?',labels:['PDF elegibles','Estados verificados','Indexados confirmados'],bar:true},
 'CAL-07':{icon:'ingest',question:'¿Cómo terminaron las ingestas de la ventana evaluada?',labels:['Ejecuciones','Completas','Errores documentales']},
 'CAL-08':{icon:'layers',question:'¿Qué configuración y estado del almacenamiento vectorial se pudieron observar?',labels:['Unidades evaluadas'],columns:[0,1,3]},
 'SEG-01-06':{icon:'lock',question:'¿Quién gestiona las claves de cifrado en reposo?',labels:['Gestión cliente','Gestión AWS / servicio','Sin verificar']},
 'SEG-02':{icon:'shield',question:'¿Se observó una denegación explícita del transporte inseguro?',labels:['Denegación observada','Sin denegación observada','Desconocido']},
 'SEG-03':{icon:'eye',question:'¿Qué bloqueos y políticas de acceso público se observaron?',labels:['Unidades consultadas'],columns:[0,1]},
 'SEG-04':{icon:'key',question:'¿Qué roles, políticas y declaraciones con comodines existen?',labels:['Roles observados','Políticas','Declaraciones con comodines']},
 'SEG-07':{icon:'audit',question:'¿Qué trails y selectores de eventos cubren los recursos?',labels:['Recursos considerados','Trails observados']},
 'SEG-08':{icon:'shield',question:'¿Qué cobertura de prefijos tienen los planes de protección frente a malware?',labels:['Orígenes considerados','Cobertura completa'],bar:true},
 'CUM-01':{icon:'privacy',question:'¿Qué clasificación se declaró y qué sensibilidad detectó Macie?',labels:['Con claves de clasificación','Hallazgos Macie']},
 'CUM-02':{icon:'globe',question:'¿En qué regiones se localizaron los recursos y sus destinos?',labels:['Regiones identificadas','Localizaciones observadas'],columns:[1]},
 'CUM-06':{icon:'archive',question:'¿Qué reglas de retención, versionado y eliminación se observaron?',labels:['Orígenes considerados'],columns:[0,1,2]}
};
const icons:Record<string,string>={tag:'M3 3h10l8 8-10 10-8-8V3 M7 7h.01',file:'M5 3h9l5 5v13H5z M14 3v5h5 M8 12h8 M8 16h8',filepair:'M3 3h6l3 3v13H3z M9 3v4h3 M14 6h4l3 3v12h-7 M6 11h3 M6 14h3 M16 12h2 M16 15h2',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2',activity:'M2 12h5l3-7 4 14 3-7h5',clock:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M12 6v6l4 3',index:'M4 4h16v4H4z M4 10h16v4H4z M4 16h10v4H4z M17 18l2 2 4-4',ingest:'M4 5h16v14H4z M7 9h10 M7 12h6 M14 16l2 2 4-4',lock:'M5 10h14v11H5z M8 10V6a4 4 0 0 1 8 0v4 M12 14v3',key:'M8 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10 M12 11l9 9 M17 16l3-3 M19 18l3-3',audit:'M5 3h14v18H5z M8 7h8 M8 12h8 M8 17h5',archive:'M3 4h18v4H3z M5 8v13h14V8 M10 12h4'};
export function MetricGlyph({name}:{name:string}){return icons[name]?<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]}/></svg>:<Glyph name={name} size={20}/>}
export function MetricPreview({m,report,title,id,onOpen,recCount=0}:{m?:Measurement;report:Report;title:string;id:string;onOpen:()=>void;recCount?:number}){
 const p=metricPresentation[id]??{icon:'file',question:'Consultar el resultado técnico de esta medición.'};
 const v=m?metricView(m,report):null;
 const available=m&&m.status!=='NOT_MEASURED'&&m.status!=='NOT_APPLICABLE';
 const segments=v?.segments??[];
 const total=segments.reduce((n,s)=>n+s.value,0);
 const isResponsibility=id==='RES-01-M01';
 const considered=v?.stats.find(s=>s.label==='Recursos considerados')?.value;
 const verified=v?.stats.find(s=>s.label==='Verificados')?.value;
 const tagged=segments.find(s=>s.name==='Con etiquetas');
 const distributionComplete=typeof considered==='number'&&total===considered;
 const percentageBase=distributionComplete?considered:total;
 const tagPercent=tagged&&percentageBase>0?Math.round(tagged.value/percentageBase*100):null;
 let arcOffset=0;
 const previewArcs=segments.map(s=>{
  const share=total>0?s.value/total*100:0;
  const arc={...s,share,offset:arcOffset};
  arcOffset+=share;
  return arc;
 });
 return <article className={'metric-preview '+(m?.status==='NOT_MEASURED'?'hatched':'')}>
  <div className="preview-heading"><span className="preview-symbol"><MetricGlyph name={p.icon}/></span><div><h3>{title}</h3><span className="preview-id">{id}</span></div></div>
  <p className="preview-question">{p.question}</p>
  {available&&v?isResponsibility?(
   total>0&&tagPercent!==null?<div className="res-tag-preview">
    <div className="res-preview-composition">
     <div className="res-preview-donut">
      <svg viewBox="0 0 150 150" role="img" aria-label={'Distribución del etiquetado: '+segments.map(s=>s.name+' '+fmt(s.value)).join(', ')}>
       <circle cx="75" cy="75" r="53" pathLength="100" fill="none" stroke="#e8edf4" strokeWidth="15"/>
       {previewArcs.map(s=><circle key={s.name} cx="75" cy="75" r="53" pathLength="100" fill="none" stroke={s.color} strokeWidth="15" strokeLinecap="round" strokeDasharray={Math.max(0,s.share-.8)+' 100'} strokeDashoffset={-s.offset} transform="rotate(-90 75 75)"/>)}
       <text x="75" y="72" textAnchor="middle" fill="#243b53" fontSize="27" fontWeight="700">{tagPercent}%</text>
       <text x="75" y="88" textAnchor="middle" fill="#62758a" fontSize="9">Con etiquetas</text>
      </svg>
     </div>
     <div className="res-preview-categories">
      {segments.map(s=>{
       const percent=percentageBase>0?Math.round(s.value/percentageBase*100):0;
       const tone=s.name==='Con etiquetas'?'blue':s.name==='Sin etiquetas'?'slate':'amber';
       return <div className={'res-preview-category '+tone} key={s.name}>
        <strong>{fmt(s.value)}</strong><span>{s.name}</span><small>{percent}%</small>
       </div>;
      })}
     </div>
    </div>
    <div className="res-preview-scope"><span><b>{fmt(considered)}</b> considerados</span><i>·</i><span><b>{fmt(verified)}</b> verificados</span></div>
   </div>:<div className="preview-empty"><span>Distribución no disponible</span><small>No hay evidencia suficiente para representar las categorías sin estimar valores.</small></div>
  ):(
   <>
    <div className={'preview-values count-'+v.stats.length}>{v.stats.map((s,i)=><div key={s.label}><strong title={s.note}>{s.value===null||s.value===undefined?'—':fmt(s.value)}</strong><span>{p.labels?.[i]??s.label}</span></div>)}</div>
    {p.bar&&segments.length>0&&total>0&&<div className="preview-distribution"><div className="stacked">{segments.map(s=><i key={s.name} style={{width:(s.value/total*100)+'%',background:s.color}}/>)}</div><div className="preview-legend">{segments.map(s=><span key={s.name}><i style={{background:s.color}}/>{s.name}: <b>{fmt(s.value)}</b></span>)}</div></div>}
    {p.columns&&v.rows.length>0&&<div className="preview-observations"><span className="preview-caption">Detalle observado{v.rows.length>1?' · muestra':''}</span>{v.rows.slice(0,1).map((r,i)=><div key={i}>{p.columns!.map(j=><span key={j}><small>{v.columns[j]}</small><b>{fmt(r.cells[j])}</b></span>)}</div>)}{v.rows.length>1&&<small>Ver las {v.rows.length} filas en el detalle.</small>}</div>}
   </>
  ):<div className="preview-empty"><span>{!m?'No incluida en esta evaluación':m.status==='NOT_APPLICABLE'?'No aplica al alcance seleccionado':'Sin evidencia suficiente'}</span><small>{m?.status==='NOT_MEASURED'?'Consulta los motivos en el detalle.':'No se muestran valores estimados.'}</small></div>}
  <div className="preview-footer"><span className={'status '+(m?.status??'NOT_MEASURED')}><i/>{m?STATES[m.status]:'No incluida'}</span><button className="link" disabled={!m} onClick={onOpen}>Ver detalle{recCount>0?' · '+recCount:''}<Glyph name="arrow" size={13}/></button></div>
 </article>;
}
