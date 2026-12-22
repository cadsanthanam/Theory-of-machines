import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// G04 is in the preview review build only. In production its route is not admitted, and one test below says so.
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/G04/experiment'); await expect(page.getByTestId('g04-stage')).toBeVisible(); };
const figure = (page: Page, id: string, name: string) => page.getByTestId(id).locator('dt', { hasText: name }).locator('..').locator('dd');
const box = (page: Page, id: string) => page.getByTestId(id).locator('input[type=text]');
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const says = (page: Page) => page.getByTestId('g04-says'), stage = (page: Page) => page.getByTestId('g04-stage');

test('G04 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/G04/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'g04-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'g04-experiment')).toHaveCount(0);
});

test('G04 activity 1: a smaller pinion, then two equal gears, and which tips reach too far', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await expect(says(page)).toHaveText('No interference.'); await expect(page.getByTestId('g04-wheel')).toHaveText('The wheel’s tip circle clears its limit by 0.92 mm.');
  await page.getByLabel('Nothing goes wrong').check(); await expect(says(page)).not.toContainText('You guessed');
  await box(page, 'g04-z1').fill('15'); await expect(page.getByTestId('g04-wheel')).toHaveText('The wheel’s tip circle clears its limit by 0.005 mm.'); await expect(page.getByTestId('g04-past')).toHaveCount(0);
  await box(page, 'g04-z1').fill('14'); await expect(says(page)).toHaveText('Interference. The wheel’s tips reach too far. These teeth would dig in. You guessed: nothing goes wrong.');
  await expect(stage(page)).toHaveAttribute('data-past', 'wheel'); await expect(page.getByTestId('g04-past')).toHaveCount(1); await expect(page.getByTestId('g04-ratio')).toContainText('Not defined');
  await box(page, 'g04-z1').fill('12'); await box(page, 'g04-z2').fill('12'); await expect(says(page)).toContainText('Both tips reach too far.'); await expect(page.getByTestId('g04-past')).toHaveCount(2);
  await box(page, 'g04-z1').fill('12.5'); await expect(page.getByTestId('g04-z1')).toContainText('A gear has a whole number of teeth.'); await expect(page.getByTestId('g04-previous')).toContainText('12 and 12 teeth');
  await page.getByTestId('g04-reset').click(); await expect(stage(page)).toHaveAttribute('data-pair', '18 45'); await expect(page.getByTestId('g04-previous')).toHaveCount(0);
});

test('G04 the largest addendum typed by hand gives the limit itself, and the pinion’s own tip can be the one', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await page.getByText('More', { exact: true }).click(); await page.getByLabel('Set the two addenda separately').check();
  await box(page, 'g04-z1').fill('14'); await box(page, 'g04-z2').fill('35'); await box(page, 'g04-k2').fill('0.9564749305361747'); await expect(says(page)).toContainText('exactly through the interference point');
  await box(page, 'g04-z1').fill('13'); await box(page, 'g04-z2').fill('14'); await box(page, 'g04-k1').fill('1.2'); await box(page, 'g04-k2').fill('0.8'); await expect(says(page)).toContainText('The pinion’s tips reach too far.'); await expect(stage(page)).toHaveAttribute('data-past', 'pinion');
});

