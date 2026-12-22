import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

const preview = JSON.parse(readFileSync('dist/build-info.json', 'utf8')).mode === 'preview';
const ids = Array.from({ length: 7 }, (_, i) => 'K0' + (i + 1));
const path = (id: string) => '/Theory-of-machines/#/lab/' + id + '/experiment?sub=plant';
test('Kinematics chapter map and lesson coverage stay in preview', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/#/chapter/K');
  if (!preview) {
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    await page.goto(path('K01'));
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    return;
  }
  await expect(page.getByRole('link', { name: /Start here/ })).toHaveAttribute('href', /#\/lab\/K02\/experiment/);
  for (const id of ids)
    for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary']) {
      await page.goto('/#/lab/' + id + '/' + section);
      const box = page.getByTestId('lesson-content');
      await expect(box).toBeVisible();
      await expect(box).not.toContainText('not written yet');
      if (section === 'solve' || section === 'assessment')
        await expect(box.locator('.lrn-card')).toHaveCount(
          section === 'solve' ? (['K05', 'K06'].includes(id) ? 5 : 4) : ['K03', 'K07'].includes(id) ? 6 : 8,
        );
      if (section === 'concepts')
        await expect(box.locator('[data-concept]').first()).toHaveAttribute('data-concept', id + '-C1');
    }
});
for (const id of ids)
  test(id + ' · bench and keyboard fallback', async ({ page }) => {
    if (!preview) {
      await page.goto(path(id));
      await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
      return;
    }
    await page.addInitScript(() => Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path(id));
    const stage = page.getByTestId('bench-stage'),
      run = page.getByTestId('bench-run');
    await expect(stage).toHaveAttribute('data-mode', '2d');
    await expect(page.getByTestId('bench-controls').getByRole('button')).toHaveCount(5);
    if (id === 'K04') await page.getByRole('button', { name: 'P', exact: true }).click();
    let previous = ['bars'];
    for (let j = 0; j < 3; j++) {
      await run.press('Space');
      const marks = await page
        .locator('[data-mark]')
        .evaluateAll((list) =>
          list.map((el) => ({
            kind: el.getAttribute('data-mark')!,
            strong: el.getAttribute('opacity') !== '0.4',
          })),
        );
      const kinds = [...new Set(marks.map((m) => m.kind))];
      expect(kinds.filter((x) => !previous.includes(x)).length).toBeLessThanOrEqual(1);
      expect(new Set(marks.filter((m) => m.strong).map((m) => m.kind)).size).toBeLessThanOrEqual(2);
      previous = kinds;
    }
    await expect(page.getByTestId('outcome')).toBeVisible();
    await page.getByRole('button', { name: 'Clear marks' }).click();
    await expect(page.locator('[data-mark]')).toHaveCount(0);
    await page.getByRole('button', { name: 'Replay at quarter speed' }).click();
    await expect(stage).toHaveAttribute('data-mode', '2d');
    await page.getByRole('link', { name: 'Continue to Experiment' }).click();
    await expect(page.getByTestId('lesson-content')).toBeVisible();
    await expect(page.getByText(/Your bench position/)).toBeVisible();
  });
for (const theme of ['light', 'dark'] as const)
  test('Strobe bench accessibility · ' + theme, async ({ browser }) => {
    if (!preview) return;
    test.setTimeout(240000);
    const ctx = await browser.newContext({ colorScheme: theme, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.addInitScript(() => Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }));
    const errors: string[] = [];
    for (const id of ids) {
      await page.goto(path(id));
      await page.locator('[data-station="' + id + '"]').waitFor();
      for (const width of [1366, 390, 320]) {
        await page.setViewportSize({ width, height: width === 320 ? 640 : 840 });
        const audit = await new AxeBuilder({ page }).analyze();
        for (const v of audit.violations)
          errors.push(id + ' ' + width + ' ' + v.id + ' ' + v.nodes.map((x) => x.target.join()).join(','));
        const sizes = await page.evaluate(() =>
          Array.from(document.querySelectorAll('.bench button,.bench a,.bench summary')).flatMap((el) => {
            const { width, height } = el.getBoundingClientRect();
            return width && height && (width < 44 || height < 44) ? [el.textContent] : [];
          }),
        );
        expect(sizes).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
    }
    await ctx.close();
    expect(errors).toEqual([]);
  });
test('drawing board offers direct manipulation, keyboard entry, undo and no assessment hint', async ({ page }) => {
  if (!preview) return;
  await page.goto('/#/lab/K01/solve');
  const card = page.getByTestId('lrn-K01-W1');
  await card.getByText('Draw this case', { exact: true }).click();
  const board = page.getByTestId('construction'),
    svg = board.locator('svg');
  await svg.scrollIntoViewIfNeeded();
  const box = (await svg.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.5);
  await page.mouse.up();
  await expect(board.getByLabel(/Length/)).not.toHaveValue('');
  await board.getByText('Check vector').click();
  await expect(board.getByRole('status')).toContainText('difference');
  await board.getByLabel(/Length/).fill('0.377');
  await board.getByLabel(/Direction/).fill('120');
  await board.getByText('Check vector').press('Enter');
  await expect(board.getByRole('status')).toContainText('step fits');
  await board.getByText('Undo').click();
  await expect(board.getByText('Redo')).toBeEnabled();
  await board.getByText('Redo').click();
  await card.getByRole('link', { name: 'Open this case in Experiment' }).click();
  await expect(page.getByRole('heading', { name: 'Construct this case' })).toBeVisible();
  await expect(board.getByText(/2 \/ 3/)).toBeVisible();
  await page.goto('/#/lab/K01/assessment');
  await page.getByTestId('lrn-K01-T3').getByText('Draw this case').click();
  await expect(board).toBeVisible();
  await expect(board.getByText('Drawing hint')).toHaveCount(0);
});
