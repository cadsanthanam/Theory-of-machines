import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// F02 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/F02-power-screws-screw-jack/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/F02/experiment'); await expect(page.getByTestId('f02-rig')).toBeVisible(); };
const says = (page: Page) => page.getByTestId('f02-says');
const rig = (page: Page) => page.getByTestId('f02-rig');
const travel = async (page: Page) => Number(await rig(page).getAttribute('data-travel'));
const activities = (page: Page) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button');
const activity = (page: Page, n: number) => activities(page).nth(n - 1).click();
const starts = (page: Page, n: number) => page.getByRole('group', { name: 'Starts of the thread' }).getByText(String(n), { exact: true }).click();
const handle = (page: Page) => page.getByRole('slider', { name: 'Turn of the handle' });
const more = (page: Page) => page.locator('.vel-more > summary').click();
/** Drag the end of the handle by a part of the stage's width. */
async function drag(page: Page, dx: number, dy: number) {
  // To the middle of the window: at its top the handle counts as in view but lies under the sticky header.
  await page.getByTestId('f02-drag').evaluate((e) => e.scrollIntoView({ block: 'center' }));
  const stage = (await rig(page).boundingBox())!, box = (await page.getByTestId('f02-drag').boundingBox())!;
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx * stage.width, y + dy * stage.width, { steps: 12 });
  await page.mouse.up();
}
const outside = (page: Page) => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }));
const crowded = (page: Page) => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => {
  const t = [...svg.querySelectorAll('text')].map((e) => ({ name: e.textContent, r: e.getBoundingClientRect() })).filter((e) => e.r.width > 0);
  return t.flatMap((a, i) => t.slice(i + 1).filter((b) => a.r.left < b.r.right - 1 && b.r.left < a.r.right - 1 && a.r.top < b.r.bottom - 4 && b.r.top < a.r.bottom - 4).map((b) => `${a.name} / ${b.name}`));
}));

test('F02 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/F02/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'f02-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'f02-experiment')).toHaveCount(0);
});

test('F02 entry: the single-start jack at rest, with no ramp and no number on the drawing', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(rig(page)).toHaveAccessibleName('Screw jack, one start. One turn of the thread is picked out. At rest, carrying its load.');
  await expect(page.getByTestId('f02-instruction')).toHaveText('Press Unwrap and watch one turn of the thread.');
  await expect(says(page)).toHaveText('');
  await expect(page.getByTestId('f02-ramp')).toHaveCount(0);
  await expect(page.getByTestId('f02-badge')).toHaveCount(0);
  expect(await rig(page).locator('text').allTextContents()).toEqual(['W', 'nut (fixed)']);
  expect(errors).toEqual([]);
});

test('F02 activity 1: unwrap the thread with one and three starts', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByTestId('f02-action').click();
  await expect(says(page)).toHaveText('One turn of the thread is a ramp that rises 6 mm over a run of 84.8 mm: a slope of 4.0°.');
  await starts(page, 3);
  await page.getByTestId('f02-action').click();
  await expect(says(page)).toContainText('climbs 18 mm in one turn');
  await expect(page.getByTestId('f02-found')).toHaveText('The run stays 84.8 mm in every case. Only the rise changes.');
  await expect(activities(page).nth(0)).toHaveAccessibleName('1. Unwrap the thread (explored)');
  await expect(activities(page).nth(1)).toHaveAccessibleName('2. Raise and lower');
});

test('F02 activity 2: turn the handle to raise, play one turn, then lower by dragging', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await handle(page).focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('f02-value')).toHaveText('30°, raising');
  await expect(says(page)).toHaveText('Raising needs 24.10 N·m at the thread.');
  await expect(rig(page).locator('[data-turning] text')).toHaveText('torque to raise');
  await expect(activities(page).nth(1)).toHaveAccessibleName('2. Raise and lower');
  expect(await travel(page)).toBeCloseTo(0.5, 3);
  await page.getByTestId('f02-play').click();
  await expect(page.getByTestId('f02-play')).toHaveText('Pause');
  await expect.poll(() => travel(page)).toBeGreaterThan(1);
  await expect(page.getByTestId('f02-note')).toHaveText('One turn done. Press Reset this to start again.', { timeout: 8000 });
  expect(await travel(page)).toBe(6);
  await expect(page.getByTestId('f02-rate-badge')).toHaveText('Not to time');
  await page.getByTestId('f02-reset').click();
  expect(await travel(page)).toBe(0);
  // Lowering turns the handle clockwise seen from above, so it comes round in front of the screw: the pointer goes down and left.
  await drag(page, -0.2, 0.12);
  await expect(page.getByTestId('f02-value')).toContainText('lowering');
  await expect(says(page)).toContainText('Lowering still needs 8.47 N·m');
  await expect(rig(page).locator('[data-turning] text')).toHaveText('torque to lower');
  await expect(activities(page).nth(1)).toHaveAccessibleName('2. Raise and lower (explored)');
  expect(await travel(page)).toBeLessThan(0);
  // A second drag straight after the first moves the handle again, with no text selected to get in its way.
  const degrees = async () => Number.parseFloat((await page.getByTestId('f02-value').textContent())!);
  const first = await degrees();
  await drag(page, -0.25, 0);
  await expect.poll(degrees).toBeGreaterThan(first);
  expect(await page.evaluate(() => String(window.getSelection()))).toBe('');
  // The other way, up and left, goes behind the screw and raises it.
  await page.getByTestId('f02-reset').click();
  await drag(page, -0.2, -0.12);
  await expect(page.getByTestId('f02-value')).toContainText('raising');
  expect(await travel(page)).toBeGreaterThan(0);
});

