import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
// K01 is in the preview review build only; in production the route is not admitted and each test returns at once.
test.beforeEach(async ({ page }) => { if (mode !== 'preview') return; await page.goto('/Theory-of-machines/#/lab/K01/experiment'); await expect(page.getByTestId('vel-stage')).toBeVisible(); });

const arrow = (page: Page, label: string) => page.locator(`[data-arrow][data-label="${label}"]`);
const pair = async (page: Page, label: string, attr: 'data-start' | 'data-tip') => ((await arrow(page, label).getAttribute(attr)) ?? '').split(',').map(Number) as [number, number];
const near = (a: [number, number], b: [number, number], tol = 0.02) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= tol;

test('K01 entry state: paused at 90 degrees, two arrows, a printed scale, no observation, few controls (X1)', async ({ page }) => {
  if (mode !== 'preview') return;
  await expect(page.getByTestId('vel-instruction')).toHaveText('Turn the crank and watch the two arrows.');
  await expect(page.getByTestId('vel-badge')).toHaveText('Stopped view at a steady 10 rad/s');
  await expect(page.getByTestId('vel-observation')).toHaveText('');
  await expect(page.getByTestId('vel-slider')).toHaveValue('90');
  await expect(page.locator('[data-arrow]')).toHaveCount(2);
  await expect(page.locator('[data-scale-bar]')).toHaveAttribute('data-scale-bar', '0.2');
  await expect(page.getByTestId('vel-note')).toHaveText('Shown for a crank speed of 10 rad/s'); // KV5, beside the scale bar
  await expect(page.locator('.vel-controls').getByRole('button')).toHaveCount(3); // Play, Reset this, Next
  await expect(page.locator('.vel-handle input')).toHaveCount(1);
});

test('K01 turning the crank: arrows follow, the observation comes from the model, More shows the model numbers', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-slider').fill('30');
  await expect(page.getByTestId('vel-observation')).toHaveText('Each arrow stays at right angles to its own link. Pin A always moves at 0.30 m/s. The rocker end B changes between 0.00 and 0.43 m/s.');
  await page.getByText('More', { exact: true }).click();
  // fixture K01-F2: crank 30 degrees: v_B 0.1863 m/s, w3 -6.371, w4 -2.662 rad/s
  await expect(page.getByTestId('vel-w3')).toHaveText('−6.37 rad/s');
  await expect(page.getByTestId('vel-w4')).toHaveText('−2.66 rad/s');
  await expect(page.getByTestId('vel-numbers')).toContainText('0.19 m/s');
  await page.getByTestId('vel-slider').press('ArrowRight'); // keys step 5 degrees
  await expect(page.getByTestId('vel-slider')).toHaveValue('35');
});

test('K01 dragging the crank pin turns the crank', async ({ page }) => {
  if (mode !== 'preview') return;
  const hit = page.getByTestId('vel-hit'), box = (await hit.boundingBox())!;
  const o2 = await page.getByTestId('vel-stage').evaluate((svg: SVGSVGElement) => { const m = svg.getScreenCTM()!; const p = new DOMPoint(0, 0).matrixTransform(m); return [p.x, p.y]; });
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  const r = Math.hypot(box.x + box.width / 2 - o2[0]!, box.y + box.height / 2 - o2[1]!);
  await page.mouse.move(o2[0]! - r, o2[1]!, { steps: 6 }); // straight left of O2: 180 degrees
  await page.mouse.up();
  // The angle is drawn in the frame after the last move (React renders pointer moves in a later task), so wait for it: one read at once is too early in WebKit.
  await expect.poll(async () => Math.abs(+(await page.getByTestId('vel-slider').inputValue()) - 180)).toBeLessThanOrEqual(2);
  expect(box.width).toBeGreaterThanOrEqual(44 - 1); // a 44 px target on the crank pin
});

test('K01 the rocker end at rest: a ring with a zero and the stop sentence, at the folded stop', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-slider').fill('240');
  await expect(arrow(page, 'vB')).toHaveAttribute('data-shape', 'zero');
  await expect(page.getByTestId('vel-state')).toHaveText('The rocker end is still for this instant. The crank and the coupler are in one straight line.');
  await page.getByTestId('vel-slider').fill('90');
  await expect(page.getByTestId('vel-state')).toHaveCount(0);
});

