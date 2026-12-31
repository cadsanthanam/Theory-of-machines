import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
// K06 is in the preview review build only; in production the route is not admitted and each test returns at once.
test.beforeEach(async ({ page }) => { if (mode !== 'preview') return; await page.goto('/Theory-of-machines/#/lab/K06/experiment'); await expect(page.getByTestId('vel-stage')).toBeVisible(); });

const arrow = (page: Page, label: string) => page.locator(`[data-arrow][data-label="${label}"]`);
const pair = async (page: Page, label: string, attr: 'data-start' | 'data-tip') => ((await arrow(page, label).getAttribute(attr)) ?? '').split(',').map(Number) as [number, number];
const len = (s: [number, number], t: [number, number]) => Math.hypot(t[0] - s[0], t[1] - s[1]);

test('K06 entry state: at the extended stop, paused, the piston arrow, the speed bar at zero, no observation, few controls (X1)', async ({ page }) => {
  if (mode !== 'preview') return;
  await expect(page.getByTestId('vel-instruction')).toHaveText("Turn the crank and watch the piston's arrow.");
  await expect(page.getByTestId('vel-badge')).toHaveText('Stopped view at a steady 100 rad/s');
  await expect(page.getByTestId('vel-observation')).toHaveText('');
  await expect(page.getByTestId('vel-slider')).toHaveValue('0');
  await expect(arrow(page, 'aB')).toHaveAttribute('data-shape', 'arrow');
  expect(+(await arrow(page, 'aB').getAttribute('data-px'))!).toBeGreaterThan(50);
  await expect(page.getByTestId('k06-bar')).toContainText('Piston speed 0.00 m/s');
  await expect(page.getByTestId('vel-state')).toHaveText('The slider is still for this instant, and its acceleration is at its greatest here.');
  await expect(page.locator('.vel-controls').getByRole('button')).toHaveCount(3);
});

test('K06 turning the crank: the observation, the speed bar and the numbers of More come from the model', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-slider').fill('90');
  await expect(page.getByTestId('vel-observation')).toHaveText('The acceleration is greatest at the extended stop. At the folded stop it is smaller, but not zero. It is zero where the piston is fastest, at 75° and 285°.');
  await page.getByTestId('vel-slider').fill('180');
  await expect(page.getByTestId('vel-state')).toHaveText('The slider is still for this instant, but its acceleration is not zero. It is a little greater just before and just after this stop.');
  await page.getByTestId('vel-slider').fill('90');
  await page.getByText('More', { exact: true }).click();
  await expect(page.getByText('Exact formula: a = −r ω²')).toBeVisible();
  await expect(page.getByTestId('vel-a')).toHaveText('+119 m/s²'); // fixture K06-F5, away from the crank shaft
  await expect(page.getByTestId('vel-short')).toHaveText('+114 m/s²');
  await expect(page.getByTestId('vel-diff')).toHaveText('4.97 m/s²');
  await expect(page.getByTestId('vel-alpha3')).toHaveText('+2981 rad/s²');
  await page.getByTestId('vel-slider').press('ArrowLeft');
  await expect(page.getByTestId('vel-slider')).toHaveValue('85');
});

test('K06 at 75 degrees the piston arrow is nearly a ring and the speed bar is at its longest; at 60 degrees the arrow points toward the crank shaft', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-slider').fill('75');
  expect(+(await page.locator('[data-bar-fill]').getAttribute('data-bar-fill'))!).toBeGreaterThan(4.1);
  await page.getByTestId('vel-slider').fill('60');
  const s = await pair(page, 'aB', 'data-start'), t = await pair(page, 'aB', 'data-tip');
  expect(t[0]).toBeLessThan(s[0]); // 143 m/s2 toward the crank shaft (K06-F3): the arrow points left
});

