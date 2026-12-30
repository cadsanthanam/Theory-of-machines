import { test, expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The F04 experiment exists only in a preview build that admits it; in production the lesson is not offered.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/F04-friction-clutches/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/F04/experiment'); await expect(page.getByTestId('f04-experiment')).toBeVisible(); };
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const more = (page: Page) => page.locator('.f04-more > summary').click();
const says = (page: Page) => page.getByTestId('f04-says');

/** Drags a slider with the mouse, to the right and then back: both drags must move it. The box is read again each time, as the page may shift. */
async function dragTwice(page: Page, slider: Locator) {
  for (const [from, to] of [[0.2, 0.7], [0.7, 0.35]] as const) {
    await slider.scrollIntoViewIfNeeded();
    const box = (await slider.boundingBox())!, y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width * from, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * to, y, { steps: 8 });
    await page.mouse.up();
    await expect.poll(() => slider.evaluate((e: HTMLInputElement) => (Number(e.value) - Number(e.min)) / (Number(e.max) - Number(e.min))).then((share) => Math.abs(share - to)), `dragged to ${to}`).toBeLessThan(0.08);
  }
}

test('F04 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/F04/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'f04-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'f04-experiment')).toHaveCount(0);
});

test('F04 entry: the clutch at rest with one instruction, nothing said and no errors', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(page.locator('.f04-stage svg[role=img]')).toHaveCount(1);
  await expect(page.getByTestId('f04-instruction')).toHaveText('Add a plate and count the pairs of faces that rub.');
  await expect(says(page)).toHaveText('');
  await expect(page.getByTestId('f04-metrics')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('F04 activity 1 by keyboard: add a plate, then take plates away and press the pedal', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByTestId('f04-add').focus();
  await page.keyboard.press('Space');
  await expect(says(page)).toContainText('Now it holds.');
  await expect(says(page)).toContainText('What you found.');
  await expect(page.getByRole('button', { name: '1. Count the pairs (done)' })).toBeVisible();
  await page.getByTestId('f04-remove').click();
  await expect(says(page)).toContainText('Slips.');
  await page.getByTestId('f04-pedal').click();
  await expect(says(page)).toContainText('Disengaged');
  await more(page);
  await expect(page.getByTestId('f04-packs').locator('tbody tr')).toHaveCount(6);
});

test('F04 activity 2: tilt the faces and read the gain', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  for (let i = 0; i < 3; i++) await page.getByTestId('f04-smaller').click();
  await expect(page.getByTestId('f04-beta')).toHaveText('β = 30°');
  await expect(says(page)).toContainText('2.00 times');
  await expect(says(page)).toContainText('At 12.5° the gain is 4.62.');
});

test('F04 activity 3: play the slip to the meeting point, then on to the solved problems', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await page.getByTestId('f04-play').click();
  await expect(says(page)).toContainText('The speeds meet at 37.5 rad/s after 0.469 s.', { timeout: 15000 });
  await expect(page.getByTestId('f04-play')).toHaveText('Play');
  await page.getByTestId('f04-next').click();
  await expect(page.getByTestId('gear-solve')).toBeVisible();
});

test('F04 lab links: a worked problem opens its activity', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.goto('/Theory-of-machines/#/lab/F04/solve');
  await page.getByRole('link', { name: 'Open this case in the lab' }).nth(1).click();
  await expect(page.getByTestId('f04-experiment')).toHaveAttribute('data-activity', 'A003');
});

test('F04 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    for (const n of [1, 2, 3]) {
      await page.setViewportSize({ width, height: 720 });
      await page.goto('about:blank'); // a fresh page for each case: the same address alone would keep the state of the last one
      await open(page);
      await activity(page, n);
      if (n === 1) await page.getByTestId('f04-add').click();
      if (n === 2) for (let i = 0; i < 6; i++) await page.getByTestId('f04-smaller').click();
      if (n === 3) { await page.getByTestId('f04-play').click(); await expect(says(page)).toContainText('The speeds meet', { timeout: 15000 }); }
      await more(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      const small = await page.getByTestId('f04-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    }
  }
});

test('F04 the time slider follows a second drag as it did the first', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await more(page);
  await dragTwice(page, page.getByTestId('f04-scrub'));
});
