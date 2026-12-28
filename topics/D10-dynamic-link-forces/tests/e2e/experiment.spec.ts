import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// D10 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D10-dynamic-link-forces/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/D10/experiment'); await expect(page.getByTestId('d10-linkage')).toBeVisible(); };
const angle = async (page: Page) => Number(await page.getByTestId('d10-experiment').getAttribute('data-angle'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const arrows = (page: Page) => page.getByTestId('d10-linkage').locator('[data-arrow]');
const more = (page: Page) => page.locator('.d10-more > summary').click();

test('D10 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/D10/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'd10-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'd10-experiment')).toHaveCount(0);
});

test('D10 entry: the linkage with its load, paused, no force drawn and nothing said yet', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  expect(await angle(page)).toBe(90);
  await expect(arrows(page)).toHaveCount(0);
  await expect(page.getByTestId('d10-linkage')).toHaveAccessibleName(/crank 30 mm.*load couple of 1\.5 N·m.*not drawn yet/);
  await expect(page.getByTestId('d10-play')).toHaveText('Play');
  await expect(page.getByTestId('d10-says')).toHaveText('');
  await page.waitForTimeout(300);
  expect(await angle(page)).toBe(90);
  expect(errors).toEqual([]);
});

test('D10 activity 1: turn slowly, step by keyboard, drag the crank pin and open the diagrams', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByTestId('d10-slow').click();
  await expect(arrows(page)).toHaveCount(4);
  await expect(page.getByTestId('d10-says')).toHaveText('Every pin carries the same 21.7 N, and the crank needs 0.541 N·m.');
  await page.getByTestId('d10-cursor-area').focus();
  await page.keyboard.press('ArrowRight');
  expect(await angle(page)).toBe(91);
  await page.keyboard.press('Shift+ArrowLeft');
  expect(await angle(page)).toBe(90.9);
  const pin = (await page.getByTestId('d10-hit').boundingBox())!, pivot = (await page.getByTestId('d10-linkage').locator('[data-joint=O2]').boundingBox())!;
  const centre = { x: pivot.x + pivot.width / 2, y: pivot.y + pivot.height / 2 }, radius = centre.y - (pin.y + pin.height / 2);
  await page.mouse.move(pin.x + pin.width / 2, pin.y + pin.height / 2);
  await page.mouse.down();
  await page.mouse.move(centre.x - radius, centre.y, { steps: 6 });
  await page.mouse.up();
  expect(await angle(page)).toBeGreaterThan(175);
  expect(await angle(page)).toBeLessThan(185);
  await more(page);
  await expect(page.getByTestId('d10-bodies').locator('svg[role=img]')).toHaveCount(3);
  await expect(page.getByTestId('d10-two-ways')).toContainText('Torque by virtual work');
  await page.getByRole('button', { name: 'Rocker stop at 240°' }).click();
  await expect(page.getByTestId('d10-says')).toContainText('the crank needs 0 N·m. The rocker stops here and turns back.');
});

test('D10 on a phone: the guess stands above the drawing, and what answers it waits for a guess or the action', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 375, height: 740 });
  await open(page);
  for (const n of [1, 2, 3]) {
    await activity(page, n);
    const guess = (await page.locator('.d10-task fieldset').boundingBox())!, drawing = (await page.getByTestId('d10-linkage').boundingBox())!;
    expect(guess.y + guess.height).toBeLessThanOrEqual(drawing.y);
    await more(page);
    await expect(page.getByTestId('d10-further')).toHaveCount(0);
    await page.locator('.d10-task .gear-option').first().click();
    await expect(page.getByTestId('d10-further')).toBeVisible();
  }
});

