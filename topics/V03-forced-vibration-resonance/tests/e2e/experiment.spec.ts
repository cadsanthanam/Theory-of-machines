import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// V03 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/V03-forced-vibration-resonance/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/V03/experiment'); await expect(page.getByTestId('v03-rig')).toBeVisible(); };
const says = (page: Page) => page.getByTestId('v03-says');
const guess = (page: Page, option: string) => page.getByRole('group', { name: /^My guess/ }).locator('.gear-option', { hasText: option }).click();
const rig = async (page: Page) => Number(await page.getByTestId('v03-rig').getAttribute('data-x'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const play = (page: Page) => page.getByTestId('v03-play').click();
const realSpeed = async (page: Page) => { await page.locator('.vel-more > summary').click(); await page.getByTestId('v03-rate').selectOption('1'); };
const speed = (page: Page, w: number) => page.getByRole('slider', { name: /Forcing speed/ }).fill(String(w));
const dots = (page: Page) => page.getByTestId('v03-curve').locator('[data-dot]');

test('V03 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/V03/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'v03-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'v03-experiment')).toHaveCount(0);
});

test('V03 entry: the rig at rest and an empty curve', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(page.getByTestId('v03-rig')).toHaveAccessibleName('The block at rest. No force is acting.');
  await expect(page.getByTestId('v03-rig')).toContainText('2.50 kg');
  await expect(says(page)).toHaveText('No force is acting yet: raise the speed.');
  await expect(dots(page)).toHaveCount(0);
  await expect(page.getByTestId('v03-play')).toHaveAttribute('aria-disabled', 'true');
  await expect(page.getByTestId('v03-rate-badge')).toHaveText('Slowed 4 times');
  expect(errors).toEqual([]);
});

test('V03 activity 1: each speed adds a point, the swing is largest near 20 rad/s, and Play moves the block', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await guess(page, 'Below 20 rad/s');
  for (const w of [5, 15, 20]) await speed(page, w);
  await expect(dots(page)).toHaveCount(3);
  await expect(says(page)).toHaveText('');
  await page.getByTestId('v03-faster').click();
  await expect(says(page)).toHaveText('The swing is largest near 20 rad/s: 100 mm, five times what the same force does when it is applied slowly.');
  await speed(page, 30);
  await expect(page.getByTestId('v03-curve')).toContainText('largest so far 100 mm');
  await expect(page.getByTestId('v03-swing')).toHaveText('Steady swing 15.6 mm each side of rest.');
  const held = await rig(page);
  await play(page);
  await expect.poll(() => rig(page)).not.toBe(held);
  await play(page);
  await page.locator('.vel-more > summary').click();
  await expect(page.getByTestId('v03-peak')).toContainText('19.8 rad/s');
  await expect(page.getByTestId('v03-speeds').locator('tbody tr')).toHaveCount(12);
  await expect(page.getByTestId('v03-points').locator('tbody tr')).toHaveCount(5);
  await page.getByTestId('v03-whole').check();
  await expect(page.getByTestId('v03-full').locator('[data-series]')).toHaveCount(2);
});

test('V03 activity 2: the lag at three speeds', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await realSpeed(page);
  await guess(page, 'In step');
  await play(page);
  await expect(says(page)).toHaveText('The mass moves almost in step with the force, 8° behind.', { timeout: 8000 });
  await page.getByRole('group', { name: 'Forcing speed' }).getByText('20 rad/s').click();
  await play(page);
  await expect(says(page)).toHaveText('At the matching speed the mass is a quarter of a cycle behind the force.');
  await page.getByRole('group', { name: 'Forcing speed' }).getByText('40 rad/s').click();
  await play(page);
  await expect(says(page)).toHaveText('The mass moves almost opposite to the force, 172° behind.');
  await expect(page.getByTestId('v03-phase').locator('[data-dot]')).toHaveCount(3);
  await expect(page.getByTestId('v03-table').locator('tbody tr')).toHaveCount(401);
});

test('V03 activity 3: the swing builds up and settles; with no damper it leaves the scale', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await expect(page.getByTestId('v03-play')).toHaveAttribute('aria-disabled', 'true');
  await realSpeed(page);
  await guess(page, 'It grows for ever');
  await page.getByTestId('v03-switch').click();
  await play(page);
  await expect(says(page)).toHaveText('The swing grows for about a second and a half and then stays at 100 mm.', { timeout: 8000 });
  await expect(page.getByTestId('v03-end')).toBeVisible({ timeout: 8000 });
  await page.getByTestId('v03-parts').check();
  await expect(page.getByTestId('v03-trace').locator('[data-series]')).toHaveCount(3);
  await page.getByTestId('v03-no-damper').check();
  await page.getByTestId('v03-switch').click();
  await play(page);
  await expect(page.getByTestId('v03-off')).toHaveText('The swing has gone off the scale and is still growing: 125 mm at 0.623 s.', { timeout: 8000 });
  await expect(says(page)).toHaveText('With no damper the swing never settles: it grows by 200 mm every second.');
});

test('V03 by keyboard: arrows raise the speed, Space starts and stops the motion', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const slider = page.getByRole('slider', { name: /Forcing speed/ });
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('v03-speed-text')).toHaveText('2 rad/s');
  await page.keyboard.press('Space');
  await expect(page.getByTestId('v03-play')).toHaveText('Pause');
  await page.keyboard.press('Space');
  await expect(page.getByTestId('v03-play')).toHaveText('Play');
});

test('V03 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    for (const n of [1, 2, 3]) {
      await page.goto('about:blank'); // a fresh page for each case: the same address alone would keep the state of the last one
      await open(page);
      await activity(page, n);
      await page.locator('.vel-more > summary').click();
      if (n === 1) await speed(page, 20);
      else {
        if (n === 3) await page.getByTestId('v03-switch').click();
        await page.getByTestId('v03-time').locator('input[type=text]').fill('0.5');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      const small = await page.getByTestId('v03-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, .v03-check:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    }
  }
});

test('V03 with reduced motion: nothing starts by itself', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await speed(page, 10);
  const held = await rig(page);
  await page.waitForTimeout(300);
  expect(await rig(page)).toBe(held);
  await expect(page.getByTestId('v03-play')).toHaveText('Play');
});

test('V03 opens the block of a worked example and compares the three speeds', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/Theory-of-machines/#/lab/V03/solve');
  await page.getByTestId('v03-open-P001').click();
  await expect(page.getByTestId('v03-case-rig')).toBeVisible();
  await page.locator('.vel-more > summary').click();
  await page.getByTestId('v03-case-time').fill(await page.getByTestId('v03-case-time').getAttribute('max') ?? '0');
  await expect(page.getByTestId('v03-case-says')).toHaveText('This block swings 27.0 mm each side of rest, 18.9° behind the force.');
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  await page.setViewportSize({ width: 1366, height: 800 });
  await page.getByTestId('v03-case-back').click();
  await expect(page.getByTestId('v03-rig')).toBeVisible();
  await activity(page, 2);
  await page.locator('.vel-more > summary').click();
  for (const w of [10, 20, 40]) {
    await page.getByRole('group', { name: 'Forcing speed' }).locator('.gear-option', { hasText: `${w} rad/s` }).click();
    await page.getByTestId('v03-time').locator('input[type=text]').fill('0.628');
  }
  await expect(page.getByTestId('v03-three').locator('[data-series]')).toHaveCount(3);
  await expect(page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(1)).toContainText('Explored');
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});
