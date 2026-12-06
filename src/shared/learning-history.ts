// E1/S3: local descriptive exposure history, never an exam or independent-credit authority.
// The notebook v1 store and its historical rows are intentionally not migrated.
import {canonicalJson,immutableJson} from './scientific-run';
import {exact,utf8Size} from './notebook-codec';
export type Exposure='hint'|'solution'|'case';
export type LearningKey=Readonly<{topicId:string;contentVersion:string;itemId:string;variantId:string}>;
export type Attempt=Readonly<{id:string;correct:boolean;credit:'formative'|'assisted';sequence:number}>;
export type LearningHistory=Readonly<{version:1;key:LearningKey;revision:number;exposures:readonly Exposure[];attempts:readonly Attempt[];priorHistory:'unknown'}>;
export type LearningEvent={kind:'exposure';exposure:Exposure}|{kind:'attempt';id:string;correct:boolean};
export const LEARNING_HISTORY_CAP=1024*1024,LEARNING_HISTORY_MAX_ITEMS=4096,MAX_ATTEMPTS=128;
const id=/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/;
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const isExposure=(v:unknown):v is Exposure=>v==='hint'||v==='solution'||v==='case';
export function validateLearningKey(raw:unknown):LearningKey{
 if(!exact(raw,['topicId','contentVersion','itemId','variantId'])||typeof raw.topicId!=='string'||!/^[MKGCFDV][0-9]{2}$/.test(raw.topicId)||
  typeof raw.contentVersion!=='string'||!id.test(raw.contentVersion)||typeof raw.itemId!=='string'||!id.test(raw.itemId)||typeof raw.variantId!=='string'||!id.test(raw.variantId))throw Error('Invalid learning identity.');
 return immutableJson(raw) as LearningKey;
}
export function learningKey(raw:unknown):string{return canonicalJson(validateLearningKey(raw));}
export function validateLearningHistory(raw:unknown):LearningHistory{
 if(!exact(raw,['version','key','revision','exposures','attempts','priorHistory'])||raw.version!==1||raw.priorHistory!=='unknown'||typeof raw.revision!=='number'||!Number.isSafeInteger(raw.revision)||raw.revision<0||
  !Array.isArray(raw.exposures)||raw.exposures.some(v=>!isExposure(v))||new Set(raw.exposures).size!==raw.exposures.length||!Array.isArray(raw.attempts)||raw.attempts.length>MAX_ATTEMPTS)throw Error('Invalid learning history.');
 validateLearningKey(raw.key);
 let last=0;const ids=new Set<string>();
 for(const a of raw.attempts){
  if(!exact(a,['id','correct','credit','sequence'])||typeof a.id!=='string'||!uuid.test(a.id)||ids.has(a.id)||typeof a.correct!=='boolean'||(a.credit!=='formative'&&a.credit!=='assisted')||typeof a.sequence!=='number'||!Number.isSafeInteger(a.sequence)||a.sequence<=last||a.sequence>raw.revision)throw Error('Invalid formative attempt history.');
  if(a.credit==='assisted'&&!raw.exposures.length)throw Error('Inconsistent assistance history.');
  ids.add(a.id);last=a.sequence;
 }
 if(raw.revision<raw.attempts.length+raw.exposures.length)throw Error('Invalid history sequence.');
 return immutableJson(raw) as LearningHistory;
}
export function reduceLearningHistory(key:LearningKey,previous:unknown,event:LearningEvent):LearningHistory{
 const k=validateLearningKey(key);
 const prior=previous===undefined?{version:1 as const,key:k,revision:0,exposures:[] as Exposure[],attempts:[] as Attempt[],priorHistory:'unknown' as const}:validateLearningHistory(previous);
 if(learningKey(prior.key)!==learningKey(k))throw Error('Learning identity mismatch.');
 if(!Number.isSafeInteger(prior.revision+1))throw Error('Learning history sequence limit reached.');
 const revision=prior.revision+1;
 if(event.kind==='exposure'){
  if(!exact(event,['kind','exposure'])||!isExposure(event.exposure))throw Error('Invalid exposure.');
  return validateLearningHistory({...prior,revision,exposures:[...new Set([...prior.exposures,event.exposure])]});
 }
 if(!exact(event,['kind','id','correct'])||event.kind!=='attempt'||typeof event.id!=='string'||!uuid.test(event.id)||typeof event.correct!=='boolean')throw Error('Invalid attempt.');
 if(prior.attempts.length>=MAX_ATTEMPTS||prior.attempts.some(a=>a.id===event.id))throw Error('Attempt history limit or duplicate identity.');
 return validateLearningHistory({...prior,revision,attempts:[...prior.attempts,{id:event.id,correct:event.correct,credit:prior.exposures.length?'assisted':'formative',sequence:revision}]});
}
export function validateLearningSet(raw:unknown):LearningHistory[]{
 if(!Array.isArray(raw)||raw.length>LEARNING_HISTORY_MAX_ITEMS)throw Error('Learning history capacity reached.');
 const rows=raw.map(validateLearningHistory),keys=rows.map(r=>learningKey(r.key));
 if(new Set(keys).size!==keys.length||utf8Size(canonicalJson(rows))>LEARNING_HISTORY_CAP)throw Error('Learning history capacity or duplicate key.');
 return rows;
}
