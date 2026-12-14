import assert from 'node:assert/strict';
// Exact ordinary unit report gate; never infer coverage from a total alone.
export function verifyOrdinaryUnitReport(inventory,report,root){
  const fail=message=>{throw Error(message);};
  const normalize=p=>p.replaceAll('\\','/');
  const base=normalize(root).replace(/\/$/,'')+'/';
  const expected=new Map();
  for(const spec of inventory.unitSpecs){
    if(expected.has(spec.path)||!spec.titles.length||new Set(spec.titles).size!==spec.titles.length)fail('Invalid expected unit inventory '+spec.path);
    expected.set(spec.path,new Set(spec.titles));
  }
  if(!expected.size)fail('Empty ordinary unit inventory');
  if(!report||report.success!==true||!Array.isArray(report.testResults))fail('Missing or unsuccessful unit report');
  const count=[...expected.values()].reduce((n,t)=>n+t.size,0);
  if(report.numTotalTests!==count||report.numPassedTests!==count||report.numFailedTests!==0||report.numPendingTests!==0||report.numTodoTests!==0)fail('Ordinary unit totals do not match exact passing inventory');
  if(report.testResults.length!==expected.size)fail('Ordinary unit file count mismatch');
  const seen=new Set();
  for(const file of report.testResults){
    if(typeof file.name!=='string'||file.status!=='passed'||!Array.isArray(file.assertionResults))fail('Invalid or failed ordinary unit file');
    const full=normalize(file.name);
    const path=full.startsWith(base)?full.slice(base.length):full;
    const titles=expected.get(path);
    if(!titles||seen.has(path))fail('Unexpected or duplicate ordinary unit file '+path);
    seen.add(path);
    const passed=new Set();
    for(const a of file.assertionResults){
      if(typeof a.fullName!=='string'||!titles.has(a.fullName)||passed.has(a.fullName)||a.status!=='passed')fail('Unexpected, duplicate or non-passing ordinary unit test '+path+' '+a.fullName);
      passed.add(a.fullName);
    }
    if(passed.size!==titles.size)fail('Missing ordinary unit tests '+path);
  }
  return count;
}


// A collected test and an executed test have different evidence requirements.
export function verifyBrowserInventory(specs,report,discoveryOnly=false){
  const projects=['chromium','firefox','webkit'];
  const expected=specs.flatMap(s=>s.titles.flatMap(title=>projects.map(project=>JSON.stringify([s.path,title,project]))));
  const wanted=new Set(expected),seen=new Set();
  assert.equal(wanted.size,expected.length,'Duplicate pinned browser title');
  assert.deepEqual(report.errors,[],'Playwright collector or runner error');
  function walk(suites){
    for(const suite of suites){
      for(const spec of suite.specs??[]){
        const file=spec.file.replaceAll('\\','/').replace(/^\.\//,'');
        for(const test of spec.tests){
          const key=JSON.stringify([file,spec.title,test.projectName]);
          assert.ok(wanted.has(key)&&!seen.has(key),'Unexpected or duplicate browser test '+key);
          seen.add(key);
          if(discoveryOnly)assert.equal(test.results.length,0,'Discovery executed a test');
          else{
            assert.equal(test.status,'expected',key);
            assert.equal(test.results.length,1,key);
            assert.equal(test.results[0].status,'passed',key);
          }
        }
      }
      walk(suite.suites??[]);
    }
  }
  walk(report.suites);
  assert.deepEqual(seen,wanted,'Browser file, title or engine inventory differs');
  if(!discoveryOnly){
    assert.equal(report.stats.expected,wanted.size);
    for(const key of ['unexpected','skipped','flaky'])assert.equal(report.stats[key],0,key);
  }
  return seen.size;
}
