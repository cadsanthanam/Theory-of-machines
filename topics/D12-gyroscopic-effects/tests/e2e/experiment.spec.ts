import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The D12 experiment exists only in a preview build that admits it; in production the lesson is not offered.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D12-gyroscopic-effects/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/D12/experiment'); await expect(page.getByTestId('d12-experiment')).toBeVisible(); };
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const radio = (page: Page, name: string) => page.getByRole('radio', { name, exact: true });
const more = (page: Page) => page.locator('.d12-more > summary').click();
const says = (page: Page) => page.getByTestId('d12-says');

test('D12 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/D12/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'd12-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'd12-experiment')).toHaveCount(0);
});

test('D12 entry: the wheel at rest, both views, nothing said and no errors', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(page.locator('.d12-views svg[role=img]')).toHaveCount(2);
  await expect(radio(page, '3000 rev/min')).toBeChecked();
  await expect(says(page)).toHaveText('');
  await expect(page.getByTestId('d12-experiment')).toHaveAttribute('data-time', '0.00');
  expect(errors).toEqual([]);
});

test('D12 activity 1 by keyboard: let go, pause, a second spin', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  const release = page.getByTestId('d12-release');
  await release.focus();
  await page.keyboard.press('Space');
  await expect(release).toHaveText('Pause');
  await expect.poll(async () => Number(await page.getByTestId('d12-experiment').getAttribute('data-time'))).toBeGreaterThan(0.5);
  await page.keyboard.press('Space');
  await expect(release).toHaveText('Release');
  await expect(says(page)).toContainText('once every 3.62 s');
  await radio(page, '3000 rev/min').focus();
  await page.keyboard.press('ArrowRight');
  await release.click();
  await expect(says(page)).toContainText('More spin, slower turning');
});

test('D12 activity 2: turn to port and to starboard, then pitch and the components under More', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await radio(page, 'Turn to port').check();
  await expect(says(page)).toHaveText('Turning to port, the rotor pushes the bow up.');
  await radio(page, 'Turn to starboard').check();
  await expect(says(page)).toHaveText('Turning to starboard, the rotor pushes the bow down.');
  await more(page);
  await radio(page, 'Bow rising').check();
  await expect(says(page)).toHaveText('As the bow rises, the rotor swings the bow to starboard.');
  await expect(page.getByTestId('d12-bearings')).toContainText('1660 N on each bearing, sideways');
  await expect(page.getByTestId('d12-components').locator('tbody tr')).toHaveCount(6);
});

test('D12 activity 3: reverse the spin, reverse the turn, and the next link', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await radio(page, 'Anticlockwise from the stern').check();
  await expect(says(page)).toHaveText('Now the bow goes down. Reversing the spin reverses the couple.');
  await more(page);
  await radio(page, 'Turn to starboard').check();
  await expect(says(page)).toHaveText('Reverse both, and the bow rises again.');
  await page.getByRole('link', { name: 'Next: solved problems' }).click();
  await expect(page.getByTestId('gear-solve')).toBeVisible();
});

test('D12 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    for (const n of [1, 2, 3]) {
      await page.setViewportSize({ width, height: 720 });
      await page.goto('about:blank'); // a fresh page for each case: the same address alone would keep the state of the last one
      await open(page);
      await activity(page, n);
      if (n === 1) await page.getByTestId('d12-release').click();
      if (n === 2) await radio(page, 'Turn to port').check();
      if (n === 3) await radio(page, 'Anticlockwise from the stern').check();
      await more(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      const small = await page.getByTestId('d12-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    }
  }
});
