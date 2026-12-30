import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of F08 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/F08-chain-drives/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/F08/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('F08 Overview, Concepts and Recap: question, objectives, six ideas and formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: /Is the speed a chain delivers perfectly steady/ })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(3);
  await page.screenshot({ path: 'w1-evidence/f08-intro.png', fullPage: true });
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(6);
  await page.locator('[data-concept]').first().getByRole('radio').first().check();
  await expect(page.locator('[data-concept]').first().getByTestId('gear-quick-reply')).not.toHaveText('');
  await page.screenshot({ path: 'w1-evidence/f08-concepts.png', fullPage: true });
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr').first()).toBeVisible();
  await page.screenshot({ path: 'w1-evidence/f08-summary.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('F08 at 320 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
    await open(page, section);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), section).toBeLessThanOrEqual(0);
    await page.screenshot({ path: `w1-evidence/f08-${section}-320.png`, fullPage: true });
  }
});

test('F08 Solved problems: all six, a lab link, and a practice problem with hints, feedback and a solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  for (const id of ['P001', 'P002', 'P003', 'P004', 'P005', 'P006']) await expect(page.getByTestId('gear-F08-' + id)).toBeVisible();
  const worked = page.getByTestId('gear-F08-P001'), practice = page.getByTestId('gear-F08-P003');
  await worked.getByTestId('gear-step').click();
  await expect(worked.getByTestId('gear-steps').locator('li')).toHaveCount(1);
  await practice.getByTestId('f08-hint').first().locator('summary').click();
  await expect(practice.getByTestId('f08-hint').first().locator('p')).toBeVisible();
  for (const input of await practice.locator('input[type=text]').all()) await input.fill('1');
  for (const group of await practice.locator('fieldset').all()) await group.locator('input[type=radio]').first().check();
  await practice.getByTestId('gear-check').click();
  await expect(practice.getByTestId('gear-result')).not.toHaveText('');
  await practice.getByTestId('gear-solution-button').click();
  await expect(practice.getByTestId('gear-solution').locator('li').first()).toBeVisible();
  await page.screenshot({ path: 'w1-evidence/f08-solve.png', fullPage: true });
  await page.getByTestId('gear-F08-P002').getByTestId('f08-lab-link').click();
  await expect(page.getByTestId('f08-experiment')).toHaveAttribute('data-activity', 'A003');
});

test('F08 Assessment: eight questions, a right answer is counted and survives a visit to the Experiment', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  const q = page.getByTestId('gear-F08-P102');
  await q.locator('input[type=text]').nth(0).fill('45');
  await q.locator('input[type=text]').nth(1).fill('227.6');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.screenshot({ path: 'w1-evidence/f08-assessment.png', fullPage: true });
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(page.getByTestId('f08-experiment')).toBeVisible();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
});

test('F08 drawings of the lesson: the marked pitch, numbered teeth, three sprockets and the givens', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'concepts');
  await expect(page.locator('[data-figure=pins] [data-part=crossed]')).toBeVisible();
  await expect(page.locator('[data-figure=counted] [data-tooth]')).toHaveCount(55);
  await expect(page.locator('[data-figure=three] [data-counted]')).toHaveCount(3);
  await expect(page.locator('[data-concept=mean] [data-series]')).toHaveCount(1);
  for (const width of [320, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    // no two tooth numbers, and no two labels of the marked sprocket, lie on one another
    for (const figure of ['counted', 'pins']) await expect.poll(() => page.locator(`[data-figure=${figure}] svg`).evaluateAll((all) => all.flatMap((svg) => {
      // A box is a line of text, trimmed of 1.5 px at top and bottom. A tooth number is digits only, whose ink is the middle of its
      // line, and Firefox makes that line taller than the others do: it is trimmed of a fifth of its height at each end.
      const boxes = [...svg.querySelectorAll('text')].map((t) => {
        const r = t.getBoundingClientRect(), pad = t.hasAttribute('data-tooth') ? r.height / 5 : 1.5;
        return { said: t.textContent, left: r.left, right: r.right, top: r.top + pad, bottom: r.bottom - pad };
      });
      return boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom && b.top < a.bottom).map((b) => `${a.said}/${b.said}`));
    })), figure + ' ' + width).toEqual([]);
  }
  await open(page, 'solve');
  await expect(page.locator('[data-figure=p001Drive] [data-given]')).toHaveCount(2);
  await expect(page.locator('[data-figure=p001Drive] [data-part=carrying]')).toHaveCount(1);
});
