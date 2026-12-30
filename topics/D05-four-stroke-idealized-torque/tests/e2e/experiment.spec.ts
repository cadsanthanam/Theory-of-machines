import { test, expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// D05 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D05-four-stroke-idealized-torque/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/D05/experiment'); await expect(page.getByTestId('d05-experiment')).toBeVisible(); };
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const readout = (page: Page, i: number) => page.getByTestId('d05-readouts').locator('dd').nth(i);
const more = (page: Page) => page.locator('.d05-more > summary').click();
const cursor = (page: Page) => page.getByRole('slider', { name: /Crank angle from the start of suction/ });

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

test('D05 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/D05/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'd05-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'd05-experiment')).toHaveCount(0);
});

test('D05 entry: the start of suction, four strokes and the net bar, nothing said and no errors', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(page.getByTestId('d05-state')).toHaveText('At 0°, in suction, the torque on the crank is 0 N·m.');
  await expect(readout(page, 0)).toHaveText('750 J');
  await expect(readout(page, 2)).toHaveText('9375 W (9.375 kW)');
  await expect(page.getByTestId('d05-bars').locator('[data-stroke]')).toHaveCount(5);
  await expect(page.getByTestId('d05-says')).toHaveText('');
  await expect(page.getByTestId('d05-energy')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('D05 activity 1: the cursor by keyboard, then Play turns it through two turns', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await cursor(page).focus();
  await page.keyboard.press('ArrowRight');
  await expect(cursor(page)).toHaveAttribute('aria-valuetext', '1 degrees');
  await expect(page.getByTestId('d05-says')).toContainText('Only the expansion stroke drives the crank');
  await page.getByTestId('d05-play').click();
  await expect(page.getByTestId('d05-play')).toHaveText('Pause');
  await expect(page.getByTestId('d05-play')).toHaveText('Play', { timeout: 12000 });
  await expect(page.getByTestId('d05-experiment')).toHaveAttribute('data-angle', '720');
  await more(page);
  await expect(page.getByTestId('d05-strokes').locator('tbody tr')).toHaveCount(4);
});

test('D05 activity 2: the speed changes the power and a zero speed is refused', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await expect(readout(page, 2)).toHaveText('Guess or change the speed');
  await page.getByRole('radio', { name: '18750 W' }).check();
  await expect(readout(page, 2)).toHaveText('9375 W (9.375 kW)');
  const speed = page.getByTestId('d05-rpm').locator('input[type=text]');
  await speed.fill('3000');
  await expect(readout(page, 2)).toHaveText('18750 W (18.75 kW)');
  await speed.fill('0');
  await expect(page.getByTestId('d05-invalid')).toContainText('Choose a speed above zero.');
  await expect(readout(page, 2)).toHaveText('18750 W (18.75 kW)');
});

test('D05 activity 3: the energy curve, a changed stroke beside the start, and the next link', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await page.getByTestId('d05-show').click();
  await expect(page.getByTestId('d05-energy')).toBeVisible();
  await expect(readout(page, 3)).toHaveText('870.9 J');
  await expect(page.getByTestId('d05-says')).toContainText('a swing of 870.9 J');
  const compression = page.getByTestId('d05-work-1').locator('input[type=text]');
  await compression.fill('-320');
  await expect(page.getByTestId('d05-says')).toContainText('the swing grows to 893.8 J.');
  await expect(page.getByTestId('d05-says')).toContainText('the flywheel needs 0.9056 kg·m².');
  await expect(page.getByTestId('d05-torque').locator('[data-series]')).toHaveCount(2);
  await page.getByRole('link', { name: 'Next: solved problems' }).click();
  await expect(page.getByTestId('gear-solve')).toBeVisible();
});

test('D05 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    for (const n of [1, 2, 3]) {
      await page.setViewportSize({ width, height: 720 });
      await page.goto('about:blank'); // a fresh page for each case: the same address alone would keep the state of the last one
      await open(page);
      await activity(page, n);
      if (n === 3) await page.getByTestId('d05-show').click();
      await more(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      const small = await page.getByTestId('d05-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    }
  }
});

test('D05 a worked example opens its engine, and Reset this keeps it', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.goto('/Theory-of-machines/#/lab/D05/solve');
  await page.getByTestId('d05-open-P007').click();
  await expect(page.getByTestId('d05-experiment')).toHaveAttribute('data-activity', '3');
  await expect(page.getByTestId('d05-case')).toContainText('only 280 J');
  await expect(readout(page, 0)).toHaveText('−20 J');
  await expect(page.getByTestId('d05-energy')).toBeVisible();
  const expansion = page.getByTestId('d05-work-2').locator('input[type=text]');
  await expansion.fill('1250');
  await page.getByTestId('d05-reset').click();
  await expect(expansion).toHaveValue('280');
});

test('D05 the real crank beside the triangles, the hatched areas, the energy at the cursor and the done mark', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await page.getByTestId('d05-show').click();
  await expect(page.getByTestId('d05-state')).toContainText('The stored energy there is 0 J.');
  await more(page);
  await page.getByRole('radio', { name: /real crank/ }).check();
  await expect(page.getByTestId('d05-says')).toContainText('546.1 N·m, against 668.5 N·m');
  await expect(page.getByTestId('d05-torque').locator('[data-series]')).toHaveCount(2);
  await page.getByTestId('d05-work-1').locator('input[type=text]').fill('-320');
  await activity(page, 1);
  await expect(page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(2)).toHaveAttribute('data-done', 'true');
  await cursor(page).focus();
  await page.keyboard.press('ArrowRight');
  // Each side of the mean is filled by its own pattern, and the pattern it names is on the page.
  const fills = await page.getByTestId('d05-torque').locator('[data-side]').evaluateAll((all) => all.map((p) => { const id = /url\("?[^"#]*#([^")]+)"?\)/.exec(getComputedStyle(p).fill)?.[1]; return id ? document.getElementById(id)?.tagName : null; }));
  expect(fills).toEqual(['pattern', 'pattern']);
});

test('D05 the crank cursor and a work slider follow a second drag as they did the first', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await dragTwice(page, cursor(page));
  await activity(page, 3);
  await more(page);
  await dragTwice(page, page.locator('.d05-more input[type=range]').first());
});
