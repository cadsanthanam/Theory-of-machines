import { test, expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// D02 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D02-turning-moment-energy/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/D02/experiment'); await expect(page.getByTestId('d02-experiment')).toBeVisible(); };
const angle = async (page: Page) => Number(await page.getByTestId('d02-experiment').getAttribute('data-angle'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const readout = (page: Page, i: number) => page.getByTestId('d02-readouts').locator('dd').nth(i);
const typed = (page: Page, id: string) => page.getByTestId(id).locator('input[type=text]');
const more = (page: Page) => page.locator('.d02-more > summary').click();
const guess = (page: Page, text: string) => page.locator('.d02-task .gear-option', { hasText: text }).click();
/** The words of a drawing that leave it, wherever the drawing stands. */
const leaving = (page: Page) => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }));
/** The body cells of the value tables whose one word stands on more than one line, such as a number broken between its digits. */
const brokenCells = (page: Page) => page.locator('.d02-lesson .plot-table tbody :is(th,td)').evaluateAll((all) => all.filter((c) => {
  const text = c.textContent!.trim(), r = document.createRange();
  r.selectNodeContents(c);
  return text !== '' && !text.includes(' ') && new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size > 1;
}).map((c) => c.textContent));
/** Where a tick of the angle axis stands across the page, in each of the two plots of the pair. */
const tickX = async (page: Page, id: string, text: string) => (await page.getByTestId(id).locator('svg text', { hasText: new RegExp(`^${text}$`) }).first().boundingBox())!.x;

test('D02 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/D02/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'd02-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'd02-experiment')).toHaveCount(0);
});

test('D02 entry: paused at 0° with the torque curve drawn and the stored energy hidden until a guess', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  expect(await angle(page)).toBe(0);
  await expect(readout(page, 1)).toHaveText('1000 N·m');
  await expect(page.getByTestId('d02-cursor').locator('dd')).toHaveText(['0°', '850.0 N·m', '1000 N·m']);
  await expect(page.getByTestId('d02-play')).toHaveText('Play');
  await expect(page.getByTestId('d02-says')).toHaveText('');
  await expect(page.getByTestId('d02-energy')).toHaveCount(0);
  await expect(page.getByTestId('d02-torque').getByRole('img')).toHaveAccessibleName(/torque/i);
  await guess(page, 'At 90°');
  await expect(page.getByTestId('d02-energy')).toBeVisible();
  expect(errors).toEqual([]);
});

test('D02 activity 1 by keyboard: the cursor moves degree by degree, the two plots share one angle axis, and Play runs one turn', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await guess(page, 'At about 81°');
  const slider = page.getByRole('slider', { name: /Crank angle/ });
  await slider.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
  expect(await angle(page)).toBe(3);
  await typed(page, 'd02-thetaDeg').fill('45');
  await expect(page.getByTestId('d02-cursor').locator('dd')).toHaveText(['45°', '1550 N·m', '1000 N·m', '+200.0 J']);
  await expect(page.getByTestId('d02-says')).not.toHaveText('');
  for (const text of ['0', '180', '360']) expect(Math.abs((await tickX(page, 'd02-torque', text)) - (await tickX(page, 'd02-energy', text))), text).toBeLessThanOrEqual(1);
  await page.getByTestId('d02-play').click();
  await expect(page.getByTestId('d02-play')).toHaveText('Play', { timeout: 9000 });
  expect(await angle(page)).toBe(360);
});

test('D02 Play moves the cursor and Pause holds it', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByTestId('d02-play').click();
  await expect.poll(() => angle(page)).toBeGreaterThan(20);
  await page.getByTestId('d02-play').click();
  await expect(page.getByTestId('d02-play')).toHaveText('Play');
  const held = await angle(page);
  await page.waitForTimeout(300);
  expect(await angle(page)).toBe(held);
  await expect(page.getByTestId('d02-torque').locator('[data-cursor]')).toHaveAttribute('data-cursor', String(held));
});

test('D02 activity 2: one term grows the swing, and a kept run stays for comparison', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await page.getByTestId('d02-keep').click();
  await typed(page, 'd02-sin2Nm').fill('600');
  await expect(readout(page, 0)).toHaveText('6283 J');
  await expect(page.getByTestId('d02-compare')).toContainText('400 N·m → 600 N·m');
  await expect(page.getByTestId('d02-energy').locator('[data-series]')).toHaveCount(2);
  await typed(page, 'd02-sin2Nm').fill('700');
  await expect(page.getByTestId('d02-invalid')).toContainText('still show the previous values');
  await page.getByTestId('d02-reset').click();
  await expect(page.getByTestId('d02-invalid')).toHaveCount(0);
  await expect(page.getByTestId('d02-compare')).toHaveCount(0);
});

test('D02 activity 3: the areas one at a time, then Explore with a load the engine never reaches', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  for (let i = 1; i <= 6; i++) { await page.getByTestId('d02-add').click(); await expect(readout(page, 0)).toHaveText(`${i} of 6`); }
  await expect(page.getByTestId('d02-ledger').locator('[data-area]')).toHaveCount(6);
  await expect(page.getByTestId('d02-says')).toContainText('J');
  await more(page);
  await expect(page.locator('.d02-more [data-figure=engine] [data-piston]')).toHaveCount(1);
  await page.locator('.d02-then .gear-option', { hasText: 'No, it cannot' }).click();
  await page.getByTestId('d02-to-explore').click();
  await expect(page.getByTestId('d02-instruction')).toContainText('set the load to 1600 N·m');
  await expect(page.getByRole('radio', { name: 'No, it cannot' })).toBeChecked();
  await typed(page, 'd02-loadNm').fill('1600');
  await expect(page.getByTestId('d02-state')).toContainText('The load takes more work per cycle');
  await expect(page.getByTestId('d02-energy')).toContainText('where the turn ends');
  await page.getByRole('link', { name: 'Next: solved problems' }).click();
  await expect(page.getByTestId('gear-solve')).toBeVisible();
});

