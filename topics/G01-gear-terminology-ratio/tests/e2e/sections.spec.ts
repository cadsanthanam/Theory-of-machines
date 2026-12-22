import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections exist only in the preview review build; in production each test returns at once (experiment.spec.ts checks the closed route).
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/G01/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('G01 Overview, Concepts and Recap: question, objectives, five ideas with a check each, formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: 'How can a fast motor drive a slow machine?' })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(4);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(5);
  const ratio = page.locator('[data-concept=ratio]');
  await ratio.getByLabel('It turns three times as fast, the opposite way.').check();
  await expect(ratio.getByTestId('gear-quick-reply')).toContainText('a larger gear does not turn faster');
  await ratio.getByLabel('It turns at one third of the speed, the opposite way.').check();
  await expect(ratio.getByTestId('gear-quick-reply')).toContainText('Right.');
  await expect(ratio.getByRole('img')).toHaveCount(2);
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(8);
  await page.getByText('What does the minus sign in ω2/ω1 tell you?').click();
  await expect(page.getByText('The two gears turn opposite ways. This happens')).toBeVisible();
  expect(errors).toEqual([]);
});

test('G01 at 320 px: every label of a drawing is inside it, and no table splits a word', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'experiment']) {
    await open(page, section);
    if (section === 'experiment') { await page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(1).click(); await page.getByTestId('g01-run').click(); await expect(page.getByTestId('g01-turns')).toBeVisible(); }
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3; }).map((t) => t.textContent); }))).toEqual([]);
  }
  for (const [section, heads] of [['concepts', ['Symbol', 'Unit']], ['summary', ['Formula']]] as const) {
    await open(page, section);
    for (const name of heads) expect((await page.getByRole('columnheader', { name, exact: true }).boundingBox())!.height).toBeLessThan(45); // one line
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test('G01 Solved problems: steps one at a time, then a practice problem with a hint, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-G01-W1'), practice = page.getByTestId('gear-G01-P1');
  for (let i = 0; i < 6; i++) { await worked.getByTestId('gear-step').click(); await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(i + 1); }
  await expect(worked.getByTestId('gear-step')).toHaveText('All steps shown');
  await worked.getByTestId('gear-answers').click();
  await expect(worked.getByTestId('gear-answer-list')).toContainText('−300.0 rev/min');
  await practice.getByTestId('gear-hint-button').click(); await expect(practice.getByTestId('gear-hint')).toBeVisible();
  const fill = async (v: string[]) => { for (const [i, x] of v.entries()) await practice.locator('input').nth(i).fill(x); await practice.getByTestId('gear-check').click(); };
  await fill(['130', '-0.625', '-600', '2.51']);
  await expect(practice.getByTestId('gear-result')).toContainText('Keep the sign of the driver speed');
  await practice.getByTestId('gear-solution-button').click(); await expect(practice.getByTestId('gear-solution').locator('li')).toHaveCount(6);
  await fill(['130', '-0.625', '600', '5.03']); await expect(practice.getByTestId('gear-result')).toContainText('Right.');
});

test('G01 Assessment: eight questions, feedback names the slip, no answer is shown, and answers survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('gear-hint-button')).toHaveCount(0); await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  await expect(page.getByTestId('gear-G01-T1').getByRole('img')).toHaveAccessibleName(/From the centre outward the circles are labelled B, D, A, C/);
  const q = page.getByTestId('gear-G01-T4');
  await q.locator('input[type=text]').fill('240'); await q.getByLabel('clockwise', { exact: true }).check(); await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('only when both have outside teeth');
  await q.getByLabel('anticlockwise', { exact: true }).check(); await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click(); await expect(page.getByTestId('g01-stage')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await expect(page.getByTestId('gear-G01-T4').locator('input[type=text]')).toHaveValue('240');
});
