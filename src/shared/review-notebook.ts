// Preserve the v1 IndexedDB identity and original rows; record formats evolve additively.
import {backupParts,mergeRecords,validateRecord,validateRecordSet} from './notebook-codec';
import type {ReviewRecord} from './notebook-codec';
export type {ReviewRecord} from './notebook-codec';
const DB='tomm-review-notebook-v1',STORE='records';
const changed=()=>window.dispatchEvent(new Event('tomm-notebook-changed'));
function open():Promise<IDBDatabase>{
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(DB,1);let blocked=false;
    req.onupgradeneeded=()=>req.result.createObjectStore(STORE,{keyPath:'id'});
    req.onsuccess=()=>{if(blocked){req.result.close();return;}req.result.onversionchange=()=>req.result.close();resolve(req.result);};
    req.onerror=()=>reject(req.error??Error('Notebook unavailable.'));
    req.onblocked=()=>{blocked=true;reject(Error('Close other laboratory tabs and try again.'));};
  });
}
async function transaction<T>(mode:IDBTransactionMode,work:(store:IDBObjectStore,done:(value:T)=>void,fail:(error:unknown)=>void)=>void):Promise<T>{
  const db=await open();
  try{return await new Promise<T>((resolve,reject)=>{
    const tx=db.transaction(STORE,mode);let result:T,ready=false,cause:unknown;
    const fail=(error:unknown)=>{cause=error;try{tx.abort();}catch{reject(error);}};
    tx.oncomplete=()=>{if(ready)resolve(result);else reject(Error('Notebook transaction returned no result.'));};
    tx.onabort=()=>reject(cause??tx.error??Error('Notebook transaction failed.'));
    tx.onerror=()=>{cause??=tx.error;};
    try{work(tx.objectStore(STORE),value=>{result=value;ready=true;},fail);}catch(error){fail(error);}
  });}finally{db.close();}
}
export function listRecords():Promise<ReviewRecord[]>{
  return transaction<ReviewRecord[]>('readonly',(store,done,fail)=>{
    const req=store.getAll();req.onsuccess=()=>{try{done(validateRecordSet(req.result).sort((a,b)=>b.created.localeCompare(a.created)));}catch(error){fail(error);}};
  });
}
// The caller must perform topic-specific import validation before this atomic merge.
export async function mergeValidatedRecords(records:readonly ReviewRecord[]):Promise<number>{
  const incoming=validateRecordSet(records);
  const added=await transaction<number>('readwrite',(store,done,fail)=>{
    const req=store.getAll();req.onsuccess=()=>{
      try{
        const merged=mergeRecords(req.result,incoming);
        const oldIds=new Set((req.result as ReviewRecord[]).map(r=>r.id));
        for(const r of merged.records)if(!oldIds.has(r.id))store.add(r);
        done(merged.added);
      }catch(error){fail(error);}
    };
  });
  if(added)changed();
  return added;
}
export async function addRecord(record:Omit<ReviewRecord,'id'|'created'>):Promise<void>{
  const next=validateRecord({...record,id:crypto.randomUUID(),created:new Date().toISOString()});
  await mergeValidatedRecords([next]);
}
export async function removeRecord(id:string):Promise<void>{
  await transaction<void>('readwrite',(store,done)=>{store.delete(id);done();});changed();
}
export async function clearRecords():Promise<void>{
  await transaction<void>('readwrite',(store,done)=>{store.clear();done();});changed();
}
export function downloadText(text:string,name:string,type='application/json'):void{
  const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function downloadRecords(records:readonly ReviewRecord[]):void{
  const parts=backupParts(records);
  if(parts.length!==1)throw Error('Use the separate backup part downloads.');
  downloadText(parts[0]!,'theory-of-machines-notebook.json');
}
