import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// D12 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D12-gyroscopic-effects/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/D12/experiment'); await expect(page.getByTestId('d12-view-above')).toBeVisible(); };
const says = (page: Page) => page.getByTestId('d12-says');
const psi = async (page: Page) => Number(await page.getByTestId('d12-view-above').getAttribute('data-psi'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const release = (page: Page) => page.getByTestId('d12-release').click();
const more = (page: Page) => page.locator('.vel-more > summary').click();
const pick = (page: Page, group: string, name: string) => page.getByRole('group', { name: group }).getByText(name, { exact: true }).click();

test('D12 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/D12/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'd12-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'd12-experiment')).toHaveCount(0);
});

test('D12 activity 1: the released wheel goes round, more slowly at twice the spin', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(says(page)).toHaveText('');
  await expect(page.getByTestId('d12-held')).toBeVisible();
  await release(page);
  await expect(says(page)).toHaveText('It does not fall. It goes round the stand once every 3.62 s, anticlockwise seen from above: 16.6 rev/min.');
  await expect.poll(() => psi(page)).toBeGreaterThan(0.2);
  await release(page);
  const held = await psi(page);
  await page.waitForTimeout(200);
  expect(await psi(page)).toBe(held);
  await pick(page, 'Spin (rev/min)', '6000');
  expect(await psi(page)).toBe(0);
  await release(page);
  await expect(says(page)).toContainText('More spin, slower turning');
  await expect(page.getByTestId('d12-experiment')).toHaveAttribute('data-explored', 'true');
  await more(page);
  await expect(page.getByTestId('d12-table').locator('tbody tr')).toHaveCount(3);
  await expect(page.getByTestId('d12-view-above').locator('[data-arrow=H]')).toHaveCount(1);
  await page.getByTestId('d12-other-way').check();
  await release(page);
  await expect(says(page)).toHaveText('Now it goes round clockwise seen from above.');
  await expect.poll(() => psi(page)).toBeLessThan(-0.1);
  expect(errors).toEqual([]);
});

test('D12 activity 2: turning the ship pushes the bow up or down', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await expect(says(page)).toContainText('Going straight');
  await pick(page, 'The ship', 'Turn to port');
  await expect(says(page)).toHaveText('Turning to port, the rotor pushes the bow up.');
  await expect(page.getByTestId('d12-view-starboard')).toContainText('bow up');
  await expect(page.getByTestId('d12-view-starboard')).toHaveAccessibleName(/Couple on the rotor 4160 N·m about \+y; the ship is pushed bow up\./);
  await pick(page, 'The ship', 'Turn to starboard');
  await expect(page.getByTestId('d12-view-starboard')).toContainText('bow down');
  await expect(page.getByTestId('d12-experiment')).toHaveAttribute('data-explored', 'true');
  await expect(page.getByTestId('d12-table').locator('tbody tr')).toHaveCount(6);
  await more(page);
  await pick(page, 'Other motions', 'Bow rising');
  await expect(page.getByTestId('d12-view-above')).toContainText('bow to starboard');
  await expect(page.getByTestId('d12-bearings')).toContainText('sideways');
});

test('D12 activity 3: reversing the spin reverses the push, and reversing both restores it', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await expect(says(page)).toHaveText('Turning to port, the rotor pushes the bow up.');
  await pick(page, 'Rotor spin, seen from the stern', 'Anticlockwise');
  await expect(says(page)).toHaveText('Now the bow goes down. Reversing the spin reverses the couple.');
  await more(page);
  await page.getByTestId('d12-other-turn').check();
  await expect(says(page)).toHaveText('Reverse both, and the bow rises again.');
  await pick(page, 'Rotor spin, seen from the stern', 'Clockwise');
  await expect(page.getByTestId('d12-either')).toBeVisible();
  await expect(page.getByTestId('d12-four').locator('tbody tr')).toHaveCount(4);
  await expect(page.getByTestId('d12-four')).not.toContainText('not tried yet');
  await expect(page.getByTestId('d12-next')).toHaveAttribute('href', /lab\/D12\/solve/);
});

test('D12 worked problem 1 leads to its ship turning to port, and the Recap has the direction table', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.goto('/Theory-of-machines/#/lab/D12/solve');
  await page.getByRole('link', { name: 'Turn this ship to port in the Experiment' }).click();
  await expect(page.getByTestId('d12-to-solved')).toBeVisible();
  await expect(says(page)).not.toContainText('bow up');
  await pick(page, 'The ship', 'Turn to port');
  await expect(says(page)).toHaveText('Turning to port, the rotor pushes the bow up.');
  await page.getByTestId('d12-to-solved').click();
  await expect(page.getByTestId('gear-solve')).toBeVisible();
  await page.goto('/Theory-of-machines/#/lab/D12/summary');
  await expect(page.getByTestId('d12-directions').locator('tbody tr')).toHaveCount(5);
});

test('D12 by keyboard: Space releases and pauses, arrows step the wheel', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByTestId('d12-stage').focus();
  await page.keyboard.press('Space');
  await expect(page.getByTestId('d12-release')).toHaveText('Pause');
  await page.keyboard.press('Space');
  await expect(page.getByTestId('d12-release')).toHaveText('Play');
  const held = await psi(page);
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => psi(page)).toBeGreaterThan(held);
});

test('D12 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    for (const n of [1, 2, 3]) {
      await page.goto('about:blank'); // a fresh page for each case: the same address alone would keep the state of the last one
      await open(page);
      await activity(page, n);
      await more(page);
      if (n === 1) await page.getByTestId('d12-forward').click();
      if (n === 2) await pick(page, 'The ship', 'Turn to port');
      if (n === 3) await pick(page, 'Rotor spin, seen from the stern', 'Anticlockwise');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      const small = await page.getByTestId('d12-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, .d12-check:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    }
  }
});

test('D12 with reduced motion: nothing starts by itself', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.waitForTimeout(300);
  expect(await psi(page)).toBe(0);
  await expect(page.getByTestId('d12-release')).toHaveText('Release');
});
