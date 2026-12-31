import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of D11 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D11-governors/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/D11/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('D11 Overview, Concepts and Recap: the question, eight ideas with a check each, their figures and the formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: /The load drops and the engine speeds up/ })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(4);
  await expect(page.locator('[data-figure=setup]')).toHaveCount(1);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(8);
  for (const key of ['speed', 'ball', 'pair', 'friction', 'hartnell', 'classes']) await expect(page.locator(`[data-figure=${key}]`)).toHaveCount(1);
  const flywheel = page.locator('[data-concept=flywheel]');
  await flywheel.getByLabel('A heavier flywheel.').check();
  await expect(flywheel.getByTestId('gear-quick-reply')).toContainText('cannot change the average speed');
  await flywheel.getByLabel('A governor.').check();
  await expect(flywheel.getByTestId('gear-quick-reply')).toContainText('Right.');
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(7);
  expect(errors).toEqual([]);
});

test('D11 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
  }
});

test('D11 Solved problems: steps one at a time, then a practice problem with its hints, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-D11-P001'), practice = page.getByTestId('gear-D11-P004');
  for (let i = 1; i <= 6; i++) { await worked.getByTestId('gear-step').click(); await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(i); }
  await worked.getByTestId('gear-answers').click();
  await expect(worked.getByTestId('gear-answer-list')).toContainText('183.1 rev/min');
  await practice.getByTestId('d11-hint').click();
  await practice.getByTestId('d11-hint').click();
  await expect(practice.getByTestId('d11-hints').locator('li')).toHaveCount(2);
  await expect(practice.getByTestId('d11-hint')).toHaveCount(0);
  const fill = async (v: string[]) => { for (const [i, x] of v.entries()) await practice.locator('input[type=text]').nth(i).fill(x); await practice.getByTestId('gear-check').click(); };
  await fill(['159.0', '254.4', '139.7', '265.5', '10']);
  await expect(practice.getByTestId('gear-result')).toContainText('Not yet. Rise of the balls');
  await practice.getByTestId('gear-solution-button').click();
  await expect(practice.getByTestId('gear-solution').locator('li').first()).toBeVisible();
  await fill(['159.0', '254.4', '139.7', '265.5', '19.25']);
  await expect(practice.getByTestId('gear-result')).toContainText('Right.');
});

test('D11 Assessment: eight questions, hints on request, and answers that survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('d11-hint')).toHaveCount(8);
  await expect(page.getByTestId('d11-hints').locator('li')).toHaveCount(0);
  const q = page.getByTestId('gear-D11-P107');
  await q.getByText('a governor', { exact: true }).click();
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('the average speed does not change. The dip is inside each cycle');
  await q.getByText('a heavier flywheel', { exact: true }).click();
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('d11-governor')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});
