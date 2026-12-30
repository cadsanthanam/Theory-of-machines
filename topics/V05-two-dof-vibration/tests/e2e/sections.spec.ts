import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of V05 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/V05-two-dof-vibration/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/V05/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('V05 Overview, Concepts and Recap: question, objectives, eight ideas with a check each, formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: /Can a small mass on a spring, fixed to the machine, make it stand still\?/ })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(4);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(8);
  const c = page.locator('[data-concept=equations]');
  await c.getByLabel('Only the left spring.').check();
  await expect(c.getByTestId('gear-quick-reply')).toContainText('still touches mass 1');
  await c.getByLabel('The left and the middle spring.').check();
  await expect(c.getByTestId('gear-quick-reply')).toContainText('Right.');
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(6);
  await page.getByText('What does a tuned absorber cost?').click();
  await expect(page.getByText('It works at one speed only, and it brings a new resonance on each side of it.')).toBeVisible();
  expect(errors).toEqual([]);
});

test('V05 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
  }
});

test('V05 Solved problems: steps one at a time, then a practice problem with two hints, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-V05-P001'), practice = page.getByTestId('gear-V05-P006');
  for (let i = 0; i < 7; i++) { await worked.getByTestId('gear-step').click(); await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(i + 1); }
  await expect(worked.getByTestId('gear-step')).toHaveText('All steps shown');
  await worked.getByTestId('gear-answers').click();
  await expect(worked.getByTestId('gear-answer-list')).toContainText('40.0 rad/s');
  const hints = practice.getByTestId('v05-hint');
  await expect(hints).toHaveCount(2);
  await hints.nth(0).locator('summary').click();
  await expect(hints.nth(0)).toContainText('One frequency is zero.');
  await hints.nth(1).locator('summary').click();
  await expect(hints.nth(1)).toContainText('nearer the heavier rotor');
  const fill = async (v: string[]) => { for (const [i, x] of v.entries()) await practice.locator('input[type=text]').nth(i).fill(x); await practice.getByTestId('gear-check').click(); };
  await fill(['94.9', '94.9', '0.6']);
  await expect(practice.getByTestId('gear-result')).toContainText('that is in rad/s');
  await practice.getByTestId('gear-solution-button').click();
  await expect(practice.getByTestId('gear-solution').locator('li')).toHaveCount(1);
  await fill(['94.9', '15.1', '0.6']);
  await expect(practice.getByTestId('gear-result')).toContainText('Right.');
});

test('V05 Assessment: eight questions, feedback names the slip, and answers survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-V05-P101');
  await q.locator('input[type=text]').nth(0).fill('38.7');
  await q.locator('input[type=text]').nth(1).fill('51.5');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('one mass on its own spring');
  await q.locator('input[type=text]').nth(0).fill('29.1');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('v05-rig')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});

test('V05 in the dark theme: the labels of the drawings are in the text colour', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ colorScheme: 'dark' });
  await open(page, 'solve');
  const text = await page.evaluate(() => getComputedStyle(document.body).color);
  expect(await page.locator('.gear-figure svg[role=img]:not(.plot-svg) text').evaluateAll((all) => [...new Set(all.map((t) => getComputedStyle(t).fill))])).toEqual([text]);
});
