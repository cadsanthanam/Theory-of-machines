import { test, expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// D11 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D11-governors/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/D11/experiment'); await expect(page.getByTestId('d11-governor')).toBeVisible(); };
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const readout = (page: Page, i: number) => page.getByTestId('d11-readouts').locator('dd').nth(i);
const radius = async (page: Page) => Number(await page.getByTestId('d11-governor').locator('[data-governor]').getAttribute('data-radius'));
const more = (page: Page) => page.locator('.d11-more > summary').click();
const option = (page: Page, group: string, name: string | RegExp) => page.getByRole('group', { name: group }).getByText(name).click();

/** Drags a slider with the mouse, to the right and then back: both drags must move it. The box is read again each time, as the page may shift. */
async function dragTwice(page: Page, slider: Locator) {
  for (const [from, to] of [[0.2, 0.7], [0.7, 0.35]] as const) {
    await slider.scrollIntoViewIfNeeded();
    const box = (await slider.boundingBox())!, y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width * from, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * to, y, { steps: 8 });
    await page.mouse.up();
    await expect.poll(() => slider.evaluate((e: HTMLInputElement) => (Number(e.value) - Number(e.min)) / (Number(e.max) - Number(e.min))).then((share) => Math.abs(share - to)), `dragged to ${to}`).toBeLessThan(0.08);
  }
}

test('D11 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/D11/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'd11-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'd11-experiment')).toHaveCount(0);
});

test('D11 entry: the governor at full load, one point on the graph, nothing said and no errors', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  expect(await radius(page)).toBe(150);
  await expect(readout(page, 2)).toHaveText(/201 rev\/min/);
  await expect(page.getByTestId('d11-graph').locator('[data-dot]')).toHaveCount(1);
  await expect(page.getByTestId('d11-says')).toHaveText('');
  await expect(page.getByTestId('d11-governor')).toHaveAccessibleName(/Balls 150 mm from the spindle, sleeve raised 0 mm, 201 rev\/min/);
  expect(errors).toEqual([]);
});

test('D11 activity 1 by keyboard: the loads move the balls out and are plotted', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByRole('radio', { name: '100 %' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('d11-says')).toContainText('the sleeve rises 50 mm and the engine settles at 214 rev/min');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('d11-says')).toContainText('232 rev/min instead of 201');
  expect(await radius(page)).toBe(200);
  await expect(page.getByTestId('d11-graph').locator('[data-dot]')).toHaveCount(3);
  await more(page);
  await expect(page.getByTestId('d11-curves').locator('[data-series]')).toHaveCount(2);
  const slider = page.getByRole('slider', { name: /Read the curves/ });
  await slider.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('d11-read')).toContainText('At 199 mm');
});

test('D11 activity 2 by keyboard: friction holds the sleeve until the rising and falling speeds', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  const slider = page.getByRole('slider', { name: /Speed of the engine/ });
  await expect(page.getByTestId('d11-state')).toHaveCount(0);
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveAttribute('aria-valuetext', '213 rev/min');
  await expect(page.getByTestId('d11-state')).toHaveText('The sleeve stays put: friction holds it.');
  await page.keyboard.press('PageUp');
  await page.keyboard.press('PageUp');
  await page.keyboard.press('PageUp');
  await expect(page.getByTestId('d11-says')).toContainText('Going up, the sleeve did not move until 228 rev/min.');
  for (let i = 0; i < 6; i++) await page.keyboard.press('PageDown');
  await expect(page.getByTestId('d11-says')).toContainText('between 196 and 228 rev/min');
  await page.getByTestId('d11-friction').click();
  await slider.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('PageUp');
  await expect(page.getByTestId('d11-state')).toContainText('Without friction the sleeve follows every change of speed.');
  await more(page);
  await expect(page.getByTestId('d11-band').locator('[data-area]')).toHaveCount(1);
});

test('D11 links from the solved problems and the radius cursor by keyboard', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.goto('/Theory-of-machines/#/lab/D11/solve');
  await page.getByTestId('gear-D11-P006').getByRole('link', { name: /in the Experiment/ }).click();
  await expect(page.getByTestId('d11-experiment')).toHaveAttribute('data-activity', '3');
  await expect(page.getByTestId('d11-back')).toBeVisible();
  await page.getByRole('radio', { name: '1500 N', exact: true }).check();
  await page.getByTestId('d11-run').click();
  await expect(page.getByTestId('d11-says')).toContainText('unstable', { timeout: 6000 });
  await page.locator('.d11-more > summary').click();
  await page.getByTestId('d11-cursor').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('d11-cursor-read')).toContainText('at 100.8 mm');
  await page.getByTestId('d11-cursor-plus').click();
  await expect(page.getByTestId('d11-cursor-read')).toContainText('at 101.6 mm');
});

test('D11 activity 3: each setting is run through the travel and classed, and the next link leads on', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await expect(page.getByTestId('d11-says')).toHaveText('');
  await page.getByTestId('d11-run').click();
  await expect(page.getByTestId('d11-says')).toContainText('stable. 399 to 414 rev/min.', { timeout: 6000 });
  await option(page, 'Spring force with the balls at the inner stop', /isochronous/);
  await page.getByTestId('d11-run').click();
  await expect(page.getByTestId('d11-says')).toContainText('One speed, 450 rev/min', { timeout: 6000 });
  await option(page, 'Spring force with the balls at the inner stop', '1500 N');
  await page.getByTestId('d11-run').click();
  await expect(page.getByTestId('d11-says')).toContainText('unstable. 485 down to 475 rev/min.', { timeout: 6000 });
  await expect(page.getByTestId('d11-graph').locator('[data-series]')).toHaveCount(3);
  await page.getByRole('link', { name: 'Next: solved problems' }).click();
  await expect(page.getByTestId('gear-solve')).toBeVisible();
});

test('D11 activity 3 with reduced motion: the curve is drawn at once', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await activity(page, 3);
  await page.getByTestId('d11-run').click();
  await expect(page.getByTestId('d11-says')).toContainText('stable', { timeout: 500 });
  expect(await radius(page)).toBe(140);
});

test('D11 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    for (const n of [1, 2, 3]) {
      await page.setViewportSize({ width, height: 720 });
      await page.goto('about:blank'); // a fresh page for each case: the same address alone would keep the state of the last one
      await open(page);
      await activity(page, n);
      if (n === 3) await page.getByTestId('d11-run').click();
      await more(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      const small = await page.getByTestId('d11-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    }
  }
});

test('D11 the sliders follow a second drag as they did the first', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  // More waits until something has been tried: a change of load here.
  await page.getByRole('radio', { name: '100 %' }).focus();
  await page.keyboard.press('ArrowRight');
  await more(page);
  await dragTwice(page, page.getByRole('slider', { name: /Read the curves/ }));
  await activity(page, 2);
  await dragTwice(page, page.getByRole('slider', { name: /Speed of the engine/ }));
  await activity(page, 3);
  await page.getByRole('radio', { name: '1500 N', exact: true }).check();
  await page.getByTestId('d11-run').click();
  await expect(page.getByTestId('d11-says')).toContainText('unstable', { timeout: 6000 });
  // More may still be open from the first activity: open it only if it is closed.
  if (!(await page.locator('.d11-more').evaluate((e: HTMLDetailsElement) => e.open))) await more(page);
  await dragTwice(page, page.getByTestId('d11-cursor'));
});
