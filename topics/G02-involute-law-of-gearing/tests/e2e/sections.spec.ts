import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections exist only in the preview review build; in production each test returns at once (experiment.spec.ts checks the closed route).
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/G02/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('G02 Overview, Concepts and Recap: question, objectives, five ideas with a check each, formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: 'Why does a gear pair run so smoothly?' })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(3);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(5);
  const spread = page.locator('[data-concept=spread]');
  await spread.getByLabel('Because the pressure angle does not change.').check();
  await expect(spread.getByTestId('gear-quick-reply')).toContainText('The pressure angle rises');
  await spread.getByLabel('Because the base circles do not change.').check();
  await expect(spread.getByTestId('gear-quick-reply')).toContainText('Right.');
  await expect(spread.getByRole('img')).toHaveCount(2);
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(8);
  await page.getByText('State the law of gearing.').click();
  await expect(page.getByText('For a constant ω2/ω1, the common normal')).toBeVisible();
  expect(errors).toEqual([]);
});

test('G02 Solved problems: steps one at a time, then a practice problem with a hint, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-G02-W3'), practice = page.getByTestId('gear-G02-P3');
  for (let i = 0; i < 9; i++) { await worked.getByTestId('gear-step').click(); await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(i + 1); }
  await expect(worked.getByTestId('gear-step')).toHaveText('All steps shown');
  await worked.getByTestId('gear-answers').click(); await expect(worked.getByTestId('gear-answer-list')).toContainText('−0.400');
  await practice.getByTestId('gear-hint-button').click(); await expect(practice.getByTestId('gear-hint')).toBeVisible();
  await practice.getByLabel(/^Yes/).check();
  const fill = async (v: string[]) => { for (const [i, x] of v.entries()) await practice.locator('input[type=text]').nth(i).fill(x); await practice.getByTestId('gear-check').click(); };
  await fill(['20', '-0.667', '19.49', '1.32']); await expect(practice.getByTestId('gear-result')).toContainText('this is the angle at the standard distance');
  await practice.getByTestId('gear-solution-button').click(); await expect(practice.getByTestId('gear-solution').locator('li')).toHaveCount(9);
  await fill(['21.79', '-0.667', '19.49', '1.32']); await expect(practice.getByTestId('gear-result')).toContainText('Right.');
});

test('G02 Assessment: six questions, feedback names the slip, no answer is shown, and answers survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(6);
  await expect(page.getByTestId('gear-hint-button')).toHaveCount(0); await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  await expect(page.getByTestId('gear-G02-T3').getByRole('img')).toHaveAccessibleName(/The three lines cross at point C/);
  const q = page.getByTestId('gear-G02-T1');
  await q.locator('input[type=text]').fill('50'); await q.getByLabel('Point C').check(); await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('straight distance between the two ends of the arc');
  await q.locator('input[type=text]').fill('52.36'); await q.getByTestId('gear-check').click(); await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 6 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click(); await expect(page.getByTestId('g02-stage')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 6 right so far');
  await expect(page.getByTestId('gear-G02-T1').locator('input[type=text]')).toHaveValue('52.36');
});
