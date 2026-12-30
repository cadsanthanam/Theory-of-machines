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
  // Arrow 1 is typed and arrow 2 is dragged on the surface: 38.5 units at 190 degrees. A scripted pointer lands on whole pixels, the viewBox
  // is drawn inside the 1 px border, and the kit keeps whole degrees and half units: the drag goes to a pixel that stands for exactly this
  // arrow, and where the drawing's size leaves none, the window is narrowed until one does. A shorter arrow, such as arrow 1, has too few.
  const surface = q.getByTestId('d08-surface'), usual = page.viewportSize()!;
  await arrow(q, '70', '12');
  const head = [12 * Math.cos((70 * Math.PI) / 180), 12 * Math.sin((70 * Math.PI) / 180)] as const;
  const aim = async () => {
    for (const width of [usual.width, 1180, 1080, 980, 880, 780, 680, 600, 520, 440, 390]) {
      await page.setViewportSize({ width, height: usual.height });
      await surface.scrollIntoViewIfNeeded();
      const box = (await surface.boundingBox())!, k = (box.width - 2) / 240;
      const at = (x: number, y: number) => [Math.round(box.x + 1 + (x + 120) * k), Math.round(box.y + 1 + (120 - y) * k)] as const;
      const [x, y] = at(head[0] + 38.5 * Math.cos((190 * Math.PI) / 180), head[1] + 38.5 * Math.sin((190 * Math.PI) / 180));
      for (const px of [x, x - 1, x + 1]) for (const py of [y, y - 1, y + 1]) {
        const dx = (px - box.x - 1) / k - 120 - head[0], dy = 120 - (py - box.y - 1) / k - head[1];
        if (Math.round((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360 === 190 && Math.round(2 * Math.hypot(dx, dy)) === 77) return { from: at(...head), to: [px, py] as const };
      }
    }
    throw new Error('no whole pixel stands for the arrow at any width tried');
  };
  const drag = await aim();
  await page.mouse.move(...drag.from);
  await page.mouse.down();
  await page.mouse.move(...drag.to, { steps: 5 });
  await page.mouse.up();
  await expect(surface.locator('[data-arrow=mass]')).toHaveCount(2);
  await page.setViewportSize(usual);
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

/** Pairs of labels of one drawing whose boxes meet by more than 1.5 px in both directions, and labels outside their drawing. */
const covered = (page: Page) => page.getByTestId('lesson-content').locator('svg[aria-label]').evaluateAll((all) => all.flatMap((svg) => {
  const s = svg.getBoundingClientRect(), t = [...svg.querySelectorAll('text')].map((e) => ({ says: e.textContent, r: e.getBoundingClientRect() })).filter((e) => e.r.width > 0);
  return [
    ...t.filter(({ r }) => r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3).map((e) => `outside: ${e.says}`),
    ...t.flatMap((a, i) => t.slice(i + 1).filter((b) => Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1.5 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 1.5)
      .map((b) => `${a.says} | ${b.says}`)),
  ];
}));

for (const width of [320, 390, 1366]) {
  test(`D08 at ${width} px: the labels of the drawings of the written pages do not cover each other`, async ({ page }) => {
    if (mode !== 'preview') return;
    await page.setViewportSize({ width, height: 800 });
    for (const section of ['intro', 'concepts', 'solve']) {
      await page.goto('about:blank');
      await open(page, section);
      await page.locator('[data-concept] details:not([open]) > summary').evaluateAll((all) => all.forEach((s) => (s as HTMLElement).click()));
      if (section === 'solve') {
        for (let i = 0; i < 9; i++) await page.getByTestId('gear-D08-P002').getByTestId('gear-step').click();
        const q = page.getByTestId('gear-D08-P006');
        for (const [angle, length] of [['70', '12'], ['190', '38.5'], ['310', '59.4']] as const) await arrow(q, angle, length);
        await side(q, '3', '0');
      }
      await expect.poll(() => covered(page), { message: `${section} at ${width}` }).toEqual([]);
    }
    await page.goto('about:blank');
    await open(page, 'assessment');
    const q = page.getByTestId('gear-D08-P102');
    for (const [angle, length] of [['30', '18'], ['150', '45'], ['270', '90']] as const) await arrow(q, angle, length);
    await side(q, '0', '3');
    await expect.poll(() => covered(page), { message: `assessment at ${width}` }).toEqual([]);
  });
}

test('D08 kit: one drag after another records the arrow that was drawn, far from the middle too', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'solve');
  const q = page.getByTestId('gear-D08-P006'), surface = q.getByTestId('d08-surface'), rows = q.locator('.d08-row input');
  await surface.scrollIntoViewIfNeeded();
  const box = (await surface.boundingBox())!, perUnit = (box.width - 2) / 240;
  // Whole pixels, so that every browser reports the pointer where it was put; then the units that pixel truly stands for.
  const pixel = (x: number, y: number) => [Math.round(box.x + 1 + (x + 120) * perUnit), Math.round(box.y + 1 + (120 - y) * perUnit)] as const;
  const units = ([px, py]: readonly [number, number]) => [(px - box.x - 1) / perUnit - 120, 120 - (py - box.y - 1) / perUnit] as const;
  let head = [0, 0];
  // A long arrow out to the edge, then two short ones there: each a new drag from the head of the one before. Eight steps to a drag:
  // with six, WebKit does not start the text selection that showed the fault.
  for (const [n, [length, angle]] of ([[100, 30], [14, 70], [14, 200]] as const).entries()) {
    const from = pixel(head[0]!, head[1]!), to = pixel(head[0]! + length * Math.cos(angle * Math.PI / 180), head[1]! + length * Math.sin(angle * Math.PI / 180));
    await page.mouse.move(...from);
    await page.mouse.down();
    await page.mouse.move(...to, { steps: 8 });
    await page.mouse.up();
    await expect(rows).toHaveCount(2 * (n + 1));
    const [x, y] = units(to), meant = [(Math.atan2(y - head[1]!, x - head[0]!) * 180 / Math.PI + 360) % 360, Math.hypot(x - head[0]!, y - head[1]!)];
    const got = [Number(await rows.nth(2 * n).inputValue()), Number(await rows.nth(2 * n + 1).inputValue())];
    // The kit keeps whole degrees and half units.
    expect(Math.abs(got[0]! - meant[0]!), `direction of arrow ${n + 1}`).toBeLessThanOrEqual(0.51);
    expect(Math.abs(got[1]! - meant[1]!), `length of arrow ${n + 1}`).toBeLessThanOrEqual(0.26);
    head = [head[0]! + got[1]! * Math.cos(got[0]! * Math.PI / 180), head[1]! + got[1]! * Math.sin(got[0]! * Math.PI / 180)];
  }
  expect(await page.evaluate(() => String(getSelection()))).toBe('');
  // The press gives the drawing the focus, with no ring until a key is used, so its keys work straight after a drag.
  await expect(surface).toBeFocused();
  await expect(surface).toHaveCSS('outline-style', 'none');
  await page.keyboard.press('ArrowUp');
  await expect(surface).not.toHaveCSS('outline-style', 'none');
  await page.keyboard.press('Enter');
  await expect(rows).toHaveCount(8);
});

