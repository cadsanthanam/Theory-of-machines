import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// V02 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/V02-free-damped-vibration/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/V02/experiment'); await expect(page.getByTestId('v02-rig')).toBeVisible(); };
const says = (page: Page) => page.getByTestId('v02-says');
const guess = (page: Page, option: string) => page.getByRole('group', { name: /^My guess/ }).locator('.gear-option', { hasText: option }).click();
const rig = async (page: Page) => Number(await page.getByTestId('v02-rig').getAttribute('data-x'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const play = (page: Page) => page.getByTestId('v02-play').click();
const realSpeed = async (page: Page) => { await page.locator('.vel-more > summary').click(); await page.getByTestId('v02-rate').selectOption('1'); };
const damper = (page: Page, name: string) => page.getByRole('group', { name: 'Damper' }).getByText(name).click();

test('V02 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/V02/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'v02-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'v02-experiment')).toHaveCount(0);
});

test('V02 entry: the block held 20 mm to the right with the light damper, paused, on an empty time axis', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(page.getByTestId('v02-rig')).toHaveAccessibleName('Block 20.0 mm right of rest, held still, at 0 s; light damper.');
  await expect(page.getByTestId('v02-rig')).toContainText('2.50 kg');
  await expect(page.getByTestId('v02-rig')).toContainText('damper');
  await expect(page.getByTestId('v02-trace').locator('[data-dot], [data-cursor]')).toHaveCount(0);
  await expect(page.getByTestId('v02-play')).toHaveText('Play');
  await expect(page.getByTestId('v02-rate-badge')).toHaveText('Slowed 4 times');
  await expect(says(page)).toHaveText('');
  expect(errors).toEqual([]);
});

test('V02 activity 1: the tops die away by a fixed fraction', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await realSpeed(page);
  await guess(page, 'No pattern');
  await play(page);
  await expect(says(page)).toHaveText('Each top is 0.532 of the one before: just over half.');
  await expect(page.getByTestId('v02-end')).toBeVisible({ timeout: 8000 });
  await expect(page.getByTestId('v02-trace').locator('[data-dot]')).toHaveCount(5);
  await page.locator('.v02-why > summary').click();
  await expect(page.getByTestId('v02-falls')).toHaveText('No: 9.36 mm, then 4.98 mm, then 2.65 mm. The fraction stays the same.');
});

test('V02 activity 2: three dampers, and the critical one is soonest', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await realSpeed(page);
  await guess(page, 'Light');
  await play(page);
  await expect(says(page)).toContainText('only after 1.45 s', { timeout: 8000 });
  await damper(page, 'Critical, 100 N·s/m');
  await play(page);
  await expect(says(page)).toContainText('after 0.237 s');
  await expect(page.getByTestId('v02-trace').locator('[data-series]')).toHaveCount(2);
  await damper(page, 'Heavy, 200 N·s/m');
  await play(page);
  await expect(says(page)).toContainText('only after 0.573 s');
  await expect(page.getByTestId('v02-compare')).toHaveText('The critical damper brought the mass back soonest of the three: 0.237 s, against 1.45 s and 0.573 s.');
  await expect(page.getByTestId('v02-three').locator('[data-series]')).toHaveCount(3);
  await expect(page.getByTestId('v02-under')).toContainText('0.920 mm past the centre');
  await expect(page.getByTestId('v02-band-table').locator('tbody tr')).toHaveCount(13);
});

test('V02 activity 3: two marked tops give the damping ratio', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await expect(page.getByTestId('v02-trace').locator('[data-dot]')).toHaveCount(4);
  await page.getByRole('group', { name: 'First top' }).getByText('Top 1 (20.0 mm, 0 s)').click();
  await page.getByTestId('v02-do-compare').click();
  await expect(says(page)).toHaveText('Mark a second top.');
  await page.getByRole('group', { name: 'Second top' }).getByText('Top 3 (2.61 mm, 0.637 s)').click();
  await page.getByTestId('v02-do-compare').click();
  await expect(says(page)).toHaveText('Tops 1 and 3 are 2 cycles apart: δ = ln(20.0/2.61)/2 = 1.02, so the damping ratio is 0.160, the model’s value.');
  await page.locator('.vel-more > summary').click();
  await expect(page.getByTestId('v02-short')).toContainText('1.31 % high');
});

