import {useCallback,useEffect,useRef,useState} from 'react';
import {learningKey} from './learning-history';
import type {Exposure,LearningKey} from './learning-history';
import {listLearningHistory,recordFormativeAttempt,revealAfterExposure} from './learning-history-store';

export const LEARNING_STORAGE_BLOCKED='Learning history could not be saved. The protected material remains closed.';
export const LEARNING_ATTEMPT_NOT_SAVED='Learning history could not be saved.';

export type LearningGuard={
  busy:boolean;
  error:string;
  clearError:()=>void;
  expose:(key:LearningKey,exposure:Exposure,reveal:()=>void,after?:(isCurrent:()=>boolean)=>void|Promise<void>)=>Promise<boolean>;
  attempt:(key:LearningKey,correct:boolean)=>Promise<boolean>;
  run:<T>(work:(isCurrent:()=>boolean)=>Promise<T>)=>Promise<{current:boolean;value?:T;error?:unknown}>;
  cancel:()=>void;
};

/** Serializes protected reveals and formative attempt writes per card/scope while cancelling stale callbacks across navigation, variant changes, resets, or unmounts. */
export function useLearningGuard(scopeKey:string):LearningGuard{
  const mounted=useRef(true);
  const epoch=useRef(0);
  const inFlight=useRef(0);
  const seq=useRef(0);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');

  useEffect(()=>{
    mounted.current=true;
    return()=>{mounted.current=false;epoch.current++;inFlight.current=0;};
  },[]);

  useEffect(()=>{
    epoch.current++;
    inFlight.current=0;
    setBusy(false);
    setError('');
  },[scopeKey]);

  const cancel=useCallback(()=>{
    epoch.current++;
    inFlight.current=0;
    if(mounted.current)setBusy(false);
  },[]);

  const clearError=useCallback(()=>{if(mounted.current)setError('');},[]);

  const expose=useCallback(async(
    key:LearningKey,
    exposure:Exposure,
    reveal:()=>void,
    after?:(isCurrent:()=>boolean)=>void|Promise<void>
  ):Promise<boolean>=>{
    if(inFlight.current!==0)return false;
    const myEpoch=epoch.current,token=++seq.current;
    inFlight.current=token;
    setBusy(true);
    setError('');
    const isCurrent=()=>mounted.current&&epoch.current===myEpoch;
    let committed=false;
    try{
      await revealAfterExposure(key,exposure,()=>{
        committed=true;
        if(isCurrent())reveal();
      });
    }catch{
      if(inFlight.current===token)inFlight.current=0;
      if(isCurrent()){setError(LEARNING_STORAGE_BLOCKED);setBusy(false);}
      return false;
    }
    try{
      if(committed&&isCurrent()&&after)await after(isCurrent);
      return committed&&isCurrent();
    }finally{
      if(inFlight.current===token)inFlight.current=0;
      if(isCurrent())setBusy(false);
    }
  },[]);

  const attempt=useCallback(async(key:LearningKey,correct:boolean):Promise<boolean>=>{
    const myEpoch=epoch.current;
    const isCurrent=()=>mounted.current&&epoch.current===myEpoch;
    try{
      await recordFormativeAttempt(key,correct);
      return isCurrent();
    }catch{
      return false;
    }
  },[]);

  const run=useCallback(async<T,>(work:(isCurrent:()=>boolean)=>Promise<T>):Promise<{current:boolean;value?:T;error?:unknown}>=>{
    if(inFlight.current!==0)return {current:false};
    const myEpoch=epoch.current,token=++seq.current;
    inFlight.current=token;
    setBusy(true);
    setError('');
    const isCurrent=()=>mounted.current&&epoch.current===myEpoch;
    try{
      const value=await work(isCurrent);
      return {current:isCurrent(),value};
    }catch(err){
      return {current:isCurrent(),error:err};
    }finally{
      if(inFlight.current===token)inFlight.current=0;
      if(isCurrent())setBusy(false);
    }
  },[]);

  return {busy,error,clearError,expose,attempt,run,cancel};
}

/** Stable LearningKey constructor for topic content items. */
export function topicLearningKey(topicId:string,contentVersion:string,itemId:string,variantId='primary'):LearningKey{
  const key={topicId,contentVersion,itemId,variantId};
  learningKey(key);
  return key;
}

export type PersistedAssistanceState={
  status:'pending'|'ready'|'failed';
  hasExposure:(itemId:string,variantId?:string,exposure?:Exposure)=>boolean;
};

/** Hydrates persisted exposure keys for a topic/content version without auto-revealing protected content. */
export function usePersistedAssistance(topicId:string,contentVersion:string):PersistedAssistanceState{
  const epoch=useRef(0);
  const [status,setStatus]=useState<'pending'|'ready'|'failed'>('pending');
  const [exposuresByKey,setExposuresByKey]=useState<Readonly<Record<string,readonly Exposure[]>>>({});

  useEffect(()=>{
    let active=true;
    const myEpoch=++epoch.current;
    const load=()=>{
      void listLearningHistory().then(rows=>{
        if(!active||epoch.current!==myEpoch)return;
        const matched:Record<string,readonly Exposure[]>={};
        for(const r of rows){
          if(r.key.topicId===topicId&&r.key.contentVersion===contentVersion&&r.exposures.length>0){
            matched[`${r.key.itemId}\0${r.key.variantId}`]=r.exposures;
          }
        }
        setExposuresByKey(matched);
        setStatus('ready');
      }).catch(()=>{
        if(!active||epoch.current!==myEpoch)return;
        setStatus('failed');
      });
    };
    setStatus('pending');
    setExposuresByKey({});
    load();
    if(typeof window!=='undefined'){
      const onUpdate=()=>{if(active&&epoch.current===myEpoch)load();};
      window.addEventListener('tomm-learning-history-changed',onUpdate);
      window.addEventListener('storage',onUpdate);
      return()=>{active=false;epoch.current++;window.removeEventListener('tomm-learning-history-changed',onUpdate);window.removeEventListener('storage',onUpdate);};
    }
    return()=>{active=false;epoch.current++;};
  },[topicId,contentVersion]);

  const hasExposure=useCallback(
    (itemId:string,variantId='primary',exposure?:Exposure)=>{
      const list=exposuresByKey[`${itemId}\0${variantId}`];
      return !!list&&(exposure?list.includes(exposure):list.length>0);
    },
    [exposuresByKey]
  );

  return {status,hasExposure};
}
