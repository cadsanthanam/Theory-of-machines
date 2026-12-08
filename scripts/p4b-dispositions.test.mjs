import {test} from 'node:test';
import assert from 'node:assert/strict';
import {expectedSteps,evaluateLedger} from './p4b-dispositions.mjs';
const fixture=(mode,archive)=>Array.from(expectedSteps(mode,archive),([id,status])=>({id,status,exitCode:status==='PASS'?0:2,detail:'Unit test fixture',timestamp:'2026-12-08T00:00:00.000Z'}));
for(const [mode,archive] of [['technical',false],['technical',true],['all',true]]){
 test('complete '+mode+' / archive '+archive,()=>assert.equal(evaluateLedger(mode,archive,fixture(mode,archive)).status,mode==='all'?'FORMAL_LOCAL_PASS':'TECHNICAL_PASS_ADMISSION_BLOCKED'));
 for(const [label,mutate] of [
 ['missing step',r=>r.pop()],['duplicate step',r=>r.push(r[0])],['failed command',r=>{r[0].status='FAIL';r[0].exitCode=1;}],
 ['false pass',r=>{r[0].exitCode=1;}],['unexecuted step',r=>{r[0].status='NOT RUN';r[0].exitCode=null;}],
 ['missing timestamp',r=>{delete r[0].timestamp;}],['unexpected step',r=>r.push({...r[0],id:'unapproved-step'})]
 ])test(mode+' rejects '+label+' / archive '+archive,()=>{const rows=fixture(mode,archive);mutate(rows);assert.equal(evaluateLedger(mode,archive,rows).status,'FAIL');});
}
test('technical cannot claim formal admission',()=>{const rows=fixture('technical',false);const r=rows.find(x=>x.id==='formal-admission');r.status='PASS';r.exitCode=0;assert.equal(evaluateLedger('technical',false,rows).status,'FAIL');});
test('formal cannot skip archive',()=>assert.throws(()=>expectedSteps('all',false)));
