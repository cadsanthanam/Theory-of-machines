import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {activities,problems,reasonAnswers,sourceSpans,initialExplore,protectedCase} from '../lesson';
import {assetBlobs,assetUrls,artwork,teachingArtwork} from '../artwork';
import {parseInteger,checkProblem,checkStar} from '../answers';
const data=JSON.parse(readFileSync(new URL('../draft/fixtures.json',import.meta.url),'utf8')) as {problemKeys:{id:string;expected:Record<string,unknown>;scored:boolean}[]};
describe('M02 exact learning contracts',()=>{
 it('six-section pinned content and all assets mapped by role',()=>{
  expect(problems).toHaveLength(16);expect(activities).toHaveLength(4);
  expect(activities.flatMap(a=>a.cases)).toHaveLength(10);expect(artwork).toHaveLength(23);
  expect(Object.keys(assetUrls)).toHaveLength(53);expect(Object.keys(assetBlobs)).toHaveLength(53);expect(Object.keys(teachingArtwork)).toHaveLength(7);
  expect(problems.every(p=>sourceSpans[p.id+'/question' as keyof typeof sourceSpans]&&p.hints.length===2&&p.solution.length>0)).toBe(true);
  expect(initialExplore.some(id=>protectedCase(id))).toBe(false);
 });
 for(const p of problems)it(p.id+' exact answer contract',()=>{
  const key=data.problemKeys.find(k=>k.id===p.id)!;
  if(!key.scored){expect(checkProblem(p,{})).toBe(false);return;}
  const r=Object.fromEntries(p.fields.map(f=>[f.key,f.kind==='reason'?reasonAnswers[f.reason]:Array.isArray(key.expected[f.key])?(key.expected[f.key] as unknown[]).map(String):String(key.expected[f.key])]));
  expect(checkProblem(p,r)).toBe(true);
  expect(checkProblem(p,{...r,extra:'1'})).toBe(false);
  for(const f of p.fields){const missing={...r};delete missing[f.key];expect(checkProblem(p,missing)).toBe(false);
   const wrong=Array.isArray(r[f.key])?[...(r[f.key] as string[]),'unknown']:'not an answer';expect(checkProblem(p,{...r,[f.key]:wrong})).toBe(false);}
 });
 it('exact bounded signed integers',()=>{
  for(const [raw,want] of [['  −1 ', -1],['+120',120],['-0',0],['0001',1],['-120',-120]] as const)expect(parseInteger(raw)).toBe(want);
  for(const raw of ['','1.0','1e0','Infinity','121','-121','00001','+ 1','1mm','1−',1,null])expect(parseInteger(raw)).toBeUndefined();
 });
 it('all nine reference anchors for the ternary and quaternary cases and binary rule',()=>{
  for(const [id,joint,members] of [['M02-F03','J3',[1,2,3]],['M02-F10','J1',[0,1,2,3]]] as const)for(const anchor of members){
   const edges=members.filter(m=>m!==anchor).map(m=>[m,anchor].sort((a,b)=>a-b).join(':'));
   expect(checkStar(id,joint,String(anchor),edges)).toBe(true);expect(checkStar(id,joint,String(anchor),[...edges,edges[0]])).toBe(false);
  }
 });
});
