import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// G05 is in the preview review build only. In production its route is not admitted, and one test below says so.
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/G05/experiment'); await expect(page.getByTestId('g05-stage')).toBeVisible(); };
const figure = (page: Page, name: string) => page.getByTestId('g05-figures').locator('div', { hasText: name }).locator('dd');
const box = (page: Page, id: string) => page.getByTestId(id).locator('input[type=text]');
const turned = async (page: Page) => (await page.getByTestId('g05-stage').getAttribute('data-turned'))!.split(' ').map(Number);
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
/** Lets the train run for a moment, pauses it, and returns the angles. */
const run = async (page: Page) => { await page.getByTestId('g05-run').click(); await expect.poll(async () => Math.abs((await turned(page))[0]!)).toBeGreaterThan(1); await page.getByTestId('g05-run').click(); const at = await turned(page); await page.waitForTimeout(150); expect(await turned(page)).toEqual(at); return at; };

test('G05 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/G05/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'g05-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'g05-experiment')).toHaveCount(0);
});

test('G05 activity 1: shaft by shaft, with guesses, a table that grows, and a run at the model ratios', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await expect(page.getByTestId('g05-stage')).toHaveAccessibleName(/stage 1, 18 teeth driving 54 teeth, shafts 108\.00 mm apart; stage 2, 20 teeth driving 70 teeth, shafts 180\.00 mm apart/);
  await expect(page.getByTestId('g05-run')).toBeDisabled(); await expect(page.getByTestId('g05-table')).toHaveCount(0); await expect(page.getByTestId('g05-figures')).toHaveCount(0);
  await page.getByLabel('Slower than shaft 1').check(); await page.getByLabel('The same way').check(); await page.getByTestId('g05-next').click();
  await expect(page.getByTestId('g05-says')).toHaveText('Shaft 2 turns clockwise at 420.0 rev/min. It is slower than shaft 1 and turns the opposite way. You guessed: slower than shaft 1, the same way.');
  await expect(page.getByTestId('g05-table').locator('tbody tr')).toHaveCount(1); await expect(page.getByTestId('g05-run')).toBeDisabled();
  await page.getByTestId('g05-next').click();
  await expect(page.getByTestId('g05-table').locator('tbody tr')).toHaveCount(2); await expect(page.getByTestId('g05-table').locator('tbody tr').nth(1)).toContainText('120.0');
  await expect(figure(page, 'Train value')).toHaveText('0.09524'); await expect(page.locator('[data-turn]')).toHaveCount(3);
  const [a, b, c] = await run(page); expect(b! / a!).toBeCloseTo(-1 / 3, 3); expect(c! / a!).toBeCloseTo(2 / 21, 3);
});

test('G05 activity 1: a wrong entry keeps the previous train; layout changes work; stages that do not line up are named', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await box(page, 'g05-1-driver').fill('20.5'); await expect(page.getByTestId('g05-1-driver')).toContainText('A gear has a whole number of teeth.');
  await expect(page.getByTestId('g05-previous')).toBeVisible(); await expect(page.getByTestId('g05-next')).toBeDisabled(); await expect(page.getByTestId('g05-stage')).toHaveAccessibleName(/18 teeth driving 54/);
  await box(page, 'g05-1-driver').fill('18'); await expect(page.getByTestId('g05-previous')).toHaveCount(0);
  await page.getByText('Change the stages and the layout').click();
  await page.getByLabel('Reverted: the last shaft in line with the first').check();
  await expect(page.getByTestId('g05-mismatch')).toContainText('Stage 1 needs 108.00 mm and stage 2 needs 180.00 mm.'); await expect(figure(page, 'Train value')).toContainText('Not defined'); await expect(page.getByTestId('g05-run')).toBeDisabled();
  await page.getByTestId('g05-module-2').selectOption('3'); await box(page, 'g05-2-driven').fill('52');
  await expect(page.getByTestId('g05-mismatch')).toHaveCount(0); await expect(page.getByTestId('g05-stage')).toHaveAccessibleName(/reverted layout/);
  await page.getByTestId('g05-card-2-layout').getByLabel('Internal').check(); await box(page, 'g05-2-driven').fill('20');
  await expect(page.getByTestId('g05-previous')).toContainText('The ring must have more teeth than the gear inside it.');
  await page.getByTestId('g05-reset').click(); await expect(page.getByTestId('g05-previous')).toHaveCount(0); await expect(box(page, 'g05-2-driven')).toHaveValue('70');
});

