import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// G01 is in the preview review build only. In production its route is not admitted, and one test below says so.
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/G01/experiment'); await expect(page.getByTestId('g01-stage')).toBeVisible(); };
const figure = (page: Page, name: string) => page.getByTestId('g01-figures').locator('div', { hasText: name }).locator('dd');
const box = (page: Page, id: string) => page.getByTestId(id).locator('input[type=text]');
const turned = async (page: Page) => (await page.getByTestId('g01-stage').getAttribute('data-turned'))!.split(' ').map(Number) as [number, number];
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();

test('G01 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/G01/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'g01-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'g01-experiment')).toHaveCount(0);
});

test('G01 entry: the chapter pair, paused, with pitch circles and pitch point only, and its sizes', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await expect(page.getByTestId('g01-stage')).toHaveAccessibleName('External pair: a driver with 18 teeth and a driven gear with 45 teeth, module 4 mm, shafts 126.00 mm apart.');
  await expect(page.locator('[data-circle=pitch]')).toHaveCount(2);
  await expect(page.locator('[data-circle]')).toHaveCount(2);
  await expect(page.locator('[data-pitch-point]')).toHaveCount(1);
  expect(await turned(page)).toEqual([0, 0]);
  await expect(figure(page, 'Pitch diameter of the driver')).toHaveText('72.00 mm');
  await expect(figure(page, 'Base pitch')).toHaveText('11.81 mm');
  await expect(page.getByText('Driven speed')).toHaveCount(0); // the answer to the guess is not on the page yet
});

test('G01 activity 1: each circle is drawn and explained; the module changes sizes', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  for (const [name, circle] of [['Base circles', 'base'], ['Tip circles', 'tip'], ['Root circles', 'root']] as const) {
    await page.getByLabel(name).check();
    await expect(page.locator(`[data-circle=${circle}]`)).toHaveCount(2);
    await expect(page.getByTestId('g01-says')).toContainText(circle + ' circle');
  }
  await page.getByLabel('Pitch circles').uncheck();
  await expect(page.locator('[data-pitch-point]')).toHaveCount(0);
  await page.getByTestId('g01-module').selectOption('5');
  await expect(figure(page, 'Centre distance')).toHaveText('157.50 mm');
  await expect(page.getByTestId('g01-says')).toContainText('ω2/ω1 did not change');
  await page.getByTestId('g01-reset').click();
  await expect(figure(page, 'Centre distance')).toHaveText('126.00 mm');
});

test('G01 a wrong tooth count keeps the previous pair and says so; correcting it recovers', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await box(page, 'g01-z1').fill('20.5');
  await expect(page.getByTestId('g01-z1')).toContainText('A gear has a whole number of teeth.');
  await expect(page.getByTestId('g01-previous')).toContainText('still show the previous pair: 18 and 45 teeth');
  await expect(figure(page, 'Centre distance')).toHaveText('126.00 mm');
  await box(page, 'g01-z1').fill('20');
  await expect(page.getByTestId('g01-previous')).toHaveCount(0);
  await expect(figure(page, 'Centre distance')).toHaveText('130.00 mm');
});

test('G01 activity 2: guess, run, and compare; the picture turns by the model ratio', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await activity(page, 2);
  await expect(page.getByTestId('g01-figures')).toHaveCount(0);
  await page.getByLabel('The driven gear', { exact: true }).check(); await page.getByLabel('The same way').check();
  await page.getByTestId('g01-run').click();
  await expect.poll(async () => (await turned(page))[0]).toBeGreaterThan(0.5);
  await page.getByTestId('g01-run').click();
  const [a, b] = await turned(page);
  expect(b / a).toBeCloseTo(-0.4, 3);
  await expect(page.getByTestId('g01-says')).toHaveText('The driver turns anticlockwise at 750.0 rev/min. The driven gear turns clockwise at 300.0 rev/min. You guessed that the driven gear turns faster and the driven gear turns the same way. The run shows that the driver turns faster and the driven gear turns the opposite way.');
  await expect(figure(page, 'Driven speed')).toHaveText('−300.0 rev/min');
  await expect(page.locator('[data-turn]')).toHaveCount(2);
  const counts = (await page.getByTestId('g01-teeth').textContent())!.match(/\d+/g)!;
  expect(counts[0]).toBe(counts[1]);
  await page.waitForTimeout(150); expect(await turned(page)).toEqual([a, b]); // paused means paused
});

test('G01 activity 2: an internal pair turns the same way; too small a ring is refused; few ring teeth get a note', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await activity(page, 2);
  await page.getByLabel('Internal').check();
  await expect(page.getByLabel('The driver', { exact: true })).not.toBeChecked();
  await page.getByTestId('g01-run').click();
  await expect(figure(page, 'Driven speed')).toHaveText('300.0 rev/min');
  await expect(figure(page, 'Centre distance')).toHaveText('54.00 mm');
  await expect(page.locator('[data-turn=anticlockwise]')).toHaveCount(2);
  await box(page, 'g01-z2').fill('18');
  await expect(page.getByTestId('g01-previous')).toContainText('The ring must have more teeth than the gear inside it.');
  await expect(page.getByTestId('g01-run')).toBeDisabled();
  await box(page, 'g01-z2').fill('30');
  await expect(page.getByTestId('g01-ring-note')).toContainText('at least 34 teeth');
  await box(page, 'g01-rpm').fill('0');
  await page.getByTestId('g01-run').click();
  await expect(page.getByTestId('g01-says')).toContainText('at rest');
});

test('G01 activity 3: a wrong pair is explained, the right pair is accepted, and the last task has no answer', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await activity(page, 3);
  await page.getByTestId('g01-check').click();
  await expect(page.getByTestId('g01-verdict')).toContainText('94.50 mm apart, not 120 mm');
  await box(page, 'g01-z1').fill('20'); await box(page, 'g01-z2').fill('60');
  await expect(page.getByTestId('g01-verdict')).toHaveText('');
  await page.getByTestId('g01-check').click();
  await expect(page.getByTestId('g01-verdict')).toContainText('Right. 20 and 60 teeth');
  await page.getByTestId('g01-next-task').click(); await page.getByTestId('g01-none').click();
  await expect(page.getByTestId('g01-verdict')).toContainText('A pair does exist');
  await page.getByTestId('g01-next-task').click(); await page.getByTestId('g01-none').click();
  await expect(page.getByTestId('g01-verdict')).toContainText('fits 125 mm with this module. Try 126 mm');
});

test('G01 every activity works by keyboard, has 44 px targets and does not overflow at 320 px', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 }); await open(page);
  for (const n of [1, 2, 3]) {
    const tab = page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1);
    await tab.focus(); await page.keyboard.press('Enter');
    await expect(page.getByTestId('g01-experiment')).toHaveAttribute('data-step', String(n));
    const small = await page.getByTestId('g01-experiment').locator('button,input,select,summary,a').evaluateAll((all) => all.map((e) => ({ r: e.getBoundingClientRect(), t: e.outerHTML.slice(0, 80) })).filter(({ r }) => r.width > 0 && (r.width < 43.9 || r.height < 43.9)).map((x) => x.t));
    expect(small).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  const slider = page.getByTestId('g01-z1').locator('input[type=range]');
  await slider.focus(); await page.keyboard.press('ArrowRight');
  await expect(box(page, 'g01-z1')).toHaveValue('19');
});
