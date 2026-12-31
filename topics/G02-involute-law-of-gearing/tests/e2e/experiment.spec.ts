import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// G02 is in the preview review build only. In production its route is not admitted, and one test below says so.
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/G02/experiment'); await expect(page.getByTestId('g02-stage')).toBeVisible(); };
const figure = (page: Page, name: string) => page.getByTestId('g02-figures').locator('div', { hasText: name }).locator('dd');
const box = (page: Page, id: string) => page.getByTestId(id).locator('input[type=text]');
const turn = async (page: Page) => Number(await page.getByTestId('g02-stage').getAttribute('data-turn'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const row = (page: Page, name: string) => page.getByTestId('g02-table').getByRole('row', { name }).locator('td');

test('G02 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/G02/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'g02-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'g02-experiment')).toHaveCount(0);
});

test('G02 activity 1: the string starts wound, its length equals the arc, and it runs to the tip and stops', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await expect(page.getByTestId('g02-says')).toContainText('fully wound');
  await expect(page.locator('[data-part=string]')).toHaveCount(0);
  await box(page, 'g02-roll').fill('30');
  await expect(page.locator('[data-part=string]')).toHaveCount(1);
  await expect(figure(page, 'Arc that the string has left')).toHaveText('17.71 mm');
  await expect(figure(page, 'Straight string')).toHaveText('17.71 mm');
  await expect(figure(page, 'Pressure angle at A')).toHaveText('27.64°');
  await page.getByLabel('Show the gear that has this curve').check(); await expect(page.getByTestId('g02-tooth')).toHaveCount(1);
  await box(page, 'g02-roll').fill('40'); await expect(page.getByTestId('g02-roll')).toContainText('Use from 0.00° to 36.15°.');
  await expect(figure(page, 'Straight string')).toHaveText('17.71 mm'); // the last good position stays
  await box(page, 'g02-roll').fill('35'); await page.getByTestId('g02-run').click();
  await expect(page.getByTestId('g02-says')).toContainText('reached the tip circle', { timeout: 20_000 }); // the run is animated in real time; a loaded machine needs more than the default 5 s
  await expect(page.getByTestId('g02-run')).toHaveText('Run');
  await expect(figure(page, 'Distance of A')).toHaveText('40.00 mm');
});

test('G02 activity 2: a wrong string is explained, undone and corrected; six right strings give the curve', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await activity(page, 2);
  const draw = async (length: string) => { await page.locator('#g02-string').fill(length); await page.getByTestId('g02-draw').click(); };
  await draw('10.47'); await expect(page.locator('#g02-build-error')).toHaveText('Choose a direction for the string.');
  await page.getByLabel('Along the radius, away from O').check(); await draw('10.47');
  await page.getByTestId('g02-check').click(); await expect(page.getByTestId('g02-build-verdict')).toContainText('at right angles to the radius');
  await page.getByTestId('g02-undo').click(); await expect(page.getByTestId('g02-build')).toHaveAttribute('data-drawn', '0');
  await page.getByLabel('back towards the start S').check();
  for (const x of ['10.47', '20.94', '31.42', '41.89', '52.36', '62.83']) await draw(x);
  await page.getByTestId('g02-check').click();
  await expect(page.getByTestId('g02-build-verdict')).toHaveText('Right. All six points are on the involute.');
  await expect(page.getByTestId('g02-build-table').getByRole('row', { name: '60°' })).toContainText('57.92 mm');
  await page.getByTestId('g02-curve').click(); await expect(page.getByTestId('g02-true-curve')).toHaveCount(1);
});

