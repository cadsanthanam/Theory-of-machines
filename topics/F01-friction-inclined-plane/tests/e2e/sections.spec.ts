import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of F01 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/F01-friction-inclined-plane/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/F01/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('F01 Overview, Concepts and Recap: question, objectives, seven ideas with a check each, formulas, words', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: /Will the crate stay on the ramp/ })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(3);
  await expect(page.getByText('By the end of this topic')).toHaveCount(0);
  await expect(page.getByText('Write your guess down. The experiment will show you.')).toBeVisible();
  await expect(page.getByText('Can the friction on the crate point down the slope?')).toBeVisible();
  expect((await page.getByTestId('lesson-content').innerText()).match(/down the slope/g)).toHaveLength(1); // only the guess itself says it
  await expect(page.getByTestId('lesson-content')).not.toContainText('101.6 N'); // the guess is not answered above the experiment
  await expect(page.getByTestId('lesson-content')).toContainText('Draft content, faculty review pending.');
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(7);
  await expect(page.locator('[data-concept=states] .f01-badge')).toHaveCount(4);
  const needed = page.locator('[data-concept=needed]');
  await needed.getByLabel('Bigger').check();
  await expect(needed.getByTestId('gear-quick-reply')).toContainText('a gentler slope needs less');
  await needed.getByLabel('Smaller').check();
  await expect(needed.getByTestId('gear-quick-reply')).toContainText('Right.');
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(8);
  await expect(page.getByTestId('f01-words').locator('tbody tr')).toHaveCount(13);
  await expect(page.getByTestId('f01-neighbours')).toContainText('Coming soon');
  expect(errors).toEqual([]);
});

/** Pairs of labels of one drawing that lie on each other, by more than the slack of a line box. */
const crowded = (page: Page) => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => {
  const t = [...svg.querySelectorAll('text')].map((e) => ({ name: e.textContent, r: e.getBoundingClientRect() })).filter((e) => e.r.width > 0);
  return t.flatMap((a, i) => t.slice(i + 1).filter((b) => a.r.left < b.r.right - 1 && b.r.left < a.r.right - 1 && a.r.top < b.r.bottom - 4 && b.r.top < a.r.bottom - 4).map((b) => `${a.name} / ${b.name}`));
}));

test('F01 written sections: no two labels of a drawing lie on each other, on a phone and on a desk', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    for (const section of ['intro', 'concepts', 'solve']) {
      await page.goto('about:blank');
      await open(page, section);
      if (section === 'concepts') await page.locator('[data-concept]').evaluateAll((all) => all.forEach((e) => { if (e instanceof HTMLDetailsElement) e.open = true; e.querySelectorAll('details').forEach((d) => { d.open = true; }); }));
      await expect.poll(() => crowded(page), `${section} at ${width}`).toEqual([]);
    }
  }
});

test('F01 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); })))
    .toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
  }
});

test('F01 Solved problems: steps one at a time, then the fourth practice problem with two hints, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-F01-P001'), practice = page.getByTestId('gear-F01-P007');
  for (let i = 0; i < 11; i++) { await worked.getByTestId('gear-step').click(); await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(i + 1); }
  await expect(worked.getByTestId('gear-step')).toHaveText('All steps shown');
  await worked.getByTestId('gear-answers').click();
  await expect(worked.getByTestId('gear-answer-list')).toContainText('244.8 N');
  await expect(page.getByTestId('f01-extra')).toContainText('Practice 4');
  await practice.getByTestId('f01-hint').nth(0).locator('summary').click();
  await expect(practice.getByTestId('f01-hint').nth(0).locator('p')).toBeVisible();
  await expect(practice.getByTestId('f01-hint').nth(1).locator('p')).toBeHidden();
  const fill = async (steepest: string, friction: string) => {
    const boxes = practice.locator('input[type=text]');
    for (const [i, x] of [steepest, friction, '13.2'].entries()) await boxes.nth(i).fill(x);
    await practice.getByText('held', { exact: true }).click();
    await practice.getByTestId('gear-check').click();
  };
  await fill('35.5', '12.3');
  await expect(practice.getByTestId('gear-result')).toContainText('is a tangent');
  await practice.getByTestId('gear-solution-button').click();
  await expect(practice.getByTestId('gear-solution').locator('li')).toHaveCount(4);
  await fill('31.8', '12.3');
  await expect(practice.getByTestId('gear-result')).toContainText('Right.');
});

test('F01 Assessment: six questions, feedback names the slip, and answers survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(6);
  await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-F01-P106');
  await expect(q.getByTestId('f01-hint')).toHaveCount(2);
  await q.locator('input[type=text]').fill('25.8');
  await q.getByText('does not stay: it slides').click();
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('is a tangent');
  await q.locator('input[type=text]').fill('24.2');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 6 right so far');
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('f01-rig')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 6 right so far');
});
