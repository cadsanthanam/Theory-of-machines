import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// V05 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/V05-two-dof-vibration/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/V05/experiment'); await expect(page.getByTestId('v05-rig')).toBeVisible(); };
const says = (page: Page) => page.getByTestId('v05-says');
const guess = (page: Page, option: string) => page.getByRole('group', { name: /^My guess/ }).locator('.gear-option', { hasText: option }).click();
const x1 = async (page: Page) => Number(await page.getByTestId('v05-rig').getAttribute('data-x1'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const play = (page: Page) => page.getByTestId('v05-play').click();
const more = (page: Page) => page.locator('.vel-more > summary').click();
const jumpTo = (page: Page, value: string) => page.getByTestId('v05-time').getByRole('textbox').fill(value);
const opposite = (page: Page) => page.getByRole('group', { name: 'Start' }).getByText('Opposite').click();

test('V05 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/V05/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'v05-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'v05-experiment')).toHaveCount(0);
});

test('V05 activity 1: each start plays to the end of the axis and says its rate, and More gives the equation and the table', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(page.getByTestId('v05-rig')).toHaveAccessibleName('Mass 1 10.00 mm right, mass 2 10.00 mm right, 0.00 s after release.');
  await guess(page, 'Together');
  await expect(says(page)).toHaveText('');
  await play(page);
  await expect.poll(() => x1(page)).not.toBe(10);
  await expect(says(page)).toHaveText('Together they swing 3.18 times a second, and the middle spring is never stretched.', { timeout: 15_000 });
  await expect(page.getByTestId('v05-end')).toBeVisible();
  await opposite(page);
  await play(page);
  await expect(says(page)).toHaveText('Opposite, with the middle spring working, they swing 4.77 times a second.', { timeout: 15_000 });
  await expect(page.getByTestId('v05-experiment')).toHaveAttribute('data-explored', 'true');
  await expect(page.getByTestId('v05-trace').locator('[data-faint]')).toHaveCount(2);
  await more(page);
  await expect(page.getByTestId('v05-equation')).toHaveText('The frequency equation: 4ω⁴ − 5 200ω² + 1 440 000 = 0, so ω² = 400 or 900.');
  await expect(page.locator('[data-node]')).toHaveCount(1);
  await expect(page.getByTestId('v05-table').locator('tbody tr')).toHaveCount(25);
  expect(errors).toEqual([]);
});

test('V05 activity 2: pull, release, and the weak middle spring', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await guess(page, 'Stays still');
  await play(page);
  await expect(says(page)).toHaveText('Pull the left mass first.');
  await page.getByTestId('v05-pull-down').click();
  await page.getByTestId('v05-pull-down').click();
  await expect(page.getByTestId('v05-pull-text')).toHaveText('8 mm');
  await page.getByTestId('v05-release').click();
  await expect(says(page)).toContainText('the second swings the full 8 mm', { timeout: 15_000 });
  await expect(page.getByTestId('v05-experiment')).toHaveAttribute('data-explored', 'true');
  await more(page);
  await expect(page.getByTestId('v05-shares')).toHaveText('The motion is a mix of the two ways, with shares 4.00 mm and 4.00 mm.');
  await expect(page.getByTestId('v05-values').locator('tbody tr')).toHaveCount(4);
  await page.getByTestId('v05-weak').check();
  await expect(page.getByTestId('v05-rate-badge')).toHaveText('Slowed 2 times');
  await jumpTo(page, '3.2');
  await expect(says(page)).toHaveText('With a weak middle spring the hand-over takes ten times as long, 3.14 s.');
});

