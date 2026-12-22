import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
// K07 is in the preview review build only; in production the route is not admitted and each test returns at once.
test.beforeEach(async ({ page }) => { if (mode !== 'preview') return; await page.goto('/Theory-of-machines/#/lab/K07/experiment'); await expect(page.getByTestId('vel-stage')).toBeVisible(); });

const arrow = (page: Page, label: string) => page.locator(`[data-arrow][data-label="${label}"]`);
const slide = (page: Page, deg: number) => page.getByTestId('vel-slider').fill(String(deg));
const toShaper = async (page: Page) => { await page.getByTestId('vel-next').click(); await page.getByTestId('vel-next').click(); await expect(page.getByTestId('vel-step')).toHaveText('Activity 3 of 3'); };

test('K07 entry state: the arm, the slide arrow, four directions to choose from, Check waits for a choice, no answer shown, few controls (X1)', async ({ page }) => {
  if (mode !== 'preview') return;
  await expect(page.getByTestId('vel-step')).toHaveText('Activity 1 of 3');
  await expect(page.getByTestId('vel-instruction')).toHaveText('Point the Coriolis arrow on the block, then press Check. Four cases.');
  await expect(page.getByTestId('vel-badge')).toHaveText('Stopped view at a steady speed');
  await expect(arrow(page, 's')).toHaveCount(1); await expect(arrow(page, 'aC')).toHaveCount(0);
  await expect(page.getByTestId('k07-choices').locator('input[type=radio]')).toHaveCount(4);
  await expect(page.getByTestId('k07-check')).toBeDisabled();
  await expect(page.getByTestId('vel-observation')).toHaveText('');
  await expect(page.locator('.vel-controls').getByRole('button')).toHaveCount(3);
});

test('K07 activity 1: a wrong choice is told how to find it, a right one draws the Coriolis arrow, four cases end with the observation from the model', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('k07-choice-0').check(); await page.getByTestId('k07-check').click();
  await expect(page.getByTestId('vel-observation')).toHaveText('Not yet. Turn the slide arrow a quarter turn the way the arm is turning.');
  await expect(arrow(page, 'aC')).toHaveCount(0);
  const right = [2, 3, 3, 2];
  for (let i = 0; i < 4; i++) {
    await page.getByTestId(`k07-choice-${right[i]}`).check(); await page.getByTestId('k07-check').click();
    await expect(page.getByTestId('vel-observation')).toHaveText('Right. It points across the arm.');
    await expect(arrow(page, 'aC')).toHaveAttribute('data-px', /.+/);
    await page.getByTestId('k07-next-case').click();
  }
  await expect(page.getByTestId('vel-observation')).toHaveText('Turn the slide arrow a quarter turn the way the arm is turning: that is its direction. The size is 2 × 2 × 0.50 = 2.00 m/s² in all four cases.');
  await page.getByText('More', { exact: true }).click();
  await expect(page.getByTestId('vel-coriolis')).toHaveText('+2.00 m/s²');
  await expect(page.getByTestId('vel-toward')).toHaveText('1.20 m/s²');
});

test('K07 activity 1: the Coriolis arrow of case 2 (block sliding inward) points to the clockwise side of the arm', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('k07-choice-2').check(); await page.getByTestId('k07-check').click(); await page.getByTestId('k07-next-case').click();
  await page.getByTestId('k07-choice-2').check(); await page.getByTestId('k07-check').click();
  await expect(page.getByTestId('vel-observation')).toHaveText('Not yet. Turn the slide arrow a quarter turn the way the arm is turning.'); // inward turned the same way is the other side
  await page.getByText('More', { exact: true }).click();
  await expect(page.getByTestId('vel-coriolis')).toHaveText('−2.00 m/s²');
});

test('K07 activity 2: two presses of Next reason draw one half and then the other, and the sentences come from the model', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-next').click();
  await expect(page.getByTestId('vel-step')).toHaveText('Activity 2 of 3');
  await expect(arrow(page, 'ωs')).toHaveCount(0);
  await page.getByTestId('k07-next-reason').click();
  await expect(arrow(page, 'ωs')).toHaveCount(1);
  await expect(page.getByTestId('vel-observation')).toHaveText('One ω × s = 1.00 m/s² because the slide arrow is being turned with the arm.');
  await page.getByTestId('k07-next-reason').click();
  await expect(arrow(page, 'ωs')).toHaveCount(2);
  await expect(page.getByTestId('vel-observation')).toHaveText('One more ω × s because, further out, the arm carries the block faster. Together 2 ω s = 2.00 m/s².');
  await expect(page.getByTestId('k07-next-reason')).toBeDisabled();
});

