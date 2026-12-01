import {type Scan,type Report,type Account,validateReport} from './model.ts';
export interface ConnectionRequest {alias:string;accessKeyId:string;secretAccessKey:string;sessionToken:string}
export interface RunRequest {accountId:string;region:string;name:string;knowledgeBaseIds:string[];linkDecisions:{id:string;included:boolean}[];enrichments:string[];generateRecommendations:boolean}
export interface Progress {stage:string;percent:number|null;state:'running'|'completed'|'partial'|'failed';scanId?:string;error?:string}
// Integration boundary, not guessed live endpoints. Codex implements this against the real FastAPI contract.
export interface DataLensService {listAccounts():Promise<Account[]>;listScans(accountId?:string):Promise<Scan[]>;getScan(scanId:string):Promise<Scan>;verifyConnection(request:ConnectionRequest):Promise<Account>;discover(accountId:string,region:string):Promise<Report>;startRun(request:RunRequest):Promise<{runId:string}>;getProgress(runId:string):Promise<Progress>}
export function importE6(text:string):Scan {const report=validateReport(JSON.parse(text));return {report,name:`Diagnóstico ${report.scan_id}`,recommendations:[],aiStatus:'disabled',source:'imported'}}
export function exportE6(report:Report){const text=JSON.stringify(report,null,2);const blob=new Blob([text],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`${report.scan_id.replace(/[^a-zA-Z0-9_.-]/g,'_')}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
