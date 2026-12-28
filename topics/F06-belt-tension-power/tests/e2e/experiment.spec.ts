import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// F06 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/F06-belt-tension-power/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/F06/experiment'); await expect(page.getByTestId('f06-pulley')).toBeVisible(); };
const state = (page: Page) => page.getByTestId('f06-state');
const says = (page: Page) => page.getByTestId('f06-says');
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const slide = (page: Page, v: number) => page.getByTestId('f06-slider').fill(String(v));
const more = (page: Page) => page.locator('.vel-more > summary').click();

test('F06 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/F06/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'f06-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'f06-experiment')).toHaveCount(0);
});

test('F06 entry: the belt on its pulley, tight and slack named, with no numbers', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(page.getByTestId('f06-pulley').locator('text')).toHaveText(['tight', 'slack']);
  await expect(state(page)).toHaveText('');
  await expect(page.getByTestId('f06-tiles')).toHaveCount(0);
  await expect(page.locator('[data-belt=tight]')).not.toHaveCSS('fill', 'none');
  await page.screenshot({ path: 'w1-evidence/f06-experiment.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('F06 activity 1: the marker is dragged from the slack end to the tight end', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await slide(page, 54);
  await expect(page.locator('[data-label=marker]')).toContainText('at 89.4°');
  // The button puts the marker at 90°, which its equal steps pass by.
  await page.getByTestId('f06-stop').click();
  await expect(page.locator('[data-label=marker]')).toContainText('615.8 N at 90°');
  // Pressing the belt at its tight end takes the marker there.
  await page.getByTestId('f06-pulley').scrollIntoViewIfNeeded();
  const box = (await page.getByTestId('f06-pulley').boundingBox())!;
  await page.mouse.click(box.x + (box.width * (170 - 12.5)) / 480, box.y + (box.height * (180 - 99)) / 360);
  await expect(page.locator('[data-label=marker]')).toContainText('900.0 N at 165.6°');
  await expect(says(page)).toContainText('2.38 times');
  await page.screenshot({ path: 'w1-evidence/f06-tension.png', fullPage: true });
  await more(page);
  await expect(page.getByTestId('f06-table').locator('tbody tr')).toHaveCount(7);
  await page.getByRole('group', { name: 'The belt' }).getByText('V-belt, 40° groove').click();
  await expect(state(page)).toContainText('7.54 kW');
  await page.screenshot({ path: 'w1-evidence/f06-vbelt.png', fullPage: true });
});

test('F06 activity 2: the load rises until the belt slips, at both settings', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await slide(page, 4);
  await expect(state(page)).toContainText('The belt holds.');
  await expect(page.locator('[data-needed]')).not.toHaveCSS('fill', 'none');
  await expect(page.locator('.f06-bar').first()).toBeVisible();
  await page.screenshot({ path: 'w1-evidence/f06-holds.png', fullPage: true });
  await slide(page, 8);
  await expect(state(page)).toContainText('The belt slips.');
  await page.getByRole('group', { name: 'Initial tension' }).getByText('400 N').click();
  await expect(says(page)).toContainText('2.84 kW');
  await page.screenshot({ path: 'w1-evidence/f06-slips.png', fullPage: true });
});

test('F06 activity 3: the speed rises past the best, and at 55 m/s the belt is slack', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  // On entry the graph has no curve, peak or zero.
  const line = page.getByTestId('f06-plot').locator('[data-series] path');
  await expect(line).toHaveAttribute('d', '');
  await expect(page.getByTestId('f06-experiment')).not.toContainText('Peak');
  await page.screenshot({ path: 'w1-evidence/f06-speed-entry.png', fullPage: true });
  await slide(page, 5);
  await page.getByTestId('f06-hold').click();
  await expect(line).toHaveAttribute('d', '');
  await slide(page, 7);
  await expect(says(page)).toContainText('10.19 kW');
  await expect(page.getByTestId('f06-plot').locator('[data-series]')).toHaveCount(1);
  await expect(line).not.toHaveAttribute('d', '');
  await page.screenshot({ path: 'w1-evidence/f06-speed.png', fullPage: true });
  await slide(page, 11);
  await expect(state(page)).toContainText('Run it slower.');
  await expect(page.locator('[data-belt=loose] path').first()).not.toHaveCSS('stroke', 'none');
  await page.screenshot({ path: 'w1-evidence/f06-loose.png', fullPage: true });
});

test('F06 drawings: only the one that can be dragged keeps a finger from scrolling the page', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await expect(page.getByTestId('f06-pulley')).toHaveCSS('touch-action', 'none');
  await activity(page, 2);
  await expect(page.getByTestId('f06-pulley')).toHaveCSS('touch-action', 'auto');
  await page.goto('/Theory-of-machines/#/lab/F06/concepts');
  await expect(page.locator('.f06-drive').first()).toHaveCSS('touch-action', 'auto');
});

test('F06 by keyboard: an arrow moves the marker one step', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByTestId('f06-slider').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-label=marker]')).toContainText('at 1.7°');
  await page.keyboard.press('End');
  await expect(page.locator('[data-label=marker]')).toContainText('at 165.6°');
});

test('F06 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const [width, n] of [[320, 3], [320, 2], [320, 1], [390, 1]] as const) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('about:blank'); // a fresh page for each width
    await open(page);
    await activity(page, n);
    await slide(page, n === 1 ? 100 : 5);
    await page.screenshot({ path: `w1-evidence/f06-experiment-${width}-${n}.png`, fullPage: true });
    await more(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), String(n)).toBeLessThanOrEqual(0);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    const small = await page.getByTestId('f06-experiment').locator('button:visible, input:visible:not([type=radio]), .gear-option:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
    expect(small).toEqual([]);
  }
});
