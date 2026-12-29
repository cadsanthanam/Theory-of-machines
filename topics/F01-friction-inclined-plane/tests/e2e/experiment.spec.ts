import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// F01 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/F01-friction-inclined-plane/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/F01/experiment'); await expect(page.getByTestId('f01-rig')).toBeVisible(); };
const says = (page: Page) => page.getByTestId('f01-says');
const slid = async (page: Page) => Number(await page.getByTestId('f01-rig').getAttribute('data-slid'));
const activities = (page: Page) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button');
const activity = (page: Page, n: number) => activities(page).nth(n - 1).click();
const slider = (page: Page) => page.getByRole('slider', { name: /^(Slope of the ramp|Push along the ramp|Angle of the rope above the ramp)$/ });
const play = (page: Page) => page.getByTestId('f01-play').click();
/** Drag the handle of the stage by a part of the stage's width. */
async function drag(page: Page, dx: number, dy: number) {
  await page.getByTestId('f01-rig').scrollIntoViewIfNeeded();
  const stage = (await page.getByTestId('f01-rig').boundingBox())!, box = (await page.getByTestId('f01-drag').boundingBox())!;
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx * stage.width, y + dy * stage.width, { steps: 6 });
  await page.mouse.up();
}

test('F01 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/F01/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'f01-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'f01-experiment')).toHaveCount(0);
});

test('F01 entry: the crate held on the 15 degree ramp, paused, with letters and no numbers on the arrows', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(page.getByTestId('f01-rig')).toHaveAccessibleName('Ramp at 15.0°. The crate is held. Weight 392.4 N down; the ramp pushes 379.0 N at right angles; friction 101.6 N up the slope, of a possible 113.7 N.');
  await expect(page.getByTestId('f01-value')).toHaveText('15°');
  await expect(says(page)).toHaveText('');
  await expect(page.getByTestId('f01-badge')).toHaveCount(0);
  await expect(page.getByTestId('f01-play')).toHaveText('Play');
  await expect(page.getByTestId('f01-rate-badge')).toHaveText('Real speed');
  expect(await page.getByTestId('f01-rig').locator('text').allTextContents()).toEqual(['15.0°', 'W', 'N', 'Ff', 'Crate, 40 kg', '100 N']);
  expect(errors).toEqual([]);
});

test('F01 activity 1: tilt the ramp, then release the sliding crate to the end of its run', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await slider(page).focus();
  for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('f01-value')).toHaveText('20°');
  await expect(says(page)).toHaveText('Sliding down the slope. Friction 92.2 N up the slope.');
  await expect(page.getByTestId('f01-badge')).toHaveText('Sliding');
  await page.keyboard.press('Space');
  await expect(page.getByTestId('f01-play')).toHaveText('Pause');
  await expect.poll(() => slid(page)).toBeLessThan(-0.05);
  await expect(page.getByTestId('f01-note')).toHaveText('The crate has slid 2 m and reached the end of its run. Press Reset this to start again.', { timeout: 8000 });
  expect(await slid(page)).toBe(-2);
  await expect(page.getByTestId('f01-motion')).toHaveText('After 1.95 s: slid 2.00 m down the slope, moving at 2.05 m/s.');
  await expect(page.getByTestId('f01-play')).toHaveText('Play');
  await page.getByTestId('f01-reset').click();
  expect(await slid(page)).toBe(0);
  await expect(page.getByTestId('f01-value')).toHaveText('15°');
});

test('F01 Play slows 4 times on request, and Pause holds the crate', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await slider(page).fill('20');
  await page.locator('.vel-more > summary').click();
  await page.getByTestId('f01-rate').selectOption('4');
  await expect(page.getByTestId('f01-rate-badge')).toHaveText('Slowed 4 times');
  await play(page);
  await expect.poll(() => slid(page)).toBeLessThan(-0.02);
  await play(page);
  const held = await slid(page);
  await page.waitForTimeout(300);
  expect(await slid(page)).toBe(held);
});

