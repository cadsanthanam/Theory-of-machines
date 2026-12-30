import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of D09 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D09-reciprocating-mass-balance/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/D09/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };
/** The texts of the drawings that leave their drawing, and the pairs of texts of one drawing that lie on each other. The box of a text
 *  has room above and below its letters, so the middle of its height stands for the letters. */
const badLabels = (page: Page) => page.locator('[data-testid=lesson-content] svg[role=img]').evaluateAll((all) => all.flatMap((svg) => {
  const s = svg.getBoundingClientRect(), texts = [...svg.querySelectorAll('text')].map((t) => ({ says: t.textContent, r: t.getBoundingClientRect() })).filter((t) => t.r.width > 0);
  const out = texts.filter(({ r }) => r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3).map((t) => `outside: ${t.says}`);
  texts.forEach((a, i) => texts.slice(i + 1).forEach((b) => {
    const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), y = Math.min(a.r.bottom - 0.2 * a.r.height, b.r.bottom - 0.2 * b.r.height) - Math.max(a.r.top + 0.2 * a.r.height, b.r.top + 0.2 * b.r.height);
    if (x > 1 && y > 1) out.push(`on each other: ${a.says} and ${b.says}`);
  }));
  return out;
}));

test('D09 Overview, Concepts and Recap: question, objectives, seven ideas with their drawings, formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: 'Why can a rotating counterweight never fully balance a piston?' })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(3);
  await expect(page.locator('[data-figure=shaking] svg')).toHaveCount(2);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(7);
  for (const key of ['endForces', 'waves', 'counterweights', 'triangles', 'rocking']) await expect(page.locator(`[data-figure=${key}]`)).toHaveCount(1);
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(6);
  expect(errors).toEqual([]);
});

test('D09 at 320, 390 and 1366 px: the labels of every drawing are inside it and apart, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  test.slow(); // fifteen page loads; on a loaded machine they can pass the default time limit
  for (const width of [320, 390, 1366]) {
    await page.setViewportSize({ width, height: 700 });
    for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
      await page.goto('about:blank');
      await open(page, section);
      await page.locator('[data-concept] details:not([open]) > summary').evaluateAll((all) => all.forEach((s) => (s as HTMLElement).click()));
      // every step of the four worked problems, so that their drawings are measured too
      if (section === 'solve') for (const id of ['P001', 'P002', 'P003', 'P004']) {
        const step = page.getByTestId('gear-D09-' + id).getByTestId('gear-step');
        while ((await step.getAttribute('aria-disabled')) !== 'true') await step.click();
      }
      await expect.poll(() => badLabels(page), `${section} at ${width}`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${section} at ${width}`).toBeLessThanOrEqual(0);
    }
  }
});

test('D09 Concepts: the words first, each prediction before the text that answers it, and the four tables', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 700 });
  await open(page, 'concepts');
  await expect(page.locator('[data-testid=gear-concepts] > section').first().getByRole('heading')).toHaveText('Words and symbols');
  await expect(page.locator('[data-predict] .gear-tag')).toHaveText(Array<string>(5).fill('Predict first'));
  const counterweight = page.locator('[data-concept=counterweight]');
  const top = async (target: ReturnType<Page['locator']>) => (await target.boundingBox())!.y;
  expect(await top(counterweight.locator('[data-predict]'))).toBeLessThan(await top(counterweight.locator('.gear-gist')));
  await counterweight.locator('[data-predict] input').nth(1).check({ force: true });
  await expect(counterweight.getByTestId('gear-quick-reply')).toHaveText('Right. A full counterweight only turns the once-a-turn shake from along the stroke to across it.');
  await counterweight.locator('summary').click();
  await expect(counterweight.locator('tbody tr')).toHaveCount(4);
  await page.locator('[data-concept] details:not([open]) > summary').evaluateAll((all) => all.forEach((s) => (s as HTMLElement).click()));
  await expect(page.locator('[data-concept] table')).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('D09 Solved problems: hints one at a time, and the lab link of problem 3 only after its solution', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  const q = page.getByTestId('gear-D09-P007');
  await q.getByTestId('d09-hint').click();
  await expect(q.getByTestId('d09-hints').locator('li')).toHaveCount(1);
  await expect(q.getByTestId('d09-open-P007')).toHaveCount(0);
  const fields = q.locator('.gear-field input[type=text]');
  for (let i = 0; i < await fields.count(); i++) await fields.nth(i).fill('1');
  for (const group of await q.locator('fieldset.gear-field').all()) await group.getByRole('radio').first().check({ force: true });
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('d09-open-P007')).toHaveCount(0);
  await q.getByTestId('gear-solution-button').click();
  await q.getByTestId('d09-open-P007').click();
  await expect(page.getByTestId('d09-case')).toContainText('Four cylinders in line');
  await open(page, 'solve');
  await page.getByTestId('d09-open-P001').click();
  await expect(page.getByTestId('d09-case')).toContainText('One cylinder with a counterweight');
});

test('D09 Assessment: six questions with hints on request and no solution shown', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(6);
  await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-D09-P101');
  await q.getByTestId('d09-hint').click();
  await q.getByTestId('d09-hint').click();
  await expect(q.getByTestId('d09-hints').locator('li')).toHaveCount(2);
  await expect(q.getByTestId('d09-hint')).toHaveCount(0);
});
