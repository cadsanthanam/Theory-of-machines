import {test,expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
// The five written sections of M07 in a real browser (preview build). In the production build the topic is not offered, and each
// test asserts that instead of skipping. What the answers must be is checked in tests/content.test.ts against the independent reference.
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
const base='/Theory-of-machines/#/lab/M07/';
const SECTIONS=[['intro','tgl-intro'],['concepts','tgl-concepts'],['solve','tgl-solve'],['assessment','tgl-assessment'],['summary','tgl-summary']] as const;
/** Opens a section. Returns false in the production build, after checking that the topic is not offered there. */
const open=async(page:Page,section:string)=>{
 await page.goto(base+section);
 if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();await expect(page.getByTestId('lesson-content')).toHaveCount(0);return false;}
 await expect(page.getByTestId('lesson-content')).toBeVisible();
 return true;
};
/** Every control a learner presses in the lesson: at least 44 by 44 CSS pixels. Returns the ones that are smaller. */
const smallTargets=(page:Page)=>page.getByTestId('lesson-content').locator('button,input[type=radio],summary,a[href]').evaluateAll(nodes=>nodes.filter(n=>{
 const r=n.getBoundingClientRect(),s=getComputedStyle(n);
 if(r.width===0||r.height===0||s.visibility==='hidden')return false;
 return r.width<43.5||r.height<43.5;
}).map(n=>`${n.tagName} "${(n.textContent||n.getAttribute('aria-label')||'').trim().slice(0,40)}" ${Math.round(n.getBoundingClientRect().width)}x${Math.round(n.getBoundingClientRect().height)}`));

