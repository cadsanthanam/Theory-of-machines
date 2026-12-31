import {test,expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';

// Sweep: the entry pages (home, catalogue, plant map, Kinematics chapter map) and every section of the preview topics M01 to M08, K01 to K07 and the Gears topics admitted so far,
// then all fifteen Plant stations (audit C-03), x light/dark x 1366/390/320 px.
// Checks axe (WCAG 2.x A/AA rules), target size (chapter SSOT X9: 44x44 CSS px) and horizontal overflow.
// The app reads prefers-color-scheme once, when it mounts, and styles dark mode by :root[data-theme=dark]; every measurement first asserts that attribute,
// so a "dark" result can never be a measurement of the light theme.
// Every context runs with reduced motion: the app then zeroes all transitions, so axe never samples a colour pair halfway through a theme change.
// Status (22 December 2026): this version of the sweep has not yet been executed anywhere, and K01 to K07 and the Kinematics chapter map have never
// been through axe or the 44 px rule. Its first run may report real violations in those pages; that is the sweep working, not a defect in the sweep.
const mode=JSON.parse(readFileSync('dist/build-info.json','utf8')).mode as string;
const mechanisms=['M01','M02','M03','M04','M05','M06','M07','M08'];
const kinematics=['K01','K02','K03','K04','K05','K06','K07'];
const gears=['G01','G02','G03','G04','G05','G06','G07'];
const later=['C01','C02','C03','C04','C05','F01','F02','F03','F04','F05','F06','F07','F08','D01','D02','D03','D04','D05','D06','D07','D08','D09','D10','D11','D12','V01','V02','V03','V04','V05']; // Chapters 4 to 7, admitted on 30 December 2026
const topics=[...mechanisms,...kinematics,...gears,...later];
const sections=['intro','concepts','experiment','solve','assessment','summary'];
const station='experiment?sub=plant';
const viewports=[{name:'desktop',width:1366,height:768},{name:'mobile',width:390,height:844},{name:'narrow',width:320,height:640}];
const themes=['light','dark'] as const;
type Theme=typeof themes[number];

type Target={topic:string;section:string;hash:string;wait:string};
// Open one page with every optional panel open, so the controls inside are measured too.
async function open(page:Page,{section,hash,wait}:Target){
 await page.goto(`/Theory-of-machines/#/${hash}`);
 await page.waitForSelector(wait);
 if(section==='experiment'||section===station)await page.getByText('More',{exact:true}).click(); // open the details so their controls are measured
 const count=page.getByRole('button',{name:'Count it'});if(await count.count())await count.click(); // M02: measure the count panel too
 // Stations: open the "Show the ..." panel (the one button in the station that expands a panel), so the panel and its equation toggle are measured too.
 if(section===station)for(const b of await page.locator('[data-testid=plant-station] button[aria-expanded=false]').all())if(await b.isVisible())await b.click();
}
// Put the page in the given theme with the app's own control (the theme is read from prefers-color-scheme only at mount), and keep the media feature in step.
// The switch is made at the desktop width, where the header control is in its full layout and no station panel can cover it; the caller resizes afterwards.
async function useTheme(page:Page,theme:Theme){
 await page.setViewportSize({width:viewports[0]!.width,height:viewports[0]!.height});
 await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'});
 const html=page.locator('html');
 if(await html.getAttribute('data-theme')!==theme){
  const control=page.locator('.app-header').getByRole('button',{name:theme==='dark'?'Switch to dark theme':'Switch to light theme'});
  await expect(control).toBeVisible();
  await control.click(); // Playwright clicks only once the control is visible, stable and the element that receives the click
 }
 await expect(html).toHaveAttribute('data-theme',theme);
}
// The page as it stands: axe, the 44 px rule and horizontal overflow. The theme attribute is asserted first.
async function measure(page:Page,label:string,theme:Theme,problems:string[]){
 await expect(page.locator('html'),`${label}: page is not in the ${theme} theme`).toHaveAttribute('data-theme',theme);
 const axe=await new AxeBuilder({page}).analyze();
 for(const v of axe.violations)problems.push(`${label}: axe ${v.id} x${v.nodes.length}`);
 const small=await page.evaluate(()=>[...document.querySelectorAll('button,a[href],select,input:not([type=hidden]),summary')].filter(e=>{
  const r=e.getBoundingClientRect(),st=getComputedStyle(e);
  return r.width>0&&r.height>0&&st.visibility!=='hidden'&&(r.width<44||r.height<44)&&!e.closest('.sr-only');
 }).map(e=>`${(e.getAttribute('aria-label')||e.textContent||e.tagName).trim().slice(0,30)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`));
 for(const t of small)problems.push(`${label}: target under 44 px: ${t}`);
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))problems.push(`${label}: horizontal overflow`);
}
// Let the stage and the floating panel measure themselves again (after a resize or a theme switch): two frames.
const settle=(page:Page)=>page.evaluate(()=>new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));