test('G04 activity 2: the smallest pinion for 5:2, then a rack', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await activity(page, 2); await expect(page.getByTestId('g04-fewest')).toHaveCount(0); // the answer to the guess is not on the page yet
  await page.getByLabel('17 teeth').check(); await box(page, 'g04-teeth').fill('15');
  await expect(page.getByTestId('g04-previous')).toHaveText('15 teeth cannot make 5:2 with a whole wheel. The next pair that works is 16 and 40. The picture and the numbers still show the previous pair: 18 and 45 teeth, addendum 1 module.');
  await box(page, 'g04-teeth').fill('16'); await expect(stage(page)).toHaveAttribute('data-pair', '16 40'); await expect(says(page)).toHaveText('No interference.'); await expect(page.getByTestId('g04-cut')).toContainText('a rack-shaped cutter would undercut a gear with 16 teeth.');
  await box(page, 'g04-teeth').fill('14'); await expect(stage(page)).toHaveAttribute('data-past', 'wheel');
  await page.getByTestId('g04-answer').click(); await expect(figure(page, 'g04-fewest-rows', 'The formula for this ratio')).toHaveText('14.64'); await expect(figure(page, 'g04-fewest-rows', 'Smallest whole pair')).toHaveText('16 and 40'); await expect(page.getByTestId('g04-fewest')).toContainText('You guessed 17. That is enough teeth to avoid interference, but 17 teeth cannot make 5:2 with a whole wheel.');
  await page.getByTestId('g04-ratio-choice').selectOption('Rack'); await box(page, 'g04-teeth').fill('14'); await expect(stage(page).locator('[data-tip=rack]')).toHaveAttribute('data-past', 'true'); await expect(stage(page)).toContainText('rack tip, too far'); await box(page, 'g04-teeth').fill('17'); await expect(says(page)).toHaveText('Interference with a rack. A rack-shaped cutter would undercut this pinion.'); await expect(page.getByTestId('g04-rack')).toHaveText('The tip line of the rack reaches 0.02 mm too far.');
  await box(page, 'g04-teeth').fill('18'); await expect(says(page)).toContainText('No interference with a rack.'); await expect(figure(page, 'g04-fewest-rows', 'The formula for a rack')).toHaveText('17.10');
  await page.getByTestId('g04-phi').selectOption('25'); await expect(figure(page, 'g04-fewest-rows', 'Fewest teeth with a rack')).toHaveText('12');
});

test('G04 activity 3: three ways to repair the pair, one that does not help, and a second way to fail', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await activity(page, 3); const repair = page.getByTestId('g04-repair'), found = page.locator('.g04-repairs [data-found=true]');
  await expect(repair).toHaveText('This pair fails: interference.'); await expect(found).toHaveCount(0);
  await page.getByTestId('g04-module').selectOption('6'); await expect(repair).toContainText('does not help'); await expect(found).toHaveCount(0); await page.getByTestId('g04-module').selectOption('4');
  await page.getByTestId('g04-phi').selectOption('25'); await expect(repair).toContainText('push the shafts apart harder'); await expect(found).toHaveCount(1); await page.getByTestId('g04-phi').selectOption('20');
  await box(page, 'g04-k').fill('0.8'); await expect(repair).toContainText('the contact ratio is smaller'); await expect(found).toHaveCount(2); await box(page, 'g04-k').fill('1');
  await box(page, 'g04-z1').fill('16'); await expect(repair).toContainText('Keep the ratio'); await box(page, 'g04-z2').fill('40'); await expect(repair).toContainText('The shafts are 112 mm apart. They were 84 mm apart.'); await expect(found).toHaveCount(3);
  await box(page, 'g04-k').fill('0.5'); await expect(repair).toContainText('the contact ratio is less than 1');
});

test('G04 every activity works by keyboard, has 44 px targets and does not overflow at 320 px', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 }); await open(page); await page.getByText('More', { exact: true }).click();
  for (const n of [1, 2, 3]) {
    await page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).focus(); await page.keyboard.press('Enter');
    await expect(page.getByTestId('g04-experiment')).toHaveAttribute('data-step', String(n));
    const small = await page.getByTestId('g04-experiment').locator('button,input[type=text],input[type=range],.gear-option,select,summary,a').evaluateAll((all) => all.map((e) => ({ r: e.getBoundingClientRect(), t: e.outerHTML.slice(0, 80) })).filter(({ r }) => r.width > 0 && (r.width < 43.9 || r.height < 43.9)).map((x) => x.t));
    expect(small).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  await page.getByTestId('g04-z1').locator('input[type=range]').focus(); await page.keyboard.press('ArrowRight'); await expect(box(page, 'g04-z1')).toHaveValue('13');
});