test('M07 every written section shows authored content, not a placeholder',async({page})=>{
 for(const [section,testid] of SECTIONS){
  if(!await open(page,section))continue;
  await expect(page.getByTestId(testid)).toBeVisible();
  await expect(page.getByText(/not written yet/i)).toHaveCount(0);
  await expect(page.getByRole('heading',{name:'Draft: not written yet'})).toHaveCount(0);
  expect((await page.getByTestId(testid).innerText()).length,section).toBeGreaterThan(400);
 }
});
test('M07 Overview leads into the experiment and draws the clamp',async({page})=>{
 if(!await open(page,'intro'))return;
 await expect(page.getByRole('heading',{level:2,name:'Links laid out to do one special job'})).toBeVisible();
 const stage=page.locator('.tgl-fig svg.tg-stage');
 await expect(stage).toBeVisible();
 const box=(await stage.boundingBox())!;
 expect(box.width).toBeGreaterThan(200);expect(box.height).toBeGreaterThan(150);
 await page.getByRole('link',{name:/Start the experiment/}).click();
 await expect(page).toHaveURL(/#\/lab\/M07\/experiment$/);
 await expect(page.getByTestId('try-toggle')).toBeVisible();
});
test('M07 Concepts shows its five drawings at a readable size and keeps answers closed until asked',async({page})=>{
 if(!await open(page,'concepts'))return;
 const figures=page.getByTestId('tgl-concepts').locator('svg[role=img]');
 await expect(figures).toHaveCount(5);
 for(let i=0;i<5;i++){
  await figures.nth(i).scrollIntoViewIfNeeded();
  const box=(await figures.nth(i).boundingBox())!;
  expect(box.width,`figure ${i}`).toBeGreaterThan(200);expect(box.height,`figure ${i}`).toBeGreaterThan(120);
  // The letters of a drawing are large enough to read: at least 11 CSS pixels tall on screen.
  const smallest=await figures.nth(i).locator('text').evaluateAll(nodes=>Math.min(...nodes.map(n=>n.getBoundingClientRect().height)));
  expect(smallest,`letters of figure ${i}`).toBeGreaterThanOrEqual(11);
 }
 const ask=page.getByTestId('tgl-concept-dead').locator('details');
 await expect(ask.locator('p')).toBeHidden();
 await ask.locator('summary').click();
 await expect(ask.locator('p')).toBeVisible();
 await expect(page.getByTestId('tgl-others')).toContainText('This part is for reading only.');
});
test('M07 Solved problems: steps come one at a time, a wrong option gets its own slip, the right answers get the explanation',async({page})=>{
 if(!await open(page,'solve'))return;
 const worked=page.getByTestId('lrn-M07-P013');
 await expect(worked.locator('.lrn-method li')).toHaveCount(0);
 await worked.getByTestId('lrn-step-0').click();
 await expect(worked.locator('.lrn-method li')).toHaveCount(1);
 await expect(worked.locator('.lrn-method li').first()).toContainText('The jaw is fixed to the arm');
 // Practice 4: the handle is past the line. Its numbers are left empty first.
 const card=page.getByTestId('tgl-M07-P020');
 await card.getByTestId('tgl-check').click();
 await expect(card.getByTestId('tgl-result')).toHaveText('Fill in every answer, then check.');
 await expect(card.getByTestId('tgl-hint')).toHaveCount(0);
 await card.getByTestId('tgl-hint-button').click();
 await expect(card.getByTestId('tgl-hint')).toContainText('Past the line, pin B is above the line through A');
 // The worked route of the practice problem, typed as a learner would have it (values from the explanation of the card itself are not used).
 await card.getByLabel('Distance from D to pin B').fill('55.95');
 await card.getByLabel('Angle at D between DB and DC').fill('116.19');
 await card.getByLabel('Arm turn from the clamped position').fill('0.79');
 await card.getByLabel('Jaw distance along its arc from its lowest point').fill('1.38');
 await card.getByLabel('Lower than with the links in line').check();
 await card.getByTestId('tgl-check').click();
 await expect(card.getByTestId('tgl-result')).toHaveText('Not yet. Where the jaw is, compared with the in-line position: With the links in line the jaw is at its lowest point. Past the line the arm turns back, so the jaw comes up again. You can change an answer and check again.');
 await card.getByLabel('Exactly where it was with the links in line').check();
 await expect(card.getByTestId('tgl-result')).toHaveText('');
 await card.getByTestId('tgl-check').click();
 await expect(card.getByTestId('tgl-result')).toContainText('The arm stops only at the instant the links are in line.');
 await card.getByLabel('Back up its arc a little').check();
 await card.getByTestId('tgl-check').click();
 await expect(card.getByTestId('tgl-result')).toContainText(/^Right\. DB is 55\.95 mm/);
 // A number that a known slip gives: the arm turn with the handle on the wrong side of the line.
 await card.getByLabel('Arm turn from the clamped position').fill('0.89');
 await card.getByTestId('tgl-check').click();
 await expect(card.getByTestId('tgl-result')).toContainText('That is the arm turn with the handle the same angle before the line.');
});
test('M07 Assessment counts right answers and keeps them while the learner looks at another section',async({page})=>{
 if(!await open(page,'assessment'))return;
 await expect(page.getByTestId('tgl-count')).toHaveText('0 of 8 right so far');
 await expect(page.getByTestId('tgl-assessment').getByTestId('tgl-hint-button')).toHaveCount(0);
 const q=page.getByTestId('tgl-M07-P026');
 await q.getByLabel('A, B and C').check();
 await q.getByLabel('Angle at pin B between the crank and the link').fill('180');
 await q.getByLabel('It stops for an instant').check();
 await q.getByLabel('It goes on down').check();
 await q.getByTestId('tgl-check').click();
 await expect(q.getByTestId('tgl-result')).toContainText('In line the jaw is at its lowest point. If the handle goes further the arm turns back, not on.');
 await expect(page.getByTestId('tgl-count')).toHaveText('0 of 8 right so far');
 await q.getByLabel('It comes back up a little').check();
 await q.getByTestId('tgl-check').click();
 await expect(q.getByTestId('tgl-result')).toContainText(/^Right\./);
 await expect(page.getByTestId('tgl-count')).toHaveText('1 of 8 right so far');
 // Leave by the section tabs and come back: the answers and the count are still there.
 await page.goto(base+'summary');
 await expect(page.getByTestId('tgl-summary')).toBeVisible();
 await page.goBack();
 await expect(page.getByTestId('tgl-count')).toHaveText('1 of 8 right so far');
 await expect(page.getByTestId('tgl-M07-P026').getByLabel('Angle at pin B between the crank and the link')).toHaveValue('180');
});
test('M07 Recap leads to the next topic and back to the experiment',async({page})=>{
 if(!await open(page,'summary'))return;
 await expect(page.getByRole('table')).toBeVisible();
 await expect(page.getByTestId('tgl-summary').locator('details[open]')).toHaveCount(0);
 await page.getByRole('link',{name:'Next topic: Mechanism synthesis (experiment)'}).click();
 await expect(page).toHaveURL(/#\/lab\/M08\/experiment$/);
 await expect(page.getByTestId('lesson-content')).toBeVisible();
 await expect(page.getByRole('heading',{name:'Draft: not written yet'})).toHaveCount(0);
});
test('M07 every control of the written sections is at least 44 by 44 pixels, on a desktop and on a phone',async({page})=>{
 for(const size of [{width:1280,height:800},{width:390,height:844}]){
  await page.setViewportSize(size);
  for(const [section] of SECTIONS){
   if(!await open(page,section))continue;
   if(section==='solve'){await page.getByTestId('lrn-M07-P013').getByTestId('lrn-step-0').click();await page.getByTestId('tgl-M07-P014').getByTestId('tgl-hint-button').click();}
   const controls=await page.getByTestId('lesson-content').locator('button,input[type=radio],summary,a[href]').count();
   expect(controls,`${section} has controls to measure`).toBeGreaterThan(1);
   expect(await smallTargets(page),`${section} at ${size.width} px`).toEqual([]);
  }
 }
});
test('M07 the written sections fit a narrow phone without sideways scrolling',async({page})=>{
 await page.setViewportSize({width:320,height:640});
 for(const [section,testid] of SECTIONS){
  if(!await open(page,section))continue;
  await expect(page.getByTestId(testid)).toBeVisible();
  const over=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  expect(over,`${section} sideways overflow`).toBeLessThanOrEqual(1);
 }
});
