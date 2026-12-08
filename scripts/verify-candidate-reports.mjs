import {readFileSync} from 'node:fs';
import {readCandidateScope} from './candidate-policy.mjs';
import {candidateBrowserSpecs,verifyBrowserInventory} from './browser-inventory.mjs';

const report=JSON.parse(readFileSync('candidate-evidence/browser-results.json','utf8'));
const count=verifyBrowserInventory(candidateBrowserSpecs(readCandidateScope()),report);
console.log('Candidate exact browser inventory passed: '+count+' executions.');
