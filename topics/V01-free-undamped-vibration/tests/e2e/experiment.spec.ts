import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// V01 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/V01-free-undamped-vibration/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/V01/experiment'); await expect(page.getByTestId('v01-rig')).toBeVisible(); };
const says = (page: Page) => page.getByTestId('v01-says');
const guess = (page: Page, option: string) => page.getByTestId('v01-experiment').locator('.gear-option', { hasText: option }).click();
const rig = async (page: Page) => Number(await page.getByTestId('v01-rig').getAttribute('data-x'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const play = (page: Page) => page.getByTestId('v01-play').click();
const realSpeed = async (page: Page) => { await page.locator('.vel-more > summary').click(); await page.getByTestId('v01-rate').selectOption('1'); };

test('V01 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/V01/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'v01-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'v01-experiment')).toHaveCount(0);
});

test('V01 entry: the block held 20 mm to the right, paused, on an empty time axis', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(page.getByTestId('v01-rig')).toHaveAccessibleName('Block 20.0 mm right of rest, held still, at 0 s.');
  await expect(page.getByTestId('v01-rig')).toContainText('2.50 kg');
  await expect(page.getByTestId('v01-rig')).toContainText('1000 N/m');
  await expect(page.getByTestId('v01-trace').locator('[data-dot], [data-cursor]')).toHaveCount(0); // an empty axis: the motion has drawn nothing yet
  await expect(page.getByTestId('v01-play')).toHaveText('Play');
  await expect(page.getByTestId('v01-rate-badge')).toHaveText('Slowed 4 times');
  await expect(says(page)).toHaveText('');
  expect(errors).toEqual([]);
});

test('V01 activity 1: two releases of different size take the same time', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await realSpeed(page);
  await guess(page, 'Longer');
  await play(page);
  await expect(says(page)).toHaveText('The mass came back every 0.314 s.');
  await expect(page.getByTestId('v01-end')).toBeVisible({ timeout: 8000 });
  await expect(page.getByTestId('v01-play')).toHaveText('Play');
  await page.getByTestId('v01-reset').click();
  await page.getByRole('group', { name: 'Pull to the right' }).getByText('30 mm').click();
  await guess(page, 'Longer');
  await play(page);
  await expect(says(page)).toHaveText('The mass comes back every 0.314 s, whether you pull it 20 mm or 30 mm.');
  await expect(page.getByTestId('v01-trace')).toContainText('Pull 20 mm');
  await expect(page.getByTestId('v01-trace').locator('[data-series]')).toHaveCount(2);
});

test('V01 Play moves the block and Pause holds it', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await play(page);
  await expect.poll(() => rig(page)).toBeLessThan(19);
  await play(page);
  await expect(page.getByTestId('v01-play')).toHaveText('Play');
  const held = await rig(page);
  await page.waitForTimeout(300);
  expect(await rig(page)).toBe(held);
});

test('V01 by keyboard: arrows pull the block, Space lets it go, and the pull stops at 30 mm', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const slider = page.getByRole('slider', { name: /Pull of the block/ });
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('v01-pull-text')).toHaveText('21 mm right of rest');
  await page.keyboard.press('End');
  await expect(says(page)).toHaveText('The pull stops at 30 mm on this rig.');
  await page.keyboard.press('Space');
  await expect(page.getByTestId('v01-play')).toHaveText('Pause');
  await expect.poll(() => rig(page)).toBeLessThan(29);
  await page.keyboard.press('Space');
  await expect(page.getByTestId('v01-play')).toHaveText('Play');
});

test('V01 dragging the block pulls it in whole millimetres', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const area = page.getByTestId('v01-drag'), box = (await area.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 2 * box.width, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect.poll(() => rig(page)).toBe(-30); // the last move may not be drawn yet when the mouse is let go
  await expect(says(page)).toHaveText('The pull stops at 30 mm on this rig.');
});

test('V01 activity 2: four times the mass, beside the rig as built', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await realSpeed(page);
  await page.getByRole('group', { name: 'What if' }).getByText('Four times the mass').click();
  await guess(page, 'Twice as long');
  await play(page);
  await expect(says(page)).toHaveText('With four times the mass each swing takes twice as long: 0.628 s instead of 0.314 s.');
  await expect(page.getByTestId('v01-rig')).toContainText('10.0 kg');
  await expect(page.getByTestId('v01-trace').locator('[data-series]')).toHaveCount(2);
  await expect(page.getByTestId('v01-ratios')).toContainText('0.444 s');
});

