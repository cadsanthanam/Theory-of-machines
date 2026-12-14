import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir:'.',testMatch:['**/tests/bootstrap/e2e/**/*.spec.ts','**/tests/scaffold/e2e/**/*.spec.ts','**/topics/**/tests/e2e/**/*.spec.ts'],
  forbidOnly:true,retries:0,workers:2,
  outputDir:'w1-evidence/playwright-results',
  reporter:[['list'],['json',{outputFile:'w1-evidence/browser-results.json'}]],
  use:{baseURL:'http://127.0.0.1:4173',trace:'retain-on-failure',screenshot:'only-on-failure'},
  webServer:{command:'node scripts/serve-build.mjs',url:'http://127.0.0.1:4173/',reuseExistingServer:false,timeout:15000},
  projects:[
    {name:'chromium',use:{...devices['Desktop Chrome'],launchOptions:{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}}},
    {name:'firefox',use:{...devices['Desktop Firefox']}},
    {name:'webkit',use:{...devices['Desktop Safari']}}
  ]
});
