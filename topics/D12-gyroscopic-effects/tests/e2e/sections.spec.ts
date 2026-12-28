import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of D12 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D12-gyroscopic-effects/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/D12/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('D12 Overview, Concepts and Recap: the question, eight ideas with a check each, their figures and the formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.locator('[data-figure=setup]')).toHaveCount(1);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(8);
  for (const key of ['arrow', 'turn', 'bodies', 'wheel', 'ship', 'aircraft', 'bearings']) await expect(page.locator(`[data-figure=${key}]`).first()).toBeVisible();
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

test('D12 Solved problems: steps one at a time, and a practice problem with its drawing and hints', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-D12-W1');
  await worked.getByTestId('gear-step').click();
  await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(1);
  const practice = page.getByTestId('gear-D12-P1');
  await expect(practice.locator('svg[role=img]').first()).toBeVisible();
  for (let i = 0; i < 2; i++) await practice.getByTestId('d12-hint').click();
  await expect(practice.getByTestId('d12-hints').locator('li')).toHaveCount(2);
  await expect(practice.getByTestId('d12-hint')).toHaveCount(0);
});

test('D12 Assessment: eight questions, hints on request, and answers that survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('d12-hint')).toHaveCount(8);
  await expect(page.getByTestId('d12-hints').locator('li')).toHaveCount(0);
  const q = page.getByTestId('gear-D12-T1');
  await q.locator('input[type=text]').fill('1125');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('change rev/min to rad/s first');
  await q.locator('input[type=text]').fill('117.8');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('d12-experiment')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});
