import { test, expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// D06 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D06-intermittent-machines/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/D06/experiment'); await expect(page.getByTestId('d06-experiment')).toBeVisible(); };
const time = async (page: Page) => Number(await page.getByTestId('d06-experiment').getAttribute('data-time'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const row = (page: Page, id: string, key: string) => page.getByTestId(id).locator(`[data-row=${key}] dd`);
const typed = (page: Page, id: string) => page.getByTestId(id).locator('input[type=text]');
const more = (page: Page) => page.locator('.d06-more > summary').click();
const guess = (page: Page, text: string) => page.locator('.d06-task .gear-option', { hasText: new RegExp(`^${text}`) }).click();
const step = (page: Page, id: string, name: string) => page.getByTestId(id).getByRole('button', { name, exact: true }).click();
/** Where a tick of the angle axis stands across the page, in each of the two plots of the pair. */
const tickX = async (page: Page, id: string, text: string) => (await page.getByTestId(id).locator('svg text[data-tick=x]', { hasText: new RegExp(`^${text}$`) }).first().boundingBox())!.x;
/** The corners of the punch torque as drawn. */
const punchPath = (page: Page) => page.getByTestId('d06-torque').locator('[data-series="Punch torque"] path').getAttribute('d');

test('D06 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/D06/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'd06-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'd06-experiment')).toHaveCount(0);
});

test('D06 entry: paused at 0 s, the pulse with upright edges over nine turns, and who gives the energy hidden until a guess', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  expect(await time(page)).toBe(0);
  await expect(row(page, 'd06-readouts', 'energy')).toHaveText('1357 J');
  await expect(row(page, 'd06-readouts', 'power')).toHaveText('678.6 W');
  await expect(row(page, 'd06-readouts', 'share')).toHaveText('hidden until you guess or try it');
  await expect(row(page, 'd06-readouts', 'before')).toHaveText('283.5 rev/min 29.68 rad/s');
  await expect(row(page, 'd06-readouts', 'after')).toHaveText('256.5 rev/min 26.86 rad/s');
  await expect(page.getByTestId('d06-play')).toHaveText('Play');
  await expect(page.getByTestId('d06-says')).toHaveText('');
  await expect(page.getByTestId('d06-energy')).toHaveCount(0);
  const points = [...(await punchPath(page))!.matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  expect(points).toHaveLength(5);
  expect([points[1]![0], points[3]![0], points[1]![1]]).toEqual([points[0]![0], points[2]![0], points[2]![1]]);
  await expect(page.getByTestId('d06-torque').getByRole('img')).toHaveAccessibleName(/flat pulse of 400\.0 N·m over the first 194\.4° of 3240°/);
  await guess(page, 'Very little');
  await expect(page.getByTestId('d06-energy')).toBeVisible();
  await expect(row(page, 'd06-readouts', 'share')).toHaveText('1276 J');
  for (const text of ['0', '1440', '2880']) expect(Math.abs((await tickX(page, 'd06-torque', text)) - (await tickX(page, 'd06-energy', text))), text).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
});

test('D06 activity 1 without a guess: Play runs the punch, and then what it shows is told', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await expect(row(page, 'd06-readouts', 'share')).toHaveText('hidden until you guess or try it');
  await page.getByTestId('d06-play').click();
  await expect(page.getByTestId('d06-says')).toContainText('81.43 J');
  await expect(row(page, 'd06-readouts', 'share')).toHaveText('1276 J');
});

test('D06 on a phone: the guess stands above the plots, and a finger on the press scrolls the page', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 375, height: 700 });
  await open(page);
  const top = async (selector: string) => (await page.locator(selector).first().boundingBox())!.y;
  expect(await top('.d06-task .gear-option')).toBeLessThan(await top('[data-testid=d06-torque]'));
  expect(await page.getByTestId('d06-press').evaluate((e) => getComputedStyle(e).touchAction)).toBe('auto');
});

test('D06 activity 1 by keyboard: the cursor moves by hundredths of a second, through the punch and the nine turns', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await guess(page, 'Very little');
  const slider = page.getByRole('slider', { name: 'Time in the cycle slider' });
  await slider.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
  expect(await time(page)).toBeCloseTo(0.03, 6);
  await expect(page.getByTestId('d06-says')).toContainText('81.43 J');
  await expect(row(page, 'd06-cursor', 'turn')).toHaveText('1 of 9');
  await expect(row(page, 'd06-cursor', 'torque')).toHaveText('400.0 N·m');
  await expect(page.getByTestId('d06-press')).toHaveAttribute('data-punching', 'true');
  await page.getByTestId('d06-to-end').click();
  expect(await time(page)).toBeCloseTo(0.12, 4);
  await expect(row(page, 'd06-cursor', 'angle')).toHaveText('194.4 °');
  await expect(row(page, 'd06-cursor', 'energy')).toHaveText('−1276 J');
  await slider.focus();
  await page.keyboard.press('End');
  expect(await time(page)).toBe(2);
  await expect(row(page, 'd06-cursor', 'turn')).toHaveText('9 of 9');
  await expect(row(page, 'd06-cursor', 'angle')).toHaveText('3240.0 °');
});

