import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of V02 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/V02-free-damped-vibration/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/V02/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('V02 Overview, Concepts and Recap: question, objectives, seven ideas with a check each, formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: /How much damping stops the mass soonest\?/ })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(4);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(7);
  const c = page.locator('[data-concept=critical]');
  await c.getByLabel('It stays the same.').check();
  await expect(c.getByTestId('gear-quick-reply')).toContainText('depends on the mass');
  await c.getByLabel('It becomes twice as big, 200 N·s/m for this rig.').check();
  await expect(c.getByTestId('gear-quick-reply')).toContainText('Right.');
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(9);
  await page.getByText('Two successive tops are in the ratio 2 to 1. What is δ?').click();
  await expect(page.getByText('ln 2.', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('V02 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
  }
});

test('V02 Solved problems: steps one at a time, then a practice problem with two hints, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-V02-P001'), practice = page.getByTestId('gear-V02-P005');
  for (let i = 0; i < 8; i++) { await worked.getByTestId('gear-step').click(); await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(i + 1); }
  await expect(worked.getByTestId('gear-step')).toHaveText('All steps shown');
  await worked.getByTestId('gear-answers').click();
  await expect(worked.getByTestId('gear-answer-list')).toContainText('−3.88 mm');
  await practice.getByTestId('v02-hint').nth(0).locator('summary').click();
  await expect(practice.getByTestId('v02-hint').nth(0).locator('p')).toBeVisible();
  await expect(practice.getByTestId('v02-hint').nth(1).locator('p')).toBeHidden();
  const fill = async (v: string[]) => { for (const [i, x] of v.entries()) await practice.locator('input[type=text]').nth(i).fill(x); await practice.getByTestId('gear-check').click(); };
  await fill(['0.3', '29.7', '0.212', '0.953', '3']);
  await expect(practice.getByTestId('gear-result')).toContainText('not √(k m) = 300');
  await practice.getByTestId('gear-solution-button').click();
  await expect(practice.getByTestId('gear-solution').locator('li')).toHaveCount(3);
  await fill(['0.15', '29.7', '0.212', '0.953', '3']);
  await expect(practice.getByTestId('gear-result')).toContainText('Right.');
});

test('V02 Assessment: eight questions, a table for the three traces, feedback names the slip, and answers survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  await expect(page.getByTestId('v02-p107-table').locator('tbody tr')).toHaveCount(4);
  const q = page.getByTestId('gear-V02-P102');
  await q.locator('input[type=text]').nth(0).fill('20');
  await q.locator('input[type=text]').nth(1).fill('0.145');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('twice that');
  await q.locator('input[type=text]').nth(0).fill('40');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('v02-rig')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});
