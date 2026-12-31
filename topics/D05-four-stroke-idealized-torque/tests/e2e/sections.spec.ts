import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of D05 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D05-four-stroke-idealized-torque/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/D05/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('D05 Overview, Concepts and Recap: the question, seven ideas with a check each, their figures and the formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: /How much power is that at 1500 rev\/min/ })).toBeVisible();
  await expect(page.locator('[data-figure=strokes]')).toHaveCount(1);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(7);
  for (const key of ['strokes', 'shape', 'bars', 'energy', 'motored']) await expect(page.locator(`[data-figure=${key}]`).first()).toBeVisible();
  const first = page.locator('[data-concept=strokes]');
  await first.getByLabel('1000.').check();
  await expect(first.getByTestId('gear-quick-reply')).toContainText('one working stroke in every turn');
  await first.getByLabel('500.').check();
  await expect(first.getByTestId('gear-quick-reply')).toContainText('Right.');
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(6);
  expect(errors).toEqual([]);
});

test('D05 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
  }
});

test('D05 Solved problems: steps one at a time, then a practice problem with its hints and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-D05-P001'), practice = page.getByTestId('gear-D05-P002');
  for (let i = 1; i <= 3; i++) { await worked.getByTestId('gear-step').click(); await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(i); }
  await worked.getByTestId('gear-answers').click();
  await expect(worked.getByTestId('gear-answer-list')).toContainText('1050');
  for (let i = 0; i < 3; i++) await practice.getByTestId('d05-hint').click();
  await expect(practice.getByTestId('d05-hints').locator('li')).toHaveCount(3);
  await expect(practice.getByTestId('d05-hint')).toHaveCount(0);
  const fill = async (v: string[]) => { for (const [i, x] of v.entries()) await practice.locator('input[type=text]').nth(i).fill(x); await practice.getByTestId('gear-check').click(); };
  await fill(['-30', '-300', '1200', '-50', '820', '130.5']);
  await expect(practice.getByTestId('gear-result')).toContainText('Not yet. Mean torque');
  await practice.getByTestId('gear-solution-button').click();
  await expect(practice.getByTestId('gear-solution').locator('li').first()).toBeVisible();
  await fill(['-30', '-300', '1200', '-50', '820', '65.254']);
  await expect(practice.getByTestId('gear-result')).toContainText('Right.');
});

test('D05 Assessment: eight questions, hints on request, and answers that survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('d05-hint')).toHaveCount(8);
  await expect(page.getByTestId('d05-hints').locator('li')).toHaveCount(0);
  const q = page.getByTestId('gear-D05-P103');
  await q.locator('input[type=text]').nth(0).fill('700');
  await q.locator('input[type=text]').nth(1).fill('111.408');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('this cycle is two turns');
  await q.locator('input[type=text]').nth(1).fill('55.704');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('d05-experiment')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});
