import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of D04 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D04-multi-cylinder-torque/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/D04/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('D04 Overview, Concepts and Recap: the question, six ideas with a check each, their figures and the formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: /How much smaller is the swing of energy/ })).toBeVisible();
  await expect(page.locator('[data-figure=two-cylinders]')).toHaveCount(1);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(6);
  for (const key of ['two-cylinders', 'order', 'bars', 'waves', 'timing']) await expect(page.locator(`[data-figure=${key}]`).first()).toBeVisible();
  const delays = page.locator('[data-concept=delays]');
  await delays.getByLabel('60°.').check();
  await expect(delays.getByTestId('gear-quick-reply')).toContainText('A four-stroke cycle is 720°.');
  await delays.getByLabel('120°.').check();
  await expect(delays.getByTestId('gear-quick-reply')).toContainText('Right.');
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(5);
  expect(errors).toEqual([]);
});

test('D04 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    for (const summary of await page.locator('.d04-read > summary').all()) await summary.click();
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
  }
});

test('D04 Solved problems: the plot and table to read, steps one at a time, and a practice problem with its hints', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-D04-P005');
  await worked.locator('.d04-read > summary').first().click();
  await expect(worked.locator('.d04-read').first().getByRole('table')).toBeVisible();
  await worked.getByTestId('gear-step').click();
  await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(1);
  const practice = page.getByTestId('gear-D04-P012');
  for (let i = 0; i < 3; i++) await practice.getByTestId('d04-hint').click();
  await expect(practice.getByTestId('d04-hints').locator('li')).toHaveCount(3);
  await expect(practice.getByTestId('d04-hint')).toHaveCount(0);
  const fill = async (v: string[]) => { for (const [i, x] of v.entries()) await practice.locator('input[type=text]').nth(i).fill(x); await practice.getByTestId('gear-check').click(); };
  await fill(['2151.24', '1.290']);
  await expect(practice.getByTestId('gear-result')).toContainText('Not yet.');
  await fill(['2151.24', '2.580']);
  await expect(practice.getByTestId('gear-result')).toContainText('Right.');
});

test('D04 Assessment: eight questions, hints on request, and answers that survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('d04-hint')).toHaveCount(8);
  await expect(page.getByTestId('d04-hints').locator('li')).toHaveCount(0);
  const q = page.getByTestId('gear-D04-P101');
  await q.locator('input[type=text]').fill('933.709');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('the second cylinder is 360° behind');
  await q.locator('input[type=text]').fill('452.0');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('d04-experiment')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});
