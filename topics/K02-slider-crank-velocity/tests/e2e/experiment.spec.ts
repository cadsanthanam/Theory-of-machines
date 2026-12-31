import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
// K02 is in the preview review build only; in production the route is not admitted and each test returns at once.
test.beforeEach(async ({ page }) => { if (mode !== 'preview') return; await page.goto('/Theory-of-machines/#/lab/K02/experiment'); await expect(page.getByTestId('vel-stage')).toBeVisible(); });

const arrow = (page: Page, label: string) => page.locator(`[data-arrow][data-label="${label}"]`);
const pair = async (page: Page, label: string, attr: 'data-start' | 'data-tip') => ((await arrow(page, label).getAttribute(attr)) ?? '').split(',').map(Number) as [number, number];
const near = (a: [number, number], b: [number, number], tol = 0.02) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= tol;

test('K02 entry state: at the extended stop, paused, two arrows (one a ring), speed bar with the pin notch, no observation, few controls (X1)', async ({ page }) => {
  if (mode !== 'preview') return;
  await expect(page.getByTestId('vel-instruction')).toHaveText("Turn the crank and watch the piston's arrow.");
  await expect(page.getByTestId('vel-badge')).toHaveText('Stopped view at a steady 100 rad/s');
  await expect(page.getByTestId('vel-observation')).toHaveText('');
  await expect(page.getByTestId('vel-slider')).toHaveValue('0');
  await expect(arrow(page, 'vA')).toHaveAttribute('data-shape', 'arrow');
  await expect(arrow(page, 'vB')).toHaveAttribute('data-shape', 'zero'); // the piston is still at the stop: a ring with a zero (KV3)
  await expect(page.getByTestId('k02-bar')).toContainText('Crank pin 4.00 m/s');
  await expect(page.getByTestId('vel-note')).toHaveText('Shown for a crank speed of 100 rad/s');
  await expect(page.getByTestId('vel-state')).toHaveText('The slider is still for this instant. It is at the end of its stroke.');
  await expect(page.locator('.vel-controls').getByRole('button')).toHaveCount(3);
  await expect(page.locator('.vel-handle input')).toHaveCount(1);
});

test('K02 turning the crank: the observation comes from the model, the bar follows the piston, More shows the model numbers', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-slider').fill('60');
  await expect(page.getByTestId('vel-observation')).toHaveText('The piston stops at both ends of its stroke. The crank pin never changes speed.');
  expect(+(await page.locator('[data-bar-fill]').getAttribute('data-bar-fill'))!).toBeCloseTo(3.975, 2); // fixture K02-F4
  await page.getByText('More', { exact: true }).click();
  await expect(page.getByTestId('vel-v')).toHaveText('−3.97 m/s'); // 3.975 rounds half away at two places in the display
  await expect(page.getByTestId('vel-w3')).toHaveText('−14.74 rad/s');
  await page.getByTestId('vel-slider').press('ArrowRight'); // keys step 5 degrees
  await expect(page.getByTestId('vel-slider')).toHaveValue('65');
});

test('K02 dragging the crank pin turns the crank', async ({ page }) => {
  if (mode !== 'preview') return;
  const hit = page.getByTestId('vel-hit'), box = (await hit.boundingBox())!;
  const o = await page.getByTestId('vel-stage').evaluate((svg: SVGSVGElement) => { const m = svg.getScreenCTM()!; const p = new DOMPoint(0, 0).matrixTransform(m); return [p.x, p.y]; });
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  const r = Math.hypot(box.x + box.width / 2 - o[0]!, box.y + box.height / 2 - o[1]!);
  await page.mouse.move(o[0]!, o[1]! - r, { steps: 6 }); // straight up from the crank shaft: 90 degrees
  await page.mouse.up();
  // The angle is drawn in the frame after the last move (React renders pointer moves in a later task), so wait for it: one read at once is too early in WebKit.
  await expect.poll(async () => Math.abs(+(await page.getByTestId('vel-slider').inputValue()) - 90)).toBeLessThanOrEqual(2);
  expect(box.width).toBeGreaterThanOrEqual(43);
  await expect(page.getByTestId('vel-state')).toHaveText('At this crank angle the rod is not turning. The slider and the crank pin move at the same speed.');
});

