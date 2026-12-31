import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// D07 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D07-rotating-mass-balance-one-plane/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, search = '') => { await page.goto('/Theory-of-machines/#/lab/D07/experiment' + search); await expect(page.getByTestId('d07-experiment')).toBeVisible(); };
const says = (page: Page) => page.getByTestId('d07-says');
const phi = async (page: Page) => Number(await page.getByTestId('d07-disc').getAttribute('data-phi'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const play = (page: Page) => page.getByTestId('d07-play').click();

test('D07 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/D07/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'd07-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'd07-experiment')).toHaveCount(0);
});

test('D07 entry: the disc paused with an empty arrow diagram', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(page.getByTestId('d07-disc')).toHaveAccessibleName('Disc turned 0°. The 0.20 kg mass is on the right. The two bearings together are pushed 268 N toward 32°.');
  await expect(page.getByTestId('d07-phasor').locator('[data-arrow]')).toHaveCount(0);
  await expect(page.getByTestId('d07-badge')).toHaveText('Shown slowed: the real disc turns at 1200 rev/min.');
  await expect(says(page)).toHaveText('');
  expect(await phi(page)).toBe(0);
  expect(errors).toEqual([]);
});

test('D07 activity 1: Play turns the disc, and a second speed gives the square sentence', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await play(page);
  await expect(says(page)).toHaveText('At 1200 rev/min the two bearings together feel 268 N, turning with the disc.');
  await expect(page.getByTestId('d07-phasor').locator('[data-arrow]')).toHaveCount(3);
  await expect.poll(() => phi(page)).toBeGreaterThan(20);
  await play(page);
  const held = await phi(page);
  await page.waitForTimeout(300);
  expect(await phi(page)).toBe(held);
  await page.getByRole('group', { name: 'Speed (rev/min)' }).getByText('2400').click();
  await play(page);
  await expect(says(page)).toHaveText('At 2400 rev/min the two bearings together feel 1070 N: twice the speed gives four times the force.');
  await expect(page.getByTestId('d07-done')).toBeVisible();
});

test('D07 activity 2 by keyboard and by dragging: the arrows close at 212 degrees', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  const slider = page.getByRole('slider', { name: /Angle of the balance mass/ });
  await slider.focus();
  await page.keyboard.press('Shift+ArrowLeft');
  await expect(page.getByTestId('d07-angle-text')).toHaveText('350°');
  await expect(says(page)).toContainText('of the shake is left.');
  // drag the mass to the point of the rim at 180 degrees
  const hit = page.getByTestId('d07-drag'), stage = (await page.getByTestId('d07-disc').boundingBox())!;
  await hit.scrollIntoViewIfNeeded();
  const from = (await hit.boundingBox())!, box = (await page.getByTestId('d07-disc').boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.1, box.y + box.height * (245 / 500), { steps: 6 });
  await page.mouse.up();
  await expect(page.getByTestId('d07-angle-text')).toHaveText('180°');
  await expect(says(page)).toHaveText('The two bearings together still feel 148 N: 55.1 % of the shake is left.');
  expect(stage.width).toBeGreaterThan(200);
  await slider.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('Shift+ArrowRight');
  for (let i = 0; i < 2; i++) await page.keyboard.press('ArrowRight');
  await expect(says(page)).toHaveText('The two bearings together still feel 0.0714 N: 0.0266 % of the shake is left. The arrows close.');
  await expect(page.getByTestId('d07-phasor').locator('[data-closed]')).toBeVisible();
  await expect(page.getByTestId('d07-done')).toBeVisible();
});

test('D07 activity 2: the balance mass can be dragged again and again', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  const disc = page.getByTestId('d07-disc'), text = page.getByTestId('d07-angle-text');
  await disc.scrollIntoViewIfNeeded();
  const box = (await disc.boundingBox())!, view = await disc.evaluate((s: SVGSVGElement) => ({ x: s.viewBox.baseVal.x, y: s.viewBox.baseVal.y, width: s.viewBox.baseVal.width }));
  const k = (box.width - 2) / view.width;
  // A point of the 160 mm circle the balance mass moves round, inside the 1 px border of the drawing.
  const on = (deg: number) => [box.x + 1 + (160 * Math.cos(deg * Math.PI / 180) - view.x) * k, box.y + 1 + (-160 * Math.sin(deg * Math.PI / 180) - view.y) * k] as const;
  let now = 0;
  // Eight steps to a drag: with six, WebKit does not start the selection that showed the fault.
  for (const angle of [180, 212, 60, 300]) {
    await page.mouse.move(...on(now));
    await page.mouse.down();
    await page.mouse.move(...on(angle), { steps: 8 });
    await page.mouse.up();
    await expect(text).toHaveText(`${angle}°`);
    now = angle;
  }
  expect(await page.evaluate(() => String(getSelection()))).toBe('');
  // The keys of the slider still move the mass, from where it was dragged to.
  await page.getByTestId('d07-angle').focus();
  await page.keyboard.press('ArrowRight');
  await expect(text).toHaveText('301°');
});

