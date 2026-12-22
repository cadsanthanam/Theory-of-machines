import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';
// TOMM_E2E_PORT lets two checkouts on one machine run browser tests at once. Default 4173.
// The web server inherits this environment, so scripts/serve-build.mjs listens on the same port.
const rawPort=process.env.TOMM_E2E_PORT||'4173'; // empty means unset
if(!/^[1-9][0-9]{0,4}$/.test(rawPort)||Number(rawPort)>65535)throw new Error('TOMM_E2E_PORT must be an integer port from 1 to 65535, got '+JSON.stringify(rawPort));
const origin='http://127.0.0.1:'+Number(rawPort);
// testDir is explicit, so Playwright does not apply .gitignore. Keep out the session worktrees under this checkout's own .claude/
// (each a full checkout with its own node_modules). Anchored at this directory, because Playwright matches absolute paths and a
// worktree's own path already contains .claude/: a bare **/.claude/** would ignore every test when run from a worktree.
const escapeRegExp=(text:string)=>text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const configDir=fileURLToPath(new URL('.',import.meta.url)).split(/[\\/]/).filter(Boolean);
const nestedWorktrees=new RegExp('^'+(/^[\\/]/.test(fileURLToPath(import.meta.url))?'[\\\\/]':'')+[...configDir,'.claude'].map(escapeRegExp).join('[\\\\/]')+'[\\\\/]','i');
export default defineConfig({
  testIgnore:[nestedWorktrees,'**/node_modules/**'],
  testDir:'.',testMatch:['**/tests/bootstrap/e2e/**/*.spec.ts','**/tests/scaffold/e2e/**/*.spec.ts','**/tests/plant/e2e/**/*.spec.ts','**/topics/**/tests/e2e/**/*.spec.ts'],
  forbidOnly:true,retries:0,workers:2,
  outputDir:'w1-evidence/playwright-results',
  // A listing (playwright test --list) records no results, so it must not overwrite the run's report evidence.
  reporter:process.argv.includes('--list')?[['list']]:[['list'],['json',{outputFile:'w1-evidence/browser-results.json'}]],
  use:{baseURL:origin,trace:'retain-on-failure',screenshot:'only-on-failure'},
  webServer:{command:'node scripts/serve-build.mjs',url:origin+'/',reuseExistingServer:false,timeout:15000},
  projects:[
    {name:'chromium',use:{...devices['Desktop Chrome']}},
    {name:'firefox',use:{...devices['Desktop Firefox']}},
    {name:'webkit',use:{...devices['Desktop Safari']}}
  ]
});
