import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of D01 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D01-slider-crank-forces-torque/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/D01/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('D01 Overview, Concepts and Recap: the question, eight ideas with a check each, their figures and the formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: /Why is the turning push on the shaft so different/ })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(4);
  await expect(page.locator('[data-figure=engine] [data-force]')).toHaveCount(4);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(8);
  for (const key of ['piston', 'inertia', 'engine', 'split', 'arm', 'torque']) await expect(page.locator(`[data-figure=${key}]`)).toHaveCount(1);
  const torque = page.locator('[data-concept=torque]');
  await torque.getByLabel('The gas load is zero there.').check();
  await expect(torque.getByTestId('gear-quick-reply')).toContainText('The gas still pushes');
  await torque.getByLabel('The piston does not move for a small turn of the crank.').check();
  await expect(torque.getByTestId('gear-quick-reply')).toContainText('Right.');
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(8);
  await page.getByText('Why is the torque zero at both stops?').click();
  await expect(page.getByText('so the torque arm is zero')).toBeVisible();
  expect(errors).toEqual([]);
});

test('D01 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
  }
});

test('D01 Solved problems: steps one at a time, then a practice problem with hints one at a time, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-D01-P001'), practice = page.getByTestId('gear-D01-P002');
  for (let i = 1; i <= 7; i++) { await worked.getByTestId('gear-step').click(); await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(i); }
  await worked.getByTestId('gear-answers').click();
  await expect(worked.getByTestId('gear-answer-list')).toContainText('3817 N');
  await practice.getByTestId('d01-hint').click();
  await expect(practice.getByTestId('d01-hints').locator('li')).toHaveCount(1);
  await practice.getByTestId('d01-hint').click();
  await practice.getByTestId('d01-hint').click();
  await expect(practice.getByTestId('d01-hint')).toHaveCount(0);
  const fill = async (v: string[]) => { for (const [i, x] of v.entries()) await practice.locator('input[type=text]').nth(i).fill(x); await practice.getByTestId('gear-check').click(); };
  await fill(['858.6', '2869']);
  await expect(practice.getByTestId('gear-result')).toContainText('The size is right but the sign is not');
  await practice.getByTestId('gear-solution-button').click();
  await expect(practice.getByTestId('gear-solution').locator('li').first()).toBeVisible();
  await fill(['-858.6', '2869']);
  await expect(practice.getByTestId('gear-result')).toContainText('Right.');
});

test('D01 Assessment: eight questions, hints only after a wrong check, and answers that survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('d01-hint')).toHaveCount(0);
  await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-D01-P107');
  await q.locator('input[type=text]').nth(0).fill('133.6');
  await q.locator('input[type=text]').nth(1).fill('1125');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('the rod’s part');
  await q.getByTestId('d01-hint').click();
  await q.getByTestId('d01-hint').click();
  await q.getByTestId('d01-full-solution').locator('summary').click();
  await expect(q.getByTestId('d01-full-solution').locator('li').first()).toBeVisible();
  await q.locator('input[type=text]').nth(0).fill('117.9');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('d01-engine')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});
