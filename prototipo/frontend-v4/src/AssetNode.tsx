import React from 'react';
import {TYPES,type Resource} from './model.ts';

export const ASSET_WIDTH=176,ASSET_HEIGHT=104,ASSET_CENTER_X=88,ASSET_CENTER_Y=34;
const kinds:Record<string,{kind:string;color:string;bg:string}> = {
 agent:{kind:'agent',color:'#7951bd',bg:'#eee8f8'},
 runtime:{kind:'agent',color:'#7951bd',bg:'#eee8f8'},
 harness:{kind:'gateway',color:'#597ca7',bg:'#e8eff8'},
 gateway:{kind:'gateway',color:'#597ca7',bg:'#e8eff8'},
 knowledge_base:{kind:'kb',color:'#315fba',bg:'#e8effb'},
 s3_bucket:{kind:'bucket',color:'#49843d',bg:'#e9f3e6'},
 data_source:{kind:'source',color:'#b17b30',bg:'#f9f0df'},
 vector_bucket:{kind:'vector',color:'#138a87',bg:'#e3f2f1'},
 vector_index:{kind:'vector',color:'#138a87',bg:'#e3f2f1'},
 aoss_collection:{kind:'vector',color:'#138a87',bg:'#e3f2f1'},
 kms_key:{kind:'key',color:'#a37537',bg:'#f9f0df'},
 trail:{kind:'log',color:'#597ca7',bg:'#e8eff8'},
 log_group:{kind:'log',color:'#597ca7',bg:'#e8eff8'},
 backup_vault:{kind:'vault',color:'#647b95',bg:'#edf2f7'}
};
const fallback={kind:'generic',color:'#647b95',bg:'#edf2f7'};
export function assetPalette(type:string){return kinds[type]??fallback}
const nameLines=(v:string)=>{const chars=Array.from(v);if(chars.length<=24)return [v];const first=chars.slice(0,24).join(''),split=first.lastIndexOf(' ');const at=split>=12?split:24;const rest=chars.slice(at).join('').trimStart();return [chars.slice(0,at).join(''),Array.from(rest).length>24?Array.from(rest).slice(0,23).join('')+'…':rest]};
export function AssetNode({resource,x,y,selected,dimmed,onSelect}:{resource:Resource;x:number;y:number;selected:boolean;dimmed:boolean;onSelect:()=>void}){
 const n=assetPalette(resource.type),name=resource.name?.trim()||resource.resource_id;
 const lines=nameLines(name);
 return <g data-node="true" className="asset-shape-node" role="button" tabIndex={0} aria-label={name+' · '+(TYPES[resource.type]??resource.type)} aria-pressed={selected} onClick={onSelect} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect()}}} transform={'translate('+x+' '+y+')'} opacity={dimmed&&!selected?0.22:1}>
  <title>{name+' · '+(TYPES[resource.type]??resource.type)}</title>
  <rect x="0" y="0" width={ASSET_WIDTH} height={ASSET_HEIGHT} fill="transparent"/>
  <g transform={'translate('+ASSET_CENTER_X+' '+ASSET_CENTER_Y+')'}>
   <rect className="asset-shape-halo" x="-37" y="-36" width="74" height="72" rx="13" fill={selected?'#dceaff':'#eaf1fa'} stroke={selected?'#7299d7':'#c9d9eb'} strokeWidth="1.2" opacity={selected?1:0}/>
   <g stroke={n.color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
    {n.kind==='agent'?<>
     <rect x="-31" y="-27" width="62" height="54" rx="16" fill={n.bg}/>
     <g fill="none" strokeWidth="1.8"><rect x="-17" y="-12" width="34" height="26" rx="7"/><path d="M0-12v-8 M-22-3v9 M22-3v9 M-5 7h10"/><circle cx="-7" cy="-2" r="2" fill={n.color}/><circle cx="7" cy="-2" r="2" fill={n.color}/></g>
    </>:n.kind==='gateway'?<>
     <path d="M-29 0L-15-25H15L29 0 15 25H-15Z" fill={n.bg}/><path d="M-18-7H16L9-14 M16-7L9 0 M18 7H-16L-9 0 M-16 7L-9 14" fill="none" strokeWidth="1.8"/>
    </>:n.kind==='kb'?<>
     <path d="M-27-17V18C-27 34 27 34 27 18V-17" fill={n.bg}/><ellipse cy="-17" rx="27" ry="10" fill="#f4f7ff"/><path d="M-27 0C-27 13 27 13 27 0 M-27 10C-27 23 27 23 27 10" fill="none"/>
    </>:n.kind==='bucket'?<>
     <path d="M-29-17L-21 23Q0 33 21 23L29-17Z" fill={n.bg}/><ellipse cy="-17" rx="29" ry="10" fill="#f3f9f0"/><path d="M-18-8L-13 16Q0 23 13 16L18-8" fill="none"/>
    </>:n.kind==='vector'?<>
     {[14,0,-14].map(y=><path key={y} d={'M-29 '+y+'L0 '+(y-15)+' 29 '+y+' 0 '+(y+15)+'Z'} fill={n.bg}/>)}
     {[[-12,-15],[0,-21],[12,-15],[0,-8]].map(([x,y])=><circle key={x+'-'+y} cx={x} cy={y} r="2" fill={n.color}/>)}
    </>:n.kind==='source'||n.kind==='log'?<>
     <rect x="-16" y="-26" width="41" height="49" rx="3" fill={n.bg}/><path d="M-25-17H5L18-4V29H-25Z" fill={n.kind==='source'?'#fffaf0':'#f7faff'}/><path d="M5-17V-4H18 M-17 5H9 M-17 12H9 M-17 19H3" fill="none"/>
    </>:n.kind==='key'?<>
     <path d="M-26-17L0-29 26-17V17L0 29-26 17Z" fill={n.bg}/><circle cx="-8" cy="-3" r="8" fill="none"/><path d="M0-3H18v10h-6V2h-5v-5" fill="none"/>
    </>:n.kind==='vault'?<>
     <rect x="-26" y="-25" width="52" height="50" rx="5" fill={n.bg}/><rect x="-19" y="-18" width="38" height="36" rx="3" fill="none"/><circle r="8" fill="none"/><path d="M-8 0H8 M0-8V8" fill="none"/>
    </>:<>
     <path d="M0-29L26-14V14L0 29-26 14V-14Z" fill={n.bg}/><path d="M-26-14L0 0 26-14 M0 0V29" fill="none"/>
    </>}
   </g>
  </g>
  <text x={ASSET_CENTER_X} y={lines.length===1?85:80} textAnchor="middle" fontSize="12" fontWeight="650" fill="#243b53" paintOrder="stroke" stroke="#f5f8fd" strokeWidth="3" strokeLinejoin="round">{lines.map((line,i)=><tspan key={i} x={ASSET_CENTER_X} dy={i===0?0:15}>{line}</tspan>)}</text>
 </g>
}
export function assetEdgePath(a:{x:number;y:number},b:{x:number;y:number}){
 const ax=a.x+ASSET_CENTER_X,ay=a.y+ASSET_CENTER_Y,bx=b.x+ASSET_CENTER_X,by=b.y+ASSET_CENTER_Y;
 if(ax===bx){const dir=by>=ay?1:-1,sy=ay+dir*30,ey=by-dir*30;return 'M'+ax+' '+sy+' C'+(ax+52)+' '+(sy+dir*13)+','+(bx+52)+' '+(ey-dir*13)+','+bx+' '+ey}
 const dir=bx>ax?1:-1,sx=ax+dir*31,ex=bx-dir*31,m=(sx+ex)/2;return 'M'+sx+' '+ay+' C'+m+' '+ay+','+m+' '+by+','+ex+' '+by
}
