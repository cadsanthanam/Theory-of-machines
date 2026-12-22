import { defineConfig, devices } from '@playwright/test';
// TOMM_E2E_PORT lets two checkouts on one machine run browser tests at once. Default 4173.
// The web server inherits this environment, so scripts/serve-build.mjs listens on the same port.
const rawPort=process.env.TOMM_E2E_PORT||'4173'; // empty means unset
if(!/^[1-9][0-9]{0,4}$/.test(rawPort)||Number(rawPort)>65535)throw new Error('TOMM_E2E_PORT must be an integer port from 1 to 65535, got '+JSON.stringify(rawPort));
const origin='http://127.0.0.1:'+Number(rawPort);
export default defineConfig({
  testDir:'.',testMatch:['**/tests/bootstrap/e2e/**/*.spec.ts','**/tests/scaffold/e2e/**/*.spec.ts','**/tests/plant/e2e/**/*.spec.ts','**/topics/**/tests/e2e/**/*.spec.ts'],
  forbidOnly:true,retries:0,workers:2,
  outputDir:'w1-evidence/playwright-results',
  reporter:[['list'],['json',{outputFile:'w1-evidence/browser-results.json'}]],
  use:{baseURL:origin,trace:'retain-on-failure',screenshot:'only-on-failure'},
  webServer:{command:'node scripts/serve-build.mjs',url:origin+'/',reuseExistingServer:false,timeout:15000},
  projects:[
    {name:'chromium',use:{...devices['Desktop Chrome']}},
    {name:'firefox',use:{...devices['Desktop Firefox']}},
    {name:'webkit',use:{...devices['Desktop Safari']}}
  ]
});
