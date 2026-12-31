import { test, expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// D01 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D01-slider-crank-forces-torque/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/D01/experiment'); await expect(page.getByTestId('d01-engine')).toBeVisible(); };
const angle = async (page: Page) => Number(await page.getByTestId('d01-experiment').getAttribute('data-angle'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const readout = (page: Page, i: number) => page.getByTestId('d01-readouts').locator('dd').nth(i);
const typed = (page: Page, id: string) => page.getByTestId(id).locator('input[type=text]');
const more = (page: Page) => page.locator('.d01-more > summary').click();

test('D01 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/D01/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'd01-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'd01-experiment')).toHaveCount(0);
});

test('D01 entry: the engine rig at rest at the extended stop, paused, no torque and nothing said yet', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  expect(await angle(page)).toBe(0);
  await expect(readout(page, 0)).toHaveText('1200 N');
  await expect(readout(page, 3)).toHaveText('0 N·m');
  await expect(page.getByTestId('d01-engine')).toHaveAccessibleName(/crank at 0° from the extended stop.*Gas load on piston 1200 N, toward the shaft/);
  await expect(page.getByTestId('d01-play')).toHaveText('Play');
  await expect(page.getByTestId('d01-says')).toHaveText('');
  await expect(page.getByTestId('d01-state')).toContainText('cannot turn the shaft');
  expect(errors).toEqual([]);
});

test('D01 activity 1 by keyboard: the crank turns degree by degree to 90°, and Play goes on to the folded stop', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const slider = page.getByRole('slider', { name: /Crank angle from the extended stop/ });
  await slider.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
  expect(await angle(page)).toBe(3);
  await typed(page, 'd01-thetaDeg').fill('90');
  await expect(readout(page, 3)).toHaveText('48.00 N·m');
  // The first guess is still open: nothing says where the torque is largest until the crank reaches the folded stop.
  await expect(page.getByTestId('d01-says')).toHaveText('');
  await more(page);
  await expect(page.getByTestId('d01-wait')).toBeVisible();
  await expect(page.getByTestId('d01-arm')).toHaveCount(0);
  await page.getByTestId('d01-play').click();
  await expect(page.getByTestId('d01-play')).toHaveText('Play', { timeout: 6000 });
  expect(await angle(page)).toBe(180);
  await expect(readout(page, 3)).toHaveText('0 N·m');
  await expect(page.getByTestId('d01-says')).toContainText('It is largest near 75°, 49.93 N·m, not at 90°');
  await expect(page.getByTestId('d01-arm')).toBeVisible();
  expect(await page.getByTestId('d01-engine').evaluate((e) => getComputedStyle(e).touchAction)).toBe('auto');
});

test('D01 Play turns the crank and Pause holds it', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await page.getByTestId('d01-play').click();
  await expect.poll(() => angle(page)).toBeGreaterThan(20);
  await page.getByTestId('d01-play').click();
  await expect(page.getByTestId('d01-play')).toHaveText('Play');
  const held = await angle(page);
  await page.waitForTimeout(300);
  expect(await angle(page)).toBe(held);
  await expect(page.getByTestId('d01-torque').locator('[data-cursor]')).toHaveAttribute('data-cursor', String(held));
});

test('D01 activity 2: the speed in steps at the extended stop, then the reversal speed', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await expect(readout(page, 0)).toHaveText('1200 N');
  await page.getByRole('group', { name: 'Crank speed in steps' }).getByText('100 rad/s', { exact: true }).click();
  await expect(readout(page, 0)).toHaveText('788.6 N');
  await page.getByRole('group', { name: 'Crank speed in steps' }).getByText('200 rad/s').click();
  await expect(readout(page, 0)).toHaveText('−445.7 N');
  await expect(page.getByTestId('d01-state')).toContainText('The rod is now being pulled');
  await expect(page.getByTestId('d01-compare')).toContainText('100 rad/s before, 200 rad/s now');
  await expect(page.getByTestId('d01-torque').locator('[data-series]')).toHaveCount(3);
  await expect(page.getByTestId('d01-says')).toContainText('It reverses at 170.8 rad/s (1631 rev/min).');
  await more(page);
  await page.getByTestId('d01-check-1').click();
  await expect(readout(page, 0)).toHaveText('0 N');
  await expect(page.getByTestId('d01-state')).toContainText('Nothing is left for the crank');
});

