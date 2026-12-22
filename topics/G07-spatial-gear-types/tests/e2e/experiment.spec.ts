import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// G07 is in the preview review build only. In production its route is not admitted, and one test below says so.
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/G07/experiment'); await expect(page.getByTestId('g07-experiment')).toBeVisible(); };
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const boxes = async (page: Page, name?: string) => { await open(page); await activity(page, 2); if (name) await page.getByLabel(name).check(); };
const figure = (page: Page, name: string, list = 'g07-figures') => page.getByTestId(list).locator('div', { hasText: name }).locator('dd');
const field = (page: Page, id: string) => page.getByTestId('g07-' + id).locator('input[type=text]');
const view = (page: Page, name: string) => page.getByTestId('g07-stage').locator(`[data-view=${name}]`);

test('G07 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/G07/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'g07-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'g07-experiment')).toHaveCount(0);
});

test('G07 activity 1: the three shaft layouts, a wrong family explained, the right one accepted', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const verdict = page.getByTestId('g07-verdict');
  await expect(page.locator('[data-projection]')).toHaveCount(2);
  await page.getByTestId('g07-check').click(); await expect(verdict).not.toHaveText(''); await expect(verdict).not.toContainText('Right.');
  for (const [lie, wrong, family] of [['They are parallel', 'Bevel gears', 'Spur or helical gears'], ['They cross without meeting', 'Bevel gears', 'Worm and wheel, or crossed helical gears'], ['Their centre lines meet at a point', 'Spur or helical gears', 'Bevel gears']] as const) {
    await page.getByLabel(lie).check(); await page.getByLabel(wrong).check(); await page.getByTestId('g07-check').click();
    await expect(verdict).not.toHaveText(''); await expect(verdict).not.toContainText('Right.');
    await page.getByLabel(family).check(); await expect(verdict).toHaveText('');
    await page.getByTestId('g07-check').click(); await expect(verdict).toContainText('Right.');
    await page.getByTestId('g07-next-task').click(); await expect(verdict).toHaveText(''); await expect(page.getByLabel(lie)).not.toBeChecked();
  }
});

test('G07 helical pair: paused at the chapter case; a larger distance tilts the teeth and leaves the ratio', async ({ page }) => {
  if (mode !== 'preview') return;
  await boxes(page);
  await expect(page.getByTestId('g07-stage')).toHaveAttribute('data-turns', '0.0000');
  await expect(figure(page, 'ω2/ω1')).toHaveText('−0.4000'); await expect(figure(page, 'Helix angle')).toHaveText('15.74°');
  await page.getByLabel('It falls').check(); await field(page, 'distance').fill('130');
  await expect(page.getByTestId('g07-says')).toContainText('You guessed that the output speed would fall. It stayed the same.');
  await expect(figure(page, 'ω2/ω1')).toHaveText('−0.4000'); await expect(figure(page, 'Helix angle')).toHaveText('27.32°');
  await field(page, 'distance').fill('115.5'); await expect(page.getByTestId('g07-note')).toContainText('this is a spur pair');
  await page.getByTestId('g07-module').selectOption('4');
  await expect(page.getByTestId('g07-previous')).toContainText('still show the previous pair'); await expect(page.getByTestId('g07-run')).toBeDisabled();
  await page.getByTestId('g07-fix').click();
  await expect(page.getByTestId('g07-previous')).toHaveCount(0); await expect(field(page, 'distance')).toHaveValue('154');
});

