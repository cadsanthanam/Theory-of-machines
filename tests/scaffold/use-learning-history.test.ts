// @vitest-environment jsdom
import {act,renderHook,waitFor} from '@testing-library/react';
import {describe,expect,it,vi} from 'vitest';
import * as historyStore from '../../src/shared/learning-history-store';
import type {LearningHistory} from '../../src/shared/learning-history';
import {clearLearningHistory,listLearningHistory,recordExposure,recordFormativeAttempt,revealAfterExposure} from '../../src/shared/learning-history-store';
import {LEARNING_ATTEMPT_NOT_SAVED,LEARNING_STORAGE_BLOCKED,topicLearningKey,useLearningGuard,usePersistedAssistance} from '../../src/shared/use-learning-history';
import {reduceLearningHistory} from '../../src/shared/learning-history';

function installMemoryIndexedDB(options:{failOpen?:boolean;abortPut?:boolean;delayMs?:number}={}){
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
            if(!options.abortPut){
              const finish=()=>{queueMicrotask(()=>(tx.oncomplete as (()=>void)|null)?.());};
              if(options.delayMs)setTimeout(finish,options.delayMs);
              else queueMicrotask(finish);
            }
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

  it('useLearningGuard serializes concurrent work, cancels on Retry/scope change, and fails closed in React',async()=>{
    let release!:()=>void;
    const prev=globalThis.indexedDB;
    const baseRestore=installMemoryIndexedDB({delayMs:20});
    try{
      const keyPrimary=topicLearningKey('M05','0.1.0-editorial-draft','M05-P009','primary');
      const keyReserve=topicLearningKey('M05','0.1.0-editorial-draft','M05-P009','reserve');
      const {result,rerender,unmount}=renderHook(({scope}:{scope:string})=>useLearningGuard(scope),{initialProps:{scope:'M05:problem:M05-P009'}});

      let firstRevealed=0,secondRevealed=0,staleRan=0;
      let p1!:Promise<boolean>,p2!:Promise<boolean>;
      await act(async()=>{
        p1=result.current.expose(keyPrimary,'hint',()=>{firstRevealed++;});
        p2=result.current.expose(keyPrimary,'solution',()=>{secondRevealed++;});
      });
      expect(result.current.busy).toBe(true);
      await act(async()=>{
        expect(await p2).toBe(false);
        expect(await p1).toBe(true);
      });
      expect(firstRevealed).toBe(1);
      expect(secondRevealed).toBe(0);
      expect(result.current.busy).toBe(false);

      // cancel() mid-flight suppresses obsolete reveal and clears busy immediately.
      let canceledReveal=0;
      let pCancel!:Promise<boolean>;
      await act(async()=>{
        pCancel=result.current.expose(keyPrimary,'solution',()=>{canceledReveal++;});
        result.current.cancel();
      });
      expect(result.current.busy).toBe(false);
      await act(async()=>{expect(await pCancel).toBe(false);});
      expect(canceledReveal).toBe(0);
      // Also verify run() + attempt() respect cancel() and scopeKey changes via isCurrent().
      let pRun!:Promise<{current:boolean;value?:string}>;
      await act(async()=>{
        pRun=result.current.run(async isCurrent=>{
          await new Promise<void>(r=>{release=r;});
          if(!isCurrent())return 'stale';
          staleRan++;
          return 'ok';
        });
      });
      rerender({scope:'M05:problem:M05-P010'});
      const res=await act(async()=>{
        release();
        return await pRun;
      });
      expect(res.current).toBe(false);
      expect(staleRan).toBe(0);
      expect(result.current.busy).toBe(false);

      // Concurrent run mutex check and unmount safety
      let ranConcurrent=0;
      await act(async()=>{
        const a=result.current.run(async isCurrent=>{const ok=await result.current.attempt(keyReserve,true);if(isCurrent()&&ok)return 1;return 0;});
        const b=result.current.run(async()=>{ranConcurrent++;return 2;});
        expect((await b).current).toBe(false);
        expect((await a).value).toBe(1);
      });
      expect(ranConcurrent).toBe(0);
      unmount();
    }finally{baseRestore();if(prev===undefined)delete (globalThis as Record<string,unknown>).indexedDB;}

    const failRestore=installMemoryIndexedDB({failOpen:true});
    try{
      const key=topicLearningKey('M03','0.9.0-draft','M03-P009','primary');
      const {result}=renderHook(()=>useLearningGuard('M03:assess:M03-P009:primary:0'));
      let revealed=false;
      const ok=await act(()=>result.current.expose(key,'solution',()=>{revealed=true;}));
      expect(ok).toBe(false);
      expect(revealed).toBe(false);
      expect(result.current.error).toBe(LEARNING_STORAGE_BLOCKED);
      expect(result.current.busy).toBe(false);
    }finally{failRestore();}
  });

  it('keeps the latest hydration when an older read finishes after a refresh',async()=>{
    const key=topicLearningKey('M05','0.1.0','M05-P009');
    const row=reduceLearningHistory(key,undefined,{kind:'exposure',exposure:'hint'});
    let finish!:(rows:LearningHistory[])=>void;
    const reads=vi.spyOn(historyStore,'listLearningHistory')
      .mockImplementationOnce(()=>new Promise(resolve=>{finish=resolve;}))
      .mockResolvedValueOnce([]);
    const hook=renderHook(()=>usePersistedAssistance(key.topicId,key.contentVersion));
    try{
      await act(async()=>{window.dispatchEvent(new Event('tomm-learning-history-changed'));});
      expect(hook.result.current.status).toBe('ready');
      await act(async()=>{finish([row]);});
      expect(hook.result.current.hasExposure(key.itemId)).toBe(false);
    }finally{hook.unmount();reads.mockRestore();}
  });

  it('usePersistedAssistance hydrates variants cleanly and stays failed when storage errors',async()=>{
    const restore=installMemoryIndexedDB();
    try{
      await recordExposure(topicLearningKey('M03','0.9.0-draft','M03-P009','primary'),'hint');
      const {result}=renderHook(()=>usePersistedAssistance('M03','0.9.0-draft'));
      await waitFor(()=>expect(result.current.status).toBe('ready'));
      expect(result.current.hasExposure('M03-P009','primary')).toBe(true);
      expect(result.current.hasExposure('M03-P009','primary','hint')).toBe(true);
      expect(result.current.hasExposure('M03-P009','primary','solution')).toBe(false);
      expect(result.current.hasExposure('M03-P009','alternate')).toBe(false);
      await act(async()=>{await recordExposure(topicLearningKey('M03','0.9.0-draft','M03-P009','alternate'),'solution');});
      await waitFor(()=>expect(result.current.hasExposure('M03-P009','alternate','solution')).toBe(true));
    }finally{restore();}

    const failRestore=installMemoryIndexedDB({failOpen:true});
    try{
      const {result}=renderHook(()=>usePersistedAssistance('M02','0.5.0-editorial-draft'));
      await waitFor(()=>expect(result.current.status).toBe('failed'));
      expect(result.current.hasExposure('M02-P009','primary')).toBe(false);
    }finally{failRestore();}
  });
});