test('F01 dragging: the end of the ramp, the tail of the push and the rope', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await drag(page, 0, -0.5);
  await expect(page.getByTestId('f01-value')).toHaveText('30°');
  await drag(page, 0, 0.6);
  await expect(page.getByTestId('f01-value')).toHaveText('0°');
  await expect(says(page)).toHaveText('Held. No friction is needed: the forces balance on their own.');
  await activity(page, 2);
  await drag(page, -0.3, 0.11);
  await expect(page.getByTestId('f01-value')).not.toHaveText('0 N');
  await page.locator('.vel-more > summary').click();
  await expect(page.getByTestId('f01-table').locator('tbody tr')).toHaveCount(1);
  await activity(page, 3);
  await drag(page, -0.02, -0.1);
  await expect(page.getByTestId('f01-value')).not.toHaveText('0°');
  await expect(page.getByTestId('f01-mark')).toContainText('Least so far');
});

test('F01 activity 2: friction turns round as the push grows, then the crate slides up', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await slider(page).fill('50');
  await expect(says(page)).toHaveText('Held. Friction 84.2 N up the slope, of a possible 110.6 N.');
  await slider(page).fill('200');
  await expect(says(page)).toHaveText('Held. Friction 65.8 N down the slope, of a possible 110.6 N.');
  await slider(page).fill('250');
  await expect(says(page)).toHaveText('Sliding up the slope. Friction 92.2 N down the slope.');
  await expect(page.getByTestId('f01-found')).toContainText('The crate starts up at 244.8 N.');
  await play(page);
  await expect.poll(() => slid(page)).toBeGreaterThan(0.05);
});

test('F01 activity 3: the least pull so far, with nothing to play', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await expect(page.getByTestId('f01-play')).toHaveCount(0);
  await expect(page.getByTestId('f01-pull')).toHaveText('Pull needed to start it up: 244.8 N');
  await slider(page).fill('10');
  await slider(page).fill('30');
  await expect(page.getByTestId('f01-mark')).toHaveText('Least so far: 236.1 N at 10° (dotted line)');
  await expect(page.getByTestId('f01-found')).toContainText('The least pull is 234.5 N');
  await expect(activities(page).nth(2)).toHaveAccessibleName('3. Find the easiest pull (explored)');
  await expect(activities(page).nth(0)).toHaveAccessibleName('1. Tilt the ramp');
  await activity(page, 1);
  await expect(activities(page).nth(2)).toContainText('✓'); // the mark stays when another activity is open
  await activity(page, 3);
  await slider(page).fill('30');
  await page.getByTestId('f01-next').click();
  await expect(page.getByTestId('gear-solve')).toBeVisible();
  await page.getByRole('link', { name: 'Open this case in the lab' }).click();
  await expect(page.getByRole('button', { name: '2. Push it up' })).toHaveAttribute('aria-current', 'step');
  await expect(page.getByTestId('f01-value')).toHaveText('0 N');
});

test('F01 More: the numbers, the total push R, the time box and Undo', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.locator('.vel-more > summary').click();
  await expect(page.getByTestId('f01-numbers')).toContainText('379.0 N');
  await page.getByText('Show the ramp’s total push R').click();
  await expect(page.getByTestId('f01-rig').locator('[data-arrow=R]')).toHaveCount(1);
  await slider(page).fill('20');
  await page.getByTestId('f01-time').locator('input[type=text]').fill('1');
  expect(await slid(page)).toBeCloseTo(-0.525, 2);
  await page.getByTestId('f01-undo').click();
  await expect(page.getByTestId('f01-value')).toHaveText('15°');
});

test('F01 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('about:blank'); // a fresh page for each width: the same address alone would keep the state of the last one
    await open(page);
    await page.locator('.vel-more > summary').click();
    for (const n of [1, 2, 3]) {
      await activity(page, n);
      await slider(page).fill(n === 2 ? '250' : n === 1 ? '20' : '30');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      const small = await page.getByTestId('f01-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    }
  }
});

test('F01 with reduced motion: the learner still runs the slide, and nothing starts by itself', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await slider(page).fill('20');
  await page.waitForTimeout(300);
  expect(await slid(page)).toBe(0);
  await play(page);
  await expect.poll(() => slid(page)).toBeLessThan(-0.05);
});