test('D07 labels on the turning disc do not cover each other', async ({ page }) => {
  if (mode !== 'preview') return;
  const covered = () => page.getByTestId('d07-disc').evaluate((svg) => {
    const t = [...svg.querySelectorAll('text')].map((e) => ({ says: e.textContent, r: e.getBoundingClientRect() })).filter((e) => e.r.width > 0);
    return t.flatMap((a, i) => t.slice(i + 1).filter((b) => Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1.5 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 1.5)
      .map((b) => `${a.says} | ${b.says}`));
  });
  for (const width of [320, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('about:blank');
    await open(page);
    await page.locator('.vel-more > summary').click();
    for (const angle of [0, 35, 45, 50, 215, 230]) {
      await page.getByTestId('d07-rotor').locator('input[type=text]').fill(String(angle));
      await expect.poll(covered, { message: `disc turned ${angle} at ${width}` }).toEqual([]);
    }
    await activity(page, 2);
    for (const angle of [0, 60, 120, 230, 245, 340, 350]) {
      await page.getByTestId('d07-angle').fill(String(angle));
      await expect.poll(covered, { message: `balance mass at ${angle} at ${width}` }).toEqual([]);
    }
  }
});

test('D07 activity 3: Release turns the disc to rest; with the balance mass it stays', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  const knife = page.getByTestId('d07-knife');
  await page.getByTestId('d07-release').click();
  await expect(says(page)).toHaveText('The disc turns clockwise by 122° until its heavy side, the 32° line, is at the bottom.', { timeout: 8000 });
  await expect(knife).toHaveAttribute('data-phi', '238.02');
  await page.getByRole('group', { name: 'The disc' }).getByText('With balance mass').click();
  await page.getByTestId('d07-release').click();
  await expect(says(page)).toHaveText('The disc stays where it is put.');
  await expect(knife).toHaveAttribute('data-phi', '0.00');
  await expect(page.getByTestId('d07-done')).toBeVisible();
});

test('D07 More: the rotor angle, the mass table and the case of a solved problem', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.locator('.vel-more > summary').click();
  await page.getByTestId('d07-rotor').locator('input[type=text]').fill('90');
  expect(await phi(page)).toBe(90);
  await page.getByTestId('d07-forward').click();
  expect(await phi(page)).toBe(95);
  await expect(page.getByTestId('d07-masses').locator('tbody tr')).toHaveCount(3);
  await page.goto('/Theory-of-machines/#/lab/D07/solve');
  await page.getByTestId('d07-open-P001').click();
  await expect(page.getByTestId('d07-case')).toContainText('Four masses, by parts');
  await play(page);
  await expect(says(page)).toHaveText('At 450 rev/min the two bearings together feel 138 N, turning with the disc.');
});

test('D07 at 320 and 390 px: no sideways scroll, labels inside their drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    for (const n of [1, 2, 3]) {
      await page.goto('about:blank');
      await open(page);
      await activity(page, n);
      if (n === 1) await play(page);
      await page.locator('.vel-more > summary').click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await expect.poll(() => page.locator('svg[role=img]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      const small = await page.getByTestId('d07-experiment').locator('button:visible, input:visible:not([type=radio]), .gear-option:visible, select:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    }
  }
});

test('D07 with reduced motion: nothing turns by itself, and the release is shown as before and after', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await expect(page.getByTestId('d07-play')).toHaveText('Run');
  await play(page);
  await page.waitForTimeout(300);
  expect(await phi(page)).toBe(0);
  await expect(says(page)).toContainText('268 N');
  await activity(page, 3);
  await page.getByTestId('d07-release').click();
  await expect(page.getByTestId('d07-experiment').locator('figcaption')).toHaveText(['Before', 'After']);
});

test('D07 a case opened from a solved problem: the forces at every speed wait for two runs', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, '?case=P001');
  await page.getByText('More', { exact: true }).click();
  const forces = page.getByTestId('d07-forces'), playDisc = () => page.getByTestId('d07-play').click();
  await expect(forces).toHaveCount(0);
  await playDisc();
  await expect(forces).toHaveCount(0);
  await page.getByRole('radio', { name: '600', exact: true }).check({ force: true });
  await playDisc();
  await expect(forces).toContainText('138 N at 450 rev/min');
});