test('F02 activity 3: let go with one start and three, then add the collar', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await expect(page.getByTestId('f02-play')).toHaveCount(0);
  await page.getByTestId('f02-action').click();
  await expect(page.getByTestId('f02-badge')).toHaveText('Holds its load');
  await starts(page, 3);
  await expect(page.getByTestId('f02-badge')).toHaveCount(0);
  await page.getByTestId('f02-action').click();
  await expect(page.getByTestId('f02-badge')).toHaveText('Runs down');
  await expect(rig(page).locator('[data-runs-down]')).toHaveCount(1);
  await more(page);
  await expect(page.getByTestId('f02-plot')).toBeVisible();
  await page.getByText('Add the collar').click();
  await expect(says(page)).toContainText("but the collar's friction does");
  await expect(rig(page).locator('[data-runs-down]')).toHaveCount(0);
  await page.getByTestId('f02-next').click();
  await expect(page.getByTestId('gear-solve')).toBeVisible();
  await page.getByRole('link', { name: 'Open this case in the lab' }).nth(1).click();
  await expect(page.getByRole('button', { name: '3. Will it run back?' })).toHaveAttribute('aria-current', 'step');
  await expect(page.getByTestId('f02-collar')).toBeChecked();
});

test('F02 More: the work over a turn, the collar, the angle box and Undo', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await handle(page).fill('360');
  await more(page);
  await expect(page.getByTestId('f02-numbers')).not.toContainText('Torque');
  await page.getByRole('group', { name: /^My guess/ }).getByText('Less', { exact: true }).click();
  await expect(page.getByTestId('f02-numbers')).toContainText('24.10 N·m');
  await expect(page.locator('.vel-more')).toContainText('Raising: 151.4 J in, 48 J to the load, 103.4 J to friction.');
  await page.getByText('Add the collar').click();
  await expect(says(page)).toContainText('43.30 N·m');
  await page.getByTestId('f02-undo').click();
  await expect(says(page)).toHaveText('Raising needs 24.10 N·m at the thread.');
  await page.getByTestId('f02-scrub').locator('input[type=text]').fill('90');
  expect(await travel(page)).toBe(1.5);
});

test('F02 at 320 and 390 px: no sideways scroll, labels inside their drawings and apart, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  const check = async (where: string) => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), where).toBeLessThanOrEqual(0);
    await expect.poll(() => outside(page), where).toEqual([]);
    await expect.poll(() => crowded(page), where).toEqual([]);
    const small = await page.getByTestId('f02-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
    expect(small, where).toEqual([]);
  };
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('about:blank'); // a fresh page for each width: the same address alone would keep the state of the last one
    await open(page);
    await more(page);
    for (const n of [1, 3]) { await starts(page, n); await page.getByTestId('f02-action').click(); await check(`unwrap ${n} at ${width}`); }
    await activity(page, 2);
    for (const v of ['-360', '360']) { await page.getByTestId('f02-reset').click(); await handle(page).fill(v); await check(`handle ${v} at ${width}`); }
    await activity(page, 3);
    for (const n of [1, 2, 3]) { await starts(page, n); await page.getByTestId('f02-action').click(); await check(`let go ${n} at ${width}`); }
  }
});

test('F02 with reduced motion: Play steps the handle, and nothing starts by itself', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await activity(page, 2);
  await handle(page).fill('10');
  await page.waitForTimeout(300);
  await expect(page.getByTestId('f02-value')).toHaveText('10°, raising');
  await page.getByTestId('f02-play').click();
  await expect(page.getByTestId('f02-value')).toHaveText('40°, raising');
  await page.waitForTimeout(300);
  await expect(page.getByTestId('f02-value')).toHaveText('40°, raising');
});
