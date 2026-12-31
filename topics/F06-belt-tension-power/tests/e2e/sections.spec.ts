import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of F06 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/F06-belt-tension-power/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/F06/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('F06 Overview, Concepts and Recap: question, objectives, seven ideas, formulas and words', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: /How much power can this belt carry/ })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(4);
  await page.screenshot({ path: 'w1-evidence/f06-intro.png', fullPage: true });
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(7);
  await page.locator('[data-concept]').first().getByRole('radio').first().check();
  await expect(page.locator('[data-concept]').first().getByTestId('gear-quick-reply')).not.toHaveText('');
  await page.screenshot({ path: 'w1-evidence/f06-concepts.png', fullPage: true });
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr').first()).toBeVisible();
  await expect(page.getByRole('region', { name: 'Table of words' }).locator('tbody tr')).toHaveCount(11);
  await page.screenshot({ path: 'w1-evidence/f06-summary.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('F06 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
    await page.screenshot({ path: `w1-evidence/f06-${section}-320.png`, fullPage: true });
  }
});

test('F06 Solved problems: drawings, worked steps, a lab link, and a practice problem with hints, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  await expect(page.getByTestId('f06-find')).toHaveCount(6);
  for (const [id, figures] of [['P001', 1], ['P002', 2], ['P005', 2]] as const) {
    const card = page.getByTestId('gear-F06-' + id);
    await expect(card.locator('figure')).toHaveCount(figures);
    await expect(card.locator('.f06-pulley [data-label=tight]')).toBeVisible();
    await expect(card.locator('.f06-pulley [data-label=slack]')).toBeVisible();
  }
  const worked = page.getByTestId('gear-F06-P001'), practice = page.getByTestId('gear-F06-P003');
  await worked.getByTestId('gear-step').click();
  await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(1);
  await practice.getByTestId('f06-hint').first().locator('summary').click();
  await expect(practice.getByTestId('f06-hint').first().locator('p')).toBeVisible();
  for (const input of await practice.locator('input[type=text]').all()) await input.fill('1');
  for (const group of await practice.locator('fieldset').all()) await group.locator('input[type=radio]').first().check();
  await practice.getByTestId('gear-check').click();
  await expect(practice.getByTestId('gear-result')).not.toHaveText('');
  await practice.getByTestId('gear-solution-button').click();
  await expect(practice.getByTestId('gear-solution').locator('li').first()).toBeVisible();
  await page.screenshot({ path: 'w1-evidence/f06-solve.png', fullPage: true });
  await page.getByTestId('gear-F06-P002').getByTestId('f06-lab-link').click();
  await expect(page.getByTestId('f06-experiment')).toHaveAttribute('data-activity', 'A003');
});

test('F06 Assessment: eight questions, a right answer is counted and survives a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  const q = page.getByTestId('gear-F06-P103');
  await q.locator('input[type=text]').fill('7.15');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.screenshot({ path: 'w1-evidence/f06-assessment.png', fullPage: true });
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('f06-pulley')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});
