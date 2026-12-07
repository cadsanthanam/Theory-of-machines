import {readFileSync} from 'node:fs';
import {readCandidateScope} from './candidate-policy.mjs';
import {verifyCandidateUnitReport} from './candidate-unit-report.mjs';
if(process.env.TOMM_BUILD_MODE!=='candidate')throw Error('Explicit local candidate mode required.');
const scope=readCandidateScope();
const report=JSON.parse(readFileSync('candidate-evidence/unit-results.json','utf8'));
const count=verifyCandidateUnitReport(scope,report,process.cwd());
console.log('Candidate exact unit inventory passed: '+count+' tests; baseline reports separately required.');
