import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
test('M01 Concepts leads with gists and has four one-tap checks that name the slip; Recap has a recall check',async({page})=>{
  await page.goto('/Theory-of-machines/#/lab/M01/concepts');
  if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();return;}
  // Gist first, full text collapsed except the first block.
  await expect(page.locator('.concept-gist')).toHaveCount(8);
  await expect(page.locator('.concept-more[open]')).toHaveCount(1);
  // Count the links: wrong answer is not accepted, right answer shows the explanation.
  // The figure above the check must not state the answer (quiz caption), and no hidden text in it may either.
  const figure=page.locator('.joint-figure').first();
  await expect(figure).toContainText('Identify the rigid groups.');
  await expect(figure).not.toContainText('three moving links');
  expect(await figure.locator('svg').getAttribute('aria-label')).not.toMatch(/three|four|crank|frame/i);
  await expect(figure.locator('text')).toHaveCount(0);
  const links=page.locator('.quick-check').first();
  await links.getByLabel('5').check();await expect(links.getByRole('status')).toContainText('You counted the guide and the base separately.');
  await links.getByLabel('4').check();await expect(links.getByRole('status')).toContainText('Correct');
  await expect(page.locator('.quick-check')).toHaveCount(4);
  const contact=page.locator('.quick-check').nth(2);
  await contact.getByLabel('Contact may be lost').check();await expect(contact.getByRole('status')).toContainText('Correct');
  // Targets are at least 44 px high.
  for(const box of await page.locator('.quick-option').all()){expect((await box.boundingBox())!.height).toBeGreaterThanOrEqual(44);}
  // Each check with cases opens the case in the Experiment.
  const compare=page.locator('.quick-check').nth(1);
  await compare.getByLabel('Prismatic',{exact:true}).check();await expect(compare.getByRole('status')).toContainText('This joint does the second part, the sliding.');
  for(const box of await page.locator('.quick-check button').all()){const b=(await box.boundingBox())!;expect(b.height).toBeGreaterThanOrEqual(44);expect(b.width).toBeGreaterThanOrEqual(44);}
  await page.locator('.quick-check').nth(3).getByRole('button',{name:'Try it: Screw at +135°'}).click();
  await expect(page.getByLabel('Joint type')).toHaveValue('H');
  await page.getByText('More',{exact:true}).click();await expect(page.getByTestId('axial-travel')).toHaveText('4.50 mm');
  // Recall check in the Recap: answers stay hidden until opened.
  await page.goto('/Theory-of-machines/#/lab/M01/summary');
  const first=page.locator('.recall-list details').first();
  await expect(first.locator('p')).toBeHidden();
  await first.locator('summary').click();await expect(first.locator('p')).toBeVisible();
});
test('M01 Solved problems show the steps one at a time and answer a wrong choice with its slip',async({page})=>{
  await page.goto('/Theory-of-machines/#/lab/M01/solve');
  if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();return;}
  const worked=page.locator('article.exercise-card').first(),steps=worked.locator('.solution-step');
  await expect(steps).toHaveCount(0);
  await worked.getByRole('button',{name:'Show first step'}).click();await expect(steps).toHaveCount(1);
  await expect(steps.first()).toContainText('Step 1. Group the parts that move together');
  for(let n=2;n<=4;n++){await worked.getByRole('button',{name:'Show next step'}).click();await expect(steps).toHaveCount(n);}
  await worked.getByRole('button',{name:'Show the result'}).click();
  await expect(steps.last()).toContainText('There are four links and four joints');
  await expect(worked.getByRole('button',{name:'All steps shown'})).toBeDisabled();
  const lever=page.locator('article.exercise-card').nth(1);
  await lever.getByLabel('Number of links').fill('5');await lever.getByLabel('Link type').selectOption('Ternary');await lever.getByRole('button',{name:'Check answer'}).click();
  await expect(lever.getByRole('status')).toContainText('Number of links: You counted separate pieces.');
  await expect(lever.getByRole('status')).toContainText('Link type: You counted the weld as a joint.');
});
