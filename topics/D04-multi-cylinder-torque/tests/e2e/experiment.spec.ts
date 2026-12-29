import { test, expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// D04 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D04-multi-cylinder-torque/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/D04/experiment'); await expect(page.getByTestId('d04-experiment')).toBeVisible(); };
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const readout = (page: Page, i: number) => page.getByTestId('d04-readouts').locator('dd').nth(i);
const more = (page: Page) => page.locator('.d04-more > summary').click();
const cursor = (page: Page) => page.getByRole('slider', { name: /Crank angle of the cursor/ });
const radio = (page: Page, name: string) => page.getByRole('radio', { name, exact: true });

/** Drags a slider with the mouse, to the right and then back: both drags must move it. The box is read again each time, as the page may shift. */
async function dragTwice(page: Page, slider: Locator) {
  for (const [from, to] of [[0.2, 0.7], [0.7, 0.35]] as const) {
    await slider.scrollIntoViewIfNeeded();
    const box = (await slider.boundingBox())!, y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width * from, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * to, y, { steps: 8 });
    await page.mouse.up();
    await expect.poll(() => slider.evaluate((e: HTMLInputElement) => (Number(e.value) - Number(e.min)) / (Number(e.max) - Number(e.min))).then((share) => Math.abs(share - to)), `dragged to ${to}`).toBeLessThan(0.08);
  }
}

test('D04 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/D04/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'd04-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'd04-experiment')).toHaveCount(0);
});

test('D04 entry: one cylinder, its two plots, nothing said and no errors', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(readout(page, 2)).toHaveText('870.9 J');
  await expect(page.getByTestId('d04-torque').locator('[data-series]')).toHaveCount(1);
  await expect(page.getByTestId('d04-energy').locator('[data-series]')).toHaveCount(1);
  await expect(page.getByTestId('d04-says')).toHaveText('');
  expect(errors).toEqual([]);
});

test('D04 activity 1 by keyboard: a second cylinder, the sum heavier than its parts, and Play', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await radio(page, '1').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('d04-says')).toContainText('2.563 times as much.');
  await expect(page.getByTestId('d04-torque').locator('[data-series]')).toHaveCount(3);
  const width = (name: string) => page.getByTestId('d04-torque').locator(`[data-series^="${name}"] path`).evaluate((p) => getComputedStyle(p).strokeWidth);
  expect(await width('Sum')).toBe('4px');
  expect(await width('Cylinder 1,')).toBe('1.5px');
  await cursor(page).focus();
  await page.keyboard.press('ArrowRight');
  await expect(cursor(page)).toHaveAttribute('aria-valuetext', /^At 1°: /);
  await page.getByTestId('d04-play').click();
  await expect(page.getByTestId('d04-play')).toHaveText('Play', { timeout: 12000 });
  await expect(page.getByTestId('d04-experiment')).toHaveAttribute('data-angle', '720');
});

test('D04 activity 2: three, four and six cylinders, then the curve on 360°', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  for (const n of ['3', '4', '6']) await radio(page, n).check();
  await expect(page.getByTestId('d04-says')).toContainText('6.075, 18.58 and 69.21 times smaller.');
  await expect(page.getByTestId('d04-torque').locator('[data-series]')).toHaveCount(7);
  await more(page);
  await page.getByText('1000 + 400 sin 2θ − 150 cos 4θ, 360° cycle').click();
  await radio(page, '3').check();
  await expect(readout(page, 5)).toHaveText('Not defined: the combined torque does not fluctuate.');
});

test('D04 activity 3: bunched working strokes, a delay outside the cycle, and the next link', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await radio(page, '180° after the first').check();
  await expect(page.getByTestId('d04-says')).toContainText('The swing is now 1119 J');
  await expect(page.getByTestId('d04-energy').locator('[data-series]')).toHaveCount(2);
  await more(page);
  const delay = page.getByTestId('d04-delay').locator('input[type=text]');
  await delay.fill('720');
  await expect(page.getByTestId('d04-invalid')).toContainText('A firing delay must lie from 0 up to');
  await delay.fill('0');
  await expect(page.getByTestId('d04-invalid')).toHaveCount(0);
  await expect(readout(page, 2)).toHaveText('1742 J');
  await page.getByRole('link', { name: 'Next: solved problems' }).click();
  await expect(page.getByTestId('gear-solve')).toBeVisible();
});

test('D04 Explore: the engine rig, a delay for every cylinder and a kept run', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await page.getByRole('button', { name: 'Explore', exact: true }).click();
  await page.getByRole('combobox', { name: 'Curve of each cylinder' }).selectOption('rig');
  await expect(readout(page, 2)).toHaveText('28.15 J');
  await page.getByTestId('d04-keep').click();
  await page.getByRole('combobox', { name: 'Cylinders on the shaft' }).selectOption('2');
  await page.getByRole('combobox', { name: 'How they fire' }).selectOption('delays');
  await page.getByTestId('d04-x-delay-1').locator('input[type=text]').fill('90');
  await expect(readout(page, 2)).toHaveText('18.03 J');
  await expect(page.getByTestId('d04-says')).toContainText('The kept run swings by 28.15 J and this one by 18.03 J.');
  await expect(page.getByTestId('d04-energy').locator('[data-series]')).toHaveCount(2);
  await page.getByRole('combobox', { name: 'How they fire' }).selectOption('order');
  await page.getByTestId('d04-order').fill('2-2');
  await expect(page.getByTestId('d04-shaft-invalid')).toContainText('The firing order must name every cylinder once.');
  expect(errors).toEqual([]);
});

test('D04 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    for (const n of [1, 2, 3, 4]) {
      await page.setViewportSize({ width, height: 720 });
      await page.goto('about:blank'); // a fresh page for each case: the same address alone would keep the state of the last one
      await open(page);
      await activity(page, n); // the fourth button is Explore
      if (n === 4) { await page.getByRole('combobox', { name: 'Cylinders on the shaft' }).selectOption('6'); await page.getByRole('combobox', { name: 'How they fire' }).selectOption('delays'); await page.getByTestId('d04-keep').click(); }
      if (n === 1) await radio(page, '2').check();
      if (n === 2) await radio(page, '6').check();
      if (n === 3) await radio(page, '180° after the first').check();
      await more(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      const small = await page.getByTestId('d04-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    }
  }
});

test('D04 the crank cursor and a delay slider follow a second drag as they did the first', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await dragTwice(page, cursor(page));
  await page.getByRole('button', { name: 'Explore', exact: true }).click();
  await page.getByRole('combobox', { name: 'How they fire' }).selectOption('delays');
  await dragTwice(page, page.getByTestId('d04-x-delay-0').locator('input[type=range]'));
});
