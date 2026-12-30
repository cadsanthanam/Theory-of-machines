import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of D10 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D10-dynamic-link-forces/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/D10/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('D10 Overview, Concepts and Recap: the question, eight ideas with a check each, their figures and the formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: /How much harder must the pins work/ })).toBeVisible();
  await expect(page.locator('[data-figure=linkage] svg[role=img]')).toHaveCount(1);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(8);
  for (const key of ['accelerations', 'inertia', 'three-diagrams', 'order', 'power', 'torque-speed', 'turn', 'frame']) await expect(page.locator(`[data-figure=${key}]`)).toHaveCount(1);
  const speed = page.locator('[data-concept=speed-squared]');
  await speed.getByLabel('10.', { exact: true }).check();
  await expect(speed.getByTestId('gear-quick-reply')).toContainText('Not quite.');
  await speed.getByLabel('100.', { exact: true }).check();
  await expect(speed.getByTestId('gear-quick-reply')).toContainText('Right.');
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(9);
  expect(errors).toEqual([]);
});

test('D10 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
  }
});

test('D10 at 320 px: the values of a plot open in a table whose numbers do not break', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page, 'concepts');
  for (const [key, rows] of [['torque-speed', 11], ['turn', 13]] as const) {
    const figure = page.locator(`[data-figure=${key}]`);
    await figure.locator('.plot-values > summary').click();
    await expect(figure.locator('tbody tr')).toHaveCount(rows);
    await expect(figure.locator('.plot-table')).toHaveCSS('overflow-wrap', 'normal');
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('D10 Solved problems: steps one at a time, the diagrams on request, then a practice problem with hints', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-D10-P001'), practice = page.getByTestId('gear-D10-P003');
  await worked.getByTestId('gear-step').click();
  await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(1);
  const diagrams = worked.getByTestId('d10-worked-diagrams');
  await expect(diagrams.locator('svg[role=img]').first()).toBeHidden();
  await diagrams.locator('summary').click();
  await expect(diagrams.locator('svg[role=img]')).toHaveCount(3);
  await expect(diagrams.locator('svg[role=img]').first()).toBeVisible();
  await practice.getByTestId('d10-hint').click();
  await expect(practice.getByTestId('d10-hints').locator('li')).toHaveCount(1);
  for (let i = 0; i < 4; i++) await practice.locator('input[type=text]').nth(i).fill('1');
  await practice.getByTestId('gear-check').click();
  await practice.getByTestId('gear-solution-button').click();
  await expect(practice.getByTestId('gear-solution').locator('li').first()).toBeVisible();
});

test('D10 Assessment: eight questions, hints only after a wrong check, and answers that survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('d10-hint')).toHaveCount(0);
  await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-D10-P101');
  const fill = async (v: string[]) => { for (const [i, x] of v.entries()) await q.locator('input[type=text]').nth(i).fill(x); await q.getByTestId('gear-check').click(); };
  await fill(['-12', '-7.5', '0.304']);
  await expect(q.getByTestId('gear-result')).toContainText('against');
  await q.getByTestId('d10-hint').click();
  while (await q.getByTestId('d10-hint').count()) await q.getByTestId('d10-hint').click();
  await q.getByTestId('d10-full-solution').locator('summary').click();
  await expect(q.getByTestId('d10-full-solution').locator('li').first()).toBeVisible();
  await fill(['12', '-7.5', '0.304']);
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('d10-linkage')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});

test('D10 Concepts: a window narrowed after the page is drawn has no sideways scroll', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 1366, height: 800 });
  await open(page, 'concepts');
  await page.setViewportSize({ width: 320, height: 700 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
