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
/** The optional guess, which opens the results as the action it is about does. */
const guess = (page: Page, name: string) => page.getByRole('radio', { name }).check();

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
  // nothing on the stage is dragged, so a finger that starts on it scrolls the page
  await expect(page.getByTestId('f07-block')).toHaveCSS('touch-action', 'auto');
  await page.screenshot({ path: 'w1-evidence/f07-experiment.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('F07 activity 1: both directions, then the height at which the brake grips by itself', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await expect(state(page)).toHaveText('');
  // the guess is optional: reversing the drum without one shows both torques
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
  await expect(page.getByTestId('f07-slider')).toHaveCount(0);
  await guess(page, 'The lever end');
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
  await guess(page, 'More');
  await page.getByRole('group', { name: 'Weight' }).getByText('600 N').click();
  await expect(page.getByTestId('f07-says')).toContainText('8.74 kW');
  await expect(page.locator('[data-rope=turn]')).not.toHaveCSS('stroke', 'none');
  await page.screenshot({ path: 'w1-evidence/f07-rope.png', fullPage: true });
});

test('F07 by keyboard: an arrow moves the marker by 2.25°', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await guess(page, 'The pin end');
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
    await page.screenshot({ path: `w1-evidence/f07-experiment-${width}-${n}-before.png`, fullPage: true });
    await guess(page, n === 1 ? 'Smaller' : n === 2 ? 'The lever end' : 'More');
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

/** The pairs of labels of a drawing whose boxes cover each other by more than 2 px both ways. */
const overlaps = (page: Page, id: string) => page.getByTestId(id).evaluate((svg) => {
  const boxes = [...svg.querySelectorAll('text')].map((t) => ({ text: t.textContent, r: t.getBoundingClientRect() })), found: string[] = [];
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
    if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 2 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 2) found.push(`${a.text} / ${b.text}`);
  }));
  return found;
});

test('F07 labels of the Experiment drawings do not cover each other, before and after the guess', async ({ page }) => {
  if (mode !== 'preview') return;
  const found: string[] = [];
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    for (const n of [1, 2, 3]) {
      await activity(page, n);
      const id = n === 1 ? 'f07-block' : n === 2 ? 'f07-band' : 'f07-rope';
      for (const after of [false, true]) {
        if (after) await guess(page, n === 1 ? 'Smaller' : n === 2 ? 'The lever end' : 'More');
        const states = n === 1 ? 6 : n === 2 ? 1 : 3;
        for (let i = 0; i < states; i++) for (let turn = 0; turn < (n === 3 ? 1 : 2); turn++) {
          if (n === 1) await slide(page, i);
          if (n === 3) await page.getByRole('radio', { name: `${[200, 400, 600][i]} N` }).check();
          for (const pair of await overlaps(page, id)) found.push(`${width} px, activity ${n}, state ${i}, turn ${turn}, ${after ? 'after' : 'before'}: ${pair}`);
          if (n !== 3) await page.getByTestId('f07-reverse').click();
        }
      }
    }
  }
  expect(found).toEqual([]);
});

test('F07 activity 1: the change named, the lever alone under More, and the explored mark', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  // absent on entry: no change named, no lever alone, no mark
  for (const id of ['f07-change', 'f07-explored']) await expect(page.getByTestId(id)).toHaveCount(0);
  await expect(page.getByTestId('f07-block').locator('[data-arm]')).toHaveText(['a', 'b', 'c']);
  await more(page);
  await expect(page.getByTestId('f07-free')).toHaveCount(0);
  // after a guess alone the lever is there, and nothing is compared or explored yet
  await guess(page, 'Smaller');
  await expect(page.getByTestId('f07-free').locator('[data-force=pivot]')).toHaveCount(1);
  await expect(page.getByTestId('f07-change')).toHaveCount(0);
  await expect(page.getByTestId('f07-table')).toContainText('108.00 N·m, clockwise');
  await page.getByTestId('f07-reverse').click();
  await expect(page.getByTestId('f07-change')).toContainText('the braking torque is smaller: 23.81 N·m against 26.76 N·m.');
  await expect(page.getByTestId('f07-explored')).toHaveCount(0);
  await slide(page, 5);
  await expect(page.getByTestId('f07-explored')).toHaveText('You have explored this activity.');
  await expect(page.getByRole('navigation', { name: 'Activities' }).getByRole('button').first()).toHaveAccessibleName(/explored$/);
  await page.getByTestId('f07-reset').click();
  await expect(page.getByTestId('f07-explored')).toHaveCount(0);
});

test('F07 activity 2: the table has the points of the plot, and the marker at the tight end completes it', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await page.getByTestId('f07-reverse').click();
  await page.getByTestId('f07-reverse').click();
  await expect(page.getByTestId('f07-explored')).toHaveCount(0);
  await page.getByTestId('f07-slider').focus();
  await page.keyboard.press('End');
  await expect(page.getByTestId('f07-explored')).toBeVisible();
  await more(page);
  await expect(page.getByTestId('f07-points').locator('tbody tr')).toHaveCount(101);
});

test('F07 labels of the lever alone under More do not cover each other', async ({ page }) => {
  if (mode !== 'preview') return;
  const found: string[] = [];
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('about:blank');
    await open(page);
    await guess(page, 'Smaller');
    await more(page);
    for (let i = 0; i < 6; i++) for (let turn = 0; turn < 2; turn++) {
      await slide(page, i);
      for (const pair of await overlaps(page, 'f07-free')) found.push(`${width} px, state ${i}, turn ${turn}: ${pair}`);
      const outside = await page.getByTestId('f07-free').evaluate((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3; }).map((t) => t.textContent); });
      for (const text of outside) found.push(`${width} px, state ${i}, turn ${turn}: ${text} outside`);
      await page.getByTestId('f07-reverse').click();
    }
  }
  expect(found).toEqual([]);
});
