import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// F08 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/F08-chain-drives/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/F08/experiment'); await expect(page.getByTestId('f08-experiment')).toBeVisible(); };
const state = (page: Page) => page.getByTestId('f08-state');
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const more = (page: Page) => page.locator('.vel-more > summary').click();

test('F08 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/F08/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'f08-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'f08-experiment')).toHaveCount(0);
});

test('F08 entry: the sprocket at rest, with no numbers', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(page.getByTestId('f08-sprocket')).not.toContainText(/\d/);
  await expect(state(page)).toHaveText('');
  await expect(page.locator('[data-part=polygon]')).not.toHaveCSS('stroke', 'none');
  await page.screenshot({ path: 'w1-evidence/f08-experiment.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('F08 activity 1: Play runs, Pause holds, and after a tooth the observation is said', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByTestId('f08-play').click();
  await expect(state(page)).toContainText('rises and falls 0.74 mm', { timeout: 15000 });
  await page.getByTestId('f08-play').click();
  const turned = await page.getByTestId('f08-experiment').getAttribute('data-turned');
  await page.waitForTimeout(300);
  expect(await page.getByTestId('f08-experiment').getAttribute('data-turned')).toBe(turned);
  await page.getByTestId('f08-step').click();
  await expect(page.locator('[data-speed=along] line')).toHaveCount(1);
  const before = await page.getByTestId('f08-experiment').getAttribute('data-turned');
  await page.getByTestId('f08-turn').press('ArrowRight');
  await expect(page.getByTestId('f08-experiment')).not.toHaveAttribute('data-turned', before!);
  await page.getByTestId('f08-plot').locator('summary').click();
  await expect(page.getByTestId('f08-plot').locator('details tbody tr').first()).toBeVisible();
  await page.screenshot({ path: 'w1-evidence/f08-polygon.png', fullPage: true });
  await more(page);
  await expect(page.getByTestId('f08-tooth').locator('tbody tr')).toHaveCount(3);
});

test('F08 activity 2: 17 teeth, then 9, compared', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await page.getByTestId('f08-play').click();
  await expect(page.getByTestId('f08-plot')).toBeVisible();
  await page.waitForTimeout(1500);
  await page.getByRole('group', { name: 'Teeth', exact: true }).getByText('9 teeth').click();
  await page.getByTestId('f08-play').click();
  await expect(state(page)).toContainText('6.03 %', { timeout: 15000 });
  await expect(page.getByTestId('f08-plot').locator('[data-series]')).toHaveCount(2);
  await page.screenshot({ path: 'w1-evidence/f08-ripple.png', fullPage: true });
});

test('F08 activity 3: tap both sprockets, then choose the centres', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await page.screenshot({ path: 'w1-evidence/f08-count-entry.png', fullPage: true });
  await page.locator('[data-sprocket=driver]').click();
  await page.locator('[data-sprocket=driven]').click();
  await expect(state(page)).toContainText('134.2 rev/min');
  await page.getByRole('group', { name: 'Shafts about this far apart' }).getByText('500 mm').click();
  await expect(state(page)).toContainText('509.2 mm');
  // nothing of this drawing is dragged, so a touch on it still scrolls the page
  await expect(page.getByTestId('f08-drive')).toHaveCSS('touch-action', 'auto');
  await page.screenshot({ path: 'w1-evidence/f08-count.png', fullPage: true });
});

test('F08 with reduced motion: Play steps a whole tooth at once', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.getByTestId('f08-play').click();
  await expect(state(page)).toContainText('rises and falls 0.74 mm');
});

test('F08 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const [width, n] of [[320, 1], [320, 2], [320, 3], [390, 1]] as const) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('about:blank'); // a fresh page for each width
    await open(page);
    await activity(page, n);
    if (n === 1) await page.getByTestId('f08-step').click();
    else if (n === 2) { await page.getByTestId('f08-play').click(); await page.waitForTimeout(400); await page.getByTestId('f08-play').click(); }
    else { await page.getByTestId('f08-count-driver').click(); await page.getByTestId('f08-count-driven').click(); await page.getByRole('group', { name: 'Shafts about this far apart' }).getByText('600 mm').click(); }
    await page.screenshot({ path: `w1-evidence/f08-experiment-${width}-${n}.png`, fullPage: true });
    await more(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), String(n)).toBeLessThanOrEqual(0);
    await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
    const small = await page.getByTestId('f08-experiment').locator('button:visible, input:visible:not([type=radio]), .gear-option:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
    expect(small).toEqual([]);
  }
});

test('F08 the strip, the named change and the explored mark: absent on entry, there after the work', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const strip = page.getByTestId('f08-tiles'), explored = page.getByTestId('f08-explored'), change = page.getByTestId('f08-change');
  await expect(strip).toHaveCount(0);
  await expect(explored).toHaveCount(0);
  await activity(page, 2);
  await expect(strip).toHaveCount(0);
  await page.getByTestId('f08-play').click();
  await expect(page.getByTestId('f08-plot')).toBeVisible();
  // Play runs 100 times slower than the chain: two seconds are well short of the whole tooth that opens the strip.
  await page.waitForTimeout(2000);
  await expect(strip).not.toContainText('Ripple');
  await page.getByRole('group', { name: 'Teeth', exact: true }).getByText('9 teeth').click();
  await expect(change).toHaveText('Compared with 17 teeth, you now have 9.');
  await page.getByTestId('f08-play').click();
  // At 100 times slower one tooth of nine takes about 2.2 s, and more on a loaded machine.
  await expect(change).toContainText('The ripple was 1.70 % and is now 6.03 %.', { timeout: 15000 });
  await expect(strip).toContainText('6.03 %');
  await page.setViewportSize({ width: 320, height: 800 });
  // the pin's speed is lettered on a line above the chain's, so that the two never run together
  await expect.poll(() => page.getByTestId('f08-sprocket').locator('[data-speed] text').evaluateAll((all) => { const [a, b] = all.map((t) => t.getBoundingClientRect()); return all.length === 2 && a!.left < b!.right - 1 && b!.left < a!.right - 1 && a!.top < b!.bottom - 3 && b!.top < a!.bottom - 3; })).toBe(false);
  await page.setViewportSize({ width: 1366, height: 800 });
  await expect(explored).toHaveText('You have explored this activity.');
  await expect(page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(1)).toContainText('explored');
  await activity(page, 3);
  await expect(strip).toHaveCount(0);
  await page.getByTestId('f08-count-driver').click();
  await expect(strip.locator('> *').filter({ hasText: 'Driver teeth' })).toHaveText('Driver teeth17');
  await expect(explored).toHaveCount(0);
  await page.getByTestId('f08-count-driven').click();
  await page.getByRole('group', { name: 'Shafts about this far apart' }).getByText('400 mm').click();
  await expect(strip.locator('> *').filter({ hasText: 'Links' })).toHaveText('Links80');
  await expect(explored).toBeVisible();
  await more(page);
  await expect(page.getByTestId('f08-todo').locator('li')).toHaveCount(3);
});
