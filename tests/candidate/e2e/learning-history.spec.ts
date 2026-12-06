// Actual browser IndexedDB transactions using exact shared source transpiled by the
// pinned compiler. Test modules are intercepted only here, never bundled or served by the app.
import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import type {Page} from '@playwright/test';
import type * as Store from '../../../src/shared/learning-history-store';
const prefix='/__p3a_test__/';
const names=['scientific-run','notebook-codec','learning-history','learning-history-store'];
const source=new Map(names.map(name=>[name,ts.transpileModule(readFileSync('src/shared/'+name+'.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,verbatimModuleSyntax:true}}).outputText]));
const key={topicId:'M02',contentVersion:'test-only',itemId:'M02-P009',variantId:'primary'};
async function setup(page:Page){
 await page.route('**/'+prefix.slice(1)+'**',async route=>{
  const name=new URL(route.request().url()).pathname.slice(prefix.length).replace(/\.js$/,'');
  const body=source.get(name);if(body===undefined){await route.abort();return;}
  await route.fulfill({contentType:'text/javascript; charset=utf-8',body});
 });
 await page.goto('/');
}
test('learning history serializes cross-tab exposure and attempts',async({context,page})=>{
 const other=await context.newPage();await setup(page);await setup(other);
 const path=prefix+'learning-history-store.js';
 await Promise.all([page.evaluate(async({path,key})=>{const s=await import(path) as typeof Store;await s.recordExposure(key,'hint');},{path,key}),other.evaluate(async({path,key})=>{const s=await import(path) as typeof Store;await s.recordExposure(key,'solution');},{path,key})]);
 const result=await page.evaluate(async({path,key})=>{const s=await import(path) as typeof Store;await s.recordFormativeAttempt(key,true);return s.listLearningHistory();},{path,key});
 expect(result).toHaveLength(1);expect(new Set(result[0]!.exposures)).toEqual(new Set(['hint','solution']));expect(result[0]!.attempts[0]!.credit).toBe('assisted');
 await other.reload();const after=await other.evaluate(async path=>{const s=await import(path) as typeof Store;return s.listLearningHistory();},path);expect(after).toEqual(result);
 await page.evaluate(async path=>{const s=await import(path) as typeof Store;await s.clearLearningHistory();},path);
 const cleared=await other.evaluate(async({path,key})=>{const s=await import(path) as typeof Store;return s.recordFormativeAttempt(key,true);},{path,key});
 expect(cleared.priorHistory).toBe('unknown');expect(cleared.attempts[0]!.credit).toBe('formative');
});
test('protected callback waits for commit and fails closed on storage error',async({page})=>{
 await setup(page);const path=prefix+'learning-history-store.js';
 const result=await page.evaluate(async({path,key})=>{
  const s=await import(path) as typeof Store;
  let reveal=0;await s.revealAfterExposure(key,'case',()=>{reveal++;});
  const after=await s.listLearningHistory();
  const original=IDBFactory.prototype.open;let blocked=false;
  try{IDBFactory.prototype.open=()=>{throw Error('Synthetic storage failure');};await s.revealAfterExposure(key,'solution',()=>{reveal++;});}catch{blocked=true;}finally{IDBFactory.prototype.open=original;}
  return {reveal,blocked,after};
 },{path,key});
 expect(result.reveal).toBe(1);expect(result.blocked).toBe(true);expect(result.after[0]!.exposures).toEqual(['case']);
});