test('D01 activity 3: the upright engine, the short form, and every input with its limits', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await page.getByRole('group', { name: 'How the engine stands' }).getByText('Cylinder above the shaft').click();
  await expect(readout(page, 4)).toContainText('171.3 rad/s');
  const tall = (await page.getByTestId('d01-engine').boundingBox())!;
  expect(tall.height).toBeGreaterThan(tall.width);
  expect(tall.height).toBeLessThan(700);
  await page.getByTestId('d01-short').check();
  await expect(page.getByTestId('d01-torque').locator('[data-series]')).toHaveCount(3);
  await more(page);
  await typed(page, 'd01-rodMm').fill('40');
  await expect(page.getByTestId('d01-invalid')).toContainText('The rod must be longer than the crank');
  await expect(readout(page, 4)).toContainText('171.3 rad/s');
  await page.getByTestId('d01-reset').click();
  await expect(page.getByTestId('d01-invalid')).toHaveCount(0);
  await expect(readout(page, 4)).toContainText('170.8 rad/s');
  await page.getByRole('link', { name: 'Next: solved problems' }).click();
  await expect(page.getByTestId('gear-solve')).toBeVisible();
});

test('D01 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    for (const n of [1, 2, 3]) {
      await page.setViewportSize({ width, height: 720 });
      await page.goto('about:blank'); // a fresh page for each case: the same address alone would keep the state of the last one
      await open(page);
      await activity(page, n);
      await more(page);
      await typed(page, 'd01-thetaDeg').fill('75');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      const small = await page.getByTestId('d01-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    }
  }
});

test('D01 on a phone: what moves the drawing stands under it, in sight of it', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const [width, height] of [[390, 844], [320, 640]] as const) {
    await page.setViewportSize({ width, height });
    for (const [n, control] of [[1, null], [2, 'Crank speed in steps'], [3, 'How the engine stands']] as const) {
      await page.goto('about:blank');
      await open(page);
      await activity(page, n);
      const top = async (l: Locator) => (await l.boundingBox())!.y;
      const drawing = (await page.getByTestId('d01-engine').boundingBox())!, plot = await top(page.getByTestId('d01-torque'));
      // The first thing to work is under the drawing and within one screen of its top, so the two can be seen together.
      const first = control ? page.getByRole('group', { name: control }) : page.getByRole('slider', { name: /Crank angle/ });
      expect(await top(first)).toBeGreaterThanOrEqual(drawing.y + drawing.height);
      expect((await top(first)) - drawing.y).toBeLessThan(height - 100);
      expect(await top(page.getByTestId('d01-play'))).toBeLessThan(plot);
      expect(await top(page.getByTestId('d01-next'))).toBeGreaterThan(plot);
      // Play is within one screen of the top of a horizontal engine.
      if (n === 1) expect((await top(page.getByTestId('d01-play'))) - drawing.y).toBeLessThan(height - 100);
    }
  }
  await page.setViewportSize({ width: 1366, height: 768 });
  // The lesson swaps its phone layout for the two-column one here: a box read in between is missing, so the whole reading is repeated until it holds.
  await expect(async () => {
    await expect(page.getByTestId('d01-play')).toHaveCount(1);
    expect((await page.getByTestId('d01-play').boundingBox())!.y).toBeGreaterThan((await page.getByTestId('d01-torque').boundingBox())!.y);
  }).toPass({ timeout: 10_000 });
});

test('D01 with reduced motion: nothing turns by itself, and the learner moves the cursor', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.waitForTimeout(300);
  expect(await angle(page)).toBe(0);
  await typed(page, 'd01-thetaDeg').fill('45');
  expect(await angle(page)).toBe(45);
});
