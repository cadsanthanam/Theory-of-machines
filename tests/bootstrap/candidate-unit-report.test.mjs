import {it,expect} from 'vitest';
import {verifyCandidateUnitReport} from '../../scripts/candidate-unit-report.mjs';
function reportChecks(verify){
  const path='topics/M03-four-bar/tests/model.test.ts';
  const scope={topics:[{unitSpecs:[{path,titles:['model first','model second']}]}]};
  const report={success:true,numTotalTests:2,numPassedTests:2,numFailedTests:0,numPendingTests:0,numTodoTests:0,testResults:[{name:'/checkout/'+path,status:'passed',assertionResults:[{fullName:'model first',status:'passed'},{fullName:'model second',status:'passed'}]}]};
  if(verify(scope,report,'/checkout')!==2)throw Error('Valid report rejected');
  const cases=[
    ['skipped',r=>r.testResults[0].assertionResults[0].status='skipped'],
    ['todo',r=>r.numTodoTests=1],
    ['missing',r=>r.testResults[0].assertionResults.pop()],
    ['duplicate',r=>r.testResults[0].assertionResults[1].fullName='model first'],
    ['unexpected title',r=>r.testResults[0].assertionResults[1].fullName='other'],
    ['unexpected file',r=>r.testResults[0].name='/elsewhere/'+path],
    ['extra file',r=>r.testResults.push(r.testResults[0])],
    ['failed report',r=>r.success=false],
    ['failed file',r=>r.testResults[0].status='failed'],
    ['count substitution',r=>r.numTotalTests=3],
    ['pending',r=>r.numPendingTests=1],
    ['missing totals',r=>delete r.numFailedTests]
  ];
  for(const [name,mutate] of cases){
    const next=JSON.parse(JSON.stringify(report));mutate(next);let rejected=false;
    try{verify(scope,next,'/checkout');}catch{rejected=true;}
    if(!rejected)throw Error('Accepted '+name);
  }
  let emptyRejected=false;try{verify({topics:[]},report,'/checkout');}catch{emptyRejected=true;}
  if(!emptyRejected)throw Error('Empty scope accepted');
  return 1+cases.length+1;
}
it('accepts exact candidate unit inventory and rejects thirteen report/scope adversaries',()=>expect(reportChecks(verifyCandidateUnitReport)).toBe(14));
