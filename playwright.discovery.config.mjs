import {defineConfig} from '@playwright/test';
import {readTechnicalProposal} from './scripts/p4a-r2-technical-policy.mjs';

if(!process.argv.includes('--list'))throw Error('Draft browser inventory supports discovery only');
const proposal=readTechnicalProposal();
export default defineConfig({
  testDir:'.',
  testMatch:['**/tests/candidate/e2e/*.spec.ts',...proposal.topics.flatMap(t=>t.browserSpecs.map(s=>'**/'+s.path))],
  forbidOnly:true,
  projects:['chromium','firefox','webkit'].map(name=>({name})),
  reporter:'json'
});
