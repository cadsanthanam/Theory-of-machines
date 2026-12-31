import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// F05 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/F05-belt-geometry-speed-ratio/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/F05/experiment'); await expect(page.getByTestId('f05-drive')).toBeVisible(); };
const state = (page: Page) => page.getByTestId('f05-state');
const says = (page: Page) => page.getByTestId('f05-says');
const along = async (page: Page) => Number(await page.getByTestId('f05-experiment').getAttribute('data-along'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const belt = (page: Page, name: 'Open' | 'Crossed') => page.getByRole('group', { name: 'The belt' }).getByText(name, { exact: true }).click();
const more = (page: Page) => page.locator('.vel-more > summary').click();
/** Pairs of labels of one drawing that lie on each other, by more than the slack of a line box. */
const crowded = (page: Page) => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => {
  const t = [...svg.querySelectorAll('text')].map((e) => ({ name: e.textContent, r: e.getBoundingClientRect() })).filter((e) => e.r.width > 0);
  return t.flatMap((a, i) => t.slice(i + 1).filter((b) => a.r.left < b.r.right - 1 && b.r.left < a.r.right - 1 && a.r.top < b.r.bottom - 4 && b.r.top < a.r.bottom - 4).map((b) => `${a.name} / ${b.name}`));
}));
/** Labels that reach outside their drawing. */
const outside = (page: Page) => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }));

test('F05 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/F05/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'f05-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'f05-experiment')).toHaveCount(0);
});

test('F05 entry: the open drive at rest, with no numbers', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(page.getByTestId('f05-play')).toHaveText('Play');
  await expect(state(page)).toHaveText('');
  await expect(page.getByTestId('f05-tiles')).toHaveCount(0);
  await expect(page.getByTestId('f05-drive').locator('text')).toHaveText(['driver (motor)', 'driven (machine)']);
  expect(await along(page)).toBe(0);
  await page.screenshot({ path: 'w1-evidence/f05-experiment.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('F05 activity 1: Play carries the mark round, and both belts lead to the finding', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByTestId('f05-play').click();
  await expect.poll(() => along(page)).toBeGreaterThan(0.5);
  await expect(page.getByText('Slowed down', { exact: true })).toBeVisible();
  await page.screenshot({ path: 'w1-evidence/f05-playing.png', fullPage: true });
  await page.getByTestId('f05-play').click();
  const held = await along(page);
  await page.waitForTimeout(300);
  expect(await along(page)).toBe(held);
  await belt(page, 'Crossed');
  await expect(state(page)).toContainText('the pulleys turn opposite ways');
  await expect(page.locator('[data-over]').first()).not.toHaveCSS('stroke', 'none');
  await page.getByTestId('f05-play').click();
  await expect(says(page)).toContainText('both are wrapped 213.9°');
  await page.getByTestId('f05-play').click();
  await page.screenshot({ path: 'w1-evidence/f05-crossed.png', fullPage: true });
});

test('F05 activity 2: Unroll lays the four parts on the ruler', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await expect(page.getByTestId('f05-parts')).toHaveCount(0);
  await page.getByTestId('f05-unroll').click();
  await expect(page.getByTestId('f05-parts')).toContainText('3518.33 mm', { timeout: 15000 });
  await expect(page.getByTestId('f05-strip').locator('[data-laid]')).toHaveCount(4);
  await expect(page.getByTestId('f05-drive').locator('[data-part]')).toHaveCount(4);
  for (const part of await page.getByTestId('f05-drive').locator('[data-part]').all()) await expect(part).not.toHaveCSS('stroke', 'none');
  await expect(says(page)).toContainText('make 3.518 m of belt');
  await page.screenshot({ path: 'w1-evidence/f05-unrolled.png', fullPage: true });
});

test('F05 activity 3: the wrap falls as the shafts close, and at 340 mm there is no belt', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  const slider = page.getByTestId('f05-slider');
  await slider.fill('2');
  await slider.fill('3');
  await expect(says(page)).toContainText('136.0°');
  await page.screenshot({ path: 'w1-evidence/f05-close.png', fullPage: true });
  await slider.fill('5');
  await expect(state(page)).toContainText('The pulleys would touch.');
  await expect(page.locator('[data-belt]')).toHaveCount(0);
  await page.screenshot({ path: 'w1-evidence/f05-touch.png', fullPage: true });
  // Dragging the large pulley takes it to the nearest step.
  const box = (await page.getByTestId('f05-drive').boundingBox())!;
  await page.mouse.click(box.x + (box.width * (50 + 0.3 * 900)) / 520, box.y + box.height / 2);
  await expect(page.getByTestId('f05-distance')).toHaveText('900 mm');
  await more(page);
  await page.getByTestId('f05-fit').click();
  await expect(state(page)).toContainText('938.20 mm');
  await page.screenshot({ path: 'w1-evidence/f05-fit.png', fullPage: true });
});

