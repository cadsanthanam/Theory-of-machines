import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of V03 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/V03-forced-vibration-resonance/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/V03/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('V03 Overview, Concepts and Recap: question, objectives, eight ideas with a check each, formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: /At what rate does a small push make a large swing\?/ })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(4);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(8);
  const c = page.locator('[data-concept=near]');
  await c.getByLabel('Infinite straight away.').check();
  await expect(c.getByTestId('gear-quick-reply')).toContainText('grows with time');
  await c.getByLabel('It would keep growing.').check();
  await expect(c.getByTestId('gear-quick-reply')).toContainText('Right.');
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(7);
  await page.getByText('Far above the natural frequency, what is the lag near?').click();
  await expect(page.getByText('180°.', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('V03 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
  }
});

test('V03 Solved problems: steps one at a time, then a practice problem with two hints, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-V03-P001'), practice = page.getByTestId('gear-V03-P006');
  for (let i = 0; i < 6; i++) { await worked.getByTestId('gear-step').click(); await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(i + 1); }
  await expect(worked.getByTestId('gear-step')).toHaveText('All steps shown');
  await worked.getByTestId('gear-answers').click();
  await expect(worked.getByTestId('gear-answer-list')).toContainText('27.0 mm');
  await practice.getByTestId('v03-hint').nth(0).locator('summary').click();
  await expect(practice.getByTestId('v03-hint').nth(0).locator('p')).toBeVisible();
  await expect(practice.getByTestId('v03-hint').nth(1).locator('p')).toBeHidden();
  const fill = async (v: string[]) => { for (const [i, x] of v.entries()) await practice.locator('input[type=text]').nth(i).fill(x); await practice.getByTestId('gear-check').click(); };
  await fill(['6.52', '-41']);
  await expect(practice.getByTestId('gear-result')).toContainText('add 180°');
  await practice.getByTestId('gear-solution-button').click();
  await expect(practice.getByTestId('gear-solution').locator('li')).toHaveCount(3);
  await fill(['6.52', '139']);
  await expect(practice.getByTestId('gear-result')).toContainText('Right.');
});

test('V03 Assessment: eight questions, choices and numbers, feedback names the slip, and answers survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-V03-P105');
  await q.locator('input[type=text]').nth(0).fill('40');
  await q.locator('input[type=text]').nth(1).fill('16.9');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('a little below the natural frequency');
  await q.locator('input[type=text]').nth(0).fill('39.1');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('v03-rig')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});
