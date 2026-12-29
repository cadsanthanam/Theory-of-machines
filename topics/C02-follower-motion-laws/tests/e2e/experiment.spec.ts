import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// C02 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/C02-follower-motion-laws/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/C02/experiment'); await expect(page.getByTestId('c02-follower')).toBeVisible(); };
const says = (page: Page) => page.getByTestId('c02-says');
const theta = async (page: Page) => Number(await page.getByTestId('c02-experiment').getAttribute('data-theta'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const more = (page: Page) => page.locator('.vel-more > summary').click();

test('C02 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/C02/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'c02-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'c02-experiment')).toHaveCount(0);
});

test('C02 entry: paused at 0 degrees with the displacement diagram', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  expect(await theta(page)).toBe(0);
  await expect(page.getByTestId('c02-play')).toHaveText('Play');
  await expect(page.getByTestId('c02-rate')).toHaveText('Slowed down 20 times');
  await expect(page.getByTestId('c02-diagram').locator('[data-series]')).toHaveCount(1);
  await page.screenshot({ path: 'w1-evidence/c02-experiment.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('C02 activity 1: Play turns the cam, Pause holds it, and a full turn gives the sentence', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByTestId('c02-play').click();
  await expect.poll(() => theta(page)).toBeGreaterThan(20);
  await page.getByTestId('c02-play').click();
  const held = await theta(page);
  await page.waitForTimeout(300);
  expect(await theta(page)).toBe(held);
  const slider = page.getByRole('slider', { name: /^Cam angle/ });
  await slider.fill('180');
  await slider.fill('360');
  await expect(says(page)).toHaveText('The follower rises 20 mm in the first 120°, waits for 60°, comes back in 90° and waits again for 90°.');
});

test('C02 by keyboard: arrows 5 degrees stopping on a join, Page Up 30, Space plays', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const slider = page.getByRole('slider', { name: /^Cam angle/ });
  await slider.fill('117');
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  expect(await theta(page)).toBe(120);
  await page.keyboard.press('PageUp');
  expect(await theta(page)).toBe(150);
  await page.keyboard.press('Space');
  await expect(page.getByTestId('c02-play')).toHaveText('Pause');
  await page.keyboard.press('Space');
  await expect(page.getByTestId('c02-play')).toHaveText('Play');
});

test('C02 activity 2: the law sentence after velocity is shown, and the table of laws', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await page.getByRole('group', { name: 'Law for the rise' }).getByText('Cycloidal').click();
  await page.getByTestId('c02-show').click();
  await expect(says(page)).toContainText('largest peak acceleration of the four, 12.6 m/s².');
  await more(page);
  await expect(page.getByTestId('c02-laws').locator('tbody tr')).toHaveCount(4);
  await page.screenshot({ path: 'w1-evidence/c02-laws.png', fullPage: true });
});

test('C02 activity 3: stepping onto the start of the rise names the jump', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  for (let i = 0; i < 10; i++) await page.getByTestId('c02-forward').click();
  await expect(says(page)).toHaveText('The acceleration goes from 0 to 9.87 m/s² in no time at all, so the jerk here is not a finite number.');
  await page.getByRole('group', { name: 'Law for the rise' }).getByText('Uniform velocity').click();
  await expect(page.getByTestId('c02-not-finite')).toBeVisible();
  await more(page);
  await expect(page.getByTestId('c02-jerk').locator('[data-series]').first()).toBeAttached();
  await page.screenshot({ path: 'w1-evidence/c02-jumps.png', fullPage: true });
});

test('C02 changing the program: a refused value keeps the previous motion', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await more(page);
  await page.getByTestId('c02-field-lift').fill('80');
  await page.getByTestId('c02-field-lift').press('Enter');
  await expect(page.getByTestId('c02-error')).toContainText('previous motion');
  await page.getByTestId('c02-field-lift').fill('30');
  await page.getByTestId('c02-field-lift').press('Enter');
  await expect(page.getByTestId('c02-error')).toHaveCount(0);
});

test('C02 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('about:blank'); // a fresh page for each width
    await open(page);
    await activity(page, 3);
    await more(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    const small = await page.getByTestId('c02-experiment').locator('button:visible, input:visible:not([type=radio]), .gear-option:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
    expect(small).toEqual([]);
    await page.screenshot({ path: `w1-evidence/c02-experiment-${width}.png`, fullPage: true });
  }
});

test('C02 with reduced motion: nothing starts by itself, and Play still turns the cam', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.waitForTimeout(300);
  expect(await theta(page)).toBe(0);
  await page.getByTestId('c02-play').click();
  await expect.poll(() => theta(page)).toBeGreaterThan(5);
});

test('C02 opens a worked example’s motion from its card', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/Theory-of-machines/#/lab/C02/solve');
  await page.getByTestId('c02-open-P002').click();
  await expect(page.getByTestId('c02-case')).toContainText('The motion of Worked example');
  await expect(page.getByTestId('c02-says')).toContainText('The follower rises');
  await more(page);
  await expect(page.getByTestId('c02-times')).toContainText('one turn takes');
  await page.getByTestId('c02-next').click();
  await expect(page.getByTestId('c02-open-P002')).toBeVisible();
  expect(errors).toEqual([]);
});

test('C02 draws the chapter cam under the follower and turns it with the slider', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const cam = page.locator('[data-testid=c02-follower] [data-cam]');
  const before = await cam.getAttribute('points');
  await page.getByLabel(/^Cam angle:/).fill('90');
  expect(await cam.getAttribute('points')).not.toBe(before);
  await activity(page, 2);
  await page.getByRole('group', { name: 'Law for the rise' }).getByRole('radio', { name: 'Cycloidal' }).check();
  await expect(cam).toHaveCount(0);
});

// WebKit can start a text selection on a press, and the next drag then turns nothing. So the cam is dragged several times in a row.
test('C02 the cam can be dragged twice in a row', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const drawing = page.getByTestId('c02-follower');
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
test('C02 a drag turns the cam by the angle the pointer sweeps about O', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await expect(page.getByTestId('c02-follower')).toHaveAttribute('aria-label', /roller rests on/);
  const drawing = page.getByTestId('c02-follower');
  await drawing.scrollIntoViewIfNeeded();
  // O on the screen, found from inside the drawing's border.
  const o = await drawing.evaluate((el) => {
    const svg = el as unknown as SVGSVGElement, outer = svg.getBoundingClientRect(), css = getComputedStyle(svg), view = svg.viewBox.baseVal;
    const left = parseFloat(css.borderLeftWidth), top = parseFloat(css.borderTopWidth), scale = (outer.width - left - parseFloat(css.borderRightWidth)) / view.width;
    return { x: outer.left + left + (120 - view.x) * scale, y: outer.top + top + (200 - view.y) * scale, border: left };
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
