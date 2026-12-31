import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
// K01 is in the preview review build only; in production the route is not admitted and each test returns at once.
const card = (page: Page, id: string) => page.getByTestId(`lrn-${id}`);
const fill = async (page: Page, id: string, values: string[]) => { const inputs = card(page, id).locator('input[type=text]'); for (let i = 0; i < values.length; i++) await inputs.nth(i).fill(values[i]!); };

test('K01 solved problems: two worked examples with two methods each, shown a step at a time, and the answers on request', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.goto('/Theory-of-machines/#/lab/K01/solve');
  await expect(page.getByTestId('lrn-solve')).toBeVisible();
  await expect(page.locator('[data-testid^="lrn-K01-"]')).toHaveCount(4);
  const w = card(page, 'K01-W1');
  await expect(w.locator('[data-testid^="lrn-method-"]')).toHaveCount(2);
  await expect(w.getByTestId('lrn-method-1').locator('li')).toHaveCount(0);
  await w.getByTestId('lrn-step-1').click();
  await expect(w.getByTestId('lrn-method-1').locator('li')).toHaveText(['Change the speed first: ω2 = 120 × 2π / 60 = 12.566 rad/s.']);
  for (let i = 0; i < 14; i++) await w.getByTestId('lrn-step-1').click();
  await expect(w.getByTestId('lrn-step-1')).toBeDisabled();
  await expect(w.getByTestId('lrn-method-1').locator('li').last()).toContainText('ω4 = v_B / O4B = −0.2341 / 0.070 = −3.34 rad/s, clockwise.');
  await expect(w.getByTestId('lrn-answer-list')).toHaveCount(0);
  await w.getByTestId('lrn-answers').click();
  await expect(w.getByTestId('lrn-answer-list').locator('dd')).toHaveText(['0.38 m/s', '0.23 m/s', '0.48 m/s', '-8.01 rad/s', '-3.34 rad/s']);
});

test('K01 practice: an empty answer asks for every answer, a wrong one gives the slip, the right ones are accepted; the hint is on request', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.goto('/Theory-of-machines/#/lab/K01/solve');
  const p = card(page, 'K01-P1');
  await expect(p.getByTestId('lrn-result')).toHaveText('');
  await p.getByTestId('lrn-check').click();
  await expect(p.getByTestId('lrn-result')).toHaveText('Fill in every answer, then check.');
  await fill(page, 'K01-P1', ['0.48', '0.50', '0.20', '-1.84', '4.68']);
  await p.getByTestId('lrn-check').click();
  await expect(p.getByTestId('lrn-result')).toContainText('Speed of the rocker end B · B moves at right angles to the rocker, not to the crank.');
  await expect(p.getByTestId('lrn-mark')).toHaveText(['right', 'check this one', 'right', 'right', 'right']);
  await expect(p.getByTestId('lrn-hint')).toHaveCount(0);
  await p.getByTestId('lrn-hint-button').click();
  await expect(p.getByTestId('lrn-hint')).toContainText('Start with v_A = ω2 × O2A');
  await fill(page, 'K01-P1', ['0.48', '0.37', '0.20', '-1.84', '4.68']);
  await expect(p.getByTestId('lrn-result')).toHaveText(''); // editing clears the old verdict
  await p.getByTestId('lrn-check').click();
  await expect(p.getByTestId('lrn-result')).toContainText('Right. The model gives v_B = 0.37 m/s and ω4 = 4.68 rad/s.');
  await fill(page, 'K01-P1', ['abc', '0.37', '0.20', '-1.84', '4.68']);
  await p.getByTestId('lrn-check').click();
  await expect(p.getByTestId('lrn-mark').first()).toHaveText('enter a number');
});

test('K01 assessment: eight questions, a running count, free retry, choices by radio buttons, and the note about drawing', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.goto('/Theory-of-machines/#/lab/K01/assessment');
  await expect(page.locator('[data-testid^="lrn-K01-T"]')).toHaveCount(8);
  await expect(page.getByTestId('lrn-count')).toHaveText('0 of 8 right so far');
  await expect(page.getByTestId('lrn-note')).toContainText('draw on paper');
  const t2 = card(page, 'K01-T2');
  await t2.getByLabel('The arrow at 120°').check(); await t2.getByTestId('lrn-check').click();
  await expect(t2.getByTestId('lrn-result')).toContainText('Not yet. The arrow along the crank');
  await expect(page.getByTestId('lrn-count')).toHaveText('0 of 8 right so far');
  await t2.getByLabel('The arrow at 210°').check(); await t2.getByTestId('lrn-check').click();
  await expect(t2.getByTestId('lrn-result')).toContainText('Right.');
  await expect(page.getByTestId('lrn-count')).toHaveText('1 of 8 right so far');
  await t2.getByLabel('The arrow at 30°').check(); await t2.getByTestId('lrn-check').click(); // retry with a wrong answer takes the point back
  await expect(page.getByTestId('lrn-count')).toHaveText('0 of 8 right so far');
  const t1 = card(page, 'K01-T1');
  await fill(page, 'K01-T1', ['1.131']); await t1.getByLabel('At right angles to the crank, in the sense of turning').check(); await t1.getByTestId('lrn-check').click();
  await expect(t1.getByTestId('lrn-result')).toContainText('Right.');
  await expect(page.getByTestId('lrn-count')).toHaveText('1 of 8 right so far');
});

test('K01 written sections at 320 px: no horizontal scroll, and every input and button is at least 44 px tall', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  for (const section of ['solve', 'assessment']) {
    await page.goto(`/Theory-of-machines/#/lab/K01/${section}`); await expect(page.getByTestId(section === 'solve' ? 'lrn-solve' : 'lrn-assessment')).toBeVisible();
    const w = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth })); expect(w.doc).toBeLessThanOrEqual(w.win);
    const small = await page.evaluate(() => [...document.querySelectorAll('[data-testid^="lrn-"] button, [data-testid^="lrn-"] input[type=text]')].filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 60)));
    expect(small).toEqual([]);
  }
});
