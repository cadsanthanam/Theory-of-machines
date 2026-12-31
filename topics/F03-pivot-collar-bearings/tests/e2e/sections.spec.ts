import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of F03 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/F03-pivot-collar-bearings/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/F03/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('F03 Overview, Concepts and Recap: question, objectives, seven ideas with a check each, formulas, words', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.locator('.gear-goals li')).toHaveCount(3);
  await expect(page.getByText('By the end of this topic')).toHaveCount(0);
  await expect(page.getByText('Write your guess down. The experiment will show you.')).toBeVisible();
  await expect(page.getByTestId('lesson-content')).not.toContainText('N·m'); // the guess is not answered above the experiment
  await expect(page.getByTestId('lesson-content')).toContainText('Draft content, faculty review pending.');
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(7);
  const spread = page.locator('[data-concept=spread]');
  await spread.locator('summary').first().click();
  await spread.getByRole('radio').first().check();
  await expect(spread.getByTestId('gear-quick-reply')).toBeVisible();
  await open(page, 'summary');
  await expect(page.getByTestId('f03-words').locator('tbody tr')).toHaveCount(16);
  await expect(page.getByTestId('f03-neighbours')).toContainText('Coming soon');
  expect(errors).toEqual([]);
});

/** Pairs of labels of one drawing that lie on each other, by more than the slack of a line box. The graph library's own labels are left to it. */
const crowded = (page: Page) => page.locator('svg[role=img]:not(.plot-svg)').evaluateAll((all) => all.flatMap((svg) => {
  const t = [...svg.querySelectorAll('text')].map((e) => ({ name: e.textContent, r: e.getBoundingClientRect() })).filter((e) => e.r.width > 0);
  return t.flatMap((a, i) => t.slice(i + 1).filter((b) => a.r.left < b.r.right - 1 && b.r.left < a.r.right - 1 && a.r.top < b.r.bottom - 4 && b.r.top < a.r.bottom - 4).map((b) => `${a.name} / ${b.name}`));
}));
const unfold = (page: Page) => page.locator('[data-concept]').evaluateAll((all) => all.forEach((e) => { if (e instanceof HTMLDetailsElement) e.open = true; e.querySelectorAll('details').forEach((d) => { d.open = true; }); }));

test('F03 written sections: no two labels of a drawing lie on each other, on a phone and on a desk', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    for (const section of ['intro', 'concepts', 'solve']) {
      await page.goto('about:blank');
      await open(page, section);
      if (section === 'concepts') await unfold(page);
      await expect.poll(() => crowded(page), `${section} at ${width}`).toEqual([]);
    }
  }
});

test('F03 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    if (section === 'concepts') await unfold(page);
    await expect.poll(() => page.locator('svg[role=img]:not(.plot-svg)').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); })), section)
      .toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
  }
});

test('F03 Solved problems: steps one at a time, then the fourth practice problem with two hints and a solution after a try', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-F03-P001'), practice = page.getByTestId('gear-F03-P007');
  const step = worked.getByTestId('gear-step');
  for (let i = 0; i < 30 && await step.textContent() !== 'All steps shown'; i++) await step.click();
  await expect(step).toHaveText('All steps shown');
  await worked.getByTestId('gear-answers').click();
  await expect(worked.getByTestId('gear-answer-list')).toBeVisible();
  await expect(worked.getByRole('img', { name: /with one arrow along the shaft for the load of 12 kN/ })).toBeVisible();
  await expect(worked.getByRole('img', { name: /from 30 mm to 60 mm, to be filled in/ })).toBeVisible();
  await expect(page.getByTestId('f03-extra')).toContainText('Practice 4');
  await practice.getByTestId('f03-hint').nth(0).locator('summary').click();
  await expect(practice.getByTestId('f03-hint').nth(0).locator('p')).toBeVisible();
  await expect(practice.getByTestId('f03-hint').nth(1).locator('p')).toBeHidden();
  await expect(practice.getByTestId('gear-solution-button')).toHaveCount(0);
});

test('F03 Assessment: six questions with two hints, and answers survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(6);
  await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-F03-P101');
  await expect(q.getByTestId('f03-hint')).toHaveCount(2);
  for (const box of await q.locator('input[type=text]').all()) await box.fill('1');
  for (const group of await q.locator('fieldset.gear-options').all()) await group.locator('input[type=radio]').first().check();
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toBeVisible();
  const said = await q.getByTestId('gear-result').textContent();
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('f03-rig')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(q.getByTestId('gear-result')).toHaveText(said!);
});

test('F03 Assessment: a wrong answer gets advice without the value, the right answer the solution line', async ({ page }) => {
  if (mode !== 'preview') return;
  // The three pressures of the first question as the independent reference gives them.
  const { fixtures } = JSON.parse(readFileSync('topics/F03-pivot-collar-bearings/draft/fixtures.json', 'utf8')) as { fixtures: { id: string; expected: { output: string; value: number }[] }[] };
  const first = fixtures.find((f) => f.id === 'F03-F17')!;
  const right = ['pressurePa.uniformPressure', 'innerEdgePressurePa.uniformWear', 'outerEdgePressurePa.uniformWear'].map((output) => (first.expected.find((e) => e.output === output)!.value / 1e6).toFixed(3));
  await open(page, 'assessment');
  const q = page.getByTestId('gear-F03-P101'), boxes = q.locator('input[type=text]'), said = q.getByTestId('gear-result');
  await expect(boxes).toHaveCount(3);
  for (let i = 0; i < 3; i++) await boxes.nth(i).fill('1');
  await q.getByTestId('gear-check').click();
  await expect(said).toContainText('Not yet.');
  for (const value of right) await expect(said).not.toContainText(value);
  for (const [i, value] of right.entries()) await boxes.nth(i).fill(value);
  await q.getByTestId('gear-check').click();
  await expect(said).toContainText('Right. New:');
});