test('K06 dragging the crank pin turns the crank, and Play runs in slow motion 1/20', async ({ page }) => {
  if (mode !== 'preview') return;
  const hit = page.getByTestId('vel-hit'), box = (await hit.boundingBox())!;
  const o = await page.getByTestId('vel-stage').evaluate((svg: SVGSVGElement) => { const m = svg.getScreenCTM()!; const p = new DOMPoint(0, 0).matrixTransform(m); return [p.x, p.y]; });
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  const r = Math.hypot(box.x + box.width / 2 - o[0]!, box.y + box.height / 2 - o[1]!);
  await page.mouse.move(o[0]!, o[1]! - r, { steps: 6 });
  await page.mouse.up();
  // The angle is drawn in the frame after the last move (React renders pointer moves in a later task), so wait for it: one read at once is too early in WebKit.
  await expect.poll(async () => Math.abs(+(await page.getByTestId('vel-slider').inputValue()) - 90)).toBeLessThanOrEqual(2);
  expect(box.width).toBeGreaterThanOrEqual(43);
  await page.getByTestId('vel-play').click();
  await expect(page.getByTestId('vel-badge')).toHaveText('Slow motion: 1/20 of real speed');
  await page.getByTestId('vel-play').click();
  await expect(page.getByTestId('vel-badge')).toHaveText('Stopped view at a steady 100 rad/s');
});

test('K06 activity 2: two stop buttons, the parts add at the extended stop and take from each other at the folded stop; Collect closes the rows', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-next').click();
  await expect(page.getByTestId('vel-instruction')).toHaveText('Press Extended stop, then Folded stop, and collect the arrows at each.');
  await expect(page.locator('.vel-handle input')).toHaveCount(0); // only the two stops: the parts of other positions have a third part (the rod\'s turning)
  await expect(page.getByTestId('k06-extended')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-arrow]')).toHaveCount(2); // a_A and the rod's part, before Collect
  await page.getByTestId('vel-collect').click();
  await expect(page.getByTestId('vel-observation')).toHaveText("At both stops the crank pin's acceleration is 400 m/s², toward the crank shaft. The rod adds a part of 114 m/s², along its own line, toward the crank pin. Here the two point the same way, so they add: 514 m/s².");
  // rows: a_A from o', the rod's part from the head of a_A (one row down), the sum from o' (two rows down); sizes are kept
  const o = await pair(page, 'aA', 'data-start'), headA = await pair(page, 'aA', 'data-tip');
  const rodS = await pair(page, 'aBA', 'data-start'), sumS = await pair(page, 'aB', 'data-start'), sumT = await pair(page, 'aB', 'data-tip'), rodT = await pair(page, 'aBA', 'data-tip');
  expect(Math.abs(rodS[0] - headA[0])).toBeLessThan(0.02); expect(Math.abs(sumS[0] - o[0])).toBeLessThan(0.02);
  expect(Math.abs(sumT[0] - rodT[0])).toBeLessThan(0.02); // the sum ends where the rod's part ends: o' to a' to b'
  expect(len(sumS, sumT)).toBeCloseTo(len(o, headA) + len(rodS, rodT), 1); // 400 + 114 added in length
  await page.getByTestId('k06-folded').click();
  await expect(page.getByTestId('vel-observation')).toHaveText('');
  await expect(page.getByTestId('k06-folded')).toHaveAttribute('aria-pressed', 'true');
  await page.getByTestId('vel-collect').click();
  await expect(page.getByTestId('vel-observation')).toHaveText("At both stops the crank pin's acceleration is 400 m/s², toward the crank shaft. The rod adds a part of 114 m/s², along its own line, toward the crank pin. Here they point opposite ways, so they take from each other: 286 m/s².");
  const o2 = await pair(page, 'aA', 'data-start'), headA2 = await pair(page, 'aA', 'data-tip'), sumT2 = await pair(page, 'aB', 'data-tip');
  expect(Math.abs(Math.abs(sumT2[0] - o2[0]) - (Math.abs(headA2[0] - o2[0]) - len(await pair(page, 'aBA', 'data-start'), await pair(page, 'aBA', 'data-tip'))))).toBeLessThan(0.02); // 400 - 114 along the row
  expect(Math.sign(sumT2[0] - o2[0])).toBe(Math.sign(headA2[0] - o2[0])); // the sum keeps the crank pin's way
  await page.getByText('More', { exact: true }).click();
  await expect(page.getByTestId('vel-a')).toHaveText('+286 m/s²');
});

