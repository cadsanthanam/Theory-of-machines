import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';

// Sweep: every section of the preview topics M01 to M09, plus the M05 Plant station and the M09 plant walk, x light/dark x 1366/390/320 px.
// Checks axe (WCAG 2.x A/AA rules), target size (chapter SSOT X9: 44x44 CSS px) and horizontal overflow.
const mode=JSON.parse(readFileSync('dist/build-info.json','utf8')).mode as string;
const topics=['M01','M02','M03','M04','M05','M06','M07','M08','M09'];
const sections=['intro','concepts','experiment','solve','assessment','summary','experiment?sub=plant'];
const viewports=[{name:'desktop',width:1366,height:768},{name:'mobile',width:390,height:844},{name:'narrow',width:320,height:640}];
const themes=['light','dark'] as const;

for(const vp of viewports)for(const theme of themes){
 test(`accessibility sweep ${vp.name} ${theme}`,async({browser})=>{
  test.skip(mode!=='preview','Preview lesson sections exist only in the preview build');
  test.setTimeout(180000);
  const context=await browser.newContext({viewport:{width:vp.width,height:vp.height},colorScheme:theme});
  const page=await context.newPage();
  const problems:string[]=[];
  // Entry pages first (home, catalogue, plant map), then every topic section and the station.
  const targets=[...['','topics','plant'].map(h=>({topic:'app',section:h||'home',hash:h,wait:'main h1'})),...topics.flatMap(topic=>sections.filter(s=>topic==='M05'||topic==='M09'||!s.endsWith('sub=plant')).map(section=>({topic,section,hash:`lab/${topic}/${section}`,wait:section.endsWith('sub=plant')?'[data-testid=plant-stage][data-ready=true]':'[data-testid=lesson-content]'})))];
  for(const {topic,section,hash,wait} of targets){
   await page.goto(`/Theory-of-machines/#/${hash}`);
   await page.waitForSelector(wait);
   if((section==='experiment'&&topic!=='M09')||section.endsWith('sub=plant'))await page.getByText('More',{exact:true}).click(); // open the details so their controls are measured
   const count=page.getByRole('button',{name:'Count it'});if(await count.count())await count.click(); // M02: measure the count panel too
   const axe=await new AxeBuilder({page}).analyze();
   for(const v of axe.violations)problems.push(`${topic} ${section}: axe ${v.id} x${v.nodes.length}`);
   const small=await page.evaluate(()=>[...document.querySelectorAll('button,a[href],select,input:not([type=hidden]),summary')].filter(e=>{
    const r=e.getBoundingClientRect(),st=getComputedStyle(e);
    return r.width>0&&r.height>0&&st.visibility!=='hidden'&&(r.width<44||r.height<44)&&!e.closest('.sr-only');
   }).map(e=>`${(e.getAttribute('aria-label')||e.textContent||e.tagName).trim().slice(0,30)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`));
   for(const s of small)problems.push(`${topic} ${section}: target under 44 px: ${s}`);
   if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))problems.push(`${topic} ${section}: horizontal overflow`);
  }
  await context.close();
  expect(problems).toEqual([]);
 });
}
