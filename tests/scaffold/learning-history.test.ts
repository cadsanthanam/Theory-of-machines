import {describe,it,expect} from 'vitest';
import {learningKey,reduceLearningHistory,validateLearningHistory,validateLearningSet} from '../../src/shared/learning-history';
const k={topicId:'M02',contentVersion:'0.5.0-editorial-draft',itemId:'M02-P009',variantId:'primary'};
const attempt=(n:number)=>({kind:'attempt' as const,id:'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),correct:true});
describe('descriptive learning provenance, fail closed',()=>{
 it('unknown prior history never grants independent credit',()=>{
  const a=reduceLearningHistory(k,undefined,attempt(1));
  expect(a.priorHistory).toBe('unknown');expect(a.attempts[0]?.credit).toBe('formative');
  expect(()=>validateLearningHistory({...a,attempts:[{...a.attempts[0],credit:'independent'}]})).toThrow();
 });
 it('keeps exposure across attempts and never turns assisted into independent',()=>{
  let a=reduceLearningHistory(k,undefined,{kind:'exposure',exposure:'hint'});
  a=reduceLearningHistory(k,a,attempt(2));a=reduceLearningHistory(k,a,{kind:'exposure',exposure:'solution'});
  expect(a.attempts[0]?.credit).toBe('assisted');expect(a.exposures).toEqual(['hint','solution']);
  expect(()=>reduceLearningHistory(k,a,attempt(2))).toThrow();
 });
 it('separates content and variants; rejects cross-key reuse',()=>{
  const a=reduceLearningHistory(k,undefined,attempt(1)),v={...k,variantId:'reserve'};
  expect(learningKey(k)).not.toBe(learningKey(v));expect(()=>reduceLearningHistory(v,a,attempt(2))).toThrow();
  expect(()=>validateLearningSet([a,a])).toThrow();
 });
 it('cleared or missing history returns unknown rather than unseen',()=>{
  const a=reduceLearningHistory(k,undefined,{kind:'exposure',exposure:'case'});
  expect(a.exposures).toEqual(['case']);const b=reduceLearningHistory(k,undefined,attempt(3));
  expect(b.priorHistory).toBe('unknown');expect(b.attempts[0]?.credit).toBe('formative');
 });
 it('rejects corrupt identities, extra fields and bounded attempts',()=>{
  expect(()=>reduceLearningHistory({...k,itemId:'../bad'},undefined,attempt(1))).toThrow();
  expect(()=>reduceLearningHistory(k,undefined,{...attempt(1),independent:true} as unknown as Parameters<typeof reduceLearningHistory>[2])).toThrow();
  let a=reduceLearningHistory(k,undefined,attempt(1));
  for(let i=2;i<=128;i++)a=reduceLearningHistory(k,a,attempt(i));
  expect(()=>reduceLearningHistory(k,a,attempt(129))).toThrow();
 });
});
