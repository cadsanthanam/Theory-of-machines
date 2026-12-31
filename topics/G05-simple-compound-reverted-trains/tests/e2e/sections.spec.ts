import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections exist only in the preview review build; in production each test returns at once (experiment.spec.ts checks the closed route).
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/G05/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('G05 Overview, Concepts and Recap: question, objectives, six ideas with a check each, formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: 'How do several gears share one large change of speed?' })).toBeVisible(); await expect(page.locator('.gear-goals li')).toHaveCount(4);
  await page.getByRole('link', { name: 'Read the concepts' }).click(); await expect(page.locator('[data-concept]')).toHaveCount(6);
  const idler = page.locator('[data-concept=idler]');
  await idler.getByLabel('It turns at half the speed.').check(); await expect(idler.getByTestId('gear-quick-reply')).toContainText('passes on the same number of teeth');
  await idler.getByLabel('Its speed and direction stay the same.').check(); await expect(idler.getByTestId('gear-quick-reply')).toContainText('Right.');
  await expect(idler.locator('[data-turn]')).toHaveCount(3);
  for (const id of ['shaft', 'idler', 'loop', 'reverted']) await expect(page.locator(`[data-concept=${id}]`).getByRole('img')).toHaveCount(1);
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(8);
  await page.getByText('What must be equal in every reverted train?').click(); await expect(page.getByText('The centre distances of the two stages. Equal tooth sums')).toBeVisible();
  expect(errors).toEqual([]);
});

test('G05 Solved problems: steps one at a time, then a practice problem with a hint, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  const worked = page.getByTestId('gear-G05-W2'), practice = page.getByTestId('gear-G05-P2');
  for (let i = 0; i < 3; i++) { await worked.getByTestId('gear-step').click(); await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(i + 1); }
  await worked.getByTestId('gear-answers').click(); await expect(worked.getByTestId('gear-answer-list')).toContainText('−420.0 rev/min');
  await practice.getByTestId('gear-hint-button').click(); await expect(practice.getByTestId('gear-hint')).toBeVisible();
  const fill = async (v: string[]) => { for (const [i, x] of v.entries()) await practice.locator('input').nth(i).fill(x); await practice.getByTestId('gear-check').click(); };
  await fill(['-400', '80', '-0.08']); await expect(practice.getByTestId('gear-result')).toContainText('the size is right but the sign is not');
  await practice.getByTestId('gear-solution-button').click(); await expect(practice.getByTestId('gear-solution').locator('li')).toHaveCount(3);
  await fill(['-400', '-80', '-0.08']); await expect(practice.getByTestId('gear-result')).toContainText('Right.');
});

test('G05 Assessment: eight questions, feedback names the slip, and no answer or hint is offered', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8); await expect(page.getByTestId('gear-hint-button')).toHaveCount(0); await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-G05-T6'), fill = async (v: string[]) => { for (const [i, x] of v.entries()) await q.locator('input').nth(i).fill(x); await q.getByTestId('gear-check').click(); };
  await fill(['75', '40']); await expect(q.getByTestId('gear-result')).toContainText('That rule is for two outside pairs');
  await fill(['75', '80']); await expect(q.getByTestId('gear-result')).toContainText('Right.'); await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});

test('G05 no written section overflows at 320 px', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) { await open(page, section); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0); }
});
