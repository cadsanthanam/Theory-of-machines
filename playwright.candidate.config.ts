import {defineConfig,devices} from '@playwright/test';
import {readCandidateScope} from './scripts/candidate-policy.mjs';
if(process.env.TOMM_BUILD_MODE!=='candidate')throw Error('Explicit local candidate mode required.');
const scope=readCandidateScope();
const topicSpecs=scope.topics.flatMap(t=>t.browserSpecs.map(s=>'**/'+s.path));
export default defineConfig({
 testDir:'.',testMatch:['**/tests/candidate/e2e/routes.spec.ts','**/tests/candidate/e2e/learning-history.spec.ts',...topicSpecs],
 forbidOnly:true,retries:0,workers:2,timeout:60000,
 outputDir:'candidate-evidence/playwright-results',
 reporter:[['list'],['json',{outputFile:'candidate-evidence/browser-results.json'}]],
 use:{baseURL:'http://127.0.0.1:4174',trace:'retain-on-failure',screenshot:'only-on-failure'},
 webServer:{command:'node scripts/serve-build.mjs',url:'http://127.0.0.1:4174/',reuseExistingServer:false,timeout:30000},
 projects:[{name:'chromium',use:{...devices['Desktop Chrome']}},{name:'firefox',use:{...devices['Desktop Firefox']}},{name:'webkit',use:{...devices['Desktop Safari']}}]
});
