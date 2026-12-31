import {test,expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
const names=['Frame','Crank','Connecting rod','Piston','Main bearing','Crank pin','Piston pin','Piston in its cylinder'];
const open=async(page:Page)=>{
 await page.goto('/Theory-of-machines/#/lab/M01/experiment');
 if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();return false;}
 await page.getByRole('group',{name:'Activity'}).getByRole('button',{name:'Name the parts'}).click();
 await expect(page.getByTestId('name-parts')).toBeVisible();return true;
};
const mark=(page:Page,n:number)=>page.getByRole('group',{name:'Mark',exact:true}).getByRole('radio',{name:new RegExp('^'+n+'\\b')});
const pick=(page:Page,name:string)=>page.getByRole('group',{name:/^Name of mark/}).getByRole('radio',{name,exact:true});
test('M01 Name the parts: every part of the engine drawing can be named, a wrong name says which slip it is, and Reset clears it',async({page})=>{
 if(!await open(page))return;
 const feedback=page.getByTestId('name-feedback');
 await expect(page.locator('.name-stage svg.sc-stage')).toBeVisible();
 await expect(feedback).toHaveText('');await expect(page.getByTestId('name-all')).toHaveCount(0);
 await mark(page,2).check();await expect(page.getByTestId('name-clue')).toHaveText('Mark 2: The short bar. One of its ends turns about the fixed pivot.');
 await pick(page,'Crank pin').check();
 await expect(feedback).toHaveText('Not quite. The crank pin is the joint between the crank and the connecting rod. A joint is a place where two links meet, but mark 2 is on a link.');
 for(const [i,name] of names.entries()){await mark(page,i+1).check();await pick(page,name).check();await expect(feedback).toContainText('Correct.');}
 await expect(page.getByTestId('name-count')).toHaveText('Named: 8 of 8');
 await expect(page.getByTestId('name-all')).toContainText('You named 4 links and 4 joints: 3 turning pairs and 1 sliding pair.');
 await page.getByRole('button',{name:'Reset',exact:true}).click();
 await expect(page.getByTestId('name-count')).toHaveText('Named: 0 of 8');await expect(feedback).toHaveText('');
});
test('M01 Name the parts: a tap on a number of the drawing chooses it, and the numbers stand on the drawn parts',async({page})=>{
 if(!await open(page))return;
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:800});
  // The crank pin of the drawing and the point its mark ends on are the same place on screen.
  const centre=(selector:string)=>page.locator(selector).evaluate(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];});
  const drawn=await centre('.name-stage svg.sc-stage circle[r="4"] >> nth=1'),point=await centre('[data-mark="crankpin"] circle >> nth=0');
  expect(Math.hypot(drawn[0]!-point[0]!,drawn[1]!-point[1]!)).toBeLessThan(1.5);
  for(const [id,n] of [['rod',3],['cylinder',8],['bearing',5]] as const){
   await page.locator(`[data-mark="${id}"] text`).click();await expect(mark(page,n)).toBeChecked();
  }
 }
});
test('M01 Name the parts: 44 px targets, no sideways scroll at 320 px, no accessibility violations, and Next goes to Solved problems',async({page})=>{
 if(!await open(page))return;
 await page.setViewportSize({width:320,height:640});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const boxes=await page.locator('.name-parts .quick-option,.name-parts .try-controls button,.name-parts .try-controls a,.activity-row button').evaluateAll(n=>n.map(e=>{const r=e.getBoundingClientRect();return Math.min(r.width,r.height);}));
 expect(boxes).toHaveLength(20);for(const b of boxes)expect(b).toBeGreaterThanOrEqual(44);
 await mark(page,1).check();await pick(page,'Frame').check();
 for(const theme of ['light','dark']){
  if(theme==='dark'){await page.setViewportSize({width:1280,height:800});await page.getByRole('button',{name:'Switch to dark theme'}).click();}
  expect((await new AxeBuilder({page}).include('.joint-lesson').analyze()).violations,theme).toEqual([]);
 }
 await page.getByRole('link',{name:/^Next: Solved problems/}).click();await expect(page).toHaveURL(/#\/lab\/M01\/solve/);
});
test('M01 a bolted joint does not move: the button says so, Play stays off, and the numbers are 0 and 6',async({page})=>{
 await page.goto('/Theory-of-machines/#/lab/M01/concepts');
 if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();return;}
 await page.getByRole('button',{name:'Explore bolted joint'}).click();
 await expect(page.getByLabel('Joint type')).toHaveValue('F');
 await expect(page.locator('.try-instruction')).toHaveText('Press the button and try to move the upper plate.');
 await expect(page.getByRole('slider')).toHaveCount(0);
 const stage=page.locator('.joint-stage');
 // The stage is first drawn at a starting size and drawn again once the browser has measured it. The picture is settled when its own size is the size on screen (inside the 1 px border).
 const unsettled=()=>stage.evaluate(e=>{const r=e.getBoundingClientRect(),[,,w,h]=e.getAttribute('viewBox')!.split(' ').map(Number);return Math.max(Math.abs(r.width-2-w!),Math.abs(r.height-2-h!));});
 // The drawn plates, and the place and size of the stage on the page: neither may change.
 const drawn=()=>stage.evaluate(e=>{const r=e.getBoundingClientRect();return {plates:e.querySelector('g')!.innerHTML,box:[r.x+scrollX,r.y+scrollY,r.width,r.height].map(n=>Math.round(n*10)/10)};});
 for(const size of [page.viewportSize()!,{width:320,height:640}]){
  await page.setViewportSize(size);await page.getByRole('button',{name:'Reset',exact:true}).click();
  await expect(page.getByTestId('observation')).toHaveText('');
  await expect(stage.locator('g').first().locator('path')).not.toHaveCount(0);
  await expect.poll(unsettled).toBeLessThan(.5);
  const before=await drawn();
  await page.getByRole('button',{name:'Try to move it'}).click();
  await expect(page.getByTestId('observation')).toHaveText('No motion is free here: the bolts hold the two plates together as one link.');
  expect(await drawn(),size.width+' px wide').toEqual(before);
 }
 await expect(page.getByRole('button',{name:'Play',exact:true})).toBeDisabled();
 await page.getByText('More',{exact:true}).click();
 await expect(page.locator('.try-more-body .position-table').first()).toContainText('Freedoms0');await expect(page.locator('.try-more-body .position-table').first()).toContainText('Restraints6');
 await page.getByLabel('Joint type').selectOption('R');await expect(page.getByRole('slider',{name:/^Handle:/})).toHaveCount(1);
});
