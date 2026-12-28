import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of D03 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D03-flywheel-sizing-speed/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/D03/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('D03 Overview, Concepts and Recap: the question, the ideas with their figures and the formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.locator('[data-figure=energy-speed] .plot')).toHaveCount(1);
  await expect(page.getByTestId('lesson-content')).toContainText('until your guess in the Experiment');
  await expect(page.getByTestId('lesson-content')).not.toContainText('lends the same energy');
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  for (const key of ['energy-speed-labelled', 'band', 'band-two', 'markers', 'estimate', 'stall', 'rim']) await expect(page.locator(`[data-figure=${key}]`).first(), key).toBeVisible();
  await expect(page.locator('[data-figure=markers] .plot')).toHaveCount(2);
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('D03 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
  }
});

test('D03 Solved problems: steps one at a time, then a practice problem with hints one at a time', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-D03-P001'), practice = page.getByTestId('gear-D03-P002');
  await worked.getByTestId('gear-step').click();
  await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(1);
  await worked.getByTestId('gear-answers').click();
  await expect(worked.getByTestId('gear-answer-list')).toBeVisible();
  await practice.getByTestId('d03-hint').click();
  await expect(practice.getByTestId('d03-hints').locator('li')).toHaveCount(1);
  await expect(practice.getByTestId('gear-hint-button')).toHaveCount(0);
});

test('D03 Assessment: nine questions, the marker answers by keyboard, hints only after a wrong check, and answers survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(9);
  await expect(page.getByTestId('d03-hint')).toHaveCount(0);
  await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-D03-P101');
  await q.locator('input[type=text]').fill('0.000307');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('not rev/min');
  for (let i = 0; i < 3; i++) await q.getByTestId('d03-hint').click();
  await q.getByTestId('d03-full-solution').locator('summary').click();
  await expect(q.getByTestId('d03-full-solution').locator('li').first()).toBeVisible();
  const marked = page.getByTestId('gear-D03-P104'), marker = marked.getByRole('slider', { name: 'Marker: crank angle' });
  await marker.focus();
  for (let i = 0; i < 2; i++) await page.keyboard.press('ArrowRight');
  await expect(marked.getByTestId('d03-mark-use')).toHaveText('Use 1° as my answer');
  await marker.fill('90');
  await marked.getByTestId('d03-mark-use').click();
  await expect(marked.locator('#D03-P104-angle')).toHaveValue('90');
  await marked.getByTestId('gear-check').click();
  await expect(marked.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 9 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('d03-experiment')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 9 right so far');
});
