import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// D09 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D09-reciprocating-mass-balance/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, search = '') => { await page.goto('/Theory-of-machines/#/lab/D09/experiment' + search); await expect(page.getByTestId('d09-experiment')).toBeVisible(); };
const says = (page: Page) => page.getByTestId('d09-says');
const theta = async (page: Page) => Number(await page.getByTestId('d09-experiment').getAttribute('data-theta'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const play = (page: Page) => page.getByTestId('d09-play').click();
const slider = (page: Page) => page.getByRole('slider', { name: /Crank angle/ }).first();
const pick = (page: Page, name: string) => page.getByRole('radio', { name, exact: true }).check({ force: true });
const more = (page: Page) => page.getByText('More', { exact: true }).click();
/** The texts of the drawings that leave their drawing, and the pairs of texts of one drawing that lie on each other. The box of a text
 *  has room above and below its letters, so the middle of its height stands for the letters. */
const badLabels = (page: Page) => page.locator('[data-testid=lesson-content] svg[role=img]').evaluateAll((all) => all.flatMap((svg) => {
  const s = svg.getBoundingClientRect(), texts = [...svg.querySelectorAll('text')].map((t) => ({ says: t.textContent, r: t.getBoundingClientRect() })).filter((t) => t.r.width > 0);
  const out = texts.filter(({ r }) => r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3).map((t) => `outside: ${t.says}`);
  texts.forEach((a, i) => texts.slice(i + 1).forEach((b) => {
    const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), y = Math.min(a.r.bottom - 0.2 * a.r.height, b.r.bottom - 0.2 * b.r.height) - Math.max(a.r.top + 0.2 * a.r.height, b.r.top + 0.2 * b.r.height);
    if (x > 1 && y > 1) out.push(`on each other: ${a.says} and ${b.says}`);
  }));
  return out;
}));

test('D09 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/D09/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'd09-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'd09-experiment')).toHaveCount(0);
});

test('D09 entry: the engine paused at 0 degrees, the plot empty, nothing said', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(page.getByTestId('d09-side')).toHaveAccessibleName('Side view. Crank at 0°. The engine is pushed 411 N away from the shaft.');
  await expect(page.getByTestId('d09-curve')).toHaveAttribute('data-upto', '0');
  await expect(page.getByTestId('d09-curve').locator('[data-series] path:not([d=""])')).toHaveCount(0);
  await expect(page.getByTestId('d09-badge')).toHaveText('Shown slowed: the real engine turns at 955 rev/min.');
  await expect(says(page)).toHaveText('');
  expect(await theta(page)).toBe(0);
  expect(errors).toEqual([]);
});

test('D09 activity 1: Play turns the crank and draws the curves, Pause holds them', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await play(page);
  await expect.poll(() => theta(page)).toBeGreaterThan(30);
  await expect(says(page)).toHaveText('Once a turn plus twice a turn comes within 4 N of the true force, out of 411 N.');
  await play(page);
  const held = await theta(page);
  await page.waitForTimeout(300);
  expect(await theta(page)).toBe(held);
  await expect(page.getByTestId('d09-curve')).toHaveAttribute('data-upto', String(held));
  await expect(page.getByTestId('d09-done')).toBeVisible();
});

test('D09 activity 1 by keyboard: 1 degree, and 10 with Shift', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await slider(page).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Shift+ArrowRight');
  await expect(page.getByTestId('d09-angle-text')).toHaveText('11°');
  await expect(page.getByTestId('d09-at')).toHaveText('At 11° the true force is 399 N away from the shaft; the primary is 314 N away from the shaft and the secondary 84.8 N away from it.');
});

test('D09 activity 2: each share moves the shake, and the lab is done after three', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await expect(says(page)).toHaveText('The shake is all along the stroke, up to 411 N.');
  await pick(page, '½');
  await expect(says(page)).toContainText('160 N in every direction');
  await pick(page, '⅔');
  await pick(page, '1');
  await expect(says(page)).toContainText('320 N across it');
  await expect(page.getByTestId('d09-done')).toContainText('it does not remove it');
  await expect(page.getByTestId('d09-curve').locator('[data-series] path:not([d=""])')).toHaveCount(3);
  await expect(page.getByTestId('d09-curve').locator('[data-series$="no counterweight"]')).toHaveCSS('opacity', '0.45');
});

test('D09 activity 3: the arrows close or do not, and the six-cylinder engine leaves almost nothing', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await expect(says(page)).toContainText('rock the engine with 32 N·m');
  await expect(page.getByTestId('d09-diagram').locator('[data-closed]')).toHaveCount(1);
  await pick(page, 'Twice a turn');
  await expect(page.getByTestId('d09-diagram').locator('[data-closed]')).toHaveCount(0);
  await pick(page, '3 cylinders');
  await pick(page, '4 cylinders');
  await pick(page, '6 cylinders');
  await expect(says(page)).toContainText('What is left, 0.29 N');
  await expect(page.getByTestId('d09-top').locator('[data-cylinder]')).toHaveCount(6);
  await expect(page.getByTestId('d09-done')).toBeVisible();
  await more(page);
  await expect(page.getByTestId('d09-amplitudes').locator('thead th')).toHaveCount(3);
  await expect(page.getByTestId('d09-arms')).toBeVisible();
});

