import assert from 'node:assert/strict';

export function candidateBrowserSpecs(proposal){
  return [
    {path:'tests/candidate/e2e/routes.spec.ts',titles:['local candidate all 312 routes /','local candidate all 312 routes /Theory-of-machines/','candidate artifact identity, exact SVG bytes and isolation','candidate cold direct lesson route byte budgets']},
    {path:'tests/candidate/e2e/learning-history.spec.ts',titles:['learning history serializes cross-tab exposure and attempts','protected callback waits for commit and fails closed on storage error']},
    ...proposal.topics.flatMap(t=>t.browserSpecs)
  ];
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
