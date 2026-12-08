import assert from 'node:assert/strict';
import {test} from 'node:test';
import {verifyBrowserInventory} from './browser-inventory.mjs';

const pinned=[{path:'topic.spec.ts',titles:['first','second']}];
function report(list=false){
  const specs=pinned[0].titles.map(title=>({file:pinned[0].path,title,tests:['chromium','firefox','webkit'].map(projectName=>({
    projectName,status:'expected',results:list?[]:[{status:'passed'}]
  }))}));
  return {errors:[],stats:{expected:6,unexpected:0,skipped:0,flaky:0},suites:[{specs}]};
}
test('discovery cannot stand in for browser execution',()=>{
  assert.equal(verifyBrowserInventory(pinned,report(true),true),6);
  assert.throws(()=>verifyBrowserInventory(pinned,report(true)));
  assert.throws(()=>verifyBrowserInventory(pinned,report(),true));
});
test('duplicate and omitted tests with unchanged totals fail',()=>{
  const result=report();
  result.suites[0].specs[1].title='first';
  assert.throws(()=>verifyBrowserInventory(pinned,result));
});
test('collector errors and retried cases cannot pass an exact report',()=>{
  const result=report();
  result.errors.push({message:'Collection failed'});
  assert.throws(()=>verifyBrowserInventory(pinned,result));
  result.errors=[];
  result.suites[0].specs[0].tests[0].results.push({status:'passed'});
  assert.throws(()=>verifyBrowserInventory(pinned,result));
});
