// Native draft-unit testing only. Does not enable any draft runtime registry entry.
import {defineConfig} from 'vitest/config';
import react from '@vitejs/plugin-react';
import {readTechnicalProposal} from './scripts/p4a-r2-technical-policy.mjs';
const proposal=readTechnicalProposal();
export default defineConfig({plugins:[react()],test:{
 include:proposal.topics.flatMap(t=>t.unitSpecs.map(s=>s.path)),
 environment:'node',passWithNoTests:false,allowOnly:false,retry:0,
 reporters:['default','json'],outputFile:{json:'candidate-evidence/r2-technical-unit-results.json'}
}});
