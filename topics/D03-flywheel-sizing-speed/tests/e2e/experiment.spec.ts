import { test, expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// D03 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D03-flywheel-sizing-speed/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/D03/experiment'); await expect(page.getByTestId('d03-experiment')).toBeVisible(); };
const angle = async (page: Page) => Number(await page.getByTestId('d03-experiment').getAttribute('data-angle'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const readout = (page: Page, i: number) => page.getByTestId('d03-readouts').locator('dd').nth(i);
const typed = (page: Page, id: string) => page.getByTestId(id).locator('input[type=text]');
const more = (page: Page) => page.locator('.d03-more > summary').click();
const guess = (page: Page, text: string) => page.locator('.d03-task .gear-option', { hasText: text }).click();
const step = (page: Page, id: string, name: string) => page.getByTestId(id).getByRole('button', { name, exact: true }).click();
/** Table cells of one word, such as a number, that are printed over two lines. */
const brokenCells = (page: Page) => page.locator('.d03-lesson .plot-table tbody :is(th,td)').evaluateAll((all) => all.filter((c) => {
  const text = c.textContent!.trim(), r = document.createRange();
  r.selectNodeContents(c);
  return text !== '' && !text.includes(' ') && new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size > 1;
}).map((c) => c.textContent));
/** Where a tick of the angle axis stands across the page, in each of the two plots of the pair. */
const tickX = async (page: Page, id: string, text: string) => (await page.getByTestId(id).locator('svg text', { hasText: new RegExp(`^${text}$`) }).first().boundingBox())!.x;

test('D03 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/D03/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'd03-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'd03-experiment')).toHaveCount(0);
});

test('D03 entry: paused at 0° with the energy curve drawn and the speed plot hidden until a guess or a change of flywheel', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  expect(await angle(page)).toBe(0);
  await expect(page.getByTestId('d03-readouts').locator('dd')).toHaveText(['424.5 J', '0.02151', '303.2 rev/min', '296.8 rev/min']);
  await expect(page.getByTestId('d03-play')).toHaveText('Play');
  await expect(page.getByTestId('d03-says')).toHaveText('');
  await expect(page.getByTestId('d03-speed')).toHaveCount(0);
  await expect(page.getByTestId('d03-energy').getByRole('img')).toHaveAccessibleName(/stored energy/i);
  await more(page);
  await expect(page.locator('.d03-more .d03-sub')).toHaveCount(0);
  await step(page, 'd03-inertia-steps', '40');
  await expect(page.getByTestId('d03-speed')).toBeVisible();
  await expect(page.locator('.d03-more .d03-sub')).toHaveCount(1);
  await expect(page.getByTestId('d03-says')).toContainText('The swing of energy stays');
  expect(errors).toEqual([]);
});

test('D03 activity 1: a heavier flywheel, the two plots on one angle axis, and Play runs one cycle', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await guess(page, 'Neither changes');
  await step(page, 'd03-inertia-steps', '40');
  await expect(readout(page, 0)).toHaveText('424.5 J');
  await expect(readout(page, 1)).toHaveText('0.01075');
  await expect(page.getByTestId('d03-says')).toContainText('424.5 J');
  await page.getByTestId('d03-keep').click();
  await step(page, 'd03-inertia-steps', '10');
  await expect(page.getByTestId('d03-compare')).toContainText('40.00 kg·m² → 10.00 kg·m²');
  await expect(page.getByTestId('d03-speed').locator('[data-series]')).toHaveCount(2);
  for (const text of ['0', '180', '360']) expect(Math.abs((await tickX(page, 'd03-energy', text)) - (await tickX(page, 'd03-speed', text))), text).toBeLessThanOrEqual(1);
  await page.getByTestId('d03-play').click();
  await expect(page.getByTestId('d03-play')).toHaveText('Play', { timeout: 9000 });
  expect(await angle(page)).toBe(360);
});

test('D03 activity 2 by keyboard: the cursor degree by degree, the estimate with its gap, and the light flywheel', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await expect(page.getByTestId('d03-speed')).not.toContainText('fastest');
  await typed(page, 'd03-thetaDeg').fill('270');
  await expect(page.getByTestId('d03-speed')).toContainText('fastest');
  await page.getByTestId('d03-reset').click();
  await expect(page.getByTestId('d03-speed')).not.toContainText('fastest');
  await guess(page, 'Where the stored energy is highest');
  const slider = page.getByRole('slider', { name: /Crank angle/ });
  await slider.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
  expect(await angle(page)).toBe(3);
  await expect(page.getByTestId('d03-flywheel')).toHaveAttribute('data-crank-angle', '3');
  await expect(page.getByTestId('d03-says')).toContainText('81.12°');
  await page.getByTestId('d03-estimate').click();
  await expect(page.getByTestId('d03-gap')).toBeVisible();
  await expect(page.getByTestId('d03-gap-says')).toContainText('0.005');
  await step(page, 'd03-flywheels', 'Light');
  await expect(readout(page, 1)).toHaveText('0.4000');
  await expect(page.getByTestId('d03-gap-says')).toContainText('2.0 %');
});

test('D03 activity 3: lighter until the machine stops, then Explore and the solved problems', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await step(page, 'd03-inertia-steps', '8');
  await expect(page.getByTestId('d03-state')).toContainText('The machine stops.');
  await expect(page.getByTestId('d03-speed')).toContainText('stops here');
  await expect(page.getByTestId('d03-says')).toContainText('165.5°');
  await page.getByTestId('d03-play').click();
  await expect(page.getByTestId('d03-play')).toHaveText('Play', { timeout: 9000 });
  expect(await angle(page)).toBe(165);
  await page.getByTestId('d03-next').click();
  await page.locator('.gear-option', { hasText: 'A curve of straight lines' }).click();
  await expect(readout(page, 0)).toHaveText('1085 J');
  await typed(page, 'd03-inertiaKgM2').fill('0.1');
  await expect(page.getByTestId('d03-stale')).toBeVisible();
  await page.getByRole('link', { name: 'Next: solved problems' }).click();
  await expect(page.getByTestId('gear-solve')).toBeVisible();
});

