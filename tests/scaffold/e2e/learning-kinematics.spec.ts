import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
// The written sections (Solved problems, Assessment) of the Chapter 2 topics other than K01, which has its own spec. They exist in the preview review build only.
// Each topic: its practice problem P1 (answers printed in the topic SSOT), one assessment item, the counts, and the narrowest width.
interface Topic { id: string; p1: { texts: string[]; radios?: string[] }; item: { id: string; texts?: string[]; radios?: string[] }; count: number }
const TOPICS: Topic[] = [
  { id: 'K03', p1: { texts: ['0.44', '0.39', '0.21', '-1.09', '0.29'], radios: ['Toward the lever pivot', 'Returning (to the right)'] }, item: { id: 'K03-T6', texts: ['0.215', '0.503', '2.33'] }, count: 6 },
  { id: 'K02', p1: { texts: ['2.00', '1.51', '5.12'], radios: ['Toward the crank shaft'] }, item: { id: 'K02-T8', texts: ['2.65', '0.0238'] }, count: 8 },
  { id: 'K07', p1: { texts: ['0.849', '0.226', '-2.40', '1.05', '-12.7', '3.44'], radios: ['Rightward'] }, item: { id: 'K07-T3', texts: ['4.8'], radios: ['Across the arm, on its anticlockwise side'] }, count: 6 },
  { id: 'K06', p1: { texts: ['50.0', '349'], radios: ['Away from the crank shaft'] }, item: { id: 'K06-T6', radios: ['At the horizontal tangents of the signed velocity curve.'] }, count: 8 },
  { id: 'K05', p1: { texts: ['3.35', '0.10', '4.75', '4.75', '13.6', '47.5'] }, item: { id: 'K05-T8', radios: ['Every acceleration, and α3 and α4, becomes 9 times as large.'] }, count: 8 },
  { id: 'K04', p1: { texts: ['20.97', '0.98'], radios: ['Outside the pivots, on the side of O2 away from O4', 'The same way as the crank'] }, item: { id: 'K04-T8', texts: ['4.56'] }, count: 8 }
];
const card = (page: Page, id: string) => page.getByTestId(`lrn-${id}`);
async function answer(page: Page, id: string, a: { texts?: string[]; radios?: string[] }) {
  const c = card(page, id), inputs = c.locator('input[type=text]');
  for (let i = 0; i < (a.texts?.length ?? 0); i++) await inputs.nth(i).fill(a.texts![i]!);
  for (const r of a.radios ?? []) await c.getByLabel(r, { exact: true }).check();
}

for (const t of TOPICS) {
  test(`${t.id} solved problems: one card for each problem, the worked example reveals its steps, the practice problem marks the SSOT answers right and an empty field wrong`, async ({ page }) => {
    if (mode !== 'preview') return;
    await page.goto(`/Theory-of-machines/#/lab/${t.id}/solve`);
    await expect(page.getByTestId('lrn-solve')).toBeVisible();
    await expect(page.locator(`[data-testid^="lrn-${t.id}-"]`)).toHaveCount(['K05', 'K06'].includes(t.id) ? 5 : 4); // K05 and K06 have a third worked example, a crank that speeds up
    const w = card(page, `${t.id}-W1`);
    await expect(w.getByTestId('lrn-method-0').locator('li')).toHaveCount(0);
    await w.getByTestId('lrn-step-0').click(); await w.getByTestId('lrn-step-0').click();
    await expect(w.getByTestId('lrn-method-0').locator('li')).toHaveCount(2);
    await w.getByTestId('lrn-answers').click();
    expect(await w.getByTestId('lrn-answer-list').locator('dd').count()).toBeGreaterThanOrEqual(3);
    const p = card(page, `${t.id}-P1`);
    await p.getByTestId('lrn-check').click();
    await expect(p.getByTestId('lrn-result')).toHaveText('Fill in every answer, then check.');
    await answer(page, `${t.id}-P1`, t.p1);
    await p.getByTestId('lrn-check').click();
    await expect(p.getByTestId('lrn-result')).toContainText('Right.');
  });

  test(`${t.id} assessment: ${t.count} questions, a running count, a right answer counts and a changed answer takes it back`, async ({ page }) => {
    if (mode !== 'preview') return;
    await page.goto(`/Theory-of-machines/#/lab/${t.id}/assessment`);
    await expect(page.locator(`[data-testid^="lrn-${t.id}-T"]`)).toHaveCount(t.count);
    await expect(page.getByTestId('lrn-count')).toHaveText(`0 of ${t.count} right so far`);
    await answer(page, t.item.id, t.item);
    await card(page, t.item.id).getByTestId('lrn-check').click();
    await expect(card(page, t.item.id).getByTestId('lrn-result')).toContainText('Right.');
    await expect(page.getByTestId('lrn-count')).toHaveText(`1 of ${t.count} right so far`);
    const first = card(page, t.item.id).locator('input[type=text]');
    if (await first.count()) await first.first().fill('999'); else await card(page, t.item.id).locator('input[type=radio]').last().check();
    await card(page, t.item.id).getByTestId('lrn-check').click();
    await expect(page.getByTestId('lrn-count')).toHaveText(`0 of ${t.count} right so far`);
  });

  test(`${t.id} an answer and its mark are kept when the learner opens the Experiment and comes back (master U8)`, async ({ page }) => {
    if (mode !== 'preview') return;
    await page.goto(`/Theory-of-machines/#/lab/${t.id}/assessment`);
    await answer(page, t.item.id, t.item);
    await card(page, t.item.id).getByTestId('lrn-check').click();
    await expect(page.getByTestId('lrn-count')).toHaveText(`1 of ${t.count} right so far`);
    await page.evaluate((id) => { window.location.hash = `#/lab/${id}/experiment`; }, t.id);
    await expect(page.getByTestId('lrn-assessment')).toHaveCount(0);
    await page.evaluate((id) => { window.location.hash = `#/lab/${id}/assessment`; }, t.id);
    await expect(page.getByTestId('lrn-assessment')).toBeVisible();
    await expect(page.getByTestId('lrn-count')).toHaveText(`1 of ${t.count} right so far`);
    await expect(card(page, t.item.id).getByTestId('lrn-result')).toContainText('Right.');
    const first = card(page, t.item.id).locator('input[type=text]');
    if (await first.count()) await expect(first.first()).toHaveValue(t.item.texts![0]!);
  });

  test(`${t.id} written sections at 320 px: no horizontal scroll, controls at least 44 px tall`, async ({ page }) => {
    if (mode !== 'preview') return;
    await page.setViewportSize({ width: 320, height: 640 });
    for (const section of ['solve', 'assessment']) {
      await page.goto(`/Theory-of-machines/#/lab/${t.id}/${section}`); await expect(page.getByTestId(section === 'solve' ? 'lrn-solve' : 'lrn-assessment')).toBeVisible();
      const w = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth })); expect(w.doc).toBeLessThanOrEqual(w.win);
      const small = await page.evaluate(() => [...document.querySelectorAll('[data-testid^="lrn-"] button, [data-testid^="lrn-"] input[type=text]')].filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 60)));
      expect(small).toEqual([]);
    }
  });
}
