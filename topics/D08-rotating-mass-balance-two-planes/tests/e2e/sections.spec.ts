import { test, expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The written sections of D08 exist only in a preview build that admits it; in production each test returns at once (experiment.spec.ts checks the route).
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D08-rotating-mass-balance-two-planes/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, section: string) => { await page.goto('/Theory-of-machines/#/lab/D08/' + section); await expect(page.getByTestId('lesson-content')).toBeVisible(); };
const arrow = async (q: Locator, angle: string, length: string) => {
  await q.getByTestId('d08-draw-angle').fill(angle);
  await q.getByTestId('d08-draw-length').fill(length);
  await q.getByTestId('d08-place').click();
};
const side = async (q: Locator, from: string, to: string) => {
  const tools = q.getByRole('group', { name: 'Tools' });
  await tools.getByRole('button', { name: 'Closing side' }).click();
  await q.getByTestId('d08-from').selectOption(from);
  await q.getByTestId('d08-to').selectOption(to);
  await q.getByTestId('d08-close').click();
  await tools.getByRole('button', { name: 'Arrow' }).click();
};
const fill = async (q: Locator, rows: readonly (readonly string[])[]) => {
  for (const [i, row] of rows.entries()) for (const [k, key] of ['arm', 'mr', 'mrArm'].entries()) await q.getByTestId(`d08-cell-${i + 1}-${key}`).fill(row[k]!);
};

test('D08 Overview, Concepts and Recap: question, objectives, seven ideas with a check each, formulas', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'intro');
  await expect(page.getByRole('heading', { name: 'The shaft does not roll on knife edges. Why does it still shake when it spins?' })).toBeVisible();
  await expect(page.locator('.gear-goals li')).toHaveCount(4);
  await page.getByRole('link', { name: 'Read the concepts' }).click();
  await expect(page.locator('[data-concept]')).toHaveCount(7);
  const couple = page.locator('[data-concept=couple]');
  await couple.getByLabel('A push on each bearing, the two pushes opposite ways.').check();
  await expect(couple.getByTestId('gear-quick-reply')).toContainText('Right.');
  await open(page, 'summary');
  await expect(page.getByRole('region', { name: 'Table of formulas' }).locator('tbody tr')).toHaveCount(7);
  expect(errors).toEqual([]);
});

test('D08 at 320 and 390 px: every label of a drawing is inside it, no page scrolls sideways, kit targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 700 });
    for (const section of ['intro', 'concepts', 'solve', 'assessment', 'summary']) {
      await page.goto('about:blank');
      await open(page, section);
      // concept explanations and every step of worked problem 2 open, so that hidden drawings are measured too
      await page.locator('[data-concept] details:not([open]) > summary').evaluateAll((all) => all.forEach((s) => (s as HTMLElement).click()));
      if (section === 'solve') for (let i = 0; i < 9; i++) await page.getByTestId('gear-D08-P002').getByTestId('gear-step').click();
      await expect.poll(() => page.locator('[data-testid=lesson-content] svg[aria-label]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${section} at ${width}`).toBeLessThanOrEqual(0);
      const small = await page.locator('.d08-kit :is(button,select,input)').evaluateAll((all) => all.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.height < 43.5 || r.width < 43.5); }).map((e) => e.outerHTML.slice(0, 80)));
      expect(small, `${section} at ${width}`).toEqual([]);
    }
  }
});

test('D08 Solved problems: the drawing grows with the steps, and the kit marks a practice drawing', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const worked = page.getByTestId('gear-D08-P002'), drawing = worked.getByTestId('d08-worked-drawing');
  await expect(drawing).toHaveAttribute('data-couple', '0');
  for (let i = 0; i < 6; i++) await worked.getByTestId('gear-step').click();
  await expect(drawing).toHaveAttribute('data-force', '4');
  await expect(drawing.locator('[data-arrow=closing]')).toHaveCount(2);
  const q = page.getByTestId('gear-D08-P006');
  await q.getByTestId('d08-hint').click();
  await expect(q.getByTestId('d08-hints').locator('li')).toHaveCount(1);
  await fill(q, [['100', '120', '12000'], ['350', '110', '38500'], ['550', '108', '59400']]);
  // drag the first arrow on the surface: 12 units at 70 degrees
  const surface = q.getByTestId('d08-surface');
  await surface.scrollIntoViewIfNeeded();
  const box = (await surface.boundingBox())!, k = box.width / 240, at = (x: number, y: number) => [box.x + (x + 120) * k, box.y + (120 - y) * k] as const;
  await page.mouse.move(...at(0, 0));
  await page.mouse.down();
  await page.mouse.move(...at(12 * Math.cos((70 * Math.PI) / 180), 12 * Math.sin((70 * Math.PI) / 180)), { steps: 5 });
  await page.mouse.up();
  await expect(surface.locator('[data-arrow=mass]')).toHaveCount(1);
  await arrow(q, '190', '38.5');
  await arrow(q, '310', '59.4');
  await side(q, '3', '0');
  await q.getByTestId('d08-tab-force').click();
  for (const [angle, length] of [['70', '60'], ['190', '55'], ['310', '54'], ['96.1', '29.4']] as const) await arrow(q, angle, length);
  await side(q, '4', '0');
  await q.getByTestId('d08-kit-check').click();
  await expect(q.getByTestId('d08-kit-result')).toContainText('Your table and both polygons are right.');
  const fields = q.locator('.gear-field input[type=text]');
  for (const [i, v] of ['0.579', '273.4', '0.490', '96.1'].entries()) await fields.nth(i).fill(v);
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  // the way into the lab opens only after a right answer
  const one = page.getByTestId('gear-D08-P005');
  await expect(one.getByTestId('d08-open-P005')).toHaveCount(0);
  for (const [i, v] of ['0.740', '249.9', '0.451', '36.9', '548', '334'].entries()) await one.locator('.gear-field input[type=text]').nth(i).fill(v);
  await one.getByTestId('gear-check').click();
  await one.getByTestId('d08-open-P005').click();
  await expect(page.getByTestId('d08-case')).toBeVisible();
});

test('D08 Assessment: eight questions, a drawn answer, and the drawing survives a visit elsewhere', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'assessment');
  await expect(page.locator('.gear-card')).toHaveCount(8);
  await expect(page.getByTestId('gear-solution-button')).toHaveCount(0);
  const q = page.getByTestId('gear-D08-P102');
  for (const [angle, length] of [['30', '18'], ['150', '45'], ['270', '90']] as const) await arrow(q, angle, length);
  await side(q, '0', '3');
  await q.getByTestId('d08-tab-force').click();
  for (const angle of ['30', '150', '270']) await arrow(q, angle, '60');
  await q.getByRole('group', { name: /force polygon close/ }).getByText('Yes', { exact: true }).click();
  await q.getByRole('group', { name: /couple polygon close/ }).getByText('No', { exact: true }).click();
  await q.getByRole('group', { name: /The shaft is/ }).getByRole('radio').nth(1).check({ force: true });
  await q.locator('.gear-field input[type=text]').nth(0).fill('31500');
  await q.locator('.gear-field input[type=text]').nth(1).fill('248.2');
  await q.getByTestId('gear-check').click();
  await expect(q.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await page.getByRole('link', { name: 'Recap', exact: true }).click();
  await page.getByRole('link', { name: 'Assessment', exact: true }).click();
  await expect(page.getByTestId('gear-count')).toHaveText('1 of 8 right so far');
  await expect(page.getByTestId('gear-D08-P102').getByTestId('d08-surface').locator('[data-arrow=mass]')).toHaveCount(3);
});