test('K02 Play runs in slow motion 1/20 with its own badge and Pause stops it', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-play').click();
  await expect(page.getByTestId('vel-badge')).toHaveText('Slow motion: 1/20 of real speed');
  await expect.poll(async () => +(await page.getByTestId('vel-slider').inputValue())).not.toBe(0);
  await page.getByTestId('vel-play').click();
  await expect(page.getByTestId('vel-badge')).toHaveText('Stopped view at a steady 100 rad/s');
});

test('K02 Collect the arrows at 75 degrees: a pure translation into a closed triangle (KV4), the sentence from the model, then Next leads to the build', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-next').click();
  await expect(page.getByTestId('vel-instruction')).toHaveText('Press Collect the arrows.');
  await expect(page.getByTestId('vel-slider')).toHaveValue('75');
  await expect(page.locator('[data-arrow]')).toHaveCount(3);
  const len = (s: [number, number], t: [number, number]) => Math.hypot(t[0] - s[0], t[1] - s[1]);
  const lenA = len(await pair(page, 'vA', 'data-start'), await pair(page, 'vA', 'data-tip')), lenBA = len(await pair(page, 'vBA', 'data-start'), await pair(page, 'vBA', 'data-tip'));
  await page.getByTestId('vel-collect').click();
  await expect(page.getByTestId('vel-observation')).toHaveText("In the triangle the slider's side is longer than the pin's: 4.16 against 4.00 m/s. The pin's side and the rod's side meet at 91°. The slider's side lies opposite this corner, the largest in the triangle, so it is the longest side.");
  const pole = await pair(page, 'vA', 'data-start');
  expect(near(await pair(page, 'vB', 'data-start'), pole)).toBe(true);
  expect(near(await pair(page, 'vBA', 'data-start'), await pair(page, 'vA', 'data-tip'))).toBe(true);
  expect(near(await pair(page, 'vBA', 'data-tip'), await pair(page, 'vB', 'data-tip'))).toBe(true);
  expect(len(pole, await pair(page, 'vA', 'data-tip'))).toBeCloseTo(lenA, 1);
  expect(len(await pair(page, 'vBA', 'data-start'), await pair(page, 'vBA', 'data-tip'))).toBeCloseTo(lenBA, 1);
  await page.getByText('More', { exact: true }).click();
  await expect(page.getByTestId('vel-om')).toContainText('OM = 41.6 mm'); // fixture: OM longest 41.6 mm at 75 degrees
  await page.getByTestId('vel-next').click();
  await expect(page.getByTestId('build-caption')).toHaveText("Draw the pin's velocity, starting at o. Its length is 4.00 m/s. Choose its link and way.");
});

test('K02 activity 2: away from the fastest position the observation follows the angle shown and does not claim the slider\'s side is longer (review finding)', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-next').click();
  await page.getByTestId('vel-slider').fill('0');
  await page.getByTestId('vel-collect').click();
  await expect(page.getByTestId('vel-observation')).toHaveText("In the triangle the slider's side is 0.00 m/s and the pin's is 4.00 m/s. Turn the crank to about 75° to see the slider's side the longer.");
  await page.getByTestId('vel-slider').fill('75');
  await expect(page.getByTestId('vel-observation')).toContainText("the slider's side is longer than the pin's: 4.16 against 4.00 m/s");
});

test('K02 opens the full concepts lesson', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.goto('/Theory-of-machines/#/lab/K02/concepts');
  await expect(page.locator('[data-concept]')).toHaveCount(6);
});

test('K02 nothing drawn on the stage is clipped at the narrowest width (320 px), and there is no horizontal scroll', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const step of [1, 2]) {
    if (step === 2) { await page.getByTestId('vel-next').click(); await page.getByTestId('vel-collect').click(); await page.waitForTimeout(800); }
    const w = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
    expect(w.doc).toBeLessThanOrEqual(w.win);
    const bad = await page.getByTestId('vel-stage').evaluate((svg: SVGSVGElement) => { const r = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const b = t.getBoundingClientRect(); return b.width > 0 && (b.left < r.left - 1 || b.right > r.right + 1 || b.top < r.top - 1 || b.bottom > r.bottom + 1); }).map((t) => t.textContent); });
    expect(bad).toEqual([]);
  }
});
