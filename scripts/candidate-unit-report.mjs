// Exact candidate unit report gate; never infer coverage from a total alone.
export function verifyCandidateUnitReport(scope,report,root){
  const fail=message=>{throw Error(message);};
  const normalize=p=>p.replaceAll('\\','/');
  const base=normalize(root).replace(/\/$/,'')+'/';
  const expected=new Map();
  for(const topic of scope.topics)for(const spec of topic.unitSpecs){
    if(expected.has(spec.path)||!spec.titles.length||new Set(spec.titles).size!==spec.titles.length)fail('Invalid expected unit inventory '+spec.path);
    expected.set(spec.path,new Set(spec.titles));
  }
  if(!expected.size)fail('Empty candidate unit inventory');
  if(!report||report.success!==true||!Array.isArray(report.testResults))fail('Missing or unsuccessful unit report');
  const count=[...expected.values()].reduce((n,t)=>n+t.size,0);
  if(report.numTotalTests!==count||report.numPassedTests!==count||report.numFailedTests!==0||report.numPendingTests!==0||report.numTodoTests!==0)fail('Candidate unit totals do not match exact passing inventory');
  if(report.testResults.length!==expected.size)fail('Candidate unit file count mismatch');
  const seen=new Set();
  for(const file of report.testResults){
    if(typeof file.name!=='string'||file.status!=='passed'||!Array.isArray(file.assertionResults))fail('Invalid or failed candidate unit file');
    const full=normalize(file.name);
    const path=full.startsWith(base)?full.slice(base.length):full;
    const titles=expected.get(path);
    if(!titles||seen.has(path))fail('Unexpected or duplicate candidate unit file '+path);
    seen.add(path);
    const passed=new Set();
    for(const a of file.assertionResults){
      if(typeof a.fullName!=='string'||!titles.has(a.fullName)||passed.has(a.fullName)||a.status!=='passed')fail('Unexpected, duplicate or non-passing candidate unit test '+path+' '+a.fullName);
      passed.add(a.fullName);
    }
    if(passed.size!==titles.size)fail('Missing candidate unit tests '+path);
  }
  return count;
}