test('G02 activity 3: the contact point moves, the line of push keeps crossing at the same point, and the run stops at the last contact', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await activity(page, 3);
  await expect(page.getByTestId('g02-figures')).toHaveCount(0); // the answer to the guess is not on the page yet
  await page.getByLabel('Nearer the driven gear').check();
  const before = await page.getByTestId('g02-stage').getAttribute('data-contact');
  await box(page, 'g02-turn').fill('6');
  await expect(page.getByTestId('g02-says')).toHaveText('The contact point is now 3.54 mm after the pitch point. The line of push still crosses the line of centres 36.00 mm from the driver’s shaft, so ω2/ω1 is still −0.400. You guessed that it would cross nearer the driven gear.');
  expect(await page.getByTestId('g02-stage').getAttribute('data-contact')).not.toBe(before);
  await page.getByRole('button', { name: 'First contact' }).click(); await expect(figure(page, 'Contact point')).toHaveText('10.25 mm before the pitch point');
  await expect(figure(page, 'Line of push crosses')).toContainText('36.00 mm');
  await box(page, 'g02-turn').fill('14'); await page.getByTestId('g02-run').click();
  await expect(figure(page, 'Contact point')).toHaveText('9.03 mm after the pitch point'); await expect(page.getByTestId('g02-run')).toHaveText('Run');
  expect(await turn(page)).toBeCloseTo(0.26699, 4);
  await page.getByTestId('g02-run').click(); await expect.poll(() => turn(page)).toBeLessThan(0); // runs again from the first contact
  await page.getByTestId('g02-run').click(); const stopped = await turn(page); await page.waitForTimeout(150); expect(await turn(page)).toBe(stopped);
});

test('G02 activity 4: the ratio stays, the pressure angle rises, the contact shortens, and too far apart the teeth no longer hand over', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await activity(page, 4);
  await expect(page.getByTestId('g02-table')).toHaveCount(0);
  await page.getByRole('group', { name: 'My guess: the size of ω2/ω1' }).getByLabel('Falls').check();
  await box(page, 'g02-extra').fill('1.5');
  await expect(page.getByTestId('g02-says')).toContainText('The size of ω2/ω1 stays the same. You guessed: falls.');
  await expect(row(page, 'ω2/ω1')).toHaveText(['−0.400', '−0.400']);
  await expect(row(page, 'Pressure angle in use')).toHaveText(['20.00°', '21.78°']);
  await expect(row(page, 'Length of contact ÷ base pitch')).toHaveText(['1.633', '1.277']);
  await expect(page.getByTestId('g02-gap')).toContainText('backlash');
  await box(page, 'g02-extra').fill('3'); await expect(page.getByTestId('g02-hand')).toContainText('no longer hand over');
  await box(page, 'g02-extra').fill('-1'); await expect(page.getByTestId('g02-extra')).toContainText('the teeth would jam');
  await expect(page.getByTestId('g02-previous')).toContainText('18 and 45 teeth'); await expect(page.getByTestId('g02-run')).toBeDisabled();
  await activity(page, 3); await expect(page.getByTestId('g02-previous')).toHaveCount(0); await expect(page.getByTestId('g02-run')).toBeEnabled();
});

test('G02 More: another pair, and a note where a tip reaches past the end of the line of action', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await activity(page, 3); await expect(page.getByTestId('g02-cut')).toHaveCount(0);
  await page.getByText('More', { exact: true }).click();
  await box(page, 'g02-z1').fill('12'); await page.getByTestId('g02-phi').selectOption('14.5');
  await expect(page.getByTestId('g02-cut')).toContainText('the driven gear reach past N1');
  await activity(page, 4); await box(page, 'g02-z2').fill('12'); await box(page, 'g02-extra').fill('2'); // the length rises, and the page says why
  await expect(page.getByTestId('g02-says')).toContainText('The length of contact rises.'); await expect(page.getByTestId('g02-cut')).toHaveCount(0); await expect(page.getByTestId('g02-length')).toContainText('past both N1 and N2');
  await box(page, 'g02-z2').fill('45'); await activity(page, 3); await box(page, 'g02-z1').fill('12.5'); await expect(page.getByTestId('g02-previous')).toContainText('12 and 45 teeth');
});

test('G02 every activity works by keyboard, has 44 px targets and does not overflow at 320 px', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 }); await open(page);
  for (const n of [1, 2, 3, 4]) {
    await page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).focus(); await page.keyboard.press('Enter');
    await expect(page.getByTestId('g02-experiment')).toHaveAttribute('data-step', String(n));
    const small = await page.getByTestId('g02-experiment').locator('button,input[type=text],input[type=range],.gear-option,select,summary,a').evaluateAll((all) => all.map((e) => ({ r: e.getBoundingClientRect(), t: e.outerHTML.slice(0, 80) })).filter(({ r }) => r.width > 0 && (r.width < 43.9 || r.height < 43.9)).map((x) => x.t));
    expect(small).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  await page.getByTestId('g02-extra').locator('input[type=range]').focus(); await page.keyboard.press('ArrowRight');
  await expect(box(page, 'g02-extra')).toHaveValue('0.5');
});
