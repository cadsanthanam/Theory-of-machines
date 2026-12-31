import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// C03 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/C03-translating-cam-profiles/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/C03/experiment'); await expect(page.getByTestId('c03-cam')).toBeVisible(); };
const says = (page: Page) => page.getByTestId('c03-says');
const theta = async (page: Page) => Number(await page.getByTestId('c03-experiment').getAttribute('data-theta'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const more = (page: Page) => page.locator('.vel-more > summary').click();
const tip = (page: Page, name: string) => page.getByRole('group', { name: 'The follower’s tip' }).getByText(name, { exact: true }).click();

test('C03 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/C03/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'c03-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'c03-experiment')).toHaveCount(0);
});

test('C03 entry: paused at 0 degrees, the cam turning view and the displacement diagram', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  expect(await theta(page)).toBe(0);
  await expect(page.getByTestId('c03-play')).toHaveText('Play');
  await expect(page.getByTestId('c03-diagram').locator('[data-series]')).toHaveCount(1);
  await page.screenshot({ path: 'w1-evidence/c03-experiment.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('C03 activity 1: hold the cam and step the follower round all twelve stations', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByTestId('c03-hold').click();
  await expect(page.getByTestId('c03-play')).toBeDisabled();
  for (let i = 0; i < 11; i++) await page.getByTestId('c03-station-next').click();
  await expect(says(page)).toHaveText('The twelve dots are the pitch curve: 40 mm from the centre on the low dwell and 60 mm on the high one.');
  await expect(page.locator('[data-station]')).toHaveCount(12);
  await page.screenshot({ path: 'w1-evidence/c03-held.png', fullPage: true });
});

test('C03 activity 2: the cam for each tip, and a flat face on too small a base', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await page.getByTestId('c03-show').click();
  await expect(says(page)).toContainText('9.62 mm inside the roller’s centre');
  await tip(page, 'Flat face');
  await expect(says(page)).toContainText('the face must be 35.00 mm wide');
  await page.screenshot({ path: 'w1-evidence/c03-flat.png', fullPage: true });
  await more(page);
  await page.getByRole('group', { name: 'Base circle for the flat face' }).getByText('15 mm').click();
  await expect(says(page)).toContainText('cannot follow');
  await expect(page.locator('[data-back]')).not.toHaveCount(0);
  await expect(page.locator('[data-back]').first()).not.toHaveCSS('stroke', 'none');
  await expect(page.locator('[data-turnback]').first()).not.toHaveCSS('stroke', 'none');
  await page.screenshot({ path: 'w1-evidence/c03-turns-back.png', fullPage: true });
});

test('C03 activity 3: turning through both strokes gives the sentence for each line', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  const slider = page.getByRole('slider', { name: /^Cam angle/ });
  await slider.fill('300');
  await expect(says(page)).toHaveText('The angle reaches 17.0° on the rise and 22.2° on the quicker return.');
  await page.getByRole('group', { name: 'The follower’s line' }).getByText('5 mm to the right').click();
  await slider.fill('0');
  await slider.fill('300');
  await expect(says(page)).toContainText('The rise drops to 11.5°');
  await slider.fill('60');
  await more(page);
  await expect(page.getByTestId('c03-pressure').locator('[data-series]').first()).toBeAttached();
  await page.screenshot({ path: 'w1-evidence/c03-pressure.png', fullPage: true });
});

test('C03 by keyboard and by Play: the cam turns, pauses and stops on a join', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const slider = page.getByRole('slider', { name: /^Cam angle/ });
  await slider.fill('117');
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  expect(await theta(page)).toBe(120);
  await page.keyboard.press('PageUp');
  expect(await theta(page)).toBe(150);
  await page.getByTestId('c03-play').click();
  await expect.poll(() => theta(page)).toBeGreaterThan(160);
  await page.getByTestId('c03-play').click();
  const held = await theta(page);
  await page.waitForTimeout(300);
  expect(await theta(page)).toBe(held);
});

test('C03 placing your own points draws your curve', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await more(page);
  for (const [station, distance] of [['0', '40'], ['120', '60'], ['150', '60'], ['180', '60'], ['300', '40'], ['330', '40']] as const) {
    await page.getByTestId('c03-mark-station').selectOption(station);
    await page.getByTestId('c03-mark-distance').fill(distance);
    await page.getByTestId('c03-mark').click();
  }
  await expect(page.getByTestId('c03-mark-says')).toContainText('where it belongs');
  await page.getByTestId('c03-draw').click();
  await expect(page.locator('[data-curve=yours]')).toBeAttached();
  await page.screenshot({ path: 'w1-evidence/c03-construct.png', fullPage: true });
});

