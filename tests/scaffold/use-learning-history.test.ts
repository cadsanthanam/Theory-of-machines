import {describe,expect,it} from 'vitest';
import {clearLearningHistory,listLearningHistory,recordExposure,recordFormativeAttempt,revealAfterExposure} from '../../src/shared/learning-history-store';
import {LEARNING_ATTEMPT_NOT_SAVED,LEARNING_STORAGE_BLOCKED,topicLearningKey} from '../../src/shared/use-learning-history';
import {reduceLearningHistory} from '../../src/shared/learning-history';

function installMemoryIndexedDB(options:{failOpen?:boolean;abortPut?:boolean}={}){
  const stores=new Map<string,Map<string,unknown>>();
  const prev=(globalThis as Record<string,unknown>).indexedDB;
  const fake={
    open(name:string){
      const req:Record<string,unknown>={result:undefined,error:null,onupgradeneeded:null,onsuccess:null,onerror:null,onblocked:null};
      queueMicrotask(()=>{
        if(options.failOpen){
          req.error=Error('Synthetic IDB open failure');
          (req.onerror as (()=>void)|null)?.();
          return;
        }
        let map=stores.get(name);
        const isNew=!map;
        if(!map){map=new Map();stores.set(name,map);}
        const db={
          onversionchange:null as (()=>void)|null,
          close(){},
          createObjectStore(){return {};},
          transaction(_store:string,mode:IDBTransactionMode){
            const snap=new Map(map!);
            const tx:Record<string,unknown>={error:null,oncomplete:null,onabort:null,onerror:null,abort(){
              stores.set(name,snap);
              queueMicrotask(()=>(tx.onabort as (()=>void)|null)?.());
            },objectStore(){
              return {
                getAll(){
                  const r:Record<string,unknown>={result:Array.from(map!.values()),onsuccess:null,onerror:null};
                  queueMicrotask(()=>(r.onsuccess as (()=>void)|null)?.());
                  return r;
                },
                put(value:{key:string}){
                  if(mode!=='readwrite')throw Error('Read-only transaction');
                  if(options.abortPut){
                    tx.error=Error('Synthetic write abort');
                    (tx.onerror as (()=>void)|null)?.();
                    (tx.onabort as (()=>void)|null)?.();
                    return {};
                  }
                  map!.set(value.key,value);
                  return {};
                },
                clear(){
                  if(mode!=='readwrite')throw Error('Read-only transaction');
                  map!.clear();
                  return {};
                }
              };
            }};
            if(!options.abortPut)queueMicrotask(()=>{queueMicrotask(()=>(tx.oncomplete as (()=>void)|null)?.());});
            return tx;
          }
        };
        req.result=db;
        if(isNew)(req.onupgradeneeded as (()=>void)|null)?.();
        (req.onsuccess as (()=>void)|null)?.();
      });
      return req;
    }
  };
  (globalThis as Record<string,unknown>).indexedDB=fake;
  return ()=>{
    if(prev===undefined)delete (globalThis as Record<string,unknown>).indexedDB;
    else (globalThis as Record<string,unknown>).indexedDB=prev;
  };
}

describe('Shared learning-history wiring and fail-closed transactions',()=>{
  it('validates topic learning keys across M02-M08 and exposes stable UI messages',()=>{
    expect(LEARNING_STORAGE_BLOCKED).toContain('remains closed');
    expect(LEARNING_ATTEMPT_NOT_SAVED).toContain('could not be saved');
    for(const t of ['M02','M03','M04','M05','M06','M07','M08']){
      expect(topicLearningKey(t,'0.1.0-draft',`${t}-P001`,'primary').topicId).toBe(t);
    }
    expect(()=>topicLearningKey('X01','0.1.0','P001','primary')).toThrow();
    expect(()=>topicLearningKey('M02','','M02-P001','primary')).toThrow();
  });

  it('commits exposure before reveal, downgrades attempts after exposure, and stays formative after clear',async()=>{
    const restore=installMemoryIndexedDB();
    try{
      const key=topicLearningKey('M04','0.1.0-editorial-draft','M04-P008','primary');
      let revealed=false;
      await revealAfterExposure(key,'hint',()=>{revealed=true;});
      expect(revealed).toBe(true);
      const afterAttempt=await recordFormativeAttempt(key,true);
      expect(afterAttempt.exposures).toEqual(['hint']);
      expect(afterAttempt.attempts[0]!.credit).toBe('assisted');
      const all=await listLearningHistory();
      expect(all).toHaveLength(1);

      await clearLearningHistory();
      const postClear=await recordFormativeAttempt(key,true);
      expect(postClear.priorHistory).toBe('unknown');
      expect(postClear.attempts[0]!.credit).toBe('formative');
    }finally{restore();}
  });

  it('fails closed without running reveal callback when IndexedDB open or write aborts',async()=>{
    const key=topicLearningKey('M06','0.3.1-editorial-draft','M06-P008','primary');
    let restore=installMemoryIndexedDB({failOpen:true});
    try{
      let revealed=0;
      await expect(revealAfterExposure(key,'solution',()=>{revealed++;})).rejects.toThrow();
      expect(revealed).toBe(0);
    }finally{restore();}

    restore=installMemoryIndexedDB({abortPut:true});
    try{
      let revealed=0;
      await expect(recordExposure(key,'case')).rejects.toThrow();
      await expect(revealAfterExposure(key,'case',()=>{revealed++;})).rejects.toThrow();
      expect(revealed).toBe(0);
      expect(()=>reduceLearningHistory(key,undefined,{kind:'attempt',id:crypto.randomUUID(),correct:true})).not.toThrow();
    }finally{restore();}
  });
});
