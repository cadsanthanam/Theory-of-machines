import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of D02 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D02-turning-moment-energy/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/D02/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('D02 Overview, Concepts and Recap: the question, the ideas with their figures and the formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.locator('[data-figure=energy-pair] .plot')).toHaveCount(1);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  for (const key of ['torque', 'torque-load', 'pair-crossings', 'pair-bracket', 'ledger', 'never-met']) await expect(page.locator(`[data-figure=${key}]`).first(), key).toBeVisible();
  await expect(page.locator('[data-figure=pair-bracket] .plot')).toHaveCount(2);
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('D02 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    for (const values of await page.locator('.plot-values > summary').all()) await values.click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
  }
});

test('D02 Solved problems: steps one at a time, then a practice problem with hints one at a time', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  await expect(page.locator('.gear-card')).toHaveCount(11);
  await expect(page.getByTestId('d02-extra').getByRole('heading', { name: 'Practice 6' })).toBeVisible();
  const worked = page.getByTestId('gear-D02-P001'), practice = page.getByTestId('gear-D02-P002');
  await worked.getByTestId('gear-step').click();
  await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(1);
  await worked.getByTestId('gear-answers').click();
  await expect(worked.getByTestId('gear-answer-list')).toBeVisible();
  await practice.getByTestId('d02-hint').click();
  await expect(practice.getByTestId('d02-hints').locator('li')).toHaveCount(1);
  await expect(practice.getByTestId('gear-hint-button')).toHaveCount(0);
});

test('D02 the running total of a printed diagram: typed by the learner, drawn as typed, on a phone', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page, 'assessment');
  const card = page.getByTestId('gear-D02-P106'), sheet = card.getByTestId('d02-sheet'), drawing = sheet.getByRole('img');
  await expect(drawing).toHaveAccessibleName(/No running total has been typed yet\./);
  const boxes = sheet.getByRole('textbox');
  await expect(boxes).toHaveCount(6);
  for (const [i, total] of ['+240', '−140'].entries()) await boxes.nth(i).fill(total);
  await expect(drawing).toHaveAccessibleName(/after area 1 \+240, after area 2 −140 mm²/);
  for (const input of await boxes.all()) expect((await input.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await expect(card.getByTestId('gear-mark')).toHaveCount(0);
});

test('D02 Assessment: eight questions, the marker answers by keyboard, hints only after a wrong check, and answers survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('d02-hint')).toHaveCount(0);
  await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-D02-P101');
  await q.locator('input[type=text]').nth(0).fill('1774');
  await q.locator('input[type=text]').nth(1).fill('450');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('That is half a turn.');
  await q.getByTestId('d02-hint').click();
  await q.getByTestId('d02-hint').click();
  await q.getByTestId('d02-hint').click();
  await q.getByTestId('d02-full-solution').locator('summary').click();
  await expect(q.getByTestId('d02-full-solution').locator('li').first()).toBeVisible();
  const marked = page.getByTestId('gear-D02-P104'), marker = marked.getByRole('slider', { name: 'Marker: crank angle' });
  await marker.focus();
  for (let i = 0; i < 2; i++) await page.keyboard.press('ArrowRight');
  await expect(marked.getByTestId('d02-mark-use')).toHaveText('Use 1° as my answer');
  await marker.fill('169');
  await marked.getByTestId('d02-mark-use').click();
  await expect(marked.locator('#D02-P104-angle')).toHaveValue('169');
  await marked.getByTestId('gear-check').click();
  await expect(marked.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('d02-experiment')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});