test('K07 activity 3: the Coriolis arrow is a zero ring where the block stops sliding and where the lever stops, with the model sentences; the observation counts the zeros', async ({ page }) => {
  if (mode !== 'preview') return;
  await toShaper(page);
  await expect(page.getByTestId('vel-slider')).toHaveValue('30');
  await expect(arrow(page, 'aC')).toHaveAttribute('data-shape', 'arrow');
  await slide(page, 90);
  await expect(arrow(page, 'aC')).toHaveAttribute('data-shape', 'zero');
  await expect(page.getByTestId('vel-state')).toHaveText('The block is not sliding at this instant, so there is no Coriolis part.');
  await expect(page.getByTestId('vel-observation')).toHaveText('The Coriolis part is zero four times in a turn. Twice the lever stops, and twice the block stops sliding.');
  await slide(page, 210);
  await expect(arrow(page, 'aC')).toHaveAttribute('data-shape', 'zero');
  await expect(page.getByTestId('vel-state')).toHaveText('The lever is not turning at this instant, so there is no Coriolis part.');
});

test('K07 activity 3: Show four parts and their sum adds the pin acceleration and the parts; More has the SSOT numbers at 30 degrees; reversing the motor leaves the Coriolis part unchanged', async ({ page }) => {
  if (mode !== 'preview') return;
  await toShaper(page);
  await expect(arrow(page, 'aB')).toHaveCount(0);
  await page.getByTestId('k07-all').click();
  await expect(arrow(page, 'aB')).toHaveCount(1); await expect(arrow(page, 'aS')).toHaveCount(1);
  await page.getByText('More', { exact: true }).click();
  await expect(page.getByTestId('vel-coriolis')).toHaveText('+0.369 m/s²');
  await expect(page.getByTestId('vel-toward')).toHaveText('0.213 m/s²');
  await expect(page.getByTestId('vel-path')).toHaveText('+0.277 m/s²');
  await expect(page.getByTestId('vel-slide')).toHaveText('−0.533 m/s²');
  await expect(page.getByTestId('vel-alpha')).toHaveText('+1.05 rad/s²');
  await expect(page.getByTestId('vel-ram')).toHaveText('−0.239 m/s²');
  await expect(page.getByTestId('vel-ab')).toHaveText('0.987 m/s²');
  await expect(page.getByTestId('vel-s')).toHaveText('+0.21 m/s');
  await page.getByTestId('k07-reverse').click();
  await expect(page.getByTestId('k07-reversed')).toContainText('The block slides the other way and the lever turns the other way. The Coriolis part is the same.');
  await expect(page.getByTestId('vel-s')).toHaveText('−0.21 m/s');
  await expect(page.getByTestId('vel-coriolis')).toHaveText('+0.369 m/s²');
  await expect(page.getByTestId('vel-ram')).toHaveText('−0.239 m/s²');
});

test('K07 dragging the crank pin turns the crank about its own shaft, 44 px target', async ({ page }) => {
  if (mode !== 'preview') return;
  await toShaper(page); await page.evaluate(() => window.scrollTo(0, 0)); // pressing Next scrolls the page and the sticky bar would cover the pin
  const hit = page.getByTestId('vel-hit'), box = (await hit.boundingBox())!;
  const o = await page.getByTestId('vel-stage').evaluate((svg: SVGSVGElement) => { const p = new DOMPoint(0, -200).matrixTransform(svg.getScreenCTM()!); return [p.x, p.y]; });
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  const r = Math.hypot(box.x + box.width / 2 - o[0]!, box.y + box.height / 2 - o[1]!);
  await page.mouse.move(o[0]!, o[1]! - r, { steps: 6 });
  await page.mouse.up();
  // The angle is drawn in the frame after the last move (React renders pointer moves in a later task), so wait for it: one read at once is too early in WebKit.
  await expect.poll(async () => Math.abs(+(await page.getByTestId('vel-slider').inputValue()) - 90)).toBeLessThanOrEqual(2);
  expect(box.width).toBeGreaterThanOrEqual(43);
});

test('K07 Play runs the shaper in real time with its own badge and Pause stops it', async ({ page }) => {
  if (mode !== 'preview') return;
  await toShaper(page);
  await page.getByTestId('vel-play').click();
  await expect(page.getByTestId('vel-badge')).toHaveText('Real speed: one turn in 2 s');
  await expect.poll(async () => +(await page.getByTestId('vel-slider').inputValue())).not.toBe(30);
  await page.getByTestId('vel-play').click();
  await expect(page.getByTestId('vel-badge')).toHaveText('Stopped view at a steady speed');
});

test('K07 at 320 px: no sideways scroll in any activity, stage inside the window, radio rows tall enough to touch', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (let i = 0; i < 3; i++) {
    await expect(page.getByTestId('vel-stage')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    const box = (await page.getByTestId('vel-stage').boundingBox())!; expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(320);
    if (i === 0) for (const l of await page.getByTestId('k07-choices').locator('label').all()) expect((await l.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
    if (i < 2) await page.getByTestId('vel-next').click();
  }
});
