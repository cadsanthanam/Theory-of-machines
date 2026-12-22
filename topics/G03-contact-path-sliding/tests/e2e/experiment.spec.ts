import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// G03 is in the preview review build only. In production its route is not admitted, and one test below says so.
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/G03/experiment'); await expect(page.getByTestId('g03-stage')).toBeVisible(); };
const figure = (page: Page, name: string) => page.getByTestId('g03-figures').locator('div', { hasText: name }).locator('dd');
const box = (page: Page, id: string) => page.getByTestId(id).locator('input[type=text]');
const turn = async (page: Page) => Number(await page.getByTestId('g03-stage').getAttribute('data-turn'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const says = (page: Page) => page.getByTestId('g03-says');

test('G03 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/G03/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'g03-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'g03-experiment')).toHaveCount(0);
});

test('G03 activity 1: one pair of teeth from the first contact through P to the last contact, where the run stops', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); expect(await turn(page)).toBe(0);
  await expect(figure(page, 'Path of contact')).toHaveText('19.28 mm'); await expect(figure(page, 'Arc of contact')).toHaveText('20.52 mm');
  await page.getByLabel('The tip of the driver’s tooth').check(); await expect(says(page)).not.toContainText('You guessed');
  await page.getByRole('button', { name: 'First contact' }).click();
  await expect(says(page)).toHaveText('First contact. The tip of the driven tooth touches the side of the driver’s tooth. You guessed: the tip of the driver’s tooth.');
  await expect(page.getByTestId('g03-stage')).toHaveAttribute('data-pairs', '2');
  await box(page, 'g03-turn').fill('16'); await expect(page.getByTestId('g03-turn')).toContainText('These two teeth touch only from −17.36° to 15.30°.');
  await box(page, 'g03-turn').fill('14'); await expect(says(page)).toContainText('Recess'); await page.getByTestId('g03-run').click();
  await expect(says(page)).toContainText('Last contact.'); await expect(page.getByTestId('g03-run')).toHaveText('Run');
  await page.getByTestId('g03-run').click(); await expect.poll(() => turn(page)).toBeLessThan(0); // runs again from the first contact
  await page.getByTestId('g03-run').click(); const stopped = await turn(page); await page.waitForTimeout(150); expect(await turn(page)).toBe(stopped);
});

test('G03 activity 2: shorter teeth lower the contact ratio to 1 and below, and the strip shows the gap', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await activity(page, 2);
  await expect(says(page)).toHaveText('2 pairs touch for 63.3 % of the time, and 1 pair for the other 36.7 %.'); await expect(page.getByTestId('g03-now')).toHaveText('Now: 1 pair in contact.');
  await page.getByLabel('It rises').check(); await box(page, 'g03-addendum').fill('0.8');
  await expect(page.getByTestId('g03-changed')).toHaveText('Since the start of this activity: the contact ratio falls from 1.633 to 1.344. You guessed: it rises.');
  await box(page, 'g03-addendum').fill('0.5736272103805697'); await expect(says(page)).toHaveText('One pair leaves at the instant the next arrives. There is no overlap.');
  await box(page, 'g03-addendum').fill('0.5'); await expect(says(page)).toContainText('no pair for the other 11.7 %. This pair cannot drive steadily.');
  await expect(page.getByTestId('g03-strip')).toHaveAccessibleName(/no pair\.$/);
  await box(page, 'g03-addendum').fill('0'); await expect(page.getByTestId('g03-addendum')).toContainText('Use from 0.5 to 1.2 modules.');
  await expect(page.getByTestId('g03-previous')).toContainText('addendum 0.5 modules'); await expect(page.getByTestId('g03-run')).toBeDisabled();
  await page.getByTestId('g03-reset').click(); await expect(figure(page, 'Contact ratio')).toHaveText('1.633'); await expect(page.getByTestId('g03-previous')).toHaveCount(0);
});

test('G03 activity 2: a tip past the end of the line of action gives a reason and no number', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await activity(page, 2); await expect(page.getByTestId('g03-cut')).toHaveCount(0);
  await box(page, 'g03-z1').fill('12'); await expect(page.getByTestId('g03-cut')).toContainText('the driven gear’s tooth tip reaches past the end of the line of action');
  await expect(figure(page, 'Path of contact')).toHaveText('Not defined'); await expect(figure(page, 'Contact ratio')).toHaveText('Not defined'); await expect(page.getByTestId('g03-strip')).toHaveCount(0);
  await expect(page.getByTestId('g03-stage-note')).toContainText('cut at N1, so it is not a full path of contact'); await expect(page.getByTestId('g03-stage')).not.toContainText('first');
  await box(page, 'g03-z2').fill('12'); for (const name of ['N1', 'N2', 'Driver', 'Driven']) await expect(page.getByTestId('g03-stage').getByText(name, { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Start at N1' }).click(); await activity(page, 1); await page.getByRole('button', { name: 'Start at N1' }).click(); await expect(says(page)).toContainText('This is N1.');
});

test('G03 activity 3: sliding is zero at the pitch point, the same for a clockwise driver, and zero at rest', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await activity(page, 3);
  await expect(page.getByTestId('g03-figures')).toHaveCount(0); await expect(page.getByTestId('g03-plot')).toHaveCount(0); // the answer to the guess is not on the page yet
  await page.getByLabel('Nowhere: they always slide').check(); await page.getByRole('button', { name: 'First contact' }).click();
  await expect(says(page)).toContainText('The teeth slide on each other at 1.127 m/s.'); await expect(page.getByTestId('g03-plot')).toBeVisible();
  await page.getByRole('button', { name: 'Pitch point' }).click(); await expect(says(page)).toHaveText('At the pitch point the teeth do not slide. For this one instant they roll on each other. You guessed: nowhere.');
  await page.getByRole('button', { name: 'Last contact' }).click(); await expect(figure(page, 'Sliding speed here')).toHaveText('0.993 m/s');
  await box(page, 'g03-rpm').fill('-750'); await expect(figure(page, 'ω2, anticlockwise positive')).toHaveText('31.42 rad/s'); await expect(figure(page, 'Sliding speed here')).toHaveText('0.993 m/s');
  await expect(page.getByTestId('g03-way')).toHaveAttribute('data-way', 'down');
  await box(page, 'g03-rpm').fill('0'); await expect(says(page)).toHaveText('The gears are at rest, so nothing slides.'); await expect(page.getByTestId('g03-way')).toHaveCount(0);
});

test('G03 every activity works by keyboard, has 44 px targets and does not overflow at 320 px', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 }); await open(page);
  for (const n of [1, 2, 3]) {
    await page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).focus(); await page.keyboard.press('Enter');
    await expect(page.getByTestId('g03-experiment')).toHaveAttribute('data-step', String(n));
    const small = await page.getByTestId('g03-experiment').locator('button,input[type=text],input[type=range],.gear-option,select,summary,a').evaluateAll((all) => all.map((e) => ({ r: e.getBoundingClientRect(), t: e.outerHTML.slice(0, 80) })).filter(({ r }) => r.width > 0 && (r.width < 43.9 || r.height < 43.9)).map((x) => x.t));
    expect(small).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  await page.getByTestId('g03-turn').locator('input[type=range]').focus(); await page.keyboard.press('ArrowRight');
  await expect(box(page, 'g03-turn')).toHaveValue('0.25');
});
