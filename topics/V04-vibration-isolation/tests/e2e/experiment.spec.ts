import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// V04 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/V04-vibration-isolation/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/V04/experiment'); await expect(page.getByTestId('v04-rig')).toBeVisible(); };
const says = (page: Page) => page.getByTestId('v04-says');
const rig = async (page: Page) => Number(await page.getByTestId('v04-rig').getAttribute('data-x'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const play = (page: Page) => page.getByTestId('v04-play').click();
const more = (page: Page) => page.locator('.vel-more > summary').click();
const speed = (page: Page, rpm: number) => page.getByRole('slider', { name: /Running speed/ }).fill(String(rpm));
const dots = (page: Page) => page.getByTestId('v04-curve').locator('[data-dot]');
const pick = (page: Page, group: string, option: string) => page.getByRole('group', { name: group }).getByText(option).click();

test('V04 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/V04/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'v04-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'v04-experiment')).toHaveCount(0);
});

test('V04 entry: the machine at rest and an empty curve', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(page.getByTestId('v04-rig')).toHaveAccessibleName('The machine at rest on its mounts. No force is acting.');
  await expect(page.getByTestId('v04-rig')).toContainText('100 kg');
  await expect(says(page)).toHaveText('The machine is not running yet: raise the speed.');
  await expect(dots(page)).toHaveCount(0);
  await expect(page.getByTestId('v04-play')).toHaveAttribute('aria-disabled', 'true');
  await expect(page.getByTestId('v04-rate-badge')).toHaveText('Slowed 10 times');
  expect(errors).toEqual([]);
});

test('V04 activity 1: each speed adds a point, Play moves the machine, and More shows the whole curve and a moving floor', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByRole('group', { name: /^My guess/ }).locator('.gear-option', { hasText: 'At no speed' }).click();
  for (const w of [100, 190, 400]) await speed(page, w);
  await expect(dots(page)).toHaveCount(3);
  await expect(page.getByTestId('v04-curve')).toContainText('largest so far: about 1020 N');
  await speed(page, 590);
  await page.getByTestId('v04-faster').click();
  await expect(says(page)).toHaveText('The floor feels 26.6 N of the machine\'s 200 N shaking force: isolation of 87 %.');
  const held = await rig(page);
  await play(page);
  await expect.poll(() => rig(page)).not.toBe(held);
  await play(page);
  await more(page);
  await expect(page.getByTestId('v04-peak')).toContainText('189 rev/min');
  await expect(page.getByTestId('v04-speeds').locator('tbody tr')).toHaveCount(9);
  await expect(page.getByTestId('v04-points').locator('tbody tr')).toHaveCount(5);
  await page.getByTestId('v04-whole').check();
  await page.getByTestId('v04-heavier').check();
  await expect(page.getByTestId('v04-full').locator('[data-series]')).toHaveCount(2);
  await expect(page.getByTestId('v04-bench-table').locator('tbody tr')).toHaveCount(3);
  await pick(page, 'Bench speed', '10 rad/s');
  await expect(page.getByTestId('v04-bench-says')).toContainText('a little more than the bench');
});

test('V04 activity 2: the two dampers at two speeds', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await page.getByRole('group', { name: /^My guess/ }).locator('.gear-option', { hasText: 'At neither' }).click();
  await expect(says(page)).toHaveText('');
  await play(page);
  await expect(says(page)).toHaveText('About 1020 N, 5.10 times the shaking force.');
  await pick(page, 'Damper', 'Heavy damper (2000 N·s/m)');
  await play(page);
  await expect(says(page)).toHaveText('283 N, 1.41 times.');
  await pick(page, 'Speed', '600 rev/min');
  await play(page);
  await expect(says(page)).toHaveText('70.1 N, isolation of 65 %.');
  await pick(page, 'Damper', 'Light damper (400 N·s/m)');
  await play(page);
  await expect(says(page)).toHaveText('26.6 N, isolation of 87 %.');
  await expect(page.getByTestId('v04-compare')).toContainText('from 26.6 N to 70.1 N');
  await more(page);
  await expect(page.getByTestId('v04-both').locator('[data-series]')).toHaveCount(2);
  await expect(page.getByTestId('v04-trace').locator('[data-series]')).toHaveCount(4);
});

test('V04 activity 3: the three mounts', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await page.getByRole('group', { name: /^My guess/ }).locator('.gear-option', { hasText: 'Stiff' }).click();
  for (const [option, text] of [['Stiff (160 kN/m)', 'These mounts pass 137 N'], ['Medium (40 kN/m)', 'not yet under 20 N'], ['Soft (25 kN/m)', 'squeezes them 39.2 mm']] as const) {
    await pick(page, 'Mounts', option);
    await play(page);
    await expect(says(page)).toContainText(text);
    await play(page);
  }
  await expect(page.getByTestId('v04-experiment')).toHaveAttribute('data-explored', 'true');
  await more(page);
  await expect(page.getByTestId('v04-mounts').locator('tbody tr')).toHaveCount(3);
  await expect(page.getByTestId('v04-table').locator('tbody tr')).toHaveCount(201);
});

test('V04 by keyboard: arrows raise the speed, Space starts and stops the motion', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const slider = page.getByRole('slider', { name: /Running speed/ });
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('v04-speed-text')).toHaveText('20 rev/min');
  await page.keyboard.press('Space');
  await expect(page.getByTestId('v04-play')).toHaveText('Pause');
  await page.keyboard.press('Space');
  await expect(page.getByTestId('v04-play')).toHaveText('Play');
});

test('V04 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    for (const n of [1, 2, 3]) {
      await page.goto('about:blank'); // a fresh page for each case: the same address alone would keep the state of the last one
      await open(page);
      await activity(page, n);
      await page.locator('.vel-more > summary').click();
      if (n === 1) await speed(page, 190);
      else await page.getByTestId('v04-forward').click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      const small = await page.getByTestId('v04-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, .v04-check:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    }
  }
});

test('V04 with reduced motion: nothing starts by itself', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await speed(page, 190);
  const held = await rig(page);
  await page.waitForTimeout(300);
  expect(await rig(page)).toBe(held);
  await expect(page.getByTestId('v04-play')).toHaveText('Play');
});

test('V04 opens the case of a worked example and draws the logarithmic view', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/Theory-of-machines/#/lab/V04/solve');
  await page.getByTestId('v04-open-P001').click();
  await expect(page.getByTestId('v04-case-rig')).toBeVisible();
  await page.getByTestId('v04-case-play').click();
  await expect(page.getByTestId('v04-case-says')).toContainText('36.7 N of the 493 N shaking force');
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  await page.setViewportSize({ width: 1366, height: 800 });
  await page.getByTestId('v04-case-back').click();
  await expect(page.getByTestId('v04-rig')).toBeVisible();
  await speed(page, 610);
  await expect(page.getByRole('navigation', { name: 'Activities' }).getByRole('button').first()).toContainText('Explored');
  await more(page);
  await page.getByTestId('v04-logs').check();
  await expect(page.getByTestId('v04-log').locator('[data-series]')).toHaveCount(1);
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});
