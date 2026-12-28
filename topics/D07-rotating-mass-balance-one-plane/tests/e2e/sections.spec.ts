import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of D07 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D07-rotating-mass-balance-one-plane/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/D07/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };

test('D07 Overview, Concepts and Recap: question, objectives, six ideas with a check each, formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: 'Where, and how heavy, must the balance mass be?' })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(4);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(6);
  const balance = page.locator('[data-concept=balance]');
  await balance.getByLabel('Somewhere else.').check();
  await expect(balance.getByTestId('gear-quick-reply')).toContainText('Right.');
  await expect(page.locator('[data-concept=knife] [data-knife]')).toHaveCount(2);
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(5);
  expect(errors).toEqual([]);
});

test('D07 at 320 and 390 px: every label of a drawing is inside it, and no page scrolls sideways', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 700 });
    for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
      await page.goto('about:blank');
      await open(page, section);
      // concept explanations and every step of worked problem 2 open, so that hidden drawings are measured too
      await page.locator('[data-concept] details:not([open]) > summary').evaluateAll((all) => all.forEach((s) => (s as HTMLElement).click()));
      if (section === 'solve') for (let i = 0; i < 9; i++) await page.getByTestId('gear-D07-P002').getByTestId('gear-step').click();
      await expect.poll(() => page.locator('[data-testid=lesson-content] svg[aria-label]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${section} at ${width}`).toBeLessThanOrEqual(0);
    }
  }
});

test('D07 Solved problems: the drawing grows with the steps, hints one at a time, and the kit marks a practice drawing', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-D07-P002'), drawing = worked.getByTestId('d07-worked-drawing');
  await expect(drawing).toHaveAttribute('data-arrows', '0');
  for (let i = 0; i < 6; i++) await worked.getByTestId('gear-step').click();
  await expect(drawing).toHaveAttribute('data-arrows', '3');
  await expect(drawing.locator('[data-arrow=closing]')).toHaveCount(1);
  const q = page.getByTestId('gear-D07-P006');
  await q.getByTestId('d07-hint').click();
  await expect(q.getByTestId('d07-hints').locator('li')).toHaveCount(1);
  // drag the first arrow on the surface: 56 units at 300 degrees
  const surface = q.getByTestId('d07-surface');
  await surface.scrollIntoViewIfNeeded();
  const box = (await surface.boundingBox())!, k = box.width / 240, at = (x: number, y: number) => [box.x + (x + 120) * k, box.y + (120 - y) * k] as const;
  await page.mouse.move(...at(0, 0));
  await page.mouse.down();
  await page.mouse.move(...at(28, -48.5), { steps: 5 });
  await page.mouse.up();
  await expect(surface.locator('[data-arrow=mass]')).toHaveCount(1);
  for (const [angle, length] of [['10', '60'], ['100', '60']]) {
    await q.getByTestId('d07-draw-angle').fill(angle!);
    await q.getByTestId('d07-draw-length').fill(length!);
    await q.getByTestId('d07-place').click();
  }
  await q.getByRole('group', { name: 'Tools' }).getByRole('button', { name: 'Closing side' }).click();
  await q.getByTestId('d07-close').click();
  await q.getByTestId('d07-kit-check').click();
  await expect(q.getByTestId('d07-kit-result')).toContainText('Your arrows and closing side are right.');
  const fields = q.locator('.gear-field input[type=text]');
  for (const [i, v] of ['119.2', '15.3', '1.19', '195.3'].entries()) await fields.nth(i).fill(v);
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
});

test('D07 Assessment: eight questions, a drawn answer, feedback for a slip, and the drawing survives a visit elsewhere', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const speed = page.getByTestId('gear-D07-P105');
  await speed.locator('input[type=text]').nth(0).fill('144');
  await speed.locator('input[type=text]').nth(1).fill('24');
  await speed.getByTestId('gear-check').click();
  await expect(speed.getByTestId('gear-result')).toContainText('square of the speed');
  const q = page.getByTestId('gear-D07-P102');
  for (const [angle, length] of [['40', '80'], ['130', '72'], ['215', '70']]) {
    await q.getByTestId('d07-draw-angle').fill(angle!);
    await q.getByTestId('d07-draw-length').fill(length!);
    await q.getByTestId('d07-place').click();
  }
  await q.getByRole('group', { name: 'Tools' }).getByRole('button', { name: 'Closing side' }).click();
  await q.getByTestId('d07-close').click();
  await q.locator('.gear-field input[type=text]').nth(0).fill('78.8');
  await q.locator('.gear-field input[type=text]').nth(1).fill('122.5');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Recap', exact: true }).click();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await expect(page.getByTestId('gear-D07-P102').getByTestId('d07-surface').locator('[data-arrow=mass]')).toHaveCount(3);
});
