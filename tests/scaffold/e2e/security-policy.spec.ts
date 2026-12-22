import {test,expect as baseExpect} from '@playwright/test';
import type {Page,TestInfo} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:60000});
const base='/Theory-of-machines/';
const header='content-security-policy-report-only';
// The preview build sends master D2's security policy in report-only mode (decision card OW-06): the browser reports what the policy would stop, and stops
// nothing. These tests open the pages, attach every report to the result ("policy-violations"), and compare the reports with the list below.
// A report that is not listed fails, and so does a listed one that no longer comes. Never widen the policy to shorten this list.
interface Violation {readonly directive:string;readonly blocked:string;readonly source:string}
const KNOWN=(browserName:string):readonly Violation[]=>browserName==='webkit'?[]:[
 // zod (node_modules/zod/v4/core/util.js, allowsEval) tries new Function('') once per page load to learn whether it may compile its checks.
 // When it is refused, zod catches the error and checks without compiling. WebKit sends no report for it in report-only mode (measured 22 December 2026).
 {directive:'script-src',blocked:'eval',source:'assets/index.js'},
];
/** A file of the site without its fingerprint, so a new build does not change the list. */
const plain=(url:string)=>url.replace(/^https?:\/\/[^/]+\/(?:Theory-of-machines\/)?/,'').replace(/-[\w-]{8}(\.\w+)$/,'$1');
/** Records every report of the policy, on every page load of this page, from before the first script runs. */
async function record(page:Page){
 const seen:Violation[]=[];
 await page.exposeFunction('tommPolicyReport',(directive:string,blocked:string,source:string)=>{seen.push({directive,blocked:plain(blocked),source:plain(source)});});
 await page.addInitScript(()=>{
  const report=(window as unknown as {tommPolicyReport:(directive:string,blocked:string,source:string)=>void}).tommPolicyReport;
  document.addEventListener('securitypolicyviolation',e=>report(e.effectiveDirective,e.blockedURI,e.sourceFile));
 });
 return seen;
}
const distinct=(seen:readonly Violation[])=>[...new Map(seen.map(v=>[JSON.stringify(v),v])).values()];
const list=(info:TestInfo,found:Record<string,Violation[]>)=>info.attach('policy-violations',{body:JSON.stringify(found,null,1),contentType:'application/json'});
/** A page that breaks the policy on purpose, so an empty list can never mean that nothing was listening. */
async function control(page:Page,seen:readonly Violation[]){
 await page.evaluate(()=>{const style=document.createElement('style');style.textContent='.policy-control{color:red}';document.head.append(style);});
 await expect.poll(()=>seen.some(v=>v.directive.startsWith('style-src')&&v.blocked==='inline')).toBe(true);
}
test('security policy: a page with formulas reports only the listed violations',async({page,browserName},info)=>{
 const seen=await record(page);
 const response=await page.goto(base+(mode==='preview'?'#/lab/M05/concepts':''));
 if(mode!=='preview'){
  // The production build has no review hosting file, so the server sends no policy and nothing is reported.
  expect(response!.headers()).not.toHaveProperty(header);
  await expect(page.locator('main h1')).toBeVisible();
  expect(seen).toEqual([]);
  return;
 }
 expect(response!.headers()[header]).toContain("script-src 'self'");
 await expect(page.locator('.shaper-formula').first()).toBeVisible();
 await expect.poll(()=>distinct(seen)).toEqual(KNOWN(browserName));
 await list(info,{'M05 concepts':distinct(seen)});
 await control(page,seen);
});
test('security policy: every station reports only the listed violations',async({browser,browserName},info)=>{
 test.setTimeout(600000);
 const stations=['M01','M02','M03','M04','M05','M06','M07','M08','K01','K02','K03','K04','K05','K06','K07'];
 const found:Record<string,Violation[]>={};
 for(const id of stations){
  // Each station has a page load of its own, so it cannot lean on files or reports of the one before.
  const context=await browser.newContext(),page=await context.newPage(),seen=await record(page);
  const response=await page.goto(base+`#/lab/${id}/experiment?sub=plant`);
  if(mode!=='preview'){
   expect(response!.headers()).not.toHaveProperty(header);
   await expect(page.locator('main')).toBeVisible();
   await expect(page.getByTestId('plant-station')).toHaveCount(0);
  }else{
   expect(response!.headers()[header]).toContain("script-src 'self'");
   await expect(page.getByTestId('plant-station')).toBeVisible();
   // The mechanisms stations are 3D (or their still image where the browser has no WebGL); the kinematics stations are drawn benches.
   await expect(page.locator(id.startsWith('M')?'[data-testid=plant-stage][data-ready=true],[data-testid=plant-poster]':'[data-testid=bench-stage]').first()).toBeVisible();
  }
  found[id]=distinct(seen);
  await context.close();
 }
 await list(info,found);
 expect(found).toEqual(Object.fromEntries(stations.map(id=>[id,mode==='preview'?KNOWN(browserName):[]])));
});
