import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
// K05 is in the preview review build only; in production the route is not admitted and each test returns at once.
test.beforeEach(async ({ page }) => { if (mode !== 'preview') return; await page.goto('/Theory-of-machines/#/lab/K05/experiment'); await expect(page.getByTestId('vel-stage')).toBeVisible(); });

const arrow = (page: Page, label: string) => page.locator(`[data-arrow][data-label="${label}"]`);
const px = async (page: Page, label: string) => +(await arrow(page, label).getAttribute('data-px'))!;

test('K05 entry state: crank and pin only, at 90 degrees, paused, one arrow toward the centre, no observation, few controls (X1)', async ({ page }) => {
  if (mode !== 'preview') return;
  await expect(page.getByTestId('vel-instruction')).toHaveText('Turn the crank. Then press Twice the speed.');
  await expect(page.getByTestId('vel-badge')).toHaveText('Stopped view at a steady 10 rad/s');
  await expect(page.getByTestId('vel-observation')).toHaveText('');
  await expect(page.getByTestId('vel-slider')).toHaveValue('90');
  await expect(page.locator('[data-rig] [data-link="rod"]')).toHaveCount(0); // the coupler and the rocker are not drawn in activity 1
  await expect(page.locator('[data-arrow]')).toHaveCount(1);
  await expect(arrow(page, 'aA')).toHaveAttribute('data-shape', 'arrow');
  await expect(page.getByTestId('vel-note')).toHaveText('Shown for a crank speed of 10 rad/s');
  await expect(page.locator('.vel-controls').getByRole('button')).toHaveCount(4);
});

test('K05 turning the crank keeps the pin arrow at 3.00 m/s2 toward the centre; Twice the speed makes it four times as long and says so from the model', async ({ page }) => {
  if (mode !== 'preview') return;
  // The initial stage-unit scale is provisional. Wait for the measured scale before comparing angles.
  await expect.poll(() => arrow(page, 'aA').evaluate((node) => {
    const svg = node as SVGGElement;
    const length = (name: string) => svg.getAttribute(name)!.split(',').map(Number);
    const a = length('data-start'), b = length('data-tip');
    const pxPerUnit = svg.getScreenCTM()!.a;
    const displayed = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!) * pxPerUnit;
    return Math.abs(displayed - Number(svg.getAttribute('data-px')));
  })).toBeLessThan(0.2);
  const one = await px(page, 'aA');
  await page.getByTestId('vel-slider').fill('200');
  expect(await px(page, 'aA')).toBeCloseTo(one, 1); // the pin's acceleration never changes in size
  await expect(page.getByTestId('vel-observation')).toHaveText("The pin's speed never changes, but its direction does. Its acceleration points to the centre: 3.00 m/s².");
  await page.getByTestId('k05-twice').click();
  await expect(page.getByTestId('k05-twice')).toHaveText('Normal speed');
  await expect(page.getByTestId('vel-badge')).toHaveText('Stopped view at a steady 20 rad/s');
  expect(await px(page, 'aA')).toBeCloseTo(one * 4, 1);
  await expect(page.getByTestId('vel-observation')).toHaveText("The pin's speed never changes, but its direction does. Its acceleration points to the centre: 3.00 m/s². At twice the speed it is four times as large: 12.0 m/s².");
  await page.getByText('More', { exact: true }).click();
  await expect(page.getByTestId('vel-aA')).toHaveText('12.0 m/s²'); await expect(page.getByTestId('vel-vA')).toHaveText('0.60 m/s');
  await page.getByTestId('k05-twice').click();
  await expect(page.getByTestId('vel-aA')).toHaveText('3.00 m/s²');
});