test('D09 a case opened from worked problem 1: its own scale, and no force drawn or said until the engine is run', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, '?case=P001');
  await expect(page.getByTestId('d09-case')).toContainText('One cylinder with a counterweight');
  await expect(page.getByTestId('d09-axis')).toContainText('−750 to +750 N');
  await expect(page.getByTestId('d09-badge')).toHaveText('Shown slowed: the real engine turns at 600 rev/min.');
  await more(page);
  const paths = page.getByTestId('d09-curve').locator('[data-series] path:not([d=""])');
  const forces = page.getByTestId('d09-side').locator('[data-force]'), words = page.getByTestId('d09-words');
  await expect(forces).toHaveCount(0);
  await expect(words).toHaveText('Crank at 0°, with the counterweight opposite it.');
  await expect(page.getByTestId('d09-side')).toHaveAttribute('aria-label', 'Side view. Crank at 0°, with the counterweight opposite it.');
  await expect(page.getByTestId('d09-wait')).toHaveText('Press Play, turn the crank or choose a share to see the force this engine leaves.');
  await expect(says(page)).toHaveText('');
  await expect(paths).toHaveCount(0);
  await expect(page.getByTestId('d09-before')).toHaveCount(0);
  await expect(page.getByTestId('d09-residual')).toHaveCount(0);
  await expect(page.getByTestId('d09-table')).toHaveCount(0);
  await play(page);
  await expect(says(page)).toHaveText('Once a turn: 189 N along the stroke and 379 N across it.');
  await expect(page.getByTestId('d09-wait')).toHaveCount(0);
  await expect(paths).toHaveCount(3);
  await expect(forces.first()).toBeVisible();
  await expect(words).toHaveText(/^Crank at \d+°\. The engine is pushed /);
  await expect(page.getByTestId('d09-parts')).toHaveText(/^The arrow along the stroke is the whole force, /);
  await expect(page.getByTestId('d09-residual')).toBeVisible();
  await expect(page.getByTestId('d09-table')).toBeVisible();
});

test('D09 a case opened from practice problem 3: no arrows diagram and nothing of what is left until the engine is run', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '?case=P007');
  await expect(page.getByTestId('d09-instruction')).toHaveText('Run this engine and see what is left.');
  await expect(page.getByTestId('d09-top').locator('[data-cylinder]')).toHaveCount(4);
  await more(page);
  await expect(says(page)).toHaveText('');
  await expect(page.getByTestId('d09-words')).toHaveText('Crank 1 at 0°. Seen from above, the cranks of cylinders 1 to 4 are at 0°, 180°, 180° and 0°.');
  await expect(page.getByTestId('d09-diagram')).toHaveCount(0);
  await expect(page.getByTestId('d09-amplitudes')).toHaveCount(0);
  await expect(page.getByTestId('d09-state')).toHaveCount(0);
  await play(page);
  await expect(says(page)).toHaveText('The once-a-turn forces and couples cancel. 5996 N twice a turn is left.');
  await expect(page.getByTestId('d09-diagram')).toBeVisible();
  await expect(page.getByTestId('d09-amplitudes')).toBeVisible();
});

test('D09 with reduced motion: nothing turns by itself, the crank is moved by hand', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await play(page);
  await page.waitForTimeout(300);
  expect(await theta(page)).toBe(0);
  await expect(page.getByTestId('d09-curve')).toHaveAttribute('data-upto', '360');
  await more(page);
  await page.getByTestId('d09-step10').click();
  expect(await theta(page)).toBe(10);
});

test('D09 at 320, 390 and 1366 px: no sideways scroll, labels inside the drawings and apart, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  test.slow(); // nine or more page loads
  for (const width of [320, 390, 1366]) {
    await page.setViewportSize({ width, height: 700 });
    for (const n of [1, 2, 3]) {
      await page.goto('about:blank');
      await open(page);
      await activity(page, n);
      if (n === 1) { await play(page); await play(page); }
      if (n === 2) await pick(page, '1');
      if (n === 3) await pick(page, '6 cylinders');
      await more(page);
      await expect.poll(() => badLabels(page), `activity ${n} at ${width}`).toEqual([]);
      // the arrow diagrams of every engine, in both orders
      if (n === 3) for (const engine of ['2 cylinders', '3 cylinders', '4 cylinders', '6 cylinders']) for (const order of ['Once a turn', 'Twice a turn']) {
        // plain clicks here: a forced click does not look for the sticky section links over the button, and lands on them
        await page.getByRole('radio', { name: engine, exact: true }).check();
        await page.getByRole('radio', { name: order, exact: true }).check();
        await expect.poll(() => badLabels(page), `${engine}, ${order.toLowerCase()}, at ${width}`).toEqual([]);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `activity ${n} at ${width}`).toBeLessThanOrEqual(0);
      const small = await page.locator('[data-testid=d09-experiment] :is(button,summary,a,label.gear-option,input[type=range],input[type=text])').evaluateAll((all) => all.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.height < 43.5 || r.width < 43.5); }).map((e) => e.outerHTML.slice(0, 80)));
      if (width < 500) expect(small, `activity ${n} at ${width}`).toEqual([]);
    }
  }
});
