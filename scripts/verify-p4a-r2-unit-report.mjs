import {readFileSync} from 'node:fs';
import {readTechnicalProposal} from './p4a-r2-technical-policy.mjs';
import {verifyCandidateUnitReport} from './candidate-unit-report.mjs';
const proposal=readTechnicalProposal();
const report=JSON.parse(readFileSync('candidate-evidence/r2-technical-unit-results.json','utf8'));
console.log('Technical-only exact draft unit inventory passed: '+verifyCandidateUnitReport(proposal,report,process.cwd())+' tests; no runtime admission.');