test('D03 Play moves the cursor and Pause holds it', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByTestId('d03-play').click();
  await expect.poll(() => angle(page)).toBeGreaterThan(20);
  await page.getByTestId('d03-play').click();
  await expect(page.getByTestId('d03-play')).toHaveText('Play');
  const held = await angle(page);
  await page.waitForTimeout(300);
  expect(await angle(page)).toBe(held);
  await expect(page.getByTestId('d03-energy').locator('[data-cursor]')).toHaveAttribute('data-cursor', String(held));
});

test('D03 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    for (const n of [1, 2, 3, 4]) {
      await page.setViewportSize({ width, height: 720 });
      await page.goto('about:blank'); // a fresh page for each case: the same address alone would keep the state of the last one
      await open(page);
      await activity(page, n);
      if (n === 1) { await guess(page, 'Neither changes'); await page.getByTestId('d03-keep').click(); await step(page, 'd03-inertia-steps', '5'); }
      if (n === 2) { await guess(page, 'Where the stored energy is highest'); await page.getByTestId('d03-estimate').click(); await step(page, 'd03-flywheels', 'Light'); }
      if (n === 3) await step(page, 'd03-inertia-steps', '8');
      if (n === 4) { await page.locator('.gear-option', { hasText: 'The speed at a named angle' }).click(); await typed(page, 'd03-angleDeg').fill('81'); await typed(page, 'd03-speedRevMin').fill('60'); }
      await more(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${n} at ${width}`).toBeLessThanOrEqual(0);
      if (n < 4) {
        await expect(page.getByTestId('d03-table')).toBeVisible();
        const top = async (part: string) => (await page.locator(part).boundingBox())!.y;
        expect(await top('.d03-task'), `${n} at ${width}`).toBeLessThan(await top('.d03-plots'));
      }
      expect(await brokenCells(page), `${n} at ${width}`).toEqual([]);
      for (const drawing of await page.locator('.d03-lesson .vel-stage').all()) expect(await drawing.evaluate((x) => getComputedStyle(x).touchAction)).toBe('auto');
      await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      const small = await page.getByTestId('d03-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5 || e.getBoundingClientRect().width < 43.5).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    }
  }
});

test('D03 on a phone: each control stands next to what it changes, and Play beside the flywheel it turns', async ({ page }) => {
  if (mode !== 'preview') return;
  const box = async (locator: Locator) => (await locator.boundingBox())!;
  const bottom = async (locator: Locator) => { const b = await box(locator); return b.y + b.height; };
  const gap = async (upper: Locator, lower: Locator) => (await box(lower)).y - (await bottom(upper));
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('about:blank');
    await open(page);
    const play = page.getByTestId('d03-play'), wheel = page.getByTestId('d03-flywheel'), readouts = page.getByTestId('d03-readouts'), speed = page.getByTestId('d03-speed');
    await guess(page, 'Neither changes');
    // The flywheel for the allowed change stands under the control for the allowed change.
    expect(await gap(page.getByTestId('d03-allowedPct'), page.getByTestId('d03-sizing')), `sizing at ${width}`).toBeLessThan(30);
    await activity(page, 2);
    // Under the speed plot stand its notes, the crank angle, the estimate and Play, with the flywheel beside the buttons.
    expect(await gap(speed, page.getByTestId('d03-thetaDeg')), `cursor at ${width}`).toBeLessThan(190);
    expect(await gap(page.getByTestId('d03-flywheels'), wheel), `flywheel at ${width}`).toBeLessThan(120);
    expect((await box(play)).x + (await box(play)).width, `Play beside the flywheel at ${width}`).toBeLessThanOrEqual((await box(wheel)).x);
    expect((await box(play)).y, `Play level with the flywheel at ${width}`).toBeLessThan(await bottom(wheel));
    expect(await bottom(wheel), `flywheel above the readouts at ${width}`).toBeLessThan((await box(readouts)).y);
    await activity(page, 4);
    expect(await gap(speed, page.getByTestId('d03-inertiaKgM2')), `inertia at ${width}`).toBeLessThan(190);
    expect(await gap(page.getByTestId('d03-estimate'), wheel), `flywheel at ${width}`).toBeLessThan(120);
    expect(await bottom(wheel), `flywheel before the choices at ${width}`).toBeLessThan((await box(page.locator('.gear-option', { hasText: 'A curve of straight lines' }))).y);
  }
  // From the two-column width the flywheel stands beside the plots and the buttons below the readouts, as before.
  await page.setViewportSize({ width: 1200, height: 800 });
  // The lesson swaps its phone layout for the two-column one here: a box read in between is missing, so the whole reading is repeated until it holds.
  await expect(async () => expect(await gap(page.getByTestId('d03-readouts'), page.getByTestId('d03-play'))).toBeGreaterThan(0)).toPass({ timeout: 10_000 });
  const plot = await box(page.getByTestId('d03-speed')), beside = await box(page.getByTestId('d03-flywheel'));
  expect(beside.x).toBeGreaterThan(plot.x + plot.width);
});

test('D03 with reduced motion: nothing moves by itself, and the learner moves the cursor', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await activity(page, 2);
  await page.waitForTimeout(300);
  expect(await angle(page)).toBe(0);
  await typed(page, 'd03-thetaDeg').fill('45');
  expect(await angle(page)).toBe(45);
});
