import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
test('M01 Concepts leads with gists and has two one-tap checks; Recap has a recall check',async({page})=>{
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
  expect(await figure.locator('svg').getAttribute('aria-label')).not.toMatch(/Four links|three|four/i);
  const links=page.locator('.quick-check').first();
  await links.getByLabel('5').check();await expect(links.getByRole('status')).toContainText('Not quite');
  await links.getByLabel('4').check();await expect(links.getByRole('status')).toContainText('Correct');
  const contact=page.locator('.quick-check').nth(1);
  await contact.getByLabel('Contact may be lost').check();await expect(contact.getByRole('status')).toContainText('Correct');
  // Targets are at least 44 px high.
  for(const box of await page.locator('.quick-option').all()){expect((await box.boundingBox())!.height).toBeGreaterThanOrEqual(44);}
  // Recall check in the Recap: answers stay hidden until opened.
  await page.goto('/Theory-of-machines/#/lab/M01/summary');
  const first=page.locator('.recall-list details').first();
  await expect(first.locator('p')).toBeHidden();
  await first.locator('summary').click();await expect(first.locator('p')).toBeVisible();
});