test('V05 activity 3: the curve grows point by point until the machine stands still', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await guess(page, 'One setting is best');
  await expect(page.getByTestId('v05-curve').locator('[data-dot]')).toHaveCount(1);
  await play(page);
  const held = await x1(page);
  await expect.poll(() => x1(page)).not.toBe(held);
  for (let i = 0; i < 6; i++) await page.getByTestId('v05-spring-up').click();
  await expect(says(page)).toHaveText('With the 1600 N/m spring the machine stands still, and the small mass swings 25.0 mm instead.');
  expect(await x1(page)).toBe(0);
  await page.getByTestId('v05-spring-up').click();
  await expect(page.getByTestId('v05-experiment')).toHaveAttribute('data-explored', 'true');
  await expect(page.getByTestId('v05-curve').locator('[data-dot]')).toHaveCount(8);
  await expect(page.getByTestId('v05-sides')).toBeVisible();
  await more(page);
  await expect(page.getByTestId('v05-nine').locator('tbody tr')).toHaveCount(9);
  await expect(page.getByTestId('v05-points').locator('tbody tr')).toHaveCount(8);
  await expect(page.getByTestId('v05-response').locator('[data-line]')).toHaveCount(3);
  await expect(page.getByTestId('v05-next')).toHaveAttribute('href', /lab\/V05\/solve/);
});

test('V05 by keyboard: arrows step the pull, Space releases and stops', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await page.getByTestId('v05-pull').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('v05-pull-text')).toHaveText('9 mm');
  await page.keyboard.press('Space');
  await expect(page.getByTestId('v05-play')).toHaveText('Pause');
  await page.keyboard.press('Space');
  await expect(page.getByTestId('v05-play')).toHaveText('Play');
});

test('V05 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    for (const n of [1, 2, 3]) {
      await page.goto('about:blank'); // a fresh page for each case: the same address alone would keep the state of the last one
      await open(page);
      await activity(page, n);
      await page.locator('.vel-more > summary').click();
      if (n === 2) await page.getByTestId('v05-pull-down').click();
      if (n === 3) await page.getByTestId('v05-spring-up').click(); else await page.getByTestId('v05-forward').click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      const small = await page.getByTestId('v05-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, .v05-check:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    }
  }
});

test('V05 with reduced motion: nothing starts by itself', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  const held = await x1(page);
  await page.waitForTimeout(300);
  expect(await x1(page)).toBe(held);
  await expect(page.getByTestId('v05-play')).toHaveText('Play');
});

test('V05 drags the left mass and opens the systems of two worked examples', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await activity(page, 2);
  const area = page.getByTestId('v05-drag');
  await area.scrollIntoViewIfNeeded();
  const box = (await area.boundingBox())!, unit = (await page.getByTestId('v05-rig').boundingBox())!.width / 320;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 1.2 * 6 * unit, box.y + box.height / 2, { steps: 4 });
  await page.mouse.up();
  await expect(page.getByTestId('v05-pull-text')).toHaveText('6 mm');
  for (const [id, says] of [['P002', 'mass 2 is 3.83 mm right'], ['P004', 'The machine stands still']] as const) {
    await page.goto('/Theory-of-machines/#/lab/V05/solve');
    await page.getByTestId(`v05-open-${id}`).click();
    await expect(page.getByTestId('v05-case-rig')).toBeVisible();
    await page.locator('.vel-more > summary').click();
    await page.getByTestId('v05-case-time').fill(await page.getByTestId('v05-case-time').getAttribute('max') ?? '0');
    await expect(page.getByTestId('v05-case-says')).toContainText(says);
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 720 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
    await page.setViewportSize({ width: 1366, height: 800 });
  }
  expect(errors).toEqual([]);
});

test('V05 drags the left mass twice in a row, and the keyboard still works after', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  // In WebKit a press on a handle can start a text selection that takes the next drag (found in the Friction lessons).
  for (const [way, says] of [[1, '10 mm'], [-1, '1 mm']] as const) {
    const area = page.getByTestId('v05-drag');
    await area.scrollIntoViewIfNeeded();
    const box = (await area.boundingBox())!, x = box.x + box.width / 2, y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(Math.max(2, x + way * 2 * box.width), y, { steps: 5 });
    await page.mouse.up();
    await expect(page.getByTestId('v05-pull-text')).toHaveText(says);
  }
  await page.getByTestId('v05-pull').press('ArrowRight');
  await expect(page.getByTestId('v05-pull-text')).toHaveText('2 mm');
});
