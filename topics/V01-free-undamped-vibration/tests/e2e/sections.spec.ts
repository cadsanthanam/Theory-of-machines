import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of V01 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/V01-free-undamped-vibration/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/V01/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('V01 Overview, Concepts and Recap: question, objectives, seven ideas with a check each, formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: /Which takes longer to come back\?/ })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(4);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(7);
  const rate = page.locator('[data-concept=rate]');
  await rate.getByLabel('Four times as long.').check();
  await expect(rate.getByTestId('gear-quick-reply')).toContainText('square root of the mass');
  await rate.getByLabel('Twice as long.').check();
  await expect(rate.getByTestId('gear-quick-reply')).toContainText('Right.');
  await expect(page.locator('[data-concept=energy] [data-bar]')).toHaveCount(6);
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(6);
  await page.getByText('What happens to the period when the mass is made four times as large?').click();
  await expect(page.getByText('It doubles, because Tn grows with √m.')).toBeVisible();
  expect(errors).toEqual([]);
});

test('V01 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
  }
});

test('V01 Solved problems: steps one at a time, then a practice problem with two hints, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-V01-P001'), practice = page.getByTestId('gear-V01-P005');
  for (let i = 0; i < 7; i++) { await worked.getByTestId('gear-step').click(); await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(i + 1); }
  await expect(worked.getByTestId('gear-step')).toHaveText('All steps shown');
  await worked.getByTestId('gear-answers').click();
  await expect(worked.getByTestId('gear-answer-list')).toContainText('−14.4 mm');
  await practice.getByTestId('v01-hint').nth(0).locator('summary').click();
  await expect(practice.getByTestId('v01-hint').nth(0).locator('p')).toBeVisible();
  await expect(practice.getByTestId('v01-hint').nth(1).locator('p')).toBeHidden();
  const fill = async (v: string[]) => { for (const [i, x] of v.entries()) await practice.locator('input[type=text]').nth(i).fill(x); await practice.getByTestId('gear-check').click(); };
  await fill(['25', '3.98', '0.251', '31', '20.0', '-0.376', '0.156', '0.5']);
  await expect(practice.getByTestId('gear-result')).toContainText('not as a sum');
  await practice.getByTestId('gear-solution-button').click();
  await expect(practice.getByTestId('gear-solution').locator('li')).toHaveCount(7);
  await fill(['25', '3.98', '0.251', '25', '20.0', '-0.376', '0.156', '0.5']);
  await expect(practice.getByTestId('gear-result')).toContainText('Right.');
});

test('V01 Assessment: eight questions, feedback names the slip, and answers survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-V01-P105');
  await q.locator('input[type=text]').fill('0.675');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('square root of the mass');
  await q.locator('input[type=text]').fill('0.45');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('v01-rig')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});
