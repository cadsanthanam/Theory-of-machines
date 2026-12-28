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
  await expect(page.getByTestId('d09-at')).toContainText('At 11° the true force is');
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

test('D09 opens the case of a solved problem, on its own scale', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, '?case=P001');
  await expect(page.getByTestId('d09-case')).toContainText('One cylinder with a counterweight');
  await expect(page.getByTestId('d09-axis')).toContainText('−750 to +750 N');
  await expect(page.getByTestId('d09-badge')).toContainText('600 rev/min');
  await open(page, '?case=P007');
  await expect(page.getByTestId('d09-top').locator('[data-cylinder]')).toHaveCount(4);
  await expect(says(page)).toContainText('6000 N twice a turn is left');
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

test('D09 at 320 and 390 px: no sideways scroll, labels inside the drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 700 });
    for (const n of [1, 2, 3]) {
      await page.goto('about:blank');
      await open(page);
      await activity(page, n);
      if (n === 1) { await play(page); await play(page); }
      if (n === 2) await pick(page, '1');
      if (n === 3) await pick(page, '6 cylinders');
      await more(page);
      await expect.poll(() => page.locator('[data-testid=d09-experiment] svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `activity ${n} at ${width}`).toBeLessThanOrEqual(0);
      const small = await page.locator('[data-testid=d09-experiment] :is(button,summary,a,label.gear-option,input[type=range],input[type=text])').evaluateAll((all) => all.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.height < 43.5 || r.width < 43.5); }).map((e) => e.outerHTML.slice(0, 80)));
      expect(small, `activity ${n} at ${width}`).toEqual([]);
    }
  }
});
