import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// C04 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/C04-oscillating-roller-cam/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/C04/experiment'); await expect(page.getByTestId('c04-cam')).toBeVisible(); };
const says = (page: Page) => page.getByTestId('c04-says');
const theta = async (page: Page) => Number(await page.getByTestId('c04-experiment').getAttribute('data-theta'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const more = (page: Page) => page.locator('.vel-more > summary').click();

test('C04 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/C04/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'c04-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'c04-experiment')).toHaveCount(0);
});

test('C04 entry: paused at 0 degrees with the arm, the cam and the swing diagram', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  expect(await theta(page)).toBe(0);
  await expect(page.getByTestId('c04-play')).toHaveText('Play');
  await expect(page.getByTestId('c04-diagram').locator('[data-series]')).toHaveCount(1);
  await page.screenshot({ path: 'w1-evidence/c04-experiment.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('C04 activity 1: Play turns the cam, and a full turn gives the sentence', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByTestId('c04-play').click();
  await expect.poll(() => theta(page)).toBeGreaterThan(20);
  await page.getByTestId('c04-play').click();
  const held = await theta(page);
  await page.waitForTimeout(300);
  expect(await theta(page)).toBe(held);
  const slider = page.getByRole('slider', { name: /^Cam angle/ });
  await slider.fill('180');
  await slider.fill('360');
  await expect(says(page)).toContainText('The arm starts 28.1° above the line of centres');
});

test('C04 activity 2: hold the cam, step the pivot round, then show the cam', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await page.getByTestId('c04-hold').click();
  for (let i = 0; i < 11; i++) await page.getByTestId('c04-station-next').click();
  await expect(says(page)).toContainText('the twelve dots are the pitch curve');
  await expect(page.locator('[data-station]')).toHaveCount(12);
  await page.getByTestId('c04-show').click();
  await expect(page.locator('[data-curve=cam]')).toBeAttached();
  await page.screenshot({ path: 'w1-evidence/c04-held.png', fullPage: true });
  await more(page);
  await page.getByRole('group', { name: /^A short return/ }).getByText('10 mm').click();
  await expect(page.getByTestId('c04-verdict')).toContainText('cannot follow');
  await expect(page.locator('[data-back]').first()).not.toHaveCSS('stroke', 'none');
  await expect(page.locator('[data-turnback]').first()).not.toHaveCSS('stroke', 'none');
  await page.screenshot({ path: 'w1-evidence/c04-turns-back.png', fullPage: true });
});

test('C04 activity 3: turning both strokes in each direction compares the two directions', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await page.getByRole('slider', { name: /^Cam angle/ }).fill('270');
  await page.getByTestId('c04-reverse').click();
  await expect(says(page)).toHaveText('');
  await page.getByRole('slider', { name: /^Cam angle/ }).fill('0');
  await expect(says(page)).toHaveText('Anticlockwise the largest pressure angle is 12.6° on the rise and 27.4° on the return; clockwise it is 22.9° and 17.7°.');
  const slider = page.getByRole('slider', { name: /^Cam angle/ });
  await slider.fill('50');
  await more(page);
  await expect(page.getByTestId('c04-pressure').locator('[data-series]')).toHaveCount(2);
  await page.screenshot({ path: 'w1-evidence/c04-pressure.png', fullPage: true });
});

test('C04 by keyboard: arrows stop on a join and Page Up steps a station', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const slider = page.getByRole('slider', { name: /^Cam angle/ });
  await slider.fill('117');
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  expect(await theta(page)).toBe(120);
  await page.keyboard.press('PageUp');
  expect(await theta(page)).toBe(150);
});

test('C04 placing your own points draws your curve', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await more(page);
  for (const station of ['0', '30', '60', '90', '120', '150']) {
    await page.getByTestId('c04-mark-station').selectOption(station);
    await page.getByTestId('c04-mark-distance').fill('50');
    await page.getByTestId('c04-mark-direction').fill(station);
    await page.getByTestId('c04-mark').click();
  }
  await expect(page.getByTestId('c04-mark-says')).not.toHaveText('');
  await page.getByTestId('c04-draw').click();
  await expect(page.locator('[data-curve=yours]')).toBeAttached();
  await page.screenshot({ path: 'w1-evidence/c04-construct.png', fullPage: true });
});

test('C04 changing the follower: a refused value keeps the previous cam', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await more(page);
  await page.getByTestId('c04-field-arm').fill('20');
  await page.getByTestId('c04-field-arm').press('Enter');
  await expect(page.getByTestId('c04-error')).toContainText('previous cam');
  await page.getByTestId('c04-field-arm').fill('80');
  await page.getByTestId('c04-field-arm').press('Enter');
  await expect(page.getByTestId('c04-error')).toHaveCount(0);
});

test('C04 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('about:blank'); // a fresh page for each width
    await open(page);
    await activity(page, 3);
    await more(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    const small = await page.getByTestId('c04-experiment').locator('button:visible, input:visible:not([type=radio]), .gear-option:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
    expect(small).toEqual([]);
    await page.screenshot({ path: `w1-evidence/c04-experiment-${width}.png`, fullPage: true });
  }
});

test('C04 with reduced motion: nothing starts by itself, and Play still turns the cam', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.waitForTimeout(300);
  expect(await theta(page)).toBe(0);
  await page.getByTestId('c04-play').click();
  await expect.poll(() => theta(page)).toBeGreaterThan(5);
});

test('C04 opens a worked example’s cam from its card and builds its points', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/Theory-of-machines/#/lab/C04/solve');
  await page.getByTestId('c04-open-P001').click();
  await expect(page.getByTestId('c04-case')).toContainText('The cam of Worked example');
  await expect(says(page)).toContainText('The arm starts');
  await page.getByTestId('c04-hold').click();
  await expect(page.getByTestId('c04-count')).toHaveText('1 of 12 stations');
  await more(page);
  await expect(page.getByTestId('c04-rate-table')).toBeVisible();
  await expect(page.getByTestId('c04-construct')).toBeVisible();
  await page.getByTestId('c04-next').click();
  await expect(page.getByTestId('c04-open-P001')).toBeVisible();
  expect(errors).toEqual([]);
});

// WebKit can start a text selection on a press, and the next drag then turns nothing. So the cam is dragged several times in a row.
test('C04 the cam can be dragged twice in a row', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const drawing = page.getByTestId('c04-cam');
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
test('C04 a drag turns the cam by the angle the pointer sweeps about O', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const drawing = page.getByTestId('c04-cam');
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
