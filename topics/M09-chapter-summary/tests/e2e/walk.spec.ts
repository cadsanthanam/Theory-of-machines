import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets of each station.
const expect=baseExpect.configure({timeout:30000});
test.skip(mode!=='preview','The M09 topic and its plant walk exist only in the preview build');
const base='/Theory-of-machines/#/lab/M09/';
const walk='/Theory-of-machines/#/lab/M09/experiment?sub=plant';
const title=(page:Page)=>page.getByTestId('walk-title');

test('the six tabs and the Plant visit are all there, and the plant map lists the walk',async({page})=>{
 await page.goto(base+'intro');
 await expect(page.getByRole('heading',{name:'Chapter summary: mechanisms at work',level:1})).toBeVisible();
 const tabs=page.getByRole('navigation',{name:'Learning sections'}).getByRole('link');
 await expect(tabs).toHaveText(['Overview','Concepts','Experiment','Plant visit','Solved problems','Assessment','Recap']);
 await expect(page.getByTestId('chapter-map').getByRole('listitem')).toHaveCount(8);
 for(const tab of ['concepts','experiment','solve','assessment','summary']){
  await page.goto(base+tab);
  await expect(page.getByTestId('lesson-content')).toBeVisible();
 }
 await page.goto('/Theory-of-machines/#/plant');
 await page.getByRole('link',{name:'Walk all eight stations in one visit'}).click();
 await expect(page.getByTestId('plant-walk')).toBeVisible();
});

test('the walk opens at station 1 and lists all eight stops with nothing done yet',async({page})=>{
 await page.goto(walk);
 await expect(page.getByTestId('current-section')).toHaveText('Plant visit');
 await expect(page.getByTestId('walk-map').getByRole('listitem')).toHaveCount(8);
 await expect(title(page)).toHaveText('Station 1: Assembly line');
 await expect(page.getByTestId('walk-progress')).toContainText('0 of 8 stations done');
 await expect(page.getByTestId('walk-stop-1')).toHaveAttribute('aria-current','step');
 await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-ready','true');
 await expect(page.getByTestId('plant-station')).toHaveCount(1);
});

test('Next station follows the order, any stop can be opened, and only one station is mounted at a time',async({page})=>{
 await page.goto(walk);
 await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-ready','true');
 await page.getByTestId('walk-next').click();
 await expect(title(page)).toHaveText('Station 2: Fixture bay');
 await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-ready','true');
 await expect(page.getByTestId('plant-stage')).toHaveCount(1);
 await page.getByTestId('walk-stop-7').click();
 await expect(title(page)).toHaveText('Station 7: Vehicle bay and fixture shop');
 await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-ready','true');
 await page.getByTestId('walk-stop-8').click();
 await expect(title(page)).toHaveText('Station 8: Design office');
 await expect(page.getByTestId('walk-next')).toHaveCount(0);
 await expect(page.getByTestId('walk-finish')).toHaveAttribute('href',/lab\/M09\/summary/);
 await expect(title(page)).toBeFocused();
});

test('a station keeps its state in the walk, ticks when tried, and the walk resumes where it was left',async({page})=>{
 await page.goto(walk+'&station=5');
 await expect(title(page)).toHaveText('Station 5: Machine shop');
 await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-ready','true');
 await expect(page.getByTestId('walk-status-5')).toHaveText('Not yet');
 await page.getByRole('button',{name:'Crank 120 mm'}).click();
 await expect(page.getByTestId('walk-status-5')).toHaveText('Tried');
 await expect(page.getByTestId('walk-progress')).toContainText('1 of 8 stations done');
 // Leave by the Overview tab and come back by the Plant visit tab: the walk resumes at station 5 with the same crank.
 await page.getByRole('navigation',{name:'Learning sections'}).getByRole('link',{name:'Overview'}).click();
 await expect(page.getByTestId('chapter-map')).toBeVisible();
 await page.getByRole('navigation',{name:'Learning sections'}).getByRole('link',{name:'Plant visit'}).click();
 await expect(title(page)).toHaveText('Station 5: Machine shop');
 await expect(page.getByTestId('walk-status-5')).toHaveText('Tried');
 await page.getByText('More',{exact:true}).click();
 await expect(page.getByTestId('plant-numbers')).toContainText('120 mm');
 // The same station opened from its own topic shows the same crank (CS3: no second copy).
 await page.getByRole('link',{name:'Open this station on its own'}).click();
 await expect(page.getByTestId('current-section')).toHaveText('Plant visit');
 await page.getByText('More',{exact:true}).click();
 await expect(page.getByTestId('plant-numbers')).toContainText('120 mm');
});

test('the end check is unmarked: right and wrong answers get a sentence, nothing is saved',async({page})=>{
 await page.goto(base+'assessment');
 const item=page.getByLabel(/shaping machine/);
 await item.selectOption({label:'Each joint of the engine allows exactly one motion: it only turns or only slides.'});
 await expect(page.getByTestId('check-feedback-M05')).toContainText('Not that one');
 await item.selectOption({label:'The ram travels the same distance each way, but cutting takes longer than the return.'});
 await expect(page.getByTestId('check-feedback-M05')).toContainText('Yes.');
 expect(await page.evaluate(()=>localStorage.length)).toBe(0);
});

test('the summary tabs and the walk have no accessibility violations',async({page})=>{
 for(const url of [base+'intro',base+'concepts',base+'assessment',base+'summary']){
  await page.goto(url);
  await expect(page.getByTestId('lesson-content')).toBeVisible();
  const r=await new AxeBuilder({page}).analyze();
  expect(r.violations.map(v=>v.id+': '+v.nodes.map(n=>n.target.join(' ')).join(' | ')),url).toEqual([]);
 }
 await page.goto(walk);
 await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-ready','true');
 const r=await new AxeBuilder({page}).analyze();
 expect(r.violations.map(v=>v.id+': '+v.nodes.map(n=>n.target.join(' ')).join(' | '))).toEqual([]);
});

test('without WebGL the walk still works with still images in every station',async({page})=>{
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,id:string,...rest:unknown[]){return /webgl/.test(id)?null:(original as (...a:unknown[])=>unknown).call(this,id,...rest) as never;} as never;});
 await page.goto(walk);
 await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-rung','poster');
 await page.getByTestId('walk-next').click();
 await expect(title(page)).toHaveText('Station 2: Fixture bay');
 await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-rung','poster');
});
