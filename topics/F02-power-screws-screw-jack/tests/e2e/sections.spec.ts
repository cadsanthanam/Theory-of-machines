import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of F02 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/F02-power-screws-screw-jack/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/F02/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('F02 Overview, Concepts and Recap: question, objectives, seven ideas with a check each, formulas, words', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.locator('.gear-goals li')).toHaveCount(3);
  await expect(page.getByText('By the end of this topic')).toHaveCount(0);
  await expect(page.getByText('Write your guess down. The experiment will show you.')).toBeVisible();
  await expect(page.getByTestId('lesson-content')).not.toContainText('8.47 N·m'); // the guess is not answered above the experiment
  await expect(page.getByTestId('lesson-content')).toContainText('Draft content, faculty review pending.');
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(7);
  const lowering = page.locator('[data-concept=lowering]');
  await lowering.locator('summary').first().click();
  await lowering.getByLabel('No, you must turn it down').check();
  await expect(lowering.getByTestId('gear-quick-reply')).toContainText('8.47 N·m');
  await open(page, 'summary');
  await expect(page.getByTestId('f02-words').locator('tbody tr').first()).toBeVisible();
  await expect(page.getByTestId('f02-neighbours')).toContainText('Coming soon');
  expect(errors).toEqual([]);
});

/** Pairs of labels of one drawing that lie on each other, by more than the slack of a line box. */
const crowded = (page: Page) => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => {
  const t = [...svg.querySelectorAll('text')].map((e) => ({ name: e.textContent, r: e.getBoundingClientRect() })).filter((e) => e.r.width > 0);
  return t.flatMap((a, i) => t.slice(i + 1).filter((b) => a.r.left < b.r.right - 1 && b.r.left < a.r.right - 1 && a.r.top < b.r.bottom - 4 && b.r.top < a.r.bottom - 4).map((b) => `${a.name} / ${b.name}`));
}));
const unfold = (page: Page) => page.locator('[data-concept]').evaluateAll((all) => all.forEach((e) => { if (e instanceof HTMLDetailsElement) e.open = true; e.querySelectorAll('details').forEach((d) => { d.open = true; }); }));

test('F02 written sections: no two labels of a drawing lie on each other, on a phone and on a desk', async ({ page }) => {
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

test('F02 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    if (section === 'concepts') await unfold(page);
    // The graph library's own tick labels are left to it; the drawings of this topic are checked.
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.filter((svg) => !svg.closest('.f02-plot')).flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); })), section)
      .toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
  }
});

test('F02 Solved problems: steps one at a time, then the fourth practice problem with two hints and a solution after a try', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-F02-P001'), practice = page.getByTestId('gear-F02-P007');
  const step = worked.getByTestId('gear-step');
  for (let i = 0; i < 30 && await step.textContent() !== 'All steps shown'; i++) await step.click();
  await expect(step).toHaveText('All steps shown');
  await worked.getByTestId('gear-answers').click();
  await expect(worked.getByTestId('gear-answer-list')).toBeVisible();
  await expect(page.getByTestId('f02-extra')).toContainText('Practice 4');
  await practice.getByTestId('f02-hint').nth(0).locator('summary').click();
  await expect(practice.getByTestId('f02-hint').nth(0).locator('p')).toBeVisible();
  await expect(practice.getByTestId('f02-hint').nth(1).locator('p')).toBeHidden();
  await expect(practice.getByTestId('gear-solution-button')).toHaveCount(0);
  // After a try: the choice is marked right, a mistake in one box gets its note, and the solution can be opened.
  const lead = page.getByTestId('gear-F02-P005');
  await lead.getByRole('radio', { name: 'It runs down' }).check();
  await lead.getByRole('textbox', { name: /^Torque to raise/ }).fill('25.92');
  for (const name of [/^Torque while lowering/, /^Efficiency/]) await lead.getByRole('textbox', { name }).fill('1');
  await lead.getByRole('radio', { name: 'Hold it back' }).check();
  await lead.getByTestId('gear-check').click();
  await expect(lead.getByTestId('gear-result')).toContainText('tan(λ + φ) is not tan λ + tan φ. Add the angles first.');
  await lead.getByTestId('gear-solution-button').click();
  await expect(lead.getByTestId('gear-solution')).toBeVisible();
});

test('F02 Assessment: six questions with two hints, and answers survive a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(6);
  await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-F02-P101');
  await expect(q.getByTestId('f02-hint')).toHaveCount(2);
  for (const box of await q.locator('input[type=text]').all()) await box.fill('1');
  for (const group of await q.locator('fieldset.gear-options').all()) await group.locator('input[type=radio]').first().check();
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toBeVisible();
  const said = await q.getByTestId('gear-result').textContent();
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('f02-rig')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(q.getByTestId('gear-result')).toHaveText(said!);
});