test('D06 activity 2: a thicker plate, the kept run beside it, and the changed input named', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await guess(page, 'More than twice as much');
  await page.getByTestId('d06-keep').click();
  await step(page, 'd06-thickness-steps', '16');
  await expect(row(page, 'd06-readouts', 'energy')).toHaveText('2413 J');
  await expect(page.getByTestId('d06-says')).toContainText('603.2, 1357, 2413 and 3770 J');
  await expect(page.getByTestId('d06-compare')).toContainText('Plate thickness: 12 mm → 16 mm.');
  await expect(page.getByTestId('d06-speed').locator('[data-series]')).toHaveCount(2);
  await expect(page.getByTestId('d06-energy').locator('[data-series]')).toHaveCount(2);
});

test('D06 activity 3: a lighter flywheel, the stall in More, then Explore and the solved problems', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await step(page, 'd06-inertia-steps', '1');
  await more(page);
  await expect(page.getByTestId('d06-wait')).toBeVisible();
  await expect(page.getByTestId('d06-stall')).toHaveCount(0);
  await more(page);
  await guess(page, 'Less than 1');
  await expect(row(page, 'd06-readouts', 'highest')).toHaveText('485.4 rev/min 50.83 rad/s');
  await expect(row(page, 'd06-readouts', 'lowest')).toHaveText('54.57 rev/min 5.714 rad/s');
  await expect(page.getByTestId('d06-says')).toContainText('0.7979');
  await more(page);
  await expect(page.getByTestId('d06-stall')).toContainText('stops here');
  await expect(page.getByTestId('d06-further')).toContainText('145.8°');
  await page.getByTestId('d06-next').click();
  await typed(page, 'd06-motorW').fill('500');
  await expect(page.getByTestId('d06-state')).toContainText('The motor gives less energy per cycle');
  await expect(page.getByTestId('d06-stale')).toBeVisible();
  await more(page);
  await expect(page.getByTestId('d06-slowdown')).toContainText('punches 17 holes');
  await typed(page, 'd06-motorW').fill('1000');
  await expect(page.getByTestId('d06-state')).toContainText('power to spare');
  await expect(page.getByTestId('d06-stale')).toHaveCount(0);
  await expect(row(page, 'd06-readouts', 'before')).toHaveText('283.1 rev/min 29.64 rad/s');
  await page.getByRole('link', { name: 'Next: solved problems' }).click();
  await expect(page.getByTestId('gear-solve')).toBeVisible();
});

test('D06 Play runs one cycle slowly and ends at it, and Pause holds it', async ({ page }) => {
  if (mode !== 'preview') return;
  test.setTimeout(45000);
  await open(page);
  await expect(page.getByTestId('d06-badge')).toHaveText('Slowed: one cycle in 8 s');
  await page.getByTestId('d06-play').click();
  await expect.poll(() => time(page)).toBeGreaterThan(0.2);
  await page.getByTestId('d06-play').click();
  await expect(page.getByTestId('d06-play')).toHaveText('Play');
  const held = await time(page);
  await page.waitForTimeout(300);
  expect(await time(page)).toBe(held);
  await expect(page.getByTestId('d06-speed').locator('[data-cursor]')).toHaveCount(1);
  await page.getByTestId('d06-play').click();
  await expect(page.getByTestId('d06-play')).toHaveText('Play', { timeout: 15000 });
  expect(await time(page)).toBe(2);
});