test('K01 Play runs in slow motion with its own badge and Pause stops it', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-play').click();
  await expect(page.getByTestId('vel-badge')).toHaveText('Slow motion: 1/5 of real speed');
  await expect.poll(async () => +(await page.getByTestId('vel-slider').inputValue())).not.toBe(90);
  await page.getByTestId('vel-play').click();
  await expect(page.getByTestId('vel-badge')).toHaveText('Stopped view at a steady 10 rad/s');
});

test('K01 Collect the arrows: a pure translation into a closed triangle (KV4), then Next leads to the third activity', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-next').click();
  await expect(page.getByTestId('vel-instruction')).toHaveText('Press Collect the arrows.');
  await expect(page.locator('[data-arrow]')).toHaveCount(3);
  const len = (s: [number, number], t: [number, number]) => Math.hypot(t[0] - s[0], t[1] - s[1]);
  const before = { a: await pair(page, 'vA', 'data-start'), lenA: len(await pair(page, 'vA', 'data-start'), await pair(page, 'vA', 'data-tip')), lenBA: len(await pair(page, 'vBA', 'data-start'), await pair(page, 'vBA', 'data-tip')) };
  await page.getByTestId('vel-collect').click();
  await expect(page.getByTestId('vel-observation')).toHaveText('The arrows close a triangle. The third side is how B moves as seen from A, and it is at right angles to the rod.');
  const pole = await pair(page, 'vA', 'data-start');
  expect(near(await pair(page, 'vB', 'data-start'), pole)).toBe(true); // both speeds measured from the frame start at the pole o
  expect(near(await pair(page, 'vBA', 'data-start'), await pair(page, 'vA', 'data-tip'))).toBe(true); // v_BA starts at the head of v_A
  expect(near(await pair(page, 'vBA', 'data-tip'), await pair(page, 'vB', 'data-tip'))).toBe(true); // and ends at the head of v_B
  expect(near(before.a, pole, 1)).toBe(false); // they really moved
  // lengths do not change in the translation (KV4)
  expect(len(pole, await pair(page, 'vA', 'data-tip'))).toBeCloseTo(before.lenA, 1);
  expect(len(await pair(page, 'vBA', 'data-start'), await pair(page, 'vBA', 'data-tip'))).toBeCloseTo(before.lenBA, 1);
  await page.getByTestId('vel-next').click();
  await expect(page.getByTestId('build-caption')).toHaveText('Draw the velocity of A, starting at o. Its length is 0.30 m/s. Choose its link and way.');
});

test('K01 under reduced motion Collect the arrows is a cut', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByTestId('vel-next').click();
  await page.getByTestId('vel-collect').click();
  await expect(page.getByTestId('vel-observation')).toContainText('The arrows close a triangle', { timeout: 300 });
});

test('K01 opens the full concepts lesson', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.goto('/Theory-of-machines/#/lab/K01/concepts');
  await expect(page.locator('[data-concept]')).toHaveCount(7);
});

test('K01 nothing drawn on the stage is clipped at the narrowest width (320 px)', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 700 });
  const inside = async () => page.getByTestId('vel-stage').evaluate((svg: SVGSVGElement) => {
    const s = svg.getBoundingClientRect(); const bad: string[] = [];
    for (const t of svg.querySelectorAll('text')) { const r = t.getBoundingClientRect(); if (r.width && (r.left < s.left - 0.5 || r.right > s.right + 0.5 || r.top < s.top - 0.5 || r.bottom > s.bottom + 0.5)) bad.push(t.textContent ?? ''); }
    return bad;
  });
  expect(await inside()).toEqual([]);
  for (const deg of ['0', '90', '105', '120', '135', '165', '180', '270']) { await page.getByTestId('vel-slider').fill(deg); expect(await inside()).toEqual([]); }
  await page.getByTestId('vel-next').click(); await page.getByTestId('vel-collect').click();
  await expect(page.getByTestId('vel-observation')).toContainText('close a triangle');
  expect(await inside()).toEqual([]);
});