test('F05 by keyboard: an arrow takes the shafts one step closer', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await page.getByTestId('f05-slider').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('f05-distance')).toHaveText('900 mm');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('f05-distance')).toHaveText('1200 mm');
});

test('F05 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const [width, n] of [[320, 3], [320, 2], [320, 1], [390, 1]] as const) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('about:blank'); // a fresh page for each width
    await open(page);
    await activity(page, n);
    if (n === 1) { await belt(page, 'Crossed'); await belt(page, 'Open'); }
    if (n === 2) await page.getByTestId('f05-unroll').click();
    if (n === 3) await page.getByTestId('f05-slider').fill('4');
    if (n === 2) await expect(page.getByTestId('f05-parts')).toBeVisible({ timeout: 15000 });
    await page.screenshot({ path: `w1-evidence/f05-experiment-${width}-${n}.png`, fullPage: true });
    await more(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), String(n)).toBeLessThanOrEqual(0);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    const small = await page.getByTestId('f05-experiment').locator('button:visible, input:visible:not([type=radio]), .gear-option:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
    expect(small).toEqual([]);
  }
});

test('F05 with reduced motion: Play steps to the joints and Unroll shows the end at once', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.getByTestId('f05-play').click();
  await expect(page.getByTestId('f05-turned')).toContainText('The motor pulley has turned');
  const first = await along(page);
  await page.waitForTimeout(300);
  expect(await along(page)).toBe(first);
  await page.getByTestId('f05-play').click();
  expect(await along(page)).toBeGreaterThan(first);
  await activity(page, 2);
  await page.getByTestId('f05-unroll').click();
  await expect(page.getByTestId('f05-parts')).toBeVisible();
});

test('F05: a typed distance moves the mark, the joints are marked and an explored activity carries a tick', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const tab = page.getByRole('navigation', { name: 'Activities' }).getByRole('button').first();
  await more(page);
  await page.getByTestId('f05-exact').fill('1.2');
  await expect(page.getByTestId('f05-drive').locator('[data-mark]')).toHaveAttribute('data-piece', 'arc-driver');
  await expect(page.getByTestId('f05-drive').locator('[data-joint]')).toHaveCount(4);
  await expect(page.getByTestId('f05-drive').locator('[data-gamma-mark]')).toHaveCount(1);
  await page.getByTestId('f05-exact').fill('9');
  await expect(page.getByTestId('f05-exact-error')).toHaveText('That point is not on this belt.');
  expect(await along(page)).toBe(1.2);
  await page.getByTestId('f05-exact').fill('0');
  await expect(tab).toHaveAccessibleName('1. Open or crossed');
  await page.getByTestId('f05-play').click();
  await page.getByTestId('f05-play').click();
  await belt(page, 'Crossed');
  await page.getByTestId('f05-play').click();
  await expect(tab).toHaveAccessibleName('1. Open or crossed (explored)');
  await page.getByTestId('f05-play').click();
  await expect(page.getByTestId('f05-short')).toContainText('short of the exact length');
});

test('F05 activity 3: the large pulley is dragged twice running, with no text selected', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  const box = (await page.getByTestId('f05-drive').boundingBox())!;
  const x = (c: number) => Math.round(box.x + 1 + ((box.width - 2) * (50 + 0.3 * c)) / 520), y = Math.round(box.y + box.height / 2);
  for (const [from, to] of [[1200, 600], [600, 900]] as const) {
    await page.mouse.move(x(from), y);
    await page.mouse.down();
    await page.mouse.move(x(to), y, { steps: 8 });
    await page.mouse.up();
    await expect(page.getByTestId('f05-distance')).toHaveText(`${to} mm`);
    expect(await page.evaluate(() => String(getSelection()))).toBe('');
  }
});

test('F05 Experiment: no label of a drawing lies on another or leaves it, in the states of the three activities', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const clear = async (state: string) => { await expect.poll(() => outside(page), state).toEqual([]); await expect.poll(() => crowded(page), state).toEqual([]); };
  for (const width of [320, 390, 1366]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('about:blank');
    await open(page);
    await clear(`${width}: entry`);
    await page.getByTestId('f05-play').click();
    await clear(`${width}: open`);
    await belt(page, 'Crossed');
    await more(page);
    await clear(`${width}: crossed, with the two drawings`);
    await activity(page, 2);
    await page.getByTestId('f05-unroll').click();
    await clear(`${width}: unrolled`);
    await activity(page, 3);
    for (let step = 1; step <= 5; step++) { await page.getByTestId('f05-slider').fill(String(step)); await clear(`${width}: step ${step}`); }
  }
});