test('D08 Concepts: the words first, each prediction before the text that answers it, three tables and two stills of the bearings', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, 'concepts');
  await expect(page.locator('[data-testid=gear-concepts] > section').first().locator('h2')).toHaveText('Words and symbols');
  await expect(page.locator('[data-concept] > [data-predict]')).toHaveCount(6);
  await expect(page.locator('[data-concept=limits] [data-predict]')).toHaveCount(0);
  await expect(page.locator('[data-concept] [data-predict] ~ .gear-gist')).toHaveCount(6);
  await expect(page.locator('[data-concept=couple] > h2 + p')).toContainText('Take a shaft on two bearings');
  for (const [id, rows] of [['states', 3], ['bearings', 3], ['limits', 4]] as const) {
    const concept = page.locator(`[data-concept=${id}]`);
    await concept.locator('details > summary').click();
    await expect(concept.locator('details table tbody tr')).toHaveCount(rows);
  }
  const bearings = page.locator('[data-figure=bearingForces]');
  await expect(bearings.locator('svg[aria-label^="Side view"]')).toHaveCount(2);
  await expect(bearings.locator('svg[aria-label^="Side view. Before"] [data-force]')).toHaveCount(2);
  await expect(bearings.locator('svg[aria-label^="Side view. After"] [data-force]')).toHaveCount(0);
  await expect(bearings.locator('svg[aria-label^="Side view. After"] [data-label=no-force]')).toHaveText('No force on the bearings');
  await expect(bearings.locator('svg[aria-label^="Side view. After"]')).toHaveAttribute('aria-label', 'Side view. After two-plane balancing. The same shaft with its balance masses in planes L and M: neither bearing is pushed.');
  await expect(page.locator('[data-figure=closerPlanes] [data-balance] circle')).toHaveCount(6);
});

test('D08 kit at 320 px: an arrow that a drag placed slightly off is corrected in the list and marked right', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page, 'solve');
  const q = page.getByTestId('gear-D08-P006'), surface = q.getByTestId('d08-surface'), rows = q.locator('.d08-row input');
  await fill(q, [['100', '120', '12000'], ['350', '110', '38500'], ['550', '108', '59400']]);
  await expect(q.getByTestId('d08-drag-note')).toHaveText('Dragging places an arrow only roughly. To set it exactly, correct its direction and length in the list of drawn arrows below.');
  await surface.scrollIntoViewIfNeeded();
  const box = (await surface.boundingBox())!, k = (box.width - 2) / 240;
  const at = (x: number, y: number) => [Math.round(box.x + 1 + (x + 120) * k), Math.round(box.y + 1 + (120 - y) * k)] as const;
  // Couple arrow 1, 12 units at 70 degrees, ended two pixels beside its head: at this width that is some 2 units.
  const [x, y] = at(12 * Math.cos((70 * Math.PI) / 180), 12 * Math.sin((70 * Math.PI) / 180));
  await page.mouse.move(...at(0, 0));
  await page.mouse.down();
  await page.mouse.move(x + 2, y, { steps: 5 });
  await page.mouse.up();
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).not.toHaveValue('70');
  await q.getByTestId('d08-kit-check').click();
  await expect(q.getByTestId('d08-kit-result')).toContainText('Couple arrow 1 should be 12 units at 70°; yours is');
  await rows.nth(0).fill('70');
  await rows.nth(1).fill('12');
  await rows.nth(1).press('Enter');
  await arrow(q, '190', '38.5');
  await arrow(q, '310', '59.4');
  await side(q, '3', '0');
  await q.getByTestId('d08-tab-force').click();
  for (const [angle, length] of [['70', '60'], ['190', '55'], ['310', '54'], ['96.1', '29.4']] as const) await arrow(q, angle, length);
  await side(q, '4', '0');
  await q.getByTestId('d08-kit-check').click();
  await expect(q.getByTestId('d08-kit-result')).toContainText('Your table and both polygons are right.');
});