for(const vp of viewports)for(const theme of themes){
 test(`accessibility sweep ${vp.name} ${theme}`,async({browser})=>{
  test.skip(mode!=='preview','Preview lesson sections exist only in the preview build');
  // 316 pages since all 52 topics are in the review build. On the pull request runner of 30 December 2026 one pass took just under 5 minutes when it
  // passed and ran out of the former 5 minutes twice (no finding reported, the test ended while a page was loading). 15 minutes leaves room.
  test.setTimeout(900000);
  // A fresh context per theme: the app mounts with this colour scheme, so it starts in this theme.
  const context=await browser.newContext({viewport:{width:vp.width,height:vp.height},colorScheme:theme,reducedMotion:'reduce'});
  const page=await context.newPage();
  const problems:string[]=[];
  // Entry pages first (home, catalogue, plant map, Kinematics chapter map), then every topic section.
  const targets:Target[]=[...['','topics','plant','chapter/K'].map(h=>({topic:'app',section:h||'home',hash:h,wait:'main h1'})),...topics.flatMap(topic=>sections.map(section=>({topic,section,hash:`lab/${topic}/${section}`,wait:'[data-testid=lesson-content]'})))];
  for(const target of targets){await open(page,target);await measure(page,`${target.topic} ${target.section}`,theme,problems);}
  await context.close();
  expect(problems).toEqual([]);
 });
}
// The fifteen stations (audit C-03). A station's scene is costly to load on the software renderer the pipeline uses, and the checks here are about the page around it,
// so each station is loaded ONCE, in a page of its own, and then measured at every width and in both themes by resizing that page and switching the theme
// with the app's own control (6 measurements per station). The M stations are 3D plant visits and add one measurement of the still-image view;
// the K stations are strobe benches, which have no still-image selector.
const groups=[
 {topics:mechanisms.slice(0,4),wait:'[data-testid=plant-stage][data-ready=true]',poster:true},
 {topics:mechanisms.slice(4),wait:'[data-testid=plant-stage][data-ready=true]',poster:true},
 {topics:kinematics,wait:'[data-testid=plant-station] [data-testid=bench-stage]',poster:false}
];
for(const group of groups){
 test(`accessibility sweep stations ${group.topics[0]} to ${group.topics[group.topics.length-1]}`,async({browser})=>{
  test.skip(mode!=='preview','Stations exist only in the preview build');
  test.setTimeout(300000);
  const problems:string[]=[];
  for(const topic of group.topics){
   const context=await browser.newContext({viewport:{width:viewports[0]!.width,height:viewports[0]!.height},colorScheme:themes[0],reducedMotion:'reduce'});
   const page=await context.newPage();
   await open(page,{topic,section:station,hash:`lab/${topic}/${station}`,wait:group.wait});
   for(const theme of themes){
    await useTheme(page,theme);
    for(const vp of viewports){
     await page.setViewportSize({width:vp.width,height:vp.height});
     await settle(page);
     await measure(page,`${topic} station ${vp.name} ${theme}`,theme,problems);
    }
   }
   if(group.poster){
    // The still-image view (the fallback when 3D is not available), at the narrowest width, where its schematic has to scroll inside the stage.
    await useTheme(page,'light');
    await page.setViewportSize({width:viewports[2]!.width,height:viewports[2]!.height});
    await settle(page);
    await page.getByLabel('View quality').selectOption('poster');
    await page.waitForSelector('[data-testid=plant-poster]');
    await measure(page,`${topic} station still-image view`,'light',problems);
   }
   await context.close();
  }
  expect(problems).toEqual([]);
 });
}