test('G07 Run turns the helical pair by the model ratio, and only counts turns for the other two', async ({ page }) => {
  if (mode !== 'preview') return;
  await boxes(page);
  const marks = async () => (await view(page, 'along-shafts').locator('[data-mark]').evaluateAll((all) => all.map((e) => Number(e.getAttribute('data-mark'))))) as [number, number], start = await marks();
  await page.getByTestId('g07-run').click();
  await expect.poll(async () => Number(await page.getByTestId('g07-stage').getAttribute('data-turns'))).toBeGreaterThan(0.3);
  await page.getByTestId('g07-run').click();
  const end = await marks(), turns = await page.getByTestId('g07-stage').getAttribute('data-turns');
  expect((end[1] - start[1]) / (end[0] - start[0])).toBeCloseTo(-0.4, 2);
  await expect(page.getByTestId('g07-says')).toHaveText('The driver turns at 1100.0 rev/min. The driven gear turns the opposite way at 440.0 rev/min.');
  await page.waitForTimeout(150); expect(await page.getByTestId('g07-stage').getAttribute('data-turns')).toBe(turns); // paused means paused
  for (const [name, ratio] of [['Bevel, shafts that meet', 20 / 48], ['Worm and wheel, crossed shafts', 3 / 54]] as const) {
    await page.getByLabel(name).check(); await expect(page.getByTestId('g07-stage')).toHaveAttribute('data-turns', '0.0000');
    await field(page, 'rpm').fill('3000'); // one turn a second
    await page.getByTestId('g07-run').click(); await expect.poll(async () => Number(await page.getByTestId('g07-stage').getAttribute('data-turns')), { timeout: 15000 }).toBeGreaterThan(0.5); await page.getByTestId('g07-run').click();
    const [a, b] = (await page.getByTestId('g07-turns').textContent())!.match(/\d+\.\d+/g)!.map(Number) as [number, number];
    expect(Math.abs(b - a * ratio)).toBeLessThan(0.011); await expect(page.getByTestId('g07-turns')).toContainText('not which way'); await expect(page.getByTestId('g07-stage').locator('[data-mark]')).toHaveCount(0);
  }
});

test('G07 bevel pair: the shaft angle moves the cones and not the speed; too wide an angle is refused', async ({ page }) => {
  if (mode !== 'preview') return;
  await boxes(page, 'Bevel, shafts that meet');
  await expect(figure(page, 'Pitch cone angles')).toHaveText('22.62° and 67.38°');
  await page.getByLabel('It stays the same').check(); await field(page, 'sigma').fill('75');
  await expect(figure(page, 'Pitch cone angles')).toHaveText('19.97° and 55.03°'); await expect(figure(page, 'Output speed')).toHaveText('300.0 rev/min'); await expect(page.getByTestId('g07-says')).toContainText('It stayed the same.');
  await field(page, 'sigma').fill('118'); await expect(page.getByTestId('g07-previous')).toContainText('internal bevel gear'); await expect(figure(page, 'Pitch cone angles')).toHaveText('19.97° and 55.03°');
  await page.getByTestId('g07-fix').click(); await expect(field(page, 'sigma')).toHaveValue('110');
  await field(page, 'sigma').fill('90'); await field(page, 'z2').fill('20'); await expect(page.getByTestId('g07-note')).toContainText('mitre gears');
});

test('G07 worm: twice as thick, the lead angle falls and the wheel speed stays; a start is counted', async ({ page }) => {
  if (mode !== 'preview') return;
  await boxes(page, 'Worm and wheel, crossed shafts');
  const thick = async () => Number(await view(page, 'along-wheel').locator('[data-worm]').getAttribute('data-worm'));
  expect(await thick()).toBe(50);
  await page.getByLabel('It rises').check(); await field(page, 'q').fill('20');
  expect(await thick()).toBe(100);
  await expect(figure(page, 'Output speed')).toHaveText('80.0 rev/min'); await expect(figure(page, 'Lead angle')).toHaveText('8.53°'); await expect(page.getByTestId('g07-says')).toContainText('You guessed that the output speed would rise. It stayed the same.');
  await field(page, 'starts').fill('1'); await expect(figure(page, 'Output speed')).toHaveText('26.7 rev/min');
  await field(page, 'starts').fill('1.5'); await expect(page.getByTestId('g07-starts')).toContainText('A worm has a whole number of starts.');
  await page.getByTestId('g07-reset').click(); await expect(figure(page, 'Output speed')).toHaveText('80.0 rev/min'); await expect(field(page, 'q')).toHaveValue('10');
  await page.getByText('Sizes of this pair').click(); await expect(figure(page, 'Lead', 'g07-sizes')).toHaveText('47.12 mm');
});

