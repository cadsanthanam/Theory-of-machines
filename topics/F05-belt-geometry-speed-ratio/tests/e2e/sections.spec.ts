import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of F05 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/F05-belt-geometry-speed-ratio/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/F05/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };
/** Pairs of labels of one drawing that lie on each other, by more than the slack of a line box. */
const crowded = (page: Page) => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => {
  const t = [...svg.querySelectorAll('text')].map((e) => ({ name: e.textContent, r: e.getBoundingClientRect() })).filter((e) => e.r.width > 0);
  return t.flatMap((a, i) => t.slice(i + 1).filter((b) => a.r.left < b.r.right - 1 && b.r.left < a.r.right - 1 && a.r.top < b.r.bottom - 4 && b.r.top < a.r.bottom - 4).map((b) => `${a.name} / ${b.name}`));
}));
/** Labels that reach outside their drawing. */
const outside = (page: Page) => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }));

test('F05 Overview, Concepts and Recap: question, objectives, six ideas, formulas and words', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: /How long a belt do you order/ })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(4);
  await page.screenshot({ path: 'w1-evidence/f05-intro.png', fullPage: true });
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(6);
  await page.locator('[data-concept]').first().getByRole('radio').first().check();
  await expect(page.locator('[data-concept]').first().getByTestId('gear-quick-reply')).not.toHaveText('');
  await page.screenshot({ path: 'w1-evidence/f05-concepts.png', fullPage: true });
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(9);
  await expect(page.getByRole('region', { name: 'Table of words' }).locator('tbody tr')).toHaveCount(11);
  await page.screenshot({ path: 'w1-evidence/f05-summary.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('F05 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
    await page.screenshot({ path: `w1-evidence/f05-${section}-320.png`, fullPage: true });
  }
});

test('F05 Solved problems: worked steps, a lab link, and a practice problem with hints, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-F05-P001'), practice = page.getByTestId('gear-F05-P003');
  for (const id of ['P001', 'P002', 'P005']) await expect(page.getByTestId('gear-F05-' + id).locator('figure svg')).toBeVisible();
  await expect(page.getByTestId('f05-find')).toHaveCount(6);
  await expect(worked.getByTestId('f05-find')).toContainText('Find. γ and the two wraps');
  await worked.getByTestId('gear-step').click();
  await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(1);
  await practice.getByTestId('f05-hint').first().locator('summary').click();
  await expect(practice.getByTestId('f05-hint').first().locator('p')).toBeVisible();
  for (const input of await practice.locator('input[type=text]').all()) await input.fill('1');
  for (const group of await practice.locator('fieldset').all()) await group.locator('input[type=radio]').first().check();
  await practice.getByTestId('gear-check').click();
  await expect(practice.getByTestId('gear-result')).not.toHaveText('');
  await practice.getByTestId('gear-solution-button').click();
  await expect(practice.getByTestId('gear-solution').locator('li').first()).toBeVisible();
  await page.screenshot({ path: 'w1-evidence/f05-solve.png', fullPage: true });
  await page.getByTestId('gear-F05-P002').getByTestId('f05-lab-link').click();
  await expect(page.getByTestId('f05-experiment')).toHaveAttribute('data-drive', 'crossed');
  await expect(page.getByTestId('f05-state')).toContainText('Crossed belt');
});

test('F05 Assessment: eight questions, a right answer is counted and survives a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  const q = page.getByTestId('gear-F05-P101');
  await q.locator('input[type=text]').fill('483.3');
  await q.getByText('The same way as the motor').click();
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.screenshot({ path: 'w1-evidence/f05-assessment.png', fullPage: true });
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('f05-drive')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});

test('F05 written sections: every label of a drawing is inside it and none lies on another, on a phone and on a desk', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390, 1366]) {
    await page.setViewportSize({ width, height: 720 });
    for (const section of ['intro', 'concepts', 'solve']) {
      await page.goto('about:blank');
      await open(page, section);
      if (section === 'concepts') await expect(page.locator('[data-figure=oneSpeed]')).toContainText('360.0 rev/min');
      await expect.poll(() => outside(page), `${section} at ${width}`).toEqual([]);
      await expect.poll(() => crowded(page), `${section} at ${width}`).toEqual([]);
    }
  }
});
