import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// C05 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/C05-cam-design-constraints/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/C05/experiment'); await expect(page.getByTestId('c05-cam')).toBeVisible(); };
const says = (page: Page) => page.getByTestId('c05-says');
const theta = async (page: Page) => Number(await page.getByTestId('c05-experiment').getAttribute('data-theta'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const more = (page: Page) => page.locator('.vel-more > summary').click();

test('C05 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/C05/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'c05-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'c05-experiment')).toHaveCount(0);
});

test('C05 entry: paused at 0 degrees, over the line, with the cam and the pressure plot', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  expect(await theta(page)).toBe(0);
  await expect(page.getByTestId('c05-play')).toHaveText('Play');
  await expect(page.getByTestId('c05-pressure').locator('[data-series]')).toHaveCount(2);
  await expect(page.getByTestId('c05-verdict')).toContainText('over the 30');
  await page.screenshot({ path: 'w1-evidence/c05-experiment.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('C05 activity 1: Play turns the cam, and Find the least brings the return to the line', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByTestId('c05-play').click();
  await expect.poll(() => theta(page)).toBeGreaterThan(20);
  await page.getByTestId('c05-play').click();
  const held = await theta(page);
  await page.waitForTimeout(300);
  expect(await theta(page)).toBe(held);
  await page.getByTestId('c05-find').click();
  await expect(says(page)).toHaveText('A base circle of 32.9 mm brings the return to 30°; the cam is 2.9 mm larger in radius.');
  await expect(page.getByTestId('c05-pressure').locator('[data-series]')).toHaveCount(1);
  await page.getByRole('group', { name: 'Which change?' }).getByText('Follower line').click();
  await page.getByTestId('c05-find').click();
  await expect(says(page)).toContainText('1.70 mm to the left');
  await more(page);
  await expect(page.getByTestId('c05-sweep').locator('tbody tr').first()).toBeVisible();
  await page.screenshot({ path: 'w1-evidence/c05-found.png', fullPage: true });
});

test('C05 activity 2: a short return undercuts the cam, and a flat face fails sooner', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await page.getByTestId('c05-slider').fill('30');
  await expect(says(page)).toContainText('32.9°');
  await expect(page.locator('[data-back]').first()).toBeAttached();
  await expect(page.locator('[data-back]').first()).not.toHaveCSS('stroke', 'none');
  await expect(page.locator('[data-turnback]').first()).not.toHaveCSS('stroke', 'none');
  await page.screenshot({ path: 'w1-evidence/c05-undercut.png', fullPage: true });
  await page.getByTestId('c05-slider').fill('60');
  await page.getByRole('group', { name: 'The follower’s end' }).getByText('Flat face').click();
  await expect(says(page)).toContainText('larger than 70 mm');
});

test('C05 activity 3: a smoother law and what it costs', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await page.getByRole('group', { name: 'Law of the rise' }).getByText('Cycloidal').click();
  await expect(says(page)).toContainText('Cycloidal removes the step');
  await expect(page.getByTestId('c05-acceleration').locator('[data-series]')).toHaveCount(1);
  await more(page);
  await page.getByTestId('c05-bend').click();
  await expect(page.locator('[data-bend]')).toBeAttached();
  await page.screenshot({ path: 'w1-evidence/c05-laws.png', fullPage: true });
});

test('C05 by keyboard: arrows step five degrees and Page Up thirty', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const slider = page.getByRole('slider', { name: /^Cam angle/ });
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  expect(await theta(page)).toBe(5);
  await page.keyboard.press('PageUp');
  expect(await theta(page)).toBe(35);
});

test('C05 changing the cam: a refused value keeps the previous cam', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await more(page);
  await page.getByTestId('c05-field-base').fill('5');
  await page.getByTestId('c05-field-base').press('Enter');
  await expect(page.getByTestId('c05-error')).toContainText('previous cam');
  await page.getByTestId('c05-field-base').fill('40');
  await page.getByTestId('c05-field-base').press('Enter');
  await expect(page.getByTestId('c05-error')).toHaveCount(0);
});

