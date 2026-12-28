import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// F07 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/F07-brakes-dynamometers/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/F07/experiment'); await expect(page.getByTestId('f07-experiment')).toBeVisible(); };
const state = (page: Page) => page.getByTestId('f07-state');
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const slide = (page: Page, v: number) => page.getByTestId('f07-slider').fill(String(v));
const more = (page: Page) => page.locator('.vel-more > summary').click();

test('F07 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/F07/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'f07-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'f07-experiment')).toHaveCount(0);
});

test('F07 entry: the block brake at rest, with no numbers', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(page.getByTestId('f07-block')).not.toContainText(/\d/);
  await expect(state(page)).toHaveText('');
  await expect(page.getByTestId('f07-tiles')).toHaveCount(0);
  await expect(page.locator('[data-part=lever]')).not.toHaveCSS('stroke', 'none');
  await page.screenshot({ path: 'w1-evidence/f07-experiment.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('F07 activity 1: both directions, then the height at which the brake grips by itself', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByTestId('f07-reverse').click();
  await expect(state(page)).toContainText('23.81 N·m');
  await page.screenshot({ path: 'w1-evidence/f07-block.png', fullPage: true });
  await slide(page, 4);
  await page.screenshot({ path: 'w1-evidence/f07-block-600.png', fullPage: true });
  await page.getByTestId('f07-reverse').click();
  await slide(page, 5);
  await expect(page.getByTestId('f07-badge')).toHaveText('Grips by itself');
  await more(page);
  await expect(page.getByTestId('f07-table')).toBeVisible();
  await page.screenshot({ path: 'w1-evidence/f07-grips.png', fullPage: true });
});

test('F07 activity 2: the band both ways, with the marker', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await slide(page, 50);
  await expect(state(page)).toContainText('Here the band pulls with 980.2 N.');
  await page.screenshot({ path: 'w1-evidence/f07-band.png', fullPage: true });
  await page.getByTestId('f07-reverse').click();
  await expect(state(page)).toContainText('75.04 N·m');
  await more(page);
  await expect(page.getByTestId('f07-plot').locator('[data-series]')).toHaveCount(1);
  await page.screenshot({ path: 'w1-evidence/f07-band-more.png', fullPage: true });
});

test('F07 activity 3: the readings, then the power after a new weight', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await expect(page.getByTestId('f07-tiles')).not.toContainText('kW');
  await page.screenshot({ path: 'w1-evidence/f07-rope-entry.png', fullPage: true });
  await page.getByRole('group', { name: 'Weight' }).getByText('600 N').click();
  await expect(page.getByTestId('f07-says')).toContainText('8.74 kW');
  await expect(page.locator('[data-rope=turn]')).not.toHaveCSS('stroke', 'none');
  await page.screenshot({ path: 'w1-evidence/f07-rope.png', fullPage: true });
});

test('F07 by keyboard: an arrow moves the marker by 2.25°', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await page.getByTestId('f07-slider').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('f07-value')).toContainText('2.25°');
});

test('F07 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const [width, n] of [[320, 1], [320, 2], [320, 3], [390, 1]] as const) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('about:blank'); // a fresh page for each width
    await open(page);
    await activity(page, n);
    if (n === 1) await page.getByTestId('f07-reverse').click();
    else if (n === 2) await slide(page, 30);
    else await page.getByRole('group', { name: 'Weight' }).getByText('200 N').click();
    await page.screenshot({ path: `w1-evidence/f07-experiment-${width}-${n}.png`, fullPage: true });
    await more(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), String(n)).toBeLessThanOrEqual(0);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    const small = await page.getByTestId('f07-experiment').locator('button:visible, input:visible:not([type=radio]), .gear-option:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
    expect(small).toEqual([]);
  }
});
