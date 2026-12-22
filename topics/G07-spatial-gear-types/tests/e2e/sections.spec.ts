import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections exist only in the preview review build; in production each test returns at once (experiment.spec.ts checks the closed route).
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/G07/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('G07 Overview, Concepts and Recap: question, objectives, five ideas with a check each, formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: 'Two shafts must be joined. Which kind of gear fits?' })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(3);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(5);
  const worm = page.locator('[data-concept=worm]');
  await worm.getByLabel('The wheel turns faster, because the rim of the worm is faster.').check();
  await expect(worm.getByTestId('gear-quick-reply')).toContainText('it slides across the wheel teeth');
  await worm.getByLabel('The lead angle becomes smaller. The ratio stays the same.').check();
  await expect(worm.getByTestId('gear-quick-reply')).toContainText('Right.');
  await expect(worm.getByRole('img')).toHaveCount(2);
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(8);
  await page.getByText('Why does the diameter of a worm not appear in its ratio?').click();
  await expect(page.getByText('In one turn the thread moves along by the lead')).toBeVisible();
  expect(errors).toEqual([]);
});

test('G07 Solved problems: steps one at a time, then a practice problem with a hint, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-G07-W1'), practice = page.getByTestId('gear-G07-P1');
  for (let i = 0; i < 7; i++) { await worked.getByTestId('gear-step').click(); await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(i + 1); }
  await expect(worked.getByTestId('gear-step')).toHaveText('All steps shown');
  await worked.getByTestId('gear-answers').click(); await expect(worked.getByTestId('gear-answer-list')).toContainText('−440.0 rev/min');
  await practice.getByTestId('gear-hint-button').click(); await expect(practice.getByTestId('gear-hint')).toBeVisible();
  const fill = async (v: string[]) => { for (const [i, x] of v.entries()) await practice.locator('input').nth(i).fill(x); await practice.getByTestId('gear-check').click(); };
  await fill(['19.19', '100', '-0.4167', '-400']); await expect(practice.getByTestId('gear-result')).toContainText('the normal module was used');
  await practice.getByTestId('gear-solution-button').click(); await expect(practice.getByTestId('gear-solution').locator('li')).toHaveCount(7);
  await fill(['19.19', '105.88', '-0.4167', '-400']); await expect(practice.getByTestId('gear-result')).toContainText('Right.');
});

test('G07 Assessment: nine questions, feedback names the slip, no answer is shown, and answers survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(9);
  await expect(page.getByTestId('gear-hint-button')).toHaveCount(0); await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  await expect(page.getByTestId('gear-G07-T1').getByRole('img')).toHaveCount(1);
  const q = page.getByTestId('gear-G07-T6'), box = q.locator('input[type=text]');
  await box.nth(0).fill('0.0667'); await box.nth(1).fill('25'); await q.getByLabel('stays the same').check(); await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('the starts are missing');
  await box.nth(1).fill('100'); await q.getByTestId('gear-check').click(); await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 9 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click(); await expect(page.getByTestId('g07-experiment')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 9 right so far'); await expect(box.nth(1)).toHaveValue('100');
});
