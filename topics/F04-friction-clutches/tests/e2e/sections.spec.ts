import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of F04 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/F04-friction-clutches/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/F04/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('F04 Overview, Concepts and Recap: the question, seven ideas with a check each, their figures and the formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.locator('[data-figure=section]')).toHaveCount(1);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(7);
  for (const key of ['stack', 'sameForce', 'frictionRadii', 'askedCarried', 'pressureFace', 'coneAndFlat', 'speedsMeet']) await expect(page.locator(`[data-figure=${key}]`).first()).toBeVisible();
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('F04 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
  }
});

test('F04 Solved problems: steps one at a time, and a practice problem with its hints', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-F04-P001');
  await expect(worked.locator('svg[role=img]').first()).toBeVisible();
  await worked.getByTestId('gear-step').click();
  await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(1);
  const practice = page.getByTestId('gear-F04-P004');
  for (let i = 0; i < 2; i++) await practice.getByTestId('f04-hint').click();
  await expect(practice.getByTestId('f04-hints').locator('li')).toHaveCount(2);
  await expect(practice.getByTestId('f04-hint')).toHaveCount(0);
  await expect(practice.getByTestId('gear-hint-button')).toHaveCount(0);
});

test('F04 Assessment: nine questions, hints on request, and answers that survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(9);
  await expect(page.getByTestId('f04-hint')).toHaveCount(9);
  const q = page.getByTestId('gear-F04-P101'), boxes = q.locator('input[type=text]');
  await boxes.nth(0).fill('8'); await boxes.nth(1).fill('2000');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 9 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('f04-experiment')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 9 right so far');
});