test('D02 Explore: the straight lines and the engine rig', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 4);
  await page.locator('.gear-option', { hasText: 'A curve of straight lines' }).click();
  await expect(page.getByTestId('d02-sin2Nm')).toHaveCount(0);
  await page.locator('.gear-option', { hasText: 'The engine rig, driven on both strokes' }).click();
  await typed(page, 'd02-thetaDeg').fill('90');
  await expect(page.getByTestId('d02-engine')).toHaveAttribute('data-crank-angle', '90');
});

test('D02 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    for (const n of [1, 2, 3, 4]) {
      await page.setViewportSize({ width, height: 720 });
      await page.goto('about:blank'); // a fresh page for each case: the same address alone would keep the state of the last one
      await open(page);
      await activity(page, n);
      if (n === 1) await guess(page, 'At 90°');
      if (n === 2) { await page.getByTestId('d02-keep').click(); await typed(page, 'd02-sin2Nm').fill('600'); }
      if (n === 3) for (let i = 0; i < 6; i++) await page.getByTestId('d02-add').click();
      if (n === 4) await page.locator('.gear-option', { hasText: 'The engine rig, driven on both strokes' }).click();
      await more(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${n} at ${width}`).toBeLessThanOrEqual(0);
      expect(await brokenCells(page), `${n} at ${width}`).toEqual([]);
      // The instruction with its guess stands above the plots.
      const top = async (part: string) => (await page.locator(part).boundingBox())!.y;
      expect(await top('.d02-task'), `${n} at ${width}`).toBeLessThan(await top('.d02-plots'));
      // A drawing that is not dragged lets a finger scroll the page.
      for (const drawing of await page.locator('.d02-lesson .vel-stage').all()) expect(await drawing.evaluate((e) => getComputedStyle(e).touchAction)).toBe('auto');
      await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      const small = await page.getByTestId('d02-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    }
  }
});

test('D02 on a phone: each control stands next to what it changes, and Play next to the plots', async ({ page }) => {
  if (mode !== 'preview') return;
  const box = async (locator: Locator) => (await locator.boundingBox())!;
  const bottom = async (locator: Locator) => { const b = await box(locator); return b.y + b.height; };
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('about:blank');
    await open(page);
    const play = page.getByTestId('d02-play'), readouts = page.getByTestId('d02-readouts');
    await guess(page, 'At 90°');
    // Under the stored-energy plot stand its note, the crank angle and Play, with nothing long between them.
    expect((await box(page.getByTestId('d02-thetaDeg'))).y - (await bottom(page.getByTestId('d02-energy'))), `cursor at ${width}`).toBeLessThan(100);
    expect((await box(play)).y - (await bottom(page.getByTestId('d02-thetaDeg'))), `Play at ${width}`).toBeLessThan(30);
    expect(await bottom(play), `Play above the readouts at ${width}`).toBeLessThan((await box(readouts)).y);
    await activity(page, 2);
    expect((await box(page.getByTestId('d02-keep'))).y - (await bottom(page.getByTestId('d02-cos4Nm'))), `Compare at ${width}`).toBeLessThan(90);
    await activity(page, 4);
    await page.locator('.gear-option', { hasText: 'The engine rig, driven on both strokes' }).click();
    expect((await box(page.getByTestId('d02-engine'))).y - (await bottom(page.getByTestId('d02-thetaDeg'))), `engine at ${width}`).toBeLessThan(140);
    expect(await bottom(page.getByTestId('d02-engine')), `engine before the other controls at ${width}`).toBeLessThan((await box(page.getByTestId('d02-loadNm'))).y);
  }
  // From the two-column width the buttons stand below the readouts, as before.
  await page.setViewportSize({ width: 1200, height: 800 });
  // The lesson swaps its phone layout for the two-column one here: a box read in between is missing, so the whole reading is repeated until it holds.
  await expect(async () => expect((await box(page.getByTestId('d02-play'))).y - (await bottom(page.getByTestId('d02-readouts')))).toBeGreaterThan(0)).toPass({ timeout: 10_000 });
});

test('D02 the engine on the narrowest screen: the name of each pin stays inside the drawing right round the turn', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 720 });
  await open(page);
  await activity(page, 4);
  await page.locator('.gear-option', { hasText: 'The engine rig, driven on both strokes' }).click();
  for (const deg of [60, 90, 120, 240, 270, 300]) {
    await typed(page, 'd02-thetaDeg').fill(String(deg));
    await expect(page.getByTestId('d02-engine')).toHaveAttribute('data-crank-angle', String(deg));
    await expect.poll(() => leaving(page), { message: `at ${deg}°` }).toEqual([]);
  }
});

test('D02 Explore with a load far from the mean: the long numbers of the axes stay inside the plots', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 720 });
  await open(page);
  await activity(page, 4);
  await typed(page, 'd02-meanNm').fill('200');
  await typed(page, 'd02-loadNm').fill('2000');
  await expect(page.getByTestId('d02-energy')).toContainText('where the turn ends');
  await expect.poll(() => leaving(page)).toEqual([]);
});

test('D02 with reduced motion: nothing moves by itself, and the learner moves the cursor', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.waitForTimeout(300);
  expect(await angle(page)).toBe(0);
  await typed(page, 'd02-thetaDeg').fill('45');
  expect(await angle(page)).toBe(45);
});