test('K05 dragging the crank pin turns the crank, and Play runs in slow motion 1/5', async ({ page }) => {
  if (mode !== 'preview') return;
  const hit = page.getByTestId('vel-hit'), box = (await hit.boundingBox())!;
  const o = await page.getByTestId('vel-stage').evaluate((svg: SVGSVGElement) => { const m = svg.getScreenCTM()!; const p = new DOMPoint(0, 0).matrixTransform(m); return [p.x, p.y]; });
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  const r = Math.hypot(box.x + box.width / 2 - o[0]!, box.y + box.height / 2 - o[1]!);
  await page.mouse.move(o[0]! + r, o[1]!, { steps: 6 }); // straight right of the crank shaft: 0 degrees
  await page.mouse.up();
  // The angle is drawn in the frame after the last move (React renders pointer moves in a later task), so wait for it: one read at once is too early in WebKit.
  await expect.poll(async () => { const v = +(await page.getByTestId('vel-slider').inputValue()); return Math.min(v, 360 - v); }).toBeLessThanOrEqual(2);
  expect(box.width).toBeGreaterThanOrEqual(43);
  await page.getByTestId('vel-play').click();
  await expect(page.getByTestId('vel-badge')).toHaveText('Slow motion: 1/5 of real speed');
  await page.getByTestId('vel-play').click();
  await expect(page.getByTestId('vel-badge')).toHaveText('Stopped view at a steady 10 rad/s');
});

test('K05 activity 2: at the rocker end\'s stop the part toward the pivot is a zero ring and the part along the path is large; Show the sum draws a_B and says the figures', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-next').click();
  await expect(page.getByTestId('vel-instruction')).toHaveText('Turn the crank and watch the two parts at B.');
  await expect(page.getByTestId('vel-slider')).toHaveValue('48');
  await expect(page.locator('[data-rig] [data-link="rocker"]')).toHaveCount(1);
  await expect(arrow(page, 'aBn')).toHaveAttribute('data-shape', 'zero');
  await expect(arrow(page, 'aBt')).toHaveAttribute('data-shape', 'arrow');
  await expect(arrow(page, 'aB')).toHaveCount(0);
  await expect(page.getByTestId('vel-state')).toHaveText('The rocker end is still for this instant, and it is still accelerating: it is about to turn back.');
  await expect(page.getByTestId('vel-nopart')).toHaveText('There is no part toward the pivot, because the point is not moving.');
  await page.getByTestId('k05-sum').click();
  await expect(arrow(page, 'aB')).toHaveCount(1);
  await expect(page.getByTestId('vel-observation')).toHaveText('Where the rocker end stops, the part toward the pivot vanishes. The part along the path does not. It is 5.28 m/s² at one end of the swing and 1.52 m/s² at the other.');
  await page.getByText('More', { exact: true }).click();
  await expect(page.getByTestId('vel-aBt')).toHaveText('5.30 m/s²');
  await page.getByTestId('vel-slider').fill('90');
  await expect(arrow(page, 'aBn')).toHaveAttribute('data-shape', 'arrow');
  await expect(page.getByTestId('vel-aBn')).toHaveText('0.910 m/s²'); await expect(page.getByTestId('vel-aBt')).toHaveText('1.83 m/s²'); await expect(page.getByTestId('vel-aB')).toHaveText('2.05 m/s²');
  await expect(page.getByTestId('vel-alpha3')).toHaveText('+31.0 rad/s²'); await expect(page.getByTestId('vel-alpha4')).toHaveText('+26.2 rad/s²');
  await expect(page.getByTestId('vel-nopart')).toHaveCount(0);
});

test('K05 Next from activity 2 leads to the build, whose first caption comes from the model', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('vel-next').click(); await page.getByTestId('vel-next').click();
  await expect(page.getByTestId('build-caption')).toHaveText("Draw the pin's acceleration, starting at o. Its length is 3.00 m/s². Choose its link and way.");
});

test('K05 opens the full concepts lesson', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.goto('/Theory-of-machines/#/lab/K05/concepts');
  await expect(page.locator('[data-concept]')).toHaveCount(7);
});

test('K05 nothing drawn on the stage is clipped at the narrowest width (320 px), and there is no horizontal scroll', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const step of [1, 2]) {
    if (step === 2) { await page.getByTestId('k05-twice').click(); await page.getByTestId('vel-next').click(); await page.getByTestId('k05-sum').click(); await page.getByTestId('vel-slider').fill('150'); }
    const w = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
    expect(w.doc).toBeLessThanOrEqual(w.win);
    const bad = await page.getByTestId('vel-stage').evaluate((svg: SVGSVGElement) => { const r = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const b = t.getBoundingClientRect(); return b.width > 0 && (b.left < r.left - 1 || b.right > r.right + 1 || b.top < r.top - 1 || b.bottom > r.bottom + 1); }).map((t) => t.textContent); });
    expect(bad).toEqual([]);
  }
});
