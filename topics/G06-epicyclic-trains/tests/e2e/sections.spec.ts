import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections exist only in the preview review build; in production each test returns at once (experiment.spec.ts checks the closed route).
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/G06/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('G06 Overview, Concepts and Recap: question, objectives, eight ideas with a check each, formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: 'How can one set of gears give several speeds without moving a gear?' })).toBeVisible(); await expect(page.locator('.gear-goals li')).toHaveCount(4);
  await page.getByRole('link', { name: 'Read the concepts' }).click(); await expect(page.locator('[data-concept]')).toHaveCount(8);
  const table = page.locator('[data-concept=table]');
  await table.getByLabel('x + y', { exact: true }).check(); await expect(table.getByTestId('gear-quick-reply')).toContainText('That is the entry of the sun');
  await table.getByLabel('y', { exact: true }).check(); await expect(table.getByTestId('gear-quick-reply')).toContainText('Right.');
  for (const [id, n] of [['parts', 1], ['seen', 1], ['held', 3], ['fit', 1], ['double', 1], ['torque', 1]] as const) await expect(page.locator(`[data-concept=${id}]`).getByRole('img')).toHaveCount(n);
  await expect(page.locator('[data-concept=torque] [data-turn]')).toHaveCount(3);
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(7);
  await page.getByText('which member do you hold to reverse the direction?').click(); await expect(page.getByText('Then the planets are idlers')).toBeVisible();
  expect(errors).toEqual([]);
});

test('G06 Solved problems: steps one at a time, then a practice problem with a hint, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  await expect(page.locator('.gear-card')).toHaveCount(10);
  const worked = page.getByTestId('gear-G06-W1'), practice = page.getByTestId('gear-G06-P1');
  for (let i = 0; i < 3; i++) { await worked.getByTestId('gear-step').click(); await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(i + 1); }
  await worked.getByTestId('gear-answers').click(); await expect(worked.getByTestId('gear-answer-list')).toContainText('−233.3 rev/min');
  await practice.getByTestId('gear-hint-button').click(); await expect(practice.getByTestId('gear-hint')).toBeVisible();
  const fill = async (v: string[]) => { for (const [i, x] of v.entries()) await practice.locator('input').nth(i).fill(x); await practice.getByTestId('gear-check').click(); };
  await fill(['612', '437.1']); await expect(practice.getByTestId('gear-result')).toContainText('this uses only the tooth ratio of ring and sun');
  await practice.getByTestId('gear-solution-button').click(); await expect(practice.getByTestId('gear-solution').locator('li')).toHaveCount(8);
  await fill(['180', '437.1']); await expect(practice.getByTestId('gear-result')).toContainText('Right.');
});

test('G06 Assessment: eight questions, feedback names the slip, and no answer or hint is offered', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8); await expect(page.getByTestId('gear-hint-button')).toHaveCount(0); await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-G06-T7'), fill = async (v: string[]) => { for (const [i, x] of v.entries()) await q.locator('input').nth(i).fill(x); await q.getByTestId('gear-check').click(); };
  await fill(['-80', '0']); await expect(q.getByTestId('gear-result')).toContainText('the held ring has no power');
  await fill(['-80', '60']); await expect(q.getByTestId('gear-result')).toContainText('Right.'); await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});

test('G06 no written section overflows at 320 px', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) { await open(page, section); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0); expect(await page.locator('.gear-scroll').evaluateAll((all) => all.map((e) => e.scrollWidth - e.clientWidth).filter((x) => x > 0)), section + ' tables').toEqual([]); }
});