test('V01 activity 3: the energy bars and their total', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await expect(page.getByTestId('v01-bars').locator('[data-bar]')).toHaveCount(0);
  await page.getByTestId('v01-show').click();
  await guess(page, 'At the centre');
  const label = await page.getByTestId('v01-bars').locator('text').first().boundingBox();
  expect(label!.height).toBeGreaterThan(13); // a 13 px label on screen: the drawing that appears later is measured too
  await play(page);
  await expect(says(page)).toHaveText('The energy passes between the spring and the mass, and the two together always make 0.200 J.');
  await play(page);
  const joules = await page.getByTestId('v01-bars').locator('[data-bar]').evaluateAll((all) => all.map((b) => Number(b.getAttribute('data-joule'))));
  expect(joules[0]! + joules[1]!).toBeCloseTo(0.2, 3);
});

test('V01 More: the table of the trace, the time box and Undo', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.locator('.vel-more > summary').click();
  await expect(page.getByTestId('v01-table')).toHaveCount(0);
  await page.getByRole('group', { name: /^My guess/ }).locator('.gear-option').first().click();
  await expect(page.getByTestId('v01-table').locator('tbody tr')).toHaveCount(1001);
  await page.getByTestId('v01-time').locator('input[type=text]').fill('0.157');
  await expect.poll(() => rig(page)).toBeCloseTo(-20, 1);
  await page.getByTestId('v01-push').click();
  expect(await rig(page)).toBe(12);
  await page.getByTestId('v01-undo').click();
  expect(await rig(page)).toBe(20);
});

test('V01 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('about:blank'); // a fresh page for each width: the same address alone would keep the state of the last one
    await open(page);
    await page.locator('.vel-more > summary').click();
    await page.getByTestId('v01-time').locator('input[type=text]').fill('0.5');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    const small = await page.getByTestId('v01-experiment').locator('button:visible, input:visible:not([type=radio]), .gear-option:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
    expect(small).toEqual([]);
  }
});

test('V01 with reduced motion: the learner still runs the motion, and nothing starts by itself', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.waitForTimeout(300);
  expect(await rig(page)).toBe(20);
  await play(page);
  await expect.poll(() => rig(page)).toBeLessThan(19);
});

test('V01 opens the block of a solved problem, and marks an explored activity', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.goto('/Theory-of-machines/#/lab/V01/solve');
  const practice = page.getByTestId('gear-V01-P005');
  await expect(practice).toBeVisible();
  await expect(practice.getByTestId('v01-open-P005')).toHaveCount(0);
  for (const box of await practice.getByRole('textbox').all()) await box.fill('1');
  await practice.getByTestId('gear-check').click();
  await practice.getByTestId('gear-solution-button').click();
  await practice.getByTestId('v01-open-P005').click();
  await expect(page.getByTestId('v01-case')).toContainText('the block of practice problem 1');
  await expect(page.getByTestId('v01-rig')).toContainText('500 N/m');
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  await realSpeed(page);
  await play(page);
  await expect(says(page)).toHaveText('This block swings 25.0 mm each way and comes back every 0.251 s.', { timeout: 20000 });
  await page.getByTestId('v01-reset').click();
  await expect(page.getByTestId('v01-case')).toHaveCount(0);
  const tab = page.getByRole('navigation', { name: 'Activities' }).getByRole('button').first();
  for (const pull of ['10 mm', '30 mm']) {
    await guess(page, pull);
    await page.getByTestId('v01-play').click();
    await expect(says(page)).not.toHaveText('', { timeout: 20000 });
    await page.getByTestId('v01-play').click();
  }
  await expect(tab).toContainText('Explored');
});

test('V01 drags the block twice in a row, and the keyboard still works after', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  // In WebKit a press on a handle can start a text selection that takes the next drag (found in the Friction lessons).
  for (const [way, at] of [[-1, -30], [1, 30]] as const) {
    const box = (await page.getByTestId('v01-drag').boundingBox())!, x = box.x + box.width / 2, y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(Math.max(2, Math.min(1270, x + way * 4 * box.width)), y, { steps: 5 });
    await page.mouse.up();
    await expect.poll(() => rig(page)).toBe(at);
  }
  await page.getByRole('slider', { name: /Pull of the block/ }).press('ArrowLeft');
  await expect.poll(() => rig(page)).toBe(29);
});