/** Labels of the drawings on the page that reach past the edge of their picture. */
const cut = (page: Page) => page.locator('.g07-view svg').evaluateAll((all) => all.flatMap((s) => { const S = s.getBoundingClientRect(); return [...s.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.left < S.left || r.right > S.right || r.top < S.top - 1 || r.bottom > S.bottom + 1; }).map((t) => t.textContent); }));
for (const width of [320, 1366]) {
  test(`G07 shaft views at ${width} px: no label is cut off or struck through by the line between the views`, async ({ page }) => {
    if (mode !== 'preview') return;
    await page.setViewportSize({ width, height: 900 }); await open(page);
    for (let i = 1; i <= 3; i++) {
      const struck = await page.locator('.g07-view svg').evaluate((s) => { const y = s.querySelector(':scope > line')!.getBoundingClientRect(); return [...s.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.top + 2 < y.top && r.bottom - 2 > y.bottom; }).map((t) => t.textContent); });
      expect(struck, `shafts ${i}`).toEqual([]); expect(await cut(page)).toEqual([]); await page.getByTestId('g07-next-task').click();
    }
  });
  test(`G07 gearbox drawings at ${width} px: no label is cut off at extreme sizes, and straight teeth have no helix angle to mark`, async ({ page }) => {
    if (mode !== 'preview') return;
    await page.setViewportSize({ width, height: 900 }); await boxes(page);
    for (const [z1, z2] of [['100', '12'], ['12', '100'], ['12', '12']] as const) {
      await field(page, 'z1').fill(z1); await field(page, 'z2').fill(z2); if (await page.getByTestId('g07-fix').count()) await page.getByTestId('g07-fix').click();
      await expect(page.getByTestId('g07-previous')).toHaveCount(0); expect(await cut(page), `${z1}:${z2}`).toEqual([]);
    }
    await expect(view(page, 'unrolled').getByText('β', { exact: true })).toHaveCount(2);
    await field(page, 'distance').fill('36'); await expect(page.getByTestId('g07-note')).toContainText('spur pair'); await expect(view(page, 'unrolled').getByText('β', { exact: true })).toHaveCount(0);
    await page.getByLabel('Worm and wheel, crossed shafts').check(); await field(page, 'starts').fill('1');
    for (const q of ['8', '20']) { await field(page, 'q').fill(q); expect(await cut(page), `worm ${q}`).toEqual([]); }
  });
}

test('G07 every activity and gearbox works by keyboard, has 44 px targets and does not overflow at 320 px', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 }); await open(page);
  const fits = async () => {
    const small = await page.getByTestId('g07-experiment').locator('button,input:not([type=radio]),select,summary,a,label.gear-option').evaluateAll((all) => all.map((e) => ({ r: e.getBoundingClientRect(), t: e.outerHTML.slice(0, 80) })).filter(({ r }) => r.width > 0 && (r.width < 43.9 || r.height < 43.9)).map((x) => x.t));
    expect(small).toEqual([]); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  };
  await fits();
  await page.getByLabel('They are parallel').focus(); await page.keyboard.press('Space'); await expect(page.getByLabel('They are parallel')).toBeChecked();
  await page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(1).focus(); await page.keyboard.press('Enter');
  await fits();
  await page.getByLabel('Helical, parallel shafts').focus();
  for (const [id, before, after] of [['sigma', '90', '95'], ['q', '10', '11']] as const) {
    await page.getByLabel(id === 'sigma' ? 'Helical, parallel shafts' : 'Bevel, shafts that meet').focus(); await page.keyboard.press('ArrowRight');
    await fits(); await expect(field(page, id)).toHaveValue(before);
    await page.getByTestId('g07-' + id).locator('input[type=range]').focus(); await page.keyboard.press('ArrowRight'); await expect(field(page, id)).toHaveValue(after);
  }
});
