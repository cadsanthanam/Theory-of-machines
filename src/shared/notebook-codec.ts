// E1: bounded, versioned notebook interchange. No topic or browser dependencies.
import {canonicalJson,immutableJson} from './scientific-run';

export interface ReviewRecord {id:string;topic:string;kind:'observation'|'attempt'|'note';created:string;note:string;data:unknown}
export const NOTEBOOK_CAP=10*1024*1024,IMPORT_CAP=5*1024*1024,MAX_RECORDS=4096;
const RECORD_CAP=256*1024,MAX_DEPTH=24,MAX_NODES=20000;
export const utf8Size=(value:string)=>new TextEncoder().encode(value).length;
export const plain=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype;
export const exact=(v:unknown,keys:readonly string[]):v is Record<string,unknown>=>plain(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const date=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
function bounded(v:unknown,depth=0,count={n:0}):void{
  if(depth>MAX_DEPTH||++count.n>MAX_NODES)throw Error('Notebook record is too deeply nested or complex.');
  if(v===null||typeof v==='boolean')return;
  if(typeof v==='number'){if(!Number.isFinite(v))throw Error('Nonfinite notebook value.');return;}
  if(typeof v==='string'){if(v.length>RECORD_CAP)throw Error('Notebook text is too large.');return;}
  if(Array.isArray(v)){
    if(v.length>MAX_NODES)throw Error('Notebook array is too large.');
    for(const item of v)bounded(item,depth+1,count);
    return;
  }
  if(!plain(v))throw Error('Invalid notebook data.');
  for(const key of Object.keys(v)){
    if(key==='__proto__'||key==='prototype'||key==='constructor'||key.length>200)throw Error('Unsafe notebook key.');
    bounded(v[key],depth+1,count);
  }
}
export function validateRecord(raw:unknown):ReviewRecord{
  bounded(raw);
  if(!exact(raw,['id','topic','kind','created','note','data'])||
    typeof raw.id!=='string'||!uuid.test(raw.id)||typeof raw.topic!=='string'||!raw.topic.trim()||raw.topic.length>200||
    (raw.kind!=='note'&&raw.kind!=='observation'&&raw.kind!=='attempt')||
    typeof raw.created!=='string'||!date.test(raw.created)||!Number.isFinite(Date.parse(raw.created))||
    new Date(raw.created).toISOString()!==raw.created||
    typeof raw.note!=='string'||!raw.note.trim()||raw.note.length>2000||!plain(raw.data))
    throw Error('Invalid notebook record.');
  if(utf8Size(canonicalJson(raw))>RECORD_CAP)throw Error('Notebook record exceeds its size limit.');
  return immutableJson(raw) as unknown as ReviewRecord;
}
export function validateRecordSet(raw:unknown):ReviewRecord[]{
  if(!Array.isArray(raw)||raw.length>MAX_RECORDS)throw Error('Notebook record count exceeds its limit.');
  const records=raw.map(validateRecord),ids=new Set<string>();
  for(const record of records){
    if(ids.has(record.id))throw Error('Duplicate notebook record ID.');
    ids.add(record.id);
  }
  if(utf8Size(canonicalJson(records))>NOTEBOOK_CAP)throw Error('Notebook capacity reached (10 MiB).');
  return records;
}
export function parseBackup(text:string):ReviewRecord[]{
  if(utf8Size(text)>IMPORT_CAP)throw Error('Import exceeds 5 MiB.');
  const raw:unknown=JSON.parse(text);
  if(!exact(raw,['schema','version','records'])||raw.schema!=='tomm-review-notebook'||raw.version!==2)
    throw Error('Unsupported notebook backup format.');
  return validateRecordSet(raw.records);
}
const envelope=(records:readonly ReviewRecord[])=>canonicalJson({schema:'tomm-review-notebook',version:2,records});
// Each part is a standalone backup, allowing a 10 MiB notebook to be restored in <=5 MiB imports.
export function backupParts(raw:readonly ReviewRecord[]):string[]{
  const records=validateRecordSet(raw),parts:string[]=[];
  let chunk:string[]=[],size=utf8Size(envelope([]));
  const wrap=()=>'{"records":['+chunk.join(',')+'],"schema":"tomm-review-notebook","version":2}';
  for(const record of records){
    const json=canonicalJson(record),bytes=utf8Size(json);
    if(size+bytes+Number(chunk.length>0)>IMPORT_CAP){
      parts.push(wrap());chunk=[];size=utf8Size(envelope([]));
    }
    size+=bytes+Number(chunk.length>0);chunk.push(json);
  }
  parts.push(wrap());
  return parts;
}
export function mergeRecords(existing:unknown,incoming:unknown):{records:ReviewRecord[];added:number}{
  const old=validateRecordSet(existing),next=validateRecordSet(incoming),byId=new Map(old.map(r=>[r.id,r]));
  let added=0;
  for(const record of next){
    const found=byId.get(record.id);
    if(found){
      if(canonicalJson(found)!==canonicalJson(record))throw Error('Conflicting notebook record ID. Nothing was imported.');
    }else{byId.set(record.id,record);added++;}
  }
  return {records:validateRecordSet([...byId.values()]),added};
}
// CSV is optional for conceptual M01; numerical fields are never rounded or read from DOM.
export function csv(rows:readonly (readonly (string|number)[])[]):string{
  return rows.map(row=>row.map(value=>{
    if(typeof value==='number'){
      if(!Number.isFinite(value))throw Error('Nonfinite CSV field.');
      return String(value);
    }
    const safe=/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/u.test(value)?"'"+value:value;
    return '"'+safe.replaceAll('"','""')+'"';
  }).join(',')).join('\r\n')+'\r\n';
}
export interface SpatialEvidenceDiagram {
  frame?:'xz'; label:string; origin:readonly number[]; anchors:readonly (readonly number[])[];
}
export interface PlanarEvidenceDiagram {
  frame:'xy'; unit:'m'; label:string; origin:readonly [number,number];
  anchors:readonly (readonly [number,number])[]; anchorLabels:readonly string[];
  // Owner-defined diagram topology: 0 = origin, 1..N = anchors. Never infer physical links.
  originLabel?:string; edges?:readonly (readonly [number,number])[];
}
export type EvidenceDiagram=SpatialEvidenceDiagram|PlanarEvidenceDiagram;
export interface NotebookPresentation {
  historical:boolean; summary:string; objective?:string;
  rows:readonly (readonly [string,string])[];
  diagrams?:readonly EvidenceDiagram[];
  csvText?:string;
  correctQuestion?:number;
}
