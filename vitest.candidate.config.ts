import {defineConfig} from 'vitest/config';
import react from '@vitejs/plugin-react';
import {readCandidateScope} from './scripts/candidate-policy.mjs';
if(process.env.TOMM_BUILD_MODE!=='candidate')throw Error('Explicit local candidate mode required.');
const scope=readCandidateScope();
export default defineConfig({plugins:[react()],test:{
  include:scope.topics.flatMap(t=>t.unitSpecs.map(s=>s.path)),
  environment:'node',passWithNoTests:false,allowOnly:false,retry:0,
  reporters:['default','json'],outputFile:{json:'candidate-evidence/unit-results.json'}
}});
