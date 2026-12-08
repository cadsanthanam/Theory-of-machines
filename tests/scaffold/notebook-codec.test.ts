import {it,expect,vi} from 'vitest';
import {backupParts,csv,mergeRecords,parseBackup,validateRecord,validateRecordSet,utf8Size,IMPORT_CAP,NOTEBOOK_CAP} from '../../src/shared/notebook-codec';
import type {ReviewRecord} from '../../src/shared/notebook-codec';
import {importNotebook,inspectRecord} from '../../src/app/notebook-adapters';
import {listRecords} from '../../src/shared/review-notebook';
vi.mock('../../src/topic-registry',()=>({
 topicRegistry:[{
  metadata:{id:'M01',title:'Example topic',family:'Mechanisms',slug:'example',prerequisites:[],objectives:[{id:'LO1',title:'O1'},{id:'LO2',title:'O2'}],difficulty:'introductory',estimatedMinutes:5,synonyms:[],modelDependencies:[],contentVersion:'0.2.0',status:'draft',sections:['intro','concepts','experiment','solve','assessment','summary'],workspaceLayout:'simulation-first',visualizationPolicy:'2d-only'},
  load:async()=>({
   loadNotebookEvidence:async()=>({
    inspectNotebookRecord:async(r:ReviewRecord)=>{
     const d=r.data as Record<string,unknown>;
     if(d.v==='current')return {historical:false,summary:'Current',rows:[]};
     if(d.v==='historical')return {historical:true,summary:'Historical — retained without assessment credit.',rows:[]};
     throw Error('Unsupported or tampered record.');
    }
   })
  })
 }]
}));
const row=(n:number,data:unknown={x:'value'}):ReviewRecord=>({
 id:'00000000-0000-4000-8000-'+n.toString(16).padStart(12,'0'),topic:'Example topic',
 kind:'note',created:'2026-12-03T12:00:00.000Z',note:'μ note',data
});
it('round trips exact record identities and Unicode in the existing v2 envelope',()=>{
 const records=[row(1),row(2,{value:'° μ 中文'})];
 expect(parseBackup(backupParts(records)[0]!)).toEqual(records);
 expect(Object.isFrozen(validateRecord(records[0]).data)).toBe(true);
});
it('merges idempotently and rejects conflicting or duplicate record IDs',()=>{
 const records=[row(1),row(2)];
 expect(mergeRecords(records,[row(2),row(3)])).toEqual({records:[...records,row(3)],added:1});
 expect(()=>mergeRecords(records,[row(1,{changed:true})])).toThrow(/Conflicting/);
 expect(()=>validateRecordSet([row(1),row(1)])).toThrow(/Duplicate/);
});
it('rejects invalid envelope, timestamps, unsafe keys, nonfinite and oversized data',()=>{
 expect(()=>parseBackup('{"schema":"tomm-review-notebook","version":99,"records":[]}')).toThrow();
 expect(()=>parseBackup(' '.repeat(IMPORT_CAP+1))).toThrow(/5 MiB/);
 expect(()=>validateRecord({...row(1),created:'2026-02-30T12:00:00.000Z'})).toThrow();
 expect(()=>validateRecord(row(1,JSON.parse('{"__proto__":{"polluted":true}}')))).toThrow();
 expect(()=>validateRecord(row(1,{x:Infinity}))).toThrow();
 expect(()=>validateRecord(row(1,{x:'a'.repeat(256*1024)}))).toThrow();
 let nested:unknown={};for(let i=0;i<30;i++)nested={nested};
 expect(()=>validateRecord(row(1,nested))).toThrow();
});
it('partitions a UTF-8 backup larger than 5 MiB into independently importable parts',()=>{
 const records=Array.from({length:40},(_,i)=>row(i+1,{x:'μ'.repeat(75000)}));
 const parts=backupParts(records);
 expect(parts.length).toBeGreaterThan(1);
 expect(parts.every(part=>utf8Size(part)<=IMPORT_CAP)).toBe(true);
 expect(parts.flatMap(parseBackup)).toEqual(records);
 const big=Array.from({length:80},(_,i)=>row(i+1,{x:'a'.repeat(140000)}));
 expect(utf8Size(JSON.stringify(big))).toBeGreaterThan(NOTEBOOK_CAP);
 expect(()=>validateRecordSet(big)).toThrow(/capacity/);
});
it('quotes CSV and prevents formula injection without altering negative numeric data',()=>{
 expect(csv([['=1+2','  @SUM(A1)','a,"b"',-3.125]])).toBe('"\'=1+2","\'  @SUM(A1)","a,""b""",-3.125\r\n');
 expect(()=>csv([[NaN]])).toThrow();
});
it('importNotebook retains mixed current and historical backups atomically, skips duplicates, and aborts on invalid or storage failures',async()=>{
 const stores=new Map<string,Map<string,unknown>>();
 let failOpen=false;
 const prev=(globalThis as Record<string,unknown>).indexedDB;
 const prevWin=(globalThis as Record<string,unknown>).window;
 let notifyCount=0;
 if(prevWin===undefined)(globalThis as Record<string,unknown>).window={dispatchEvent:()=>{notifyCount++;return true;}};
 (globalThis as Record<string,unknown>).indexedDB={
  open(name:string){
   const req:Record<string,unknown>={result:undefined,error:null,onupgradeneeded:null,onsuccess:null,onerror:null,onblocked:null};
   queueMicrotask(()=>{
    if(failOpen){req.error=Error('IDB unavailable');(req.onerror as (()=>void)|null)?.();return;}
    let map=stores.get(name);const isNew=!map;if(!map){map=new Map();stores.set(name,map);}
    req.result={close(){},objectStoreNames:{contains:()=>!isNew},createObjectStore(){return {};},transaction(_s:string,mode:IDBTransactionMode){
     let aborted=false;
     const tx:Record<string,unknown>={error:null,oncomplete:null,onabort:null,onerror:null,abort(){aborted=true;queueMicrotask(()=>(tx.onabort as (()=>void)|null)?.());},objectStore(){return {
      getAll(){const r:Record<string,unknown>={result:Array.from(map!.values()),onsuccess:null,onerror:null};queueMicrotask(()=>{if(!aborted)(r.onsuccess as (()=>void)|null)?.();});return r;},
      add(v:{id:string}){if(mode!=='readwrite')throw Error('ro');if(map!.has(v.id))throw Error('dup');map!.set(v.id,v);return {};},
      put(v:{id:string}){if(mode!=='readwrite')throw Error('ro');map!.set(v.id,v);return {};}
     };}};
     setTimeout(()=>{if(!aborted)(tx.oncomplete as (()=>void)|null)?.();},0);
     return tx;
    }};
    if(isNew)(req.onupgradeneeded as (()=>void)|null)?.();
    (req.onsuccess as (()=>void)|null)?.();
   });
   return req;
  }
 };
 try{
  const currentRec=row(10,{topicId:'M01',v:'current'});
  const histRec=row(11,{topicId:'M01',v:'historical'});
  const badRec=row(12,{topicId:'M01',v:'tampered'});
  const mkFile=(records:ReviewRecord[])=>({size:100,text:async()=>backupParts(records)[0]!} as unknown as File);
  expect((await inspectRecord(histRec)).historical).toBe(true);
  await expect(inspectRecord({...histRec,created:'2026-02-30T12:00:00.000Z'})).rejects.toThrow();
  expect(await importNotebook(mkFile([currentRec,histRec]))).toBe(2);
  expect(notifyCount).toBe(1);
  expect(await importNotebook(mkFile([currentRec,histRec]))).toBe(0);
  expect(notifyCount).toBe(1);
  expect(await listRecords()).toHaveLength(2);
  await expect(importNotebook(mkFile([row(13,{topicId:'M01',v:'current'}),badRec]))).rejects.toThrow(/Unsupported/);
  expect(await listRecords()).toHaveLength(2);
  failOpen=true;
  await expect(importNotebook(mkFile([row(14,{topicId:'M01',v:'current'})]))).rejects.toThrow();
  expect(notifyCount).toBe(1);
 }finally{
  if(prev===undefined)delete (globalThis as Record<string,unknown>).indexedDB;
  else (globalThis as Record<string,unknown>).indexedDB=prev;
  if(prevWin===undefined)delete (globalThis as Record<string,unknown>).window;
  else (globalThis as Record<string,unknown>).window=prevWin;
 }
});
