// Separate versioned IDB database: legacy notebook v1 stays readable by existing M01 builds.
// No import/backup API for this local history. Deleting it cannot establish unseen status.
import {learningKey,reduceLearningHistory,validateLearningHistory,validateLearningKey,validateLearningSet} from './learning-history';
import type {Exposure,LearningEvent,LearningHistory,LearningKey} from './learning-history';
const DB='tomm-local-learning-history-v1',STORE='history';
type Stored={key:string;history:LearningHistory};
function openHistory():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(DB,1);let blocked=false;
  req.onupgradeneeded=()=>req.result.createObjectStore(STORE,{keyPath:'key'});
  req.onsuccess=()=>{if(blocked){req.result.close();return;}req.result.onversionchange=()=>req.result.close();resolve(req.result);};
  req.onerror=()=>reject(req.error??Error('Learning history unavailable.'));
  req.onblocked=()=>{blocked=true;reject(Error('Close other laboratory tabs and try again.'));};
 });
}
async function transact<T>(mode:IDBTransactionMode,work:(store:IDBObjectStore,done:(value:T)=>void,fail:(error:unknown)=>void)=>void):Promise<T>{
 const db=await openHistory();
 try{return await new Promise<T>((resolve,reject)=>{
  const tx=db.transaction(STORE,mode);let value:T,ready=false,cause:unknown;
  const fail=(error:unknown)=>{cause=error;try{tx.abort();}catch{reject(error);}};
  tx.oncomplete=()=>{if(ready)resolve(value);else reject(Error('Learning history transaction returned no result.'));};
  tx.onabort=()=>reject(cause??tx.error??Error('Learning history transaction failed.'));
  tx.onerror=()=>{cause??=tx.error;};
  try{work(tx.objectStore(STORE),v=>{value=v;ready=true;},fail);}catch(error){fail(error);}
 });}finally{db.close();}
}
function rows(raw:unknown):LearningHistory[]{
 if(!Array.isArray(raw))throw Error('Invalid local learning history.');
 const records=raw.map((v:Stored)=>{const h=validateLearningHistory(v.history);if(v.key!==learningKey(h.key))throw Error('Invalid learning key.');return h;});
 return validateLearningSet(records);
}
async function apply(key:LearningKey,event:LearningEvent):Promise<LearningHistory>{
 const k=validateLearningKey(key),encoded=learningKey(k);
 // getAll, validate, update and cap check all occur in one serialized write transaction.
 return transact('readwrite',(store,done,fail)=>{
  const req=store.getAll();req.onsuccess=()=>{try{
   const all=rows(req.result),prior=all.find(r=>learningKey(r.key)===encoded);
   const next=reduceLearningHistory(k,prior,event);
   validateLearningSet([...all.filter(r=>learningKey(r.key)!==encoded),next]);
   store.put({key:encoded,history:next});done(next);
  }catch(error){fail(error);}};
 });
}
const historyChanged='tomm-learning-history-changed';
function notificationChannel():BroadcastChannel|undefined{
 try{return typeof window.BroadcastChannel==='function'?new window.BroadcastChannel(historyChanged):undefined;}
 catch{return undefined;}
}
export function subscribeLearningHistory(refresh:()=>void):()=>void{
 const channel=notificationChannel();
 if(channel)channel.onmessage=refresh;
 window.addEventListener(historyChanged,refresh);
 window.addEventListener('focus',refresh);
 window.addEventListener('storage',refresh);
 return ()=>{
  channel?.close();
  window.removeEventListener(historyChanged,refresh);
  window.removeEventListener('focus',refresh);
  window.removeEventListener('storage',refresh);
 };
}
function notifyLearningHistoryChanged():void{
 if(typeof window==='undefined')return;
 window.dispatchEvent(new Event(historyChanged));
 const channel=notificationChannel();
 // Notification is best effort. The transaction has already committed.
 try{channel?.postMessage('refresh');}catch{/* A returning tab also refreshes on focus. */}
 finally{channel?.close();}
}
export async function recordExposure(key:LearningKey,exposure:Exposure):Promise<LearningHistory>{const next=await apply(key,{kind:'exposure',exposure});notifyLearningHistoryChanged();return next;}
export async function recordFormativeAttempt(key:LearningKey,correct:boolean):Promise<LearningHistory>{const next=await apply(key,{kind:'attempt',id:crypto.randomUUID(),correct});notifyLearningHistoryChanged();return next;}
// The protected reveal callback must not be executed elsewhere or before transaction completion.
// Caller owns request/route cancellation and displays storage failure; this is not a security boundary.
export async function revealAfterExposure<T>(key:LearningKey,exposure:Exposure,reveal:()=>T):Promise<T>{
 await recordExposure(key,exposure);return reveal();
}
export function listLearningHistory():Promise<LearningHistory[]>{
 return transact('readonly',(store,done,fail)=>{const req=store.getAll();req.onsuccess=()=>{try{done(rows(req.result));}catch(error){fail(error);}};});
}
export async function clearLearningHistory():Promise<void>{
 await transact<void>('readwrite',(store,done)=>{store.clear();done();});
 notifyLearningHistoryChanged();
}