test('D10 activity 2: run one turn, pause, then compare a second speed', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await expect(arrows(page)).toHaveCount(0);
  await page.getByTestId('d10-play').click();
  await expect.poll(() => angle(page)).toBeGreaterThan(110);
  await page.getByTestId('d10-play').click();
  await expect(page.getByTestId('d10-play')).toHaveText('Play');
  const held = await angle(page);
  await page.waitForTimeout(300);
  expect(await angle(page)).toBe(held);
  await page.getByTestId('d10-play').click();
  await expect(page.getByTestId('d10-play')).toHaveText('Play', { timeout: 12000 });
  expect(await angle(page)).toBe(90);
  await expect(page.getByTestId('d10-says')).toHaveText('At 100 rad/s the crank needs 0.913 N·m, and the pin at A carries 52.5 N.');
  await page.getByRole('group', { name: 'Crank speed' }).getByText('10 rad/s', { exact: true }).click();
  await expect(page.getByTestId('d10-says')).toContainText('Ten times the speed, a hundred times the torque');
  await expect(page.getByTestId('d10-runs')).toContainText('Only the crank speed changed: 100 rad/s before, 10 rad/s now.');
  await more(page);
  await page.getByTestId('d10-inertia').check();
  await expect(page.getByTestId('d10-linkage').locator('[data-arrow^=inertia]')).toHaveCount(2);
  await page.getByTestId('d10-load').check();
  await expect(page.getByTestId('d10-linkage').locator('[data-couple=M4]')).toHaveCount(1);
});

test('D10 activity 3: Play draws the torque over one turn, then the table and the next step', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await expect(page.getByTestId('d10-waiting')).toBeVisible();
  await expect(page.getByTestId('d10-torque')).toHaveCount(0);
  await page.getByTestId('d10-play').click();
  await expect(page.getByTestId('d10-torque')).toBeVisible();
  await expect(page.getByTestId('d10-says')).toHaveText('');
  await expect(page.getByTestId('d10-play')).toHaveText('Play', { timeout: 12000 });
  await expect(page.getByTestId('d10-says')).toContainText('push up to 1.81 N·m and hold back up to 2.95 N·m');
  await expect(page.getByTestId('d10-torque').locator('[data-cursor]')).toHaveAttribute('data-cursor', '90');
  await more(page);
  await expect(page.getByTestId('d10-turn-numbers')).toContainText('0.000 N·m');
  await expect(page.getByTestId('d10-table').locator('tbody tr')).toHaveCount(13);
  await page.getByRole('slider', { name: 'Cursor on the curve (degrees)' }).fill('15');
  await expect(page.getByTestId('d10-cursor')).toContainText('the crank holds back with 2.95 N·m');
  await page.getByRole('link', { name: 'Next: solved problems' }).click();
  await expect(page.getByTestId('gear-solve')).toBeVisible();
});

test('D10 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    for (const n of [1, 2, 3]) {
      await page.setViewportSize({ width, height: 720 });
      await page.goto('about:blank'); // a fresh page for each case: the same address alone would keep the state of the last one
      await open(page);
      await activity(page, n);
      await page.getByTestId(n === 1 ? 'd10-slow' : n === 2 ? 'd10-run' : 'd10-play').click();
      await more(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      const small = await page.getByTestId('d10-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    }
  }
});

test('D10 on a touch screen: a finger on the crank pin drags the crank without scrolling the page', async ({ browser }) => {
  if (mode !== 'preview') return;
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, hasTouch: true, isMobile: true }), page = await context.newPage();
  await page.goto(test.info().project.use.baseURL + '/Theory-of-machines/#/lab/D10/experiment');
  await expect(page.getByTestId('d10-linkage')).toBeVisible();
  // Turn to 0°, where moving the pin is a vertical movement: the direction a page scrolls in.
  await page.getByTestId('d10-cursor-area').focus();
  await page.locator('.d10-more > summary').click();
  await page.getByTestId('d10-angle').locator('input[type=text]').fill('0');
  await page.locator('.d10-more > summary').click();
  await page.getByTestId('d10-hit').scrollIntoViewIfNeeded();
  const pin = (await page.getByTestId('d10-hit').boundingBox())!, before = await page.evaluate(() => scrollY);
  const x = pin.x + pin.width / 2, y = pin.y + pin.height / 2, session = await context.newCDPSession(page);
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= 8; i++) await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - 4 * i, y: y - 8 * i }] });
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  expect(await angle(page)).toBeGreaterThan(20);
  expect(await page.evaluate(() => scrollY)).toBe(before);
  await context.close();
});

test('D10 with reduced motion: nothing turns by itself, and the learner moves the cursor', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await activity(page, 3);
  await page.waitForTimeout(300);
  expect(await angle(page)).toBe(90);
  await more(page);
  await page.getByTestId('d10-angle').locator('input[type=text]').fill('45');
  expect(await angle(page)).toBe(45);
});