test('D06 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  test.setTimeout(90000);
  for (const width of [320, 390]) {
    for (const n of [1, 2, 3, 4]) {
      await page.setViewportSize({ width, height: 720 });
      await page.goto('about:blank'); // a fresh page for each case: the same address alone would keep the state of the last one
      await open(page);
      await activity(page, n);
      if (n === 1) { await guess(page, 'Very little'); await page.getByTestId('d06-to-end').click(); }
      if (n === 2) { await guess(page, 'Twice as much'); await page.getByTestId('d06-keep').click(); await step(page, 'd06-thickness-steps', '20'); }
      if (n === 3) { await guess(page, 'Less than 1'); await step(page, 'd06-inertia-steps', '1'); }
      if (n === 4) await typed(page, 'd06-motorW').fill('500');
      await more(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${n} at ${width}`).toBeLessThanOrEqual(0);
      await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      const small = await page.getByTestId('d06-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5 || e.getBoundingClientRect().width < 43.5).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    }
  }
});

test('D06 on a phone: each control stands next to what it changes, and Play next to the press it moves', async ({ page }) => {
  if (mode !== 'preview') return;
  // Two widths, four loads of the page each: more than the 30 s default on a loaded machine.
  test.setTimeout(60000);
  const box = async (locator: Locator) => (await locator.boundingBox())!;
  const bottom = async (locator: Locator) => { const b = await box(locator); return b.y + b.height; };
  const gap = async (upper: Locator, lower: Locator) => (await box(lower)).y - (await bottom(upper));
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('about:blank');
    await open(page);
    const play = page.getByTestId('d06-play'), press = page.getByTestId('d06-press'), bars = page.getByTestId('d06-bars');
    // Play under the buttons of the time, the press under Play, and only then the bars and the values.
    expect(await gap(page.getByTestId('d06-to-end'), play), `Play at ${width}`).toBeLessThan(30);
    expect(await gap(play, press), `press at ${width}`).toBeLessThan(90);
    expect(await bottom(press), `press before the bars at ${width}`).toBeLessThan((await box(bars)).y);
    for (const [n, id] of [[2, 'd06-thicknessMm'], [3, 'd06-inertiaKgM2']] as const) {
      await activity(page, n);
      expect(await gap(page.getByTestId(id), play), `Play of activity ${n} at ${width}`).toBeLessThan(30);
      expect(await gap(page.getByTestId('d06-badge'), bars), `bars of activity ${n} at ${width}`).toBeLessThan(30);
      expect(await bottom(bars), `bars before the press at ${width}`).toBeLessThan((await box(press)).y);
    }
    await activity(page, 4);
    // Under the speed plot stand its notes and the inertia, then the time, Play and the press; the other controls of the case follow.
    expect(await gap(page.getByTestId('d06-speed'), page.getByTestId('d06-inertiaKgM2')), `inertia at ${width}`).toBeLessThan(150);
    expect(await gap(play, press), `press in Explore at ${width}`).toBeLessThan(120); // Compare and the badge wrap in between
    expect(await bottom(press), `press before the case at ${width}`).toBeLessThan((await box(page.getByTestId('d06-thicknessMm'))).y);
    await typed(page, 'd06-motorW').fill('500');
    expect(await gap(page.getByTestId('d06-motor-balanced'), page.getByTestId('d06-stale')), `what is said of the case at ${width}`).toBeLessThan(30);
  }
  // From the two-column width the press stands beside the plots and Play below the readouts, as before.
  await page.setViewportSize({ width: 1200, height: 800 });
  // The lesson swaps its phone layout for the two-column one here: a box read in between is missing, so the whole reading is repeated until it holds.
  await expect(async () => expect(await gap(page.getByTestId('d06-readouts'), page.getByTestId('d06-play'))).toBeGreaterThan(0)).toPass({ timeout: 10_000 });
  const plot = await box(page.getByTestId('d06-speed')), beside = await box(page.getByTestId('d06-press'));
  expect(beside.x).toBeGreaterThan(plot.x + plot.width);
});

test('D06 Explore with a motor with power to spare: its line is told from the punch pulse, and long ticks stay inside', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 720 });
  await open(page);
  await activity(page, 4);
  const motorLine = page.getByTestId('d06-torque').locator('[data-series="Motor torque"] path'), width = () => motorLine.evaluate((e) => parseFloat(getComputedStyle(e).strokeWidth));
  expect(await width()).toBe(2.5);
  await typed(page, 'd06-motorW').fill('1000');
  await expect(page.getByTestId('d06-motor-note')).toContainText('Dashed, the motor: 35.37 N·m up to 2199°');
  await typed(page, 'd06-thicknessMm').fill('4');
  await typed(page, 'd06-holesPerMinute').fill('10');
  await typed(page, 'd06-motorW').fill('3000');
  await expect(page.getByTestId('d06-motor-note')).toContainText('lies on the solid punch line');
  expect(await width()).toBe(7);
  // The largest hole the controls take gives the longest numbers of the three plots.
  await typed(page, 'd06-motorW').fill('');
  await typed(page, 'd06-holesPerMinute').fill('60');
  await typed(page, 'd06-thicknessMm').fill('20');
  await typed(page, 'd06-holeMm').fill('30');
  await typed(page, 'd06-strengthMPa').fill('400');
  await typed(page, 'd06-inertiaKgM2').fill('40');
  await expect(page.getByTestId('d06-energy').locator('svg text[data-tick=y]').first()).toBeVisible();
  await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('D06 with reduced motion: nothing moves by itself, and the learner moves the cursor', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.waitForTimeout(300);
  expect(await time(page)).toBe(0);
  await typed(page, 'd06-timeS').fill('1.5');
  expect(await time(page)).toBe(1.5);
});