test('C05 a step or the slider that asks for a cam the model refuses keeps the cam on the page', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await more(page);
  // Rise 150°, wait 130° and return 60° leave 20° at the bottom, so a return longer than 80° cannot be drawn.
  for (const [field, value] of [['rise', '150'], ['top', '130'], ['back', '60']] as const) {
    await page.getByTestId('c05-field-' + field).fill(value);
    await page.getByTestId('c05-field-' + field).press('Enter');
  }
  await page.getByRole('group', { name: 'Which change?' }).getByText('Return angle').click();
  await page.getByTestId('c05-slider').fill('100');
  await expect(page.getByTestId('c05-refused')).toContainText('The drawing shows the previous cam.');
  await expect(page.getByTestId('c05-value')).toHaveText('60°');
  await page.getByTestId('c05-row-next').click();
  await expect(page.getByTestId('c05-value')).toHaveText('60°');
  await expect(page.getByTestId('c05-row')).toContainText('row 2 of 6');
  await expect(page.getByTestId('c05-refused')).toHaveCount(0);
  await expect(page.getByTestId('c05-cam')).toBeVisible();
  expect(errors).toEqual([]);
});

test('C05 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const [width, n] of [[320, 3], [320, 2], [390, 1]] as const) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('about:blank'); // a fresh page for each width
    await open(page);
    await activity(page, n);
    if (n === 2) await page.getByTestId('c05-slider').fill('30');
    await more(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), String(n)).toBeLessThanOrEqual(0);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    const small = await page.getByTestId('c05-experiment').locator('button:visible, input:visible:not([type=radio]), .gear-option:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
    expect(small).toEqual([]);
    await page.screenshot({ path: `w1-evidence/c05-experiment-${width}-${n}.png`, fullPage: true });
  }
});

test('C05 with reduced motion: nothing starts by itself, and Play still turns the cam', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.waitForTimeout(300);
  expect(await theta(page)).toBe(0);
  await page.getByTestId('c05-play').click();
  await expect.poll(() => theta(page)).toBeGreaterThan(5);
});

test('C05 opens a worked example’s cam from its card and finds the least base circle', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/Theory-of-machines/#/lab/C05/solve');
  await page.getByTestId('c05-open-P001').click();
  await expect(page.getByTestId('c05-case')).toContainText('The cam of Worked example 1');
  await page.getByTestId('c05-find').click();
  await expect(says(page)).toContainText('A base circle of 32.9 mm');
  await more(page);
  await page.getByTestId('c05-row-next').click();
  await expect(page.getByTestId('c05-row')).toContainText('row 1 of 5');
  await expect(page.getByTestId('c05-values')).toBeVisible();
  await page.getByTestId('c05-next').click();
  await expect(page.getByTestId('c05-open-P001')).toBeVisible();
  expect(errors).toEqual([]);
});

// The written pages that print least-size searches are drawn first; the searched values follow, one search at a time.
test('C05 written pages appear before their searches and end with every value in', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/Theory-of-machines/#/lab/C05/assessment');
  const question = page.getByTestId('gear-C05-P105');
  // Checked at once, whether or not the question's search is in yet: the card marks it when it is.
  await question.getByRole('textbox').fill('13');
  await question.getByTestId('gear-check').click();
  await expect(question.getByTestId('gear-result')).toContainText('Right.');
  await expect(page.getByTestId('c05-working')).toHaveCount(0);
  for (const section of ['solve', 'concepts']) {
    await page.goto(`/Theory-of-machines/#/lab/C05/${section}`);
    await expect(page.getByTestId('lesson-content')).toBeVisible();
    await expect(page.getByTestId('c05-progress')).toBeAttached();
    await expect(page.getByTestId('c05-working')).toHaveCount(0, { timeout: 20000 });
    await expect(page.locator('body')).not.toContainText('NaN');
  }
  await expect(page.locator('[data-concept=least-base] [data-testid=gear-quick]')).toHaveCount(1);
  await page.screenshot({ path: 'w1-evidence/c05-concepts.png', fullPage: true });
  expect(errors).toEqual([]);
});

// WebKit can start a text selection on a press, and the next drag then turns nothing. So the cam is dragged several times in a row.
test('C05 the cam can be dragged twice in a row', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const drawing = page.getByTestId('c05-cam');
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
test('C05 a drag turns the cam by the angle the pointer sweeps about O', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const drawing = page.getByTestId('c05-cam');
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
