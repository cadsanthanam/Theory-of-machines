import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// G06 is in the preview review build only. In production its route is not admitted, and one test below says so.
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/G06/experiment'); await expect(page.getByTestId('g06-stage')).toBeVisible(); };
const box = (page: Page, id: string) => page.getByTestId(id).locator('input[type=text]');
const pick = (page: Page, name: string, value: string) => page.locator(`input[name=${name}][value="${value}"]`).check();
const turned = async (page: Page) => (await page.getByTestId('g06-stage').getAttribute('data-turned'))!.split(' ').map(Number);
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
/** Lets the train run for a moment, pauses it, and returns the angles of sun, planet, ring and arm. */
const run = async (page: Page) => { await page.getByTestId('g06-run').click(); await expect.poll(async () => Math.max(...(await turned(page)).map(Math.abs))).toBeGreaterThan(1); await page.getByTestId('g06-run').click(); const at = await turned(page); await page.waitForTimeout(150); expect(await turned(page)).toEqual(at); return at as [number, number, number, number]; };
/** No table is wider than its frame, and no cell is wider than its column. */
const noTableCut = async (page: Page) => expect(await page.locator('.gear-scroll').evaluateAll((all) => all.flatMap((e) => [e.scrollWidth - e.clientWidth, ...[...e.querySelectorAll('th,td')].map((c) => c.scrollWidth - c.clientWidth)]).filter((x) => x > 0))).toEqual([]);

test('G06 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/G06/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'g06-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'g06-experiment')).toHaveCount(0);
});

test('G06 activity 1: guess, show, run at the model speeds, and collect the cases', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const says = page.getByTestId('g06-says'), rows = page.getByTestId('g06-record').locator('tbody tr');
  await expect(page.getByTestId('g06-stage')).toHaveAccessibleName(/sun with 24 teeth .* 3 planets with 18 teeth .* ring with 60 teeth/);
  await expect(page.getByTestId('g06-run')).toBeDisabled(); await expect(page.locator('[data-turn]')).toHaveCount(1);
  await pick(page, 'g06-guess', 'reversed'); await expect(says).toHaveText('');
  await page.getByTestId('g06-show').click(); await expect(says).toHaveText('The arm turns anticlockwise at 100.0 rev/min. Compared with the sun, it turns slower, the same way. You guessed: the opposite way.');
  await expect(page.locator('[data-turn]')).toHaveCount(3); await expect(page.getByTestId('g06-line')).toHaveAccessibleName(/ring pitch point 0\.00 m\/s/);
  const [s, p, r, c] = await run(page); expect(c / s).toBeCloseTo(2 / 7, 3); expect(p / s).toBeCloseTo(-2 / 3, 3); expect(r).toBe(0);
  await pick(page, 'g06-held', 'arm'); await expect(page.getByTestId('g06-run')).toBeDisabled(); await page.getByTestId('g06-show').click();
  await expect(says).toContainText('The ring turns clockwise at 140.0 rev/min.'); await expect(rows).toHaveCount(2); await expect(rows.nth(1)).toContainText('−0.4000');
  // Holding the driven member swaps the two.
  await pick(page, 'g06-held', 'sun'); await expect(page.locator('input[name=g06-driven][value=arm]')).toBeChecked();
});

test('G06 activity 1: number of planets, a wrong entry, and a ring that does not fit', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await pick(page, 'g06-count', '5'); await expect(page.getByTestId('g06-fit')).toContainText('cannot hold 5 equally spaced planets'); await expect(page.locator('[data-pin]')).toHaveCount(5);
  await pick(page, 'g06-count', '6'); await expect(page.getByTestId('g06-fit')).toHaveCount(0);
  await box(page, 'g06-planet').fill('30'); await expect(page.getByTestId('g06-ring-note')).toContainText('84'); await expect(page.getByTestId('g06-fit')).toContainText('neighbours would overlap');
  await box(page, 'g06-sun').fill('20.5'); await expect(page.getByTestId('g06-sun')).toContainText('A gear has a whole number of teeth.'); await expect(page.getByTestId('g06-previous')).toBeVisible(); await expect(page.getByTestId('g06-show')).toBeDisabled();
  await page.getByTestId('g06-reset').click(); await expect(page.getByTestId('g06-previous')).toHaveCount(0);
  await page.getByText('More', { exact: true }).click(); await pick(page, 'g06-ring-mode', 'own'); await box(page, 'g06-ring').fill('62');
  await expect(page.getByTestId('g06-previous')).toContainText('the ring needs 60 teeth'); await expect(page.getByTestId('g06-stage')).toHaveAccessibleName(/ring with 60 teeth/);
});

