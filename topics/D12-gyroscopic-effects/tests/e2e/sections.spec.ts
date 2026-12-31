import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of D12 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D12-gyroscopic-effects/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/D12/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('D12 Overview, Concepts and Recap: question, objectives, eight ideas with a check each, formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: /What does the turbine do to the ship in a turn, and why\?/ })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(4);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(8);
  const c = page.locator('[data-concept=turn]');
  await c.getByLabel('The vertical (z).').check();
  await expect(c.getByTestId('gear-quick-reply')).toContainText('at right angles to the turn');
  await c.getByLabel('The side-to-side axis (y).').check();
  await expect(c.getByTestId('gear-quick-reply')).toContainText('Right.');
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(6);
  expect(errors).toEqual([]);
});

test('D12 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
  }
});

test('D12 Solved problems: steps one at a time, then a practice problem with a hint, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-D12-P001'), practice = page.getByTestId('gear-D12-P006');
  for (let i = 0; i < 8; i++) { await worked.getByTestId('gear-step').click(); await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(i + 1); }
  await expect(worked.getByTestId('gear-step')).toHaveText('All steps shown');
  await worked.getByTestId('gear-answers').click();
  await expect(worked.getByTestId('gear-answer-list')).toContainText('bow');
  await practice.getByTestId('gear-hint-button').click();
  await expect(practice.getByTestId('gear-hint')).toContainText('rad/s');
  await expect(practice.getByTestId('gear-solution-button')).toHaveCount(0);
  for (const [i, x] of ['0.00009375', '3.142', '0.05884', '199.8', '11990'].entries()) await practice.locator('input[type=text]').nth(i).fill(x);
  await practice.getByLabel('clockwise', { exact: true }).check();
  await practice.getByTestId('gear-check').click();
  await expect(practice.getByTestId('gear-result')).toContainText('0.5 rev/s was used as if it were rad/s');
  await practice.getByTestId('gear-solution-button').click();
  await expect(practice.getByTestId('gear-solution').locator('li')).toHaveCount(5);
  await practice.locator('input[type=text]').nth(4).fill('1908');
  await practice.getByTestId('gear-check').click();
  await expect(practice.getByTestId('gear-result')).toContainText('Right.');
});

test('D12 Assessment: eight questions, feedback names the slip, and answers survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-D12-P101');
  await q.locator('input[type=text]').nth(0).fill('1125');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('multiply by π/30');
  await q.locator('input[type=text]').nth(0).fill('118');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('d12-view-above')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});

test('D12 in the dark theme: the labels of the drawings are in the text colour', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ colorScheme: 'dark' });
  await open(page, 'solve');
  const text = await page.evaluate(() => getComputedStyle(document.body).color);
  expect(await page.locator('.gear-figure svg[role=img]:not(.plot-svg) text').evaluateAll((all) => [...new Set(all.map((t) => getComputedStyle(t).fill))])).toEqual([text]);
});