test('V02 by keyboard: the pull stops at 20 mm, Space lets it go', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const slider = page.getByRole('slider', { name: /Pull of the block/ });
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(says(page)).toHaveText('The pull stops at 20 mm on this rig.');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('v02-pull-text')).toHaveText('19 mm right of rest');
  await page.keyboard.press('Space');
  await expect(page.getByTestId('v02-play')).toHaveText('Pause');
  await expect.poll(() => rig(page)).toBeLessThan(18);
  await page.keyboard.press('Space');
  await expect(page.getByTestId('v02-play')).toHaveText('Play');
  const held = await rig(page);
  await page.waitForTimeout(300);
  expect(await rig(page)).toBe(held);
});

test('V02 dragging the block pulls it in whole millimetres and stops at the limit', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const area = page.getByTestId('v02-drag'), box = (await area.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 2 * box.width, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect.poll(() => rig(page)).toBe(-20); // the last move may not be drawn yet when the mouse is let go (seen in WebKit)
  await expect(says(page)).toHaveText('The pull stops at 20 mm on this rig.');
});

test('V02 More: the table of the trace, the curve through the tops, the time box and Undo', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.locator('.vel-more > summary').click();
  await expect(page.getByTestId('v02-table')).toHaveCount(0);
  await page.getByRole('group', { name: /^My guess/ }).locator('.gear-option').first().click();
  await expect(page.getByTestId('v02-table').locator('tbody tr')).toHaveCount(1001);
  await page.getByTestId('v02-time').locator('input[type=text]').fill('0.158');
  await expect.poll(() => rig(page)).toBeLessThan(-10);
  await page.getByTestId('v02-through').check();
  await expect(page.getByTestId('v02-trace').locator('[data-series]')).toHaveCount(2);
  await page.getByRole('group', { name: 'Pull to the right' }).getByText('10 mm').click();
  expect(await rig(page)).toBe(10);
  await page.getByTestId('v02-undo').click();
  expect(await rig(page)).toBe(20);
});

test('V02 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    for (const n of [1, 2, 3]) {
      await page.goto('about:blank'); // a fresh page for each case: the same address alone would keep the state of the last one
      await open(page);
      await activity(page, n);
      await page.locator('.vel-more > summary').click();
      await page.getByTestId('v02-time').locator('input[type=text]').fill('0.5');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      const small = await page.getByTestId('v02-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, .v02-check:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    }
  }
});

test('V02 with reduced motion: nothing starts by itself', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.waitForTimeout(300);
  expect(await rig(page)).toBe(20);
  await play(page);
  await expect.poll(() => rig(page)).toBeLessThan(19);
});

test('V02 opens the block of a solved problem, and tops can be tapped', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.goto('/Theory-of-machines/#/lab/V02/solve');
  await page.getByTestId('v02-open-P004').click();
  await expect(page.getByTestId('v02-case')).toContainText('the block of worked example 3');
  await expect(page.getByTestId('v02-rig')).toContainText('800 N/m');
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  await page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(2).click();
  const trace = page.getByTestId('v02-trace');
  await trace.locator('[data-pick="0"]').click();
  await trace.locator('[data-pick="1"]').click();
  await expect(trace.locator('[data-chosen]')).toHaveCount(2);
  await page.getByTestId('v02-do-compare').click();
  await expect(page.getByTestId('v02-says')).toContainText('Tops 1 and 2 are 1 cycle apart');
  await expect(page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(2)).toContainText('Explored');
});

test('V02 drags the block twice in a row, and the keyboard still works after', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  // In WebKit a press on a handle can start a text selection that takes the next drag (found in the Friction lessons).
  for (const [way, at] of [[-1, -20], [1, 20]] as const) {
    const box = (await page.getByTestId('v02-drag').boundingBox())!, x = box.x + box.width / 2, y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(Math.max(2, Math.min(1270, x + way * 4 * box.width)), y, { steps: 5 });
    await page.mouse.up();
    await expect.poll(() => rig(page)).toBe(at);
  }
  await page.getByRole('slider', { name: /Pull of the block/ }).press('ArrowLeft');
  await expect.poll(() => rig(page)).toBe(19);
});
