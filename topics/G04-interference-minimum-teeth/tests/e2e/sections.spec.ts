import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections exist only in the preview review build; in production each test returns at once (experiment.spec.ts checks the closed route).
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/G04/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('G04 Overview, Concepts and Recap: question, objectives, five ideas with a check each, formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: 'How small can the pinion be?' })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(4);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(5);
  const cutter = page.locator('[data-concept=cutter]');
  await cutter.getByLabel('It is undercut, and it has interference with the wheel.').check(); await expect(cutter.getByTestId('gear-quick-reply')).toContainText('just enough');
  await cutter.getByLabel('It is undercut, but it has no interference with the wheel.').check(); await expect(cutter.getByTestId('gear-quick-reply')).toContainText('Right.');
  await expect(page.locator('[data-concept=point]').getByRole('img')).toHaveCount(2);
  await expect(page.getByRole('region', { name: 'Table of the fewest pinion teeth' }).locator('tbody tr').last()).toHaveText(/rack\s*32\s*18\s*12/);
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(6);
  await page.getByText('Where does the number 17 come from, and what does it not tell you?').click(); await expect(page.getByText('It does not tell you whether a pinion interferes with a certain wheel.')).toBeVisible();
  expect(errors).toEqual([]);
});

test('G04 Solved problems: steps one at a time, then a practice problem with a hint, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-G04-W2'), practice = page.getByTestId('gear-G04-P2');
  for (let i = 0; i < 7; i++) { await worked.getByTestId('gear-step').click(); await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(i + 1); }
  await expect(worked.getByTestId('gear-step')).toHaveText('All steps shown');
  await worked.getByTestId('gear-answers').click(); await expect(worked.getByTestId('gear-answer-list')).toContainText('14.64');
  await practice.getByTestId('gear-hint-button').click(); await expect(practice.getByTestId('gear-hint')).toBeVisible();
  const fill = async (v: string[]) => { for (const [i, x] of v.entries()) await practice.locator('input[type=text]').nth(i).fill(x); await practice.getByTestId('gear-check').click(); };
  await fill(['17.10', '14', '16', '28']); await expect(practice.getByTestId('gear-result')).toContainText('this is the limit for a rack');
  await fill(['13.85', '13', '16', '28']); await expect(practice.getByTestId('gear-result')).toContainText('rounded down');
  await practice.getByTestId('gear-solution-button').click(); await expect(practice.getByTestId('gear-solution').locator('li')).toHaveCount(7);
  await fill(['13.85', '14', '16', '28']); await expect(practice.getByTestId('gear-result')).toContainText('Right.');
});

test('G04 Assessment: eight questions, feedback names the slip, no answer is shown, and answers survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('gear-hint-button')).toHaveCount(0); await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-G04-T7');
  await q.getByLabel('16 and 32 teeth, addendum 0.5 module').check(); await q.getByTestId('gear-check').click(); await expect(q.getByTestId('gear-result')).toContainText('the contact ratio is less than 1');
  await q.getByLabel('16 and 32 teeth, addendum 1 module').check(); await q.getByTestId('gear-check').click(); await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click(); await expect(page.getByTestId('g04-stage')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await expect(page.getByTestId('gear-G04-T7').getByLabel('16 and 32 teeth, addendum 1 module')).toBeChecked();
});