test('C03 changing the cam: a refused value keeps the previous cam', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await more(page);
  await page.getByTestId('c03-field-base').fill('5');
  await page.getByTestId('c03-field-base').press('Enter');
  await expect(page.getByTestId('c03-error')).toContainText('previous cam');
  await page.getByTestId('c03-field-base').fill('35');
  await page.getByTestId('c03-field-base').press('Enter');
  await expect(page.getByTestId('c03-error')).toHaveCount(0);
});

test('C03 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('about:blank'); // a fresh page for each width
    await open(page);
    await activity(page, width === 320 ? 3 : 2); // the pressure plot on the narrowest screen, the construction on the other
    await more(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    const small = await page.getByTestId('c03-experiment').locator('button:visible, input:visible:not([type=radio]), .gear-option:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
    expect(small).toEqual([]);
    await page.screenshot({ path: `w1-evidence/c03-experiment-${width}.png`, fullPage: true });
  }
});

test('C03 with reduced motion: nothing starts by itself, and Play still turns the cam', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.waitForTimeout(300);
  expect(await theta(page)).toBe(0);
  await page.getByTestId('c03-play').click();
  await expect.poll(() => theta(page)).toBeGreaterThan(5);
});

test('C03 opens a worked example’s cam from its card and builds its points', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/Theory-of-machines/#/lab/C03/solve');
  await page.getByTestId('c03-open-P002').click();
  await expect(page.getByTestId('c03-case')).toContainText('The cam of Worked example');
  await expect(says(page)).toContainText('the face must be');
  await page.getByTestId('c03-hold').click();
  await expect(page.getByTestId('c03-count')).toHaveText('1 of 12 stations');
  await more(page);
  await expect(page.getByTestId('c03-equations')).toBeVisible();
  await expect(page.getByTestId('c03-construct')).toBeVisible();
  await page.getByTestId('c03-next').click();
  await expect(page.getByTestId('c03-open-P002')).toBeVisible();
  expect(errors).toEqual([]);
});

test('C03 activity 2: undo, redo and the learner’s own cam', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await more(page);
  for (const [station, distance] of [[0, 40], [60, 50], [120, 60], [180, 60], [240, 45], [300, 40]] as const) {
    await page.getByTestId('c03-mark-station').selectOption(String(station));
    await page.getByTestId('c03-mark-distance').fill(String(distance));
    await page.getByTestId('c03-mark-direction').fill(String(station));
    await page.getByTestId('c03-mark').click();
  }
  await page.getByTestId('c03-undo').click();
  await expect(page.getByTestId('c03-draw-cam')).toBeDisabled();
  await page.getByTestId('c03-redo').click();
  await page.getByTestId('c03-rings').click();
  await page.getByTestId('c03-draw-cam').click();
  await expect(page.getByTestId('c03-own-cam')).toContainText('drawn from your circles');
});

// WebKit can start a text selection on a press, and the next drag then turns nothing. So the cam is dragged several times in a row.
test('C03 the cam can be dragged twice in a row', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const drawing = page.getByTestId('c03-cam');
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
test('C03 a drag turns the cam by the angle the pointer sweeps about O', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const drawing = page.getByTestId('c03-cam');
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

// The two still drawings under More are not dragged, so a finger on one must still scroll the page.
test('C03 the still drawings under More leave the page free to scroll', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 390, height: 720 });
  await open(page);
  await more(page);
  const stills = page.getByTestId('c03-stills').locator('svg.c03-cam');
  await expect(stills).toHaveCount(2);
  for (const i of [0, 1]) await expect(stills.nth(i)).toHaveCSS('touch-action', 'auto');
  await expect(stills.first()).toHaveCSS('cursor', 'default');
  await expect(page.getByTestId('c03-cam')).toHaveCSS('touch-action', 'none'); // the cam that is turned by hand keeps its drag
});

// A choice that asks for a cam the model refuses leaves the cam on the page, with the model's reason.
test('C03 a tip that the law of the rise does not allow keeps the cam on the page', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await activity(page, 2);
  await more(page);
  await page.getByTestId('c03-tip-select').selectOption('knife-edge');
  await page.getByTestId('c03-riseLaw').selectOption('uniform-velocity');
  await tip(page, 'Roller');
  await expect(page.getByTestId('c03-refused')).toContainText('knife edge only');
  await expect(page.getByTestId('c03-tip-select')).toHaveValue('knife-edge');
  await expect(page.getByTestId('c03-cam')).toBeVisible();
  expect(errors).toEqual([]);
});
