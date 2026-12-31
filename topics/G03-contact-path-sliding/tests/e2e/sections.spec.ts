import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections exist only in the preview review build; in production each test returns at once (experiment.spec.ts checks the closed route).
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/G03/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('G03 Overview, Concepts and Recap: question, objectives, five ideas with a check each, formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: 'How does a gear keep driving when every tooth soon lets go?' })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(4);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(5);
  const ratio = page.locator('[data-concept=ratio]');
  await ratio.getByLabel('One pair and a part of another pair always touch.').check(); await expect(ratio.getByTestId('gear-quick-reply')).toContainText('whole number');
  await ratio.getByLabel('Two pairs touch for 60 % of the time, and one pair for 40 %.').check(); await expect(ratio.getByTestId('gear-quick-reply')).toContainText('Right.');
  await expect(page.locator('[data-concept=path]').getByRole('img')).toHaveCount(2);
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(7);
  await page.getByText('How do you find the sliding speed, and where is it zero?').click(); await expect(page.getByText('It is zero at the pitch point.')).toBeVisible();
  expect(errors).toEqual([]);
});

test('G03 Solved problems: steps one at a time, then a practice problem with a hint, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-G03-W3'), practice = page.getByTestId('gear-G03-P2');
  for (let i = 0; i < 7; i++) { await worked.getByTestId('gear-step').click(); await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(i + 1); }
  await expect(worked.getByTestId('gear-step')).toHaveText('All steps shown');
  await worked.getByTestId('gear-answers').click(); await expect(worked.getByTestId('gear-answer-list')).toContainText('1.127');
  await practice.getByTestId('gear-hint-button').click(); await expect(practice.getByTestId('gear-hint')).toBeVisible();
  const fill = async (v: string[]) => { for (const [i, x] of v.entries()) await practice.locator('input[type=text]').nth(i).fill(x); await practice.getByTestId('gear-check').click(); };
  await fill(['24.30', '1.646', '35.4']); await expect(practice.getByTestId('gear-result')).toContainText('smaller number of pairs');
  await practice.getByTestId('gear-solution-button').click(); await expect(practice.getByTestId('gear-solution').locator('li')).toHaveCount(11);
  await fill(['24.30', '1.646', '64.6']); await expect(practice.getByTestId('gear-result')).toContainText('Right.');
});

test('G03 Assessment: eight questions, feedback names the slip, no answer is shown, and answers survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('gear-hint-button')).toHaveCount(0); await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-G03-T7');
  await q.getByLabel('a larger module: 6 mm').check(); await q.getByTestId('gear-check').click(); await expect(q.getByTestId('gear-result')).toContainText('by the same factor');
  await q.getByLabel('more teeth: 36 and 54').check(); await q.getByTestId('gear-check').click(); await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click(); await expect(page.getByTestId('g03-stage')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await expect(page.getByTestId('gear-G03-T7').getByLabel('more teeth: 36 and 54')).toBeChecked();
});
