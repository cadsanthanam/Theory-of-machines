import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of D06 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D06-intermittent-machines/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/D06/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('D06 Overview, Concepts and Recap: the question, the ideas with their figures and the formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  const figure = page.locator('[data-figure=cycle]');
  await expect(figure).toContainText('1357 J');
  await expect(figure).not.toContainText('1276 J');
  await expect(figure.getByText('hidden until your guess in the Experiment')).toHaveCount(2);
  await expect(page.getByTestId('gear-intro')).toContainText('How can a small motor drive a press that needs such a large force?');
  await expect(page.getByTestId('gear-intro')).not.toContainText('does the punching');
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  for (const key of ['punch', 'force-travel', 'cycle-again', 'press-plots', 'cycle-share', 'two-failures']) await expect(page.locator(`[data-figure=${key}]`).first(), key).toBeVisible();
  await expect(page.locator('[data-figure=press-plots] .plot')).toHaveCount(3);
  for (const drawing of await page.locator('svg.vel-stage').all()) expect(await drawing.evaluate((e) => getComputedStyle(e).touchAction)).toBe('auto');
  await page.locator('[data-figure=press-plots] summary').click();
  await expect(page.locator('[data-figure=press-plots] table')).toBeVisible();
  // On a phone the table scrolls in its box rather than breaking its numbers.
  await page.setViewportSize({ width: 320, height: 640 });
  const lines = await page.locator('[data-figure=press-plots] tbody tr').first().locator('th,td').evaluateAll((cells) => cells.map((c) => { const range = document.createRange(); range.selectNodeContents(c); return range.getClientRects().length; }));
  expect(lines).toEqual([1, 1, 1, 1, 1]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('D06 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
  }
});

test('D06 Solved problems: steps one at a time, then a practice problem with hints one at a time', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-D06-P001'), practice = page.getByTestId('gear-D06-P002');
  await worked.getByTestId('gear-step').click();
  await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(1);
  await worked.getByTestId('gear-answers').click();
  await expect(worked.getByTestId('gear-answer-list')).toBeVisible();
  await practice.getByTestId('d06-hint').click();
  await expect(practice.getByTestId('d06-hints').locator('li')).toHaveCount(1);
  await expect(practice.getByTestId('gear-hint-button')).toHaveCount(0);
});

test('D06 Assessment: eight questions, hints only after a wrong check, and answers survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('d06-hint')).toHaveCount(0);
  await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-D06-P101');
  await q.locator('input[type=text]').fill('1286.8');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('half the largest force');
  for (let i = 0; i < 3; i++) await q.getByTestId('d06-hint').click();
  await q.getByTestId('d06-full-solution').locator('summary').click();
  await expect(q.getByTestId('d06-full-solution').locator('li').first()).toBeVisible();
  await q.locator('input[type=text]').fill('643.4');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('d06-experiment')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});
