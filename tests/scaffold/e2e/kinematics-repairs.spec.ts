import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
const preview =
  (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode === 'preview';
const lab = '/Theory-of-machines/#/lab/';
test('a checked midpoint construction is required and undo, redo and editing change credit', async ({
  page,
}) => {
  if (!preview) return;
  await page.goto(lab + 'K01/assessment');
  const q = page.getByTestId('lrn-K01-T8'),
    score = page.getByTestId('lrn-count');
  const number = q.locator('.lrn-field input');
  await number.fill('0.161');
  await q.getByTestId('lrn-check').click();
  await expect(q.getByTestId('lrn-result')).toContainText('Complete the drawing');
  await expect(score).toHaveText('0 of 8 right so far');
  await q.getByText('Draw this case', { exact: true }).click();
  const board = q.getByTestId('construction');
  await expect(board.locator('polygon')).toBeVisible();
  const position = board.getByLabel(/Mark m along ab/);
  await position.fill('20');
  await board.getByText('Check vector').click();
  await expect(score).toHaveText('0 of 8 right so far');
  await position.fill('50');
  await board.getByText('Check vector').press('Enter');
  await expect(score).toHaveText('1 of 8 right so far');
  await page.goto(lab + 'K01/solve');
  await expect(page.getByTestId('lrn-solve')).toBeVisible();
  await page.goto(lab + 'K01/assessment');
  await expect(score).toHaveText('1 of 8 right so far');
  await q.getByText('Draw this case', { exact: true }).click();
  await board.getByText('Undo').click();
  await expect(score).toHaveText('0 of 8 right so far');
  await board.getByText('Redo').click();
  await expect(score).toHaveText('1 of 8 right so far');
  await number.fill('2');
  await expect(score).toHaveText('0 of 8 right so far');
});
test('W2 retains its geometry, rate and angle even after a strobe visit', async ({ page }) => {
  if (!preview) return;
  for (const withBench of [false, true]) {
    if (withBench) {
      await page.goto(lab + 'K01/experiment?sub=plant');
      await page.getByTestId('bench-run').click();
    }
    await page.goto(lab + 'K01/solve');
    await page.getByTestId('lrn-K01-W2').getByText('Open this case in Experiment').click();
    const rig = page.getByTestId('case-rig');
    await expect(rig).toContainText('50 / 120 / 100 / 150 mm · 8 rad/s');
    await expect(rig.getByRole('slider')).toHaveValue('45');
    await rig.getByRole('slider').press('ArrowRight');
    await expect(rig).toContainText('Rig 46° · Construction stays at 45°');
    await rig.getByText('Restore given angle').click();
    await expect(rig.getByRole('slider')).toHaveValue('45');
  }
});
for (const [id, a] of [
  ['K02-T3', 75.13559],
  ['K06-T5', 70.72858],
] as const) {
  test(id + ' accepts either circle mark and its typed equivalent', async ({ page }) => {
    if (!preview) return;
    await page.goto(lab + id.slice(0, 3) + '/assessment');
    const q = page.getByTestId('lrn-' + id),
      ring = q.locator('.lrn-circle svg');
    await ring.scrollIntoViewIfNeeded();
    const box = (await ring.boundingBox())!;
    await ring.click({
      position: {
        x: box.width * (0.5 + (78 / 240) * Math.cos((a * Math.PI) / 180)),
        y: box.height * (0.5 - (78 / 240) * Math.sin((a * Math.PI) / 180)),
      },
    });
    await q.getByTestId('lrn-check').click();
    await expect(q.getByTestId('lrn-result')).toContainText('Right.');
    await q.locator('.lrn-circle input').fill(String(360 - a));
    await q.getByTestId('lrn-check').click();
    await expect(q.getByTestId('lrn-result')).toContainText('Right.');
  });
}
test('all seven entry strips share a position and readable labels at three widths', async ({ page }) => {
  if (!preview) return;
  await page.addInitScript(() => Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }));
  for (const width of [320, 390, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    const positions: number[] = [];
    for (let i = 1; i <= 7; i++) {
      const id = 'K0' + i;
      await page.goto(lab + id + '/experiment?sub=plant');
      const view = page.locator('[data-station=' + id + ']');
      await expect(view.getByTestId('bench-controls').locator('button')).toHaveCount(5);
      await expect
        .poll(() =>
          view.locator('.bench-stage svg text').evaluateAll((es) => {
            const sizes = es
              .filter((e) => e.getBoundingClientRect().width > 0)
              .map((e) => parseFloat(getComputedStyle(e).fontSize) * (e as SVGTextElement).getScreenCTM()!.a);
            return sizes.length ? Math.min(...sizes) : 0;
          }),
        )
        .toBeGreaterThanOrEqual(15.95);
      // Compare settled geometry after navigation and the responsive font/layout pass.
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
      });
      positions.push(
        await view.evaluate(
          (v) =>
            v.querySelector('[data-testid=bench-controls]')!.getBoundingClientRect().top -
            v.getBoundingClientRect().top,
        ),
      );
    }
    expect(Math.max(...positions) - Math.min(...positions)).toBeLessThan(1);
  }
});

test('short arrows switch to labelled values on resize and retain the physical scale', async ({ page }) => {
  if (!preview) return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }));
  for (const [id, kind, n, value] of [
    ['K05', 'n', 2, '3.00 m/s²'],
    ['K06', 'a', 2, '286 m/s²'],
  ] as const) {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(lab + id + '/experiment?sub=plant');
    const view = page.locator('[data-station=' + id + ']');
    for (let i = 0; i < n; i++) await view.getByTestId('bench-run').click();
    const arrow = view.locator('[data-arrow-kind="' + kind + '"]').first();
    const chip = arrow.locator('[data-small-vector]');
    await expect(chip).toContainText(value);
    if (id === 'K05') await expect(view.locator('svg text').filter({ hasText: '0.198 m/s' })).toHaveCount(1);
    await page.setViewportSize({ width: 1366, height: 800 });
    await expect(chip).toHaveCount(0);
    await expect(arrow.locator('path')).toHaveCount(3);
    await page.setViewportSize({ width: 320, height: 640 });
    await expect(chip).toContainText(value);
  }
});
