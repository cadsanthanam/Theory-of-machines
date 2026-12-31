import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
// K03 is in the preview review build only; in production the route is not admitted and each test returns at once.
test.beforeEach(async ({ page }) => { if (mode !== 'preview') return; await page.goto('/Theory-of-machines/#/lab/K03/experiment'); await expect(page.getByTestId('vel-stage')).toBeVisible(); });

const arrow = (page: Page, label: string) => page.locator(`[data-arrow][data-label="${label}"]`);
const slide = (page: Page, deg: number) => page.getByTestId('vel-slider').fill(String(deg));

test('K03 entry state: 30 degrees, paused, the pin arrow and its two parts, legend, no observation, few controls (X1)', async ({ page }) => {
  if (mode !== 'preview') return;
  await expect(page.getByTestId('vel-step')).toHaveText('Activity 1 of 3');
  await expect(page.getByTestId('vel-instruction')).toHaveText("Turn the crank and watch the pin's arrow split in two.");
  await expect(page.getByTestId('vel-badge')).toHaveText('Stopped view at a steady 30 rev/min');
  await expect(page.getByTestId('vel-slider')).toHaveValue('30');
  await expect(page.getByTestId('vel-observation')).toHaveText('');
  await expect(arrow(page, 'vB')).toHaveCount(1); await expect(arrow(page, 'vS')).toHaveCount(1); await expect(arrow(page, 'vT')).toHaveCount(1);
  await expect(page.getByTestId('k03-legend')).toHaveText('S: along the slot. T: across the slot.');
  await expect(page.getByTestId('vel-note')).toHaveText('Shown for a crank speed of 30 rev/min (3.14 rad/s)');
  await expect(page.locator('.vel-controls').getByRole('button')).toHaveCount(3);
  await expect(page.locator('.vel-handle input')).toHaveCount(1);
});

test('K03 turning the crank: observation appears, the numbers of More are the model numbers (SSOT table, fixtures at 0 and 90 degrees)', async ({ page }) => {
  if (mode !== 'preview') return;
  await slide(page, 90);
  await expect(page.getByTestId('vel-observation')).toHaveText('Only the part across the slot turns the lever. Where the pin moves straight along the slot, the lever stops.');
  await page.getByText('More', { exact: true }).click();
  await expect(page.getByTestId('vel-pin')).toHaveText('0.31 m/s');
  await expect(page.getByTestId('vel-across')).toHaveText('+0.31 m/s');
  await expect(page.getByTestId('vel-wl')).toHaveText('+1.05 rad/s');
  await expect(page.getByTestId('vel-vr')).toHaveText('−0.19 m/s');
  await slide(page, 210);
  await expect(page.getByTestId('vel-state')).toHaveText('The lever is still for this instant. The pin is moving straight along the slot.');
  await expect(page.getByTestId('vel-wl')).toHaveText('0.00 rad/s');
  await page.getByTestId('vel-slider').press('ArrowRight');
  await expect(page.getByTestId('vel-slider')).toHaveValue('215');
});

test('K03 activity 2: Next link shows the lever point, the rod pin P and the ram one at a time', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-next').click();
  await expect(page.getByTestId('vel-step')).toHaveText('Activity 2 of 3');
  await expect(arrow(page, 'vT')).toHaveCount(0); await expect(arrow(page, 'vP')).toHaveCount(0); await expect(arrow(page, 'vR')).toHaveCount(0);
  await slide(page, 90);
  await page.getByTestId('k03-next-link').click();
  await expect(arrow(page, 'vT')).toHaveCount(1);
  await expect(page.getByTestId('vel-observation')).toHaveText('The lever point under the pin moves at 0.31 m/s, at right angles to the lever.');
  await page.getByTestId('k03-next-link').click();
  await expect(arrow(page, 'vP')).toHaveCount(1);
  await page.getByTestId('k03-next-link').click();
  await expect(arrow(page, 'vR')).toHaveCount(1);
  await expect(page.getByTestId('vel-observation')).toHaveText('The ram moves at 0.19 m/s, cutting.');
  await expect(page.getByTestId('k03-next-link')).toBeDisabled();
});

test('K03 activity 3: the two top speeds are marked once the crank has passed both, and the sentence comes from the model', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-next').click(); await page.getByTestId('vel-next').click();
  await expect(page.getByTestId('vel-step')).toHaveText('Activity 3 of 3');
  await expect(page.getByTestId('vel-slider')).toHaveValue('90');
  await expect(page.getByTestId('k03-mark-cut')).toHaveCount(0);
  await slide(page, 91); await slide(page, 269); await slide(page, 271); // jumps over both greatest-speed angles (90 and 270)
  await expect(page.getByTestId('vel-observation')).toHaveText('Top speed on the cut 0.19 m/s, on the return 0.57 m/s: 3.00 times as fast. The cut takes 2.00 times as long as the return.');
  await expect(page.getByTestId('k03-mark-back')).toHaveCount(1);
  await page.getByText('More', { exact: true }).click();
  await expect(page.getByTestId('vel-cut')).toContainText('0.19 m/s, 90°');
  await expect(page.getByTestId('vel-back')).toContainText('0.57 m/s, 270°');
});

test('K03 dragging the crank pin turns the crank about its own shaft, 44 px target', async ({ page }) => {
  if (mode !== 'preview') return;
  const hit = page.getByTestId('vel-hit'), box = (await hit.boundingBox())!;
  const o = await page.getByTestId('vel-stage').evaluate((svg: SVGSVGElement) => { const p = new DOMPoint(0, -200).matrixTransform(svg.getScreenCTM()!); return [p.x, p.y]; }); // crank centre C
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  const r = Math.hypot(box.x + box.width / 2 - o[0]!, box.y + box.height / 2 - o[1]!);
  await page.mouse.move(o[0]!, o[1]! - r, { steps: 6 }); // straight up from the crank centre: 90 degrees
  await page.mouse.up();
  // The angle is drawn in the frame after the last move (React renders pointer moves in a later task), so wait for it: one read at once is too early in WebKit.
  await expect.poll(async () => Math.abs(+(await page.getByTestId('vel-slider').inputValue()) - 90)).toBeLessThanOrEqual(2);
  expect(box.width).toBeGreaterThanOrEqual(43);
});

test('K03 Play runs in real time with its own badge and Pause stops it', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-play').click();
  await expect(page.getByTestId('vel-badge')).toHaveText('Real speed: one turn in 2 s');
  await expect.poll(async () => +(await page.getByTestId('vel-slider').inputValue())).not.toBe(30);
  await page.getByTestId('vel-play').click();
  await expect(page.getByTestId('vel-badge')).toHaveText('Stopped view at a steady 30 rev/min');
});

test('K03 at 320 px: no sideways scroll, stage inside the window', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(page.getByTestId('vel-stage')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  const box = (await page.getByTestId('vel-stage').boundingBox())!; expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(320);
});