test('G05 activity 2: an idler of any size changes the direction only; two idlers bring it back', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await activity(page, 2);
  await expect(page.getByTestId('g05-compare')).toHaveCount(0);
  await page.getByLabel('Its speed and its direction').check(); await page.getByTestId('g05-show').click();
  const says = page.getByTestId('g05-says'), now = page.getByTestId('g05-compare').locator('tbody tr').nth(1);
  await expect(says).toHaveText('The last gear turns at 360.0 rev/min with and without the idler. Its direction is reversed. You guessed: its speed and its direction.');
  await expect(now).toContainText('−514.3 rev/min');
  await box(page, 'g05-1-driven').fill('70'); await expect(now).toContainText('−257.1 rev/min'); await expect(now).toContainText('0.4000'); await expect(says).toContainText('360.0 rev/min with and without');
  const [a, , c] = await run(page); expect(c! / a!).toBeCloseTo(0.4, 3);
  await page.getByLabel('Two', { exact: true }).check(); await expect(says).toContainText('reversed twice'); await expect(now).toContainText('−0.4000');
});

test('G05 activity 3: a wrong train is explained, a right one is accepted, and the last task has no answer', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await activity(page, 3);
  const verdict = page.getByTestId('g05-verdict'), check = page.getByTestId('g05-check');
  await check.click(); await expect(verdict).toContainText('Stage 1 needs 120.00 mm between its shafts and stage 2 needs 135.00 mm.');
  await box(page, 'g05-2-driven').fill('62'); await expect(verdict).toHaveText(''); await check.click(); await expect(verdict).toContainText('Right. Both stages need 120.00 mm');
  await page.getByTestId('g05-next-task').click(); await page.getByTestId('g05-none').click(); await expect(verdict).not.toContainText('Right.');
  for (const [id, z] of [['g05-1-driver', 20], ['g05-1-driven', 64], ['g05-2-driver', 24], ['g05-2-driven', 60]] as const) await box(page, id).fill(String(z));
  await check.click(); await expect(verdict).toContainText('Your train is one of 12 answers');
  await page.getByTestId('g05-next-task').click(); await page.getByTestId('g05-none').click(); await expect(verdict).toContainText('1/31 is smaller still');
});

test('G05 every activity works by keyboard, has 44 px targets and does not overflow at 320 px', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 }); await open(page);
  await page.getByText('Change the stages and the layout').click(); await page.locator('input[name=g05-count][value="3"]').check();
  for (const n of [1, 2, 3]) {
    const tab = page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1);
    await tab.focus(); await page.keyboard.press('Enter');
    await expect(page.getByTestId('g05-experiment')).toHaveAttribute('data-step', String(n));
    if (n === 2) await page.getByTestId('g05-show').press('Enter');
    // A radio button is measured by the label that holds it, because the whole label can be pressed.
    const small = await page.getByTestId('g05-experiment').locator('button,input:not([type=radio]),select,summary,a,label.gear-option').evaluateAll((all) => all.map((e) => ({ r: e.getBoundingClientRect(), t: e.outerHTML.slice(0, 80) })).filter(({ r }) => r.width > 0 && (r.width < 43.9 || r.height < 43.9)).map((x) => x.t));
    expect(small).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  const slider = page.getByTestId('g05-2-driven').locator('input[type=range]');
  await slider.focus(); await page.keyboard.press('ArrowRight'); await expect(box(page, 'g05-2-driven')).toHaveValue('73');
});

test('G05 at 320 px the table of meshes shows its speed column without scrolling, and breaks no word', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 }); await open(page);
  await page.getByTestId('g05-next').click(); await page.getByTestId('g05-next').click();
  const table = page.getByTestId('g05-table'); await expect(table.locator('tbody tr')).toHaveCount(2);
  expect(await table.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
  for (const cell of await table.locator('td').all()) expect((await cell.boundingBox())!.height).toBeLessThan(60);
});