test('G06 activity 2: x and y are checked, and lock, missing condition and two suns are explained', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await activity(page, 2);
  const verdict = page.getByTestId('g06-verdict'), try_ = async (x: string, y: string) => { await page.getByTestId('g06-x').fill(x); await page.getByTestId('g06-y').fill(y); await page.getByTestId('g06-check').click(); };
  await expect(page.getByTestId('g06-table')).toHaveCount(0); await page.getByTestId('g06-row').click(); await expect(page.getByTestId('g06-table')).toContainText('−1.3333');
  await try_('350', '0'); await expect(verdict).toContainText('row 3 gives the ring −140.0 rev/min. The condition says −70.0.'); await expect(page.getByTestId('g06-run')).toBeDisabled(); await expect(page.getByTestId('g06-table').locator('[data-row]')).toHaveCount(1);
  await try_('300', '50'); await expect(verdict).toContainText('Right.'); await expect(page.getByTestId('g06-table').locator('[data-row]').nth(2)).toContainText('−350.0'); await expect(page.getByTestId('g06-solved')).toContainText('24 × (+350.0) + 60 × (−70.0) = 84 × (+50.0)');
  const [s, , , c] = await run(page); expect(c / s).toBeCloseTo(1 / 7, 3);
  await pick(page, 'g06-kind', 'none'); await expect(page.getByTestId('g06-state')).toContainText('This train has two freedoms.');
  await pick(page, 'g06-kind', 'lock'); await expect(page.getByTestId('g06-state')).toHaveCount(0); await page.getByTestId('g06-row').click(); await page.getByTestId('g06-give').click(); await expect(verdict).toContainText('x = 0.00 and y = 350.00'); await expect(page.getByTestId('g06-solved')).toContainText('turns as one piece');
  await pick(page, 'g06-layout', 'double'); await expect(page.getByTestId('g06-stage')).toHaveAccessibleName(/two suns/); await expect(page.locator('.g06-side')).toBeVisible();
  await page.getByTestId('g06-row').click(); await try_('-270', '270'); await expect(verdict).toContainText('Right.'); await expect(page.getByTestId('g06-table').locator('[data-row]').nth(2)).toContainText('+70.0');
  await box(page, 'g06-c').fill('30'); await expect(page.getByTestId('g06-d-note')).toContainText('40'); await page.getByTestId('g06-row').click(); await page.getByTestId('g06-give').click(); await expect(page.getByTestId('g06-solved')).toContainText('always turn together');
});

test('G06 activity 3: output and holding torque, both kinds of output, and rest', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page); await activity(page, 3);
  const says = page.getByTestId('g06-says'), row = (n: number) => page.getByTestId('g06-torques').locator('tbody tr').nth(n);
  await pick(page, 'g06-torque-guess', 'smaller'); await expect(page.getByTestId('g06-torques')).toHaveCount(0); await page.getByTestId('g06-show').click();
  await expect(says).toContainText('The arm delivers 105.00 N m.'); await expect(says).toContainText('You guessed: smaller than the input torque.'); await expect(row(1)).toContainText('+75.00'); await expect(row(2)).toContainText('−105.00'); await expect(page.locator('[data-turn]')).toHaveCount(3);
  await pick(page, 'g06-held', 'sun'); await box(page, 'g06-torque').fill('40'); await box(page, 'g06-rpm').fill('100'); await page.getByTestId('g06-show').click();
  await expect(says).toContainText('The arm delivers 56.00 N m. This is 1.40 times');
  await box(page, 'g06-rpm').fill('0'); await expect(page.getByTestId('g06-state')).toContainText('Nothing turns at this speed'); await expect(page.getByTestId('g06-show')).toBeDisabled();
});

test('G06 every activity works by keyboard, has 44 px targets and does not overflow at 320 px', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 }); await open(page);
  for (const n of [1, 2, 3]) {
    const tab = page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1);
    await tab.focus(); await page.keyboard.press('Enter');
    await expect(page.getByTestId('g06-experiment')).toHaveAttribute('data-step', String(n));
    if (n === 2) { await page.getByTestId('g06-row').press('Enter'); await page.getByTestId('g06-give').press('Enter'); } else await page.getByTestId('g06-show').press('Enter');
    await page.getByText('More', { exact: true }).press('Enter');
    // A radio button is measured by the label that holds it, because the whole label can be pressed.
    const small = await page.getByTestId('g06-experiment').locator('button,input:not([type=radio]),select,summary,a,label.gear-option').evaluateAll((all) => all.map((e) => ({ r: e.getBoundingClientRect(), t: e.outerHTML.slice(0, 80) })).filter(({ r }) => r.width > 0 && (r.width < 43.9 || r.height < 43.9)).map((x) => x.t));
    expect(small).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await noTableCut(page);
  }
  const slider = page.getByTestId('g06-planet').locator('input[type=range]');
  await slider.focus(); await page.keyboard.press('ArrowRight'); await expect(box(page, 'g06-planet')).toHaveValue('19');
});

test('G06 the tables show every column at 320 px, also with the largest speeds and with two suns, and no label of the speed line is cut', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 }); await open(page);
  for (const held of ['ring', 'sun', 'arm']) {
    await pick(page, 'g06-held', held); await box(page, 'g06-rpm').fill('-2000'); await page.getByTestId('g06-show').click(); await noTableCut(page);
    expect(await page.getByTestId('g06-line').evaluate((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.left < s.left || r.right > s.right || r.bottom > s.bottom; }).map((t) => t.textContent); })).toEqual([]);
  }
  await activity(page, 2); const solve = async () => { await page.getByTestId('g06-row').click(); await page.getByTestId('g06-give').click(); await expect(page.getByTestId('g06-table').locator('[data-row]')).toHaveCount(3); await noTableCut(page); };
  await box(page, 'g06-one').fill('-2000'); await box(page, 'g06-two').fill('2000'); await solve();
  await pick(page, 'g06-layout', 'double'); await box(page, 'g06-a').fill('60'); await box(page, 'g06-b').fill('12'); await box(page, 'g06-c').fill('40'); await box(page, 'g06-one').fill('-2000'); await box(page, 'g06-two').fill('2000'); await solve();
});
