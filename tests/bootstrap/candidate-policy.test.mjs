import {describe,it,expect} from 'vitest';
import {validateScope,assertCandidateSelection,exactOwner,checkOriginalSvg,blobId,verifyPinnedFile,assertTopicModule} from '../../scripts/candidate-policy.mjs';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,readdirSync,readFileSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const scope=()=>({schema:'tomm-local-candidate',version:2,purpose:'local-review-only',topics:[{id:'M03',directory:'M03-four-bar',commit:'a'.repeat(40),scope:'lattice only',rightsDecision:{status:'cleared-for-local-review',approvedBy:'synthetic test',record:'synthetic test only'},files:[{path:'topics/M03-four-bar/topic.ts',blob:'b'.repeat(40)}],browserSpecs:[{path:'topics/M03-four-bar/tests/candidate-browser/m03.spec.ts',blob:'c'.repeat(40),titles:['exact test']}],unitSpecs:[{path:'topics/M03-four-bar/tests/model.test.ts',blob:'d'.repeat(40),titles:['owner suite exact test']}]}]});
describe('isolated candidate scope and exact ownership',()=>{
 it('requires pinned draft and excludes all unselected topics',()=>{
  const s=scope(),a={directory:'M03-four-bar',metadata:{id:'M03',status:'draft'}};
  expect(assertCandidateSelection(s,[a,{directory:'M04-other',metadata:{id:'M04',status:'release-enabled'}}])).toEqual([a]);
  expect(()=>assertCandidateSelection(s,[{...a,metadata:{...a.metadata,status:'ready'}}])).toThrow();
  expect(()=>assertCandidateSelection({...s,topics:[]},[])).toThrow();
 });
 it('rejects absent rights decisions, duplicates, traversal and reference imports',()=>{
  for(const change of [t=>t.rightsDecision.status='pending',t=>t.files.push(t.files[0]),t=>t.files[0].path='topics/M03-four-bar/../topic.ts',t=>t.files[0].path='topics/M03-four-bar/draft/topic.ts',t=>t.unitSpecs=[],t=>t.unitSpecs.push(t.unitSpecs[0]),t=>t.unitSpecs[0].titles=[],t=>t.browserSpecs[0].path='topics/M03-four-bar/tests/e2e/isolation.spec.ts']){
   const s=scope();change(s.topics[0]);expect(()=>validateScope(s)).toThrow();
  }
 });
 it('resolves exact named models without a legacy alias',()=>{
  const o={modelApiVersion:'1.3.0-draft',ownedModels:[{modelId:'lattice',version:'1.3.0-draft'},{modelId:'continuous',version:'0.2.0-draft'},{modelId:'dyad',version:'0.4-draft'}]};
  expect(exactOwner(o,{modelId:'dyad',apiVersion:'0.4-draft'})).toBe(true);
  expect(exactOwner(o,{modelId:'dyad',apiVersion:'0.4.0-draft'})).toBe(false);
  expect(exactOwner(o,{modelId:'continuous',apiVersion:'1.3.0-draft'})).toBe(false);
  expect(exactOwner(o,{apiVersion:'1.3.0-draft'})).toBe(true);
 });
 it('accepts numeric XML entities across all frozen topic SVGs and rejects encoded or malformed SVG payloads',()=>{
  const b=s=>Buffer.from(s);
  expect(checkOriginalSvg(b('<svg xmlns="http://www.w3.org/2000/svg"><path fill="url(#g)"/><text>90&#176; &#8226; &#x3B8; &lt; 180&#176;</text></svg>'))).toBe(true);
  let svgCount=0;
  for(const dir of readdirSync('topics')){
   const assets=join('topics',dir,'assets');if(!existsSync(assets))continue;
   for(const file of readdirSync(assets))if(file.endsWith('.svg')){svgCount++;expect(checkOriginalSvg(readFileSync(join(assets,file)))).toBe(true);}
  }
  expect(svgCount).toBe(188);
  for(const s of ['<script/>','<foreignObject/>','<path onload="x"/>','<image href="x"/>','<path fill="url(https://example.org/x)"/>','<!DOCTYPE x>','<style>@import "x";</style>','<path on&#x6c;oad="x"/>','<path style="&#x40;import \'x\'"/>','<path style="background:url(https&#x3a;//example.org/x)"/>','<path style="background:url(/* */https://example.org/x)"/>','<text>javascript&#58;alert(1)</text>','<text>&#60;script&#62;</text>','<text>&#38;#106;avascript:alert(1)</text>','<text>&#0;</text>','<text>&#10;</text>','<text>&#x7f;</text>','<text>&#xD800;</text>','<text>&#x110000;</text>','<text>&#99999999;</text>','<text>&#92;</text>','<text>&#;</text>','<text>&#x;</text>','<text>&#176</text>','<text>&nbsp;</text>','<&#115;cript/>','<![CDATA[<script/>]]>'])expect(()=>checkOriginalSvg(b('<svg>'+s+'</svg>'))).toThrow();
 });
 it('admits M01 as prerequisite without fabricated candidate smoke specs while blocking standalone empty browserSpecs and tests/e2e specs',()=>{
  const s=scope();
  const m01={id:'M01',directory:'M01-links-joints',commit:'a'.repeat(40),scope:'prerequisite only',rightsDecision:{status:'cleared-for-local-review',approvedBy:'synthetic test',record:'synthetic test only'},files:[{path:'topics/M01-links-joints/topic.ts',blob:'b'.repeat(40)}],browserSpecs:[],unitSpecs:[{path:'topics/M01-links-joints/tests/model.test.ts',blob:'d'.repeat(40),titles:['m01 owner suite']}]};
  expect(()=>validateScope({...s,topics:[m01,s.topics[0]]})).not.toThrow();
  expect(()=>validateScope({...s,topics:[m01]})).toThrow();
  expect(()=>validateScope({...s,topics:[{...s.topics[0],browserSpecs:[]}]})).toThrow();
  expect(()=>validateScope({...s,topics:[{...m01,browserSpecs:[{path:'topics/M01-links-joints/tests/e2e/session.spec.ts',blob:'c'.repeat(40),titles:['test']}]},s.topics[0]]})).toThrow();
 });
 it('checks exact bytes and refuses an unscoped topic module',()=>{
  const root=mkdtempSync(join(tmpdir(),'tomm-candidate-'));
  try{const s=scope(),f=s.topics[0].files[0],full=join(root,f.path);mkdirSync(join(root,'topics/M03-four-bar'),{recursive:true});writeFileSync(full,'approved bytes');f.blob=blobId(Buffer.from('approved bytes'));
   expect(verifyPinnedFile(root,f.path,f.blob).toString()).toBe('approved bytes');assertTopicModule(s,root,full);
   expect(()=>assertTopicModule(s,root,join(root,'topics/M04-other/topic.ts'))).toThrow();
   writeFileSync(full,'changed bytes');expect(()=>verifyPinnedFile(root,f.path,f.blob)).toThrow();
  }finally{rmSync(root,{recursive:true,force:true});}
 });
});
