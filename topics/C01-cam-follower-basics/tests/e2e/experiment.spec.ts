import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// C01 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/C01-cam-follower-basics/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/C01/experiment'); await expect(page.getByTestId('c01-cam')).toBeVisible(); };
const says = (page: Page) => page.getByTestId('c01-says');
const theta = async (page: Page) => Number(await page.getByTestId('c01-experiment').getAttribute('data-theta'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const more = (page: Page) => page.locator('.vel-more > summary').click();

test('C01 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/C01/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'c01-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'c01-experiment')).toHaveCount(0);
});

test('C01 entry: paused at 0 degrees, roller in line, circles hidden', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  expect(await theta(page)).toBe(0);
  await expect(page.getByTestId('c01-play')).toHaveText('Play');
  await expect(page.getByTestId('c01-cam').locator('[data-curve=pitch]')).toHaveCount(0);
  await expect(page.getByTestId('c01-cam')).toHaveAccessibleName('Disc cam turned 0°. The roller follower, in line, is 0.00 mm above its lowest position.');
  await expect(page.getByTestId('c01-diagram').locator('[data-series]')).toHaveCount(1);
  await page.screenshot({ path: 'w1-evidence/c01-experiment.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('C01 activity 1: Play turns the cam, Pause holds it, and a full turn with the circles gives the sentence', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByTestId('c01-play').click();
  await expect.poll(() => theta(page)).toBeGreaterThan(5);
  await page.getByTestId('c01-play').click();
  const held = await theta(page);
  await page.waitForTimeout(300);
  expect(await theta(page)).toBe(held);
  await page.getByTestId('c01-show').click();
  await expect(page.getByTestId('c01-cam').locator('[data-curve]')).toHaveCount(4);
  await more(page);
  for (let i = 0; i < 12; i++) await page.getByTestId('c01-step30').click();
  await expect(says(page)).toHaveText('The roller’s centre stays on a circle 10 mm larger in radius than the disc, with the same centre: 50 mm.');
  await page.screenshot({ path: 'w1-evidence/c01-circles.png', fullPage: true });
});

test('C01 by keyboard: arrows turn the cam 5 degrees, Page Up 30, Space plays and pauses', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const slider = page.getByRole('slider', { name: /^Cam angle/ });
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  expect(await theta(page)).toBe(5);
  await page.keyboard.press('PageUp');
  expect(await theta(page)).toBe(35);
  await page.keyboard.press('Space');
  await expect(page.getByTestId('c01-play')).toHaveText('Pause');
  await expect.poll(() => theta(page)).toBeGreaterThan(36);
  await page.keyboard.press('Space');
  await expect(page.getByTestId('c01-play')).toHaveText('Play');
});

test('C01 dragging on the drawing turns the cam', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const cam = page.getByTestId('c01-cam');
  await cam.scrollIntoViewIfNeeded();
  const box = (await cam.boundingBox())!, o = (await cam.locator('[data-point=O]').boundingBox())!;
  const ox = o.x + o.width / 2, oy = o.y + o.height / 2, r = box.width / 4;
  await page.mouse.move(ox + r, oy);
  await page.mouse.down();
  await page.mouse.move(ox, oy - r, { steps: 8 });
  await page.mouse.up();
  expect(await theta(page)).toBeGreaterThan(85);
  expect(await theta(page)).toBeLessThan(95);
});

test('C01 activity 2: at a quarter turn the three followers differ', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await more(page);
  for (let i = 0; i < 3; i++) await page.getByTestId('c01-step30').click();
  await expect(says(page)).toHaveText('Same cam, same 20 mm lift, but at a quarter turn the flat face is up 10.00 mm and the knife edge only 8.73 mm.');
  await page.getByRole('group', { name: 'Follower', exact: true }).getByText('Flat face').click();
  await expect(page.getByTestId('c01-diagram').locator('[data-series]')).toHaveCount(3);
  await expect(page.getByTestId('c01-table').locator('thead th')).toHaveCount(5);
  await page.screenshot({ path: 'w1-evidence/c01-swap.png', fullPage: true });
});

test('C01 activity 3 and typed sizes', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await page.getByRole('group', { name: 'Follower’s line' }).getByText('10 mm right').click();
  await more(page);
  for (let i = 0; i < 14; i++) await page.getByTestId('c01-step30').click();
  await expect(says(page)).toHaveText('The knife edge now lifts 20.71 mm and takes 188° to rise.');
  await page.screenshot({ path: 'w1-evidence/c01-line.png', fullPage: true });
  await page.getByTestId('c01-size-disc').fill('500');
  await page.getByTestId('c01-size-disc').press('Enter');
  await expect(page.getByTestId('c01-sizes-error')).toContainText('The drawing shows the previous cam.');
  await page.getByTestId('c01-size-disc').fill('60');
  await page.getByTestId('c01-size-disc').press('Enter');
  await expect(page.getByTestId('c01-sizes-error')).toHaveCount(0);
});

test('C01 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('about:blank'); // a fresh page for each width
    await open(page);
    await page.getByTestId('c01-show').click();
    await more(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    const small = await page.getByTestId('c01-experiment').locator('button:visible, input:visible:not([type=radio]), .gear-option:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
    expect(small).toEqual([]);
    await page.screenshot({ path: `w1-evidence/c01-experiment-${width}.png`, fullPage: true });
  }
});