test('K06 activity 3: a rod chooser (one Tab stop), the sentence and the numbers follow the chosen rod', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-next').click(); await page.getByTestId('vel-next').click();
  await expect(page.getByTestId('vel-instruction')).toHaveText('Choose a rod length and turn the crank.');
  await expect(page.getByTestId('vel-rod-140')).toBeChecked();
  await expect(page.getByTestId('vel-slider')).toHaveValue('90');
  await page.getByTestId('vel-slider').fill('90');
  await expect(page.getByTestId('vel-observation')).toHaveText('With the 140 mm rod the short formula is out by about 1.24 % of r ω² at most. The longer the rod, the smaller the difference.');
  await page.getByTestId('vel-rod-100').check();
  await expect(page.getByTestId('vel-observation')).toContainText('With the 100 mm rod the short formula is out by about 3.64 %');
  await page.getByText('More', { exact: true }).click();
  await expect(page.getByTestId('vel-hidden')).toContainText('rod 100 mm');
  await expect(arrow(page, 'aexact')).toHaveCount(1); await expect(arrow(page, 'ashort')).toHaveCount(1);
  await page.getByTestId('vel-rod-200').focus(); await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('vel-observation')).toContainText('about 1.24 %'); // the radio group moves with the arrow keys: 200 -> 140
});

test('K06 opens the full concepts lesson', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.goto('/Theory-of-machines/#/lab/K06/concepts');
  await expect(page.locator('[data-concept]')).toHaveCount(6);
});

test('K06 nothing drawn on the stage is clipped at the narrowest width (320 px), and there is no horizontal scroll', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const step of [1, 2, 3]) {
    if (step === 2) { await page.getByTestId('vel-next').click(); await page.getByTestId('vel-collect').click(); await page.waitForTimeout(800); }
    if (step === 3) { await page.getByTestId('vel-next').click(); await page.getByTestId('vel-rod-100').check(); await page.getByTestId('vel-slider').fill('0'); }
    const w = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
    expect(w.doc).toBeLessThanOrEqual(w.win);
    const bad = await page.getByTestId('vel-stage').evaluate((svg: SVGSVGElement) => { const r = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const b = t.getBoundingClientRect(); return b.width > 0 && (b.left < r.left - 1 || b.right > r.right + 1 || b.top < r.top - 1 || b.bottom > r.bottom + 1); }).map((t) => t.textContent); });
    expect(bad).toEqual([]);
  }
});

test('K06 pictures of the lesson: no label lies on another one at phone and desktop widths, and the size of the arrow is given in words', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390, 1366]) for (const section of ['intro', 'concepts']) {
    await page.setViewportSize({ width, height: 640 });
    await page.goto('/Theory-of-machines/#/lab/K06/' + section);
    const picture = page.locator('.kin-still svg');
    await expect(picture.getByText('Crank', { exact: true })).toBeVisible();
    await expect.poll(() => picture.evaluate((svg) => {
      // The boxes of the letters, without the text outline: Firefox adds the outline to getBoundingClientRect, getBBox leaves it out in every browser.
      const letters = (e: SVGTextElement) => { const b = e.getBBox(), m = e.getScreenCTM()!, c = [0, 1, 2, 3].map((i) => new DOMPoint(b.x + (i % 2) * b.width, b.y + (i > 1 ? b.height : 0)).matrixTransform(m)), xs = c.map((q) => q.x), ys = c.map((q) => q.y); return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }; };
      const t = [...svg.querySelectorAll('text')].map((e) => [e.textContent, letters(e)] as const);
      return t.flatMap(([a, p], i) => t.slice(i + 1).filter(([, q]) => Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1).map(([b]) => a + ' on ' + b));
    }), section + ' ' + width).toEqual([]);
    if (section === 'concepts') await expect(page.getByTestId('k06-arrow-size')).toHaveText('The arrow at B is the slider’s acceleration at the extended stop: 514 m/s², toward the crank shaft.'); // fixture K06-F1
  }
});
