import {test,expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';

// Sweep: the entry pages and every section of the preview topics M01 to M08, then all eight Plant stations (audit C-03), x light/dark x 1366/390/320 px.
// Checks axe (WCAG 2.x A/AA rules), target size (chapter SSOT X9: 44x44 CSS px) and horizontal overflow.
const mode=JSON.parse(readFileSync('dist/build-info.json','utf8')).mode as string;
const topics=['M01','M02','M03','M04','M05','M06','M07','M08'];
const sections=['intro','concepts','experiment','solve','assessment','summary'];
const station='experiment?sub=plant';
const viewports=[{name:'desktop',width:1366,height:768},{name:'mobile',width:390,height:844},{name:'narrow',width:320,height:640}];
const themes=['light','dark'] as const;

type Target={topic:string;section:string;hash:string;wait:string};
// One page: axe, the 44 px rule and horizontal overflow, with every optional panel opened so its controls are measured too.
async function check(page:Page,{topic,section,hash,wait}:Target,problems:string[]){
 await page.goto(`/Theory-of-machines/#/${hash}`);
 await page.waitForSelector(wait);
 if(section==='experiment'||section===station)await page.getByText('More',{exact:true}).click(); // open the details so their controls are measured
 const count=page.getByRole('button',{name:'Count it'});if(await count.count())await count.click(); // M02: measure the count panel too
 // Stations: open the "Show the ..." panel (the one button in the station that expands a panel), so the panel and its equation toggle are measured too.
 if(section===station)for(const b of await page.locator('[data-testid=plant-station] button[aria-expanded=false]').all())if(await b.isVisible())await b.click();
 const axe=await new AxeBuilder({page}).analyze();
 for(const v of axe.violations)problems.push(`${topic} ${section}: axe ${v.id} x${v.nodes.length}`);
 const small=await page.evaluate(()=>[...document.querySelectorAll('button,a[href],select,input:not([type=hidden]),summary')].filter(e=>{
  const r=e.getBoundingClientRect(),st=getComputedStyle(e);
  return r.width>0&&r.height>0&&st.visibility!=='hidden'&&(r.width<44||r.height<44)&&!e.closest('.sr-only');
 }).map(e=>`${(e.getAttribute('aria-label')||e.textContent||e.tagName).trim().slice(0,30)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`));
 for(const t of small)problems.push(`${topic} ${section}: target under 44 px: ${t}`);
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))problems.push(`${topic} ${section}: horizontal overflow`);
}
for(const vp of viewports)for(const theme of themes){
 test(`accessibility sweep ${vp.name} ${theme}`,async({browser})=>{
  test.skip(mode!=='preview','Preview lesson sections exist only in the preview build');
  test.setTimeout(180000);
  const context=await browser.newContext({viewport:{width:vp.width,height:vp.height},colorScheme:theme});
  const page=await context.newPage();
  const problems:string[]=[];
  // Entry pages first (home, catalogue, plant map), then every topic section.
  const targets:Target[]=[...['','topics','plant'].map(h=>({topic:'app',section:h||'home',hash:h,wait:'main h1'})),...topics.flatMap(topic=>sections.map(section=>({topic,section,hash:`lab/${topic}/${section}`,wait:'[data-testid=lesson-content]'})))];
  for(const target of targets)await check(page,target,problems);
  await context.close();
  expect(problems).toEqual([]);
 });
 // The eight stations have their own test: each loads a 3D scene, which is slow on the software renderer the pipeline uses.
 test(`accessibility sweep stations ${vp.name} ${theme}`,async({browser})=>{
  test.skip(mode!=='preview','Stations exist only in the preview build');
  test.setTimeout(300000);
  const context=await browser.newContext({viewport:{width:vp.width,height:vp.height},colorScheme:theme});
  const page=await context.newPage();
  const problems:string[]=[];
  for(const topic of topics)await check(page,{topic,section:station,hash:`lab/${topic}/${station}`,wait:'[data-testid=plant-stage][data-ready=true]'},problems);
  await context.close();
  expect(problems).toEqual([]);
 });
}