test('C01 with reduced motion: nothing starts by itself, and Play still turns the cam', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.waitForTimeout(300);
  expect(await theta(page)).toBe(0);
  await page.getByTestId('c01-play').click();
  await expect.poll(() => theta(page)).toBeGreaterThan(5);
});

test('C01 a problem opens its cam: a worked example at once, a practice problem after its solution', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/Theory-of-machines/#/lab/C01/solve');
  await page.getByTestId('c01-open-P005').click();
  await expect(page.getByTestId('c01-case')).toContainText('The cam of Worked example 3.');
  await expect(says(page)).toContainText('The knife edge is lowest, 28.28 mm');
  await expect(page.getByTestId('c01-diagram').locator('[data-series]')).toHaveCount(3);
  await expect(page.getByRole('navigation', { name: 'Activities' })).toHaveCount(0);
  await page.screenshot({ path: 'w1-evidence/c01-case.png', fullPage: true });
  await page.getByTestId('c01-next').click();
  const card = page.getByTestId('gear-C01-P004');
  await expect(card.getByTestId('c01-open-P004')).toHaveCount(0);
  await expect(card.getByRole('textbox').first()).toBeVisible(); // .all() does not wait for the card to be drawn
  for (const box of await card.getByRole('textbox').all()) await box.fill('1');
  await card.getByTestId('gear-check').click();
  await card.getByTestId('gear-solution-button').click();
  await card.getByTestId('c01-open-P004').click();
  await expect(says(page)).toContainText('it takes 189.2° to rise and 170.8° to return.');
  await page.getByRole('link', { name: 'Back to the three activities' }).click();
  await expect(page.getByRole('navigation', { name: 'Activities' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('C01 bands, dots and the explored mark', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const diagram = page.getByTestId('c01-diagram');
  await expect(diagram.locator('.plot-legend li')).toHaveText(['rise', 'return']);
  await expect(diagram.locator('[data-dot]')).toHaveCount(2);
  await activity(page, 3);
  await page.getByRole('group', { name: 'Follower’s line' }).getByText('10 mm right').click();
  await more(page);
  for (let i = 0; i < 14; i++) await page.getByTestId('c01-step30').click();
  await expect(page.getByTestId('c01-explored-line')).toBeVisible();
  await expect(page.getByTestId('c01-sides').locator('tbody tr')).toHaveCount(6);
  await page.screenshot({ path: 'w1-evidence/c01-sides.png', fullPage: true });
});

// WebKit can start a text selection on a press, and the next drag then turns nothing. So the cam is dragged several times in a row.
test('C01 the cam can be dragged twice in a row', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const drawing = page.getByTestId('c01-cam');
  await drawing.scrollIntoViewIfNeeded();
  const box = (await drawing.boundingBox())!;
  const at = (deg: number) => { const r = Math.min(box.width, box.height) * 0.3; return [box.x + box.width / 2 + r * Math.cos((deg * Math.PI) / 180), box.y + box.height / 2 - r * Math.sin((deg * Math.PI) / 180)] as const; };
  let was = await theta(page);
  for (const [from, to] of [[0, 90], [0, 90], [90, 180], [180, 90]] as const) {
    await page.mouse.move(...at(from));
    await page.mouse.down();
    for (let i = 1; i <= 6; i++) await page.mouse.move(...at(from + ((to - from) * i) / 6));
    await page.mouse.up();
    await expect.poll(async () => Math.abs(((((await theta(page)) - was) % 360) + 540) % 360 - 180), { message: `the drag from ${from} to ${to}` }).toBeGreaterThan(5);
    was = await theta(page);
  }
  expect(await page.evaluate(() => String(getSelection()))).toBe('');
});

// The drawing has a border. A position read from its outer box is a pixel out, which close to the turning centre shows as a wrong angle.
test('C01 a drag turns the cam by the angle the pointer sweeps about O', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const drawing = page.getByTestId('c01-cam');
  await drawing.scrollIntoViewIfNeeded();
  // O on the screen, found from inside the drawing's border.
  const o = await drawing.evaluate((el) => {
    const svg = el as unknown as SVGSVGElement, outer = svg.getBoundingClientRect(), css = getComputedStyle(svg), view = svg.viewBox.baseVal;
    const left = parseFloat(css.borderLeftWidth), top = parseFloat(css.borderTopWidth), scale = (outer.width - left - parseFloat(css.borderRightWidth)) / view.width;
    return { x: outer.left + left + (0 - view.x) * scale, y: outer.top + top + (0 - view.y) * scale, border: left };
  });
  expect(o.border).toBeGreaterThan(0);
  // Whole pixels, 12 px from O: every browser reports those as they are. A browser places a drawing to 1/64 px, under 0.1 degrees here; a pixel is 5 degrees.
  const at = (deg: number) => [Math.round(o.x + 12 * Math.cos((deg * Math.PI) / 180)), Math.round(o.y - 12 * Math.sin((deg * Math.PI) / 180))] as const;
  const angle = ([x, y]: readonly [number, number]) => (Math.atan2(o.y - y, x - o.x) * 180) / Math.PI;
  for (const [first, last] of [[10, 130], [200, 290]] as const) {
    const from = at(first), to = at(last), before = await theta(page), turned = angle(to) - angle(from);
    await page.mouse.move(...from);
    await page.mouse.down();
    await page.mouse.move(...to);
    await expect.poll(async () => Math.abs(((((await theta(page)) - before - turned) % 360) + 540) % 360 - 180), { message: `from ${first} to ${last}` }).toBeLessThan(0.2);
    await page.mouse.up();
  }
});
