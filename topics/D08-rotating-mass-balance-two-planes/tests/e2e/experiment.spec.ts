import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// D08 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/D08-rotating-mass-balance-two-planes/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page, search = '') => { await page.goto('/Theory-of-machines/#/lab/D08/experiment' + search); await expect(page.getByTestId('d08-experiment')).toBeVisible(); };
const says = (page: Page) => page.getByTestId('d08-says');
const phi = async (page: Page) => Number(await page.getByTestId('d08-end').getAttribute('data-phi'));
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const play = (page: Page) => page.getByTestId('d08-play').click();
const slider = (page: Page) => page.getByRole('slider', { name: /Angle of the balance mass/ });

test('D08 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/D08/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'd08-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'd08-experiment')).toHaveCount(0);
});

test('D08 entry: the pair at rest on the knife edges, its force polygon closed', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(page.getByTestId('d08-side')).toHaveAccessibleName(/rests on two level knife edges/);
  await expect(page.getByTestId('d08-polygon')).toHaveAccessibleName(/Force polygon.*It closes\./);
  await expect(page.getByTestId('d08-polygon').locator('[data-arrow]')).toHaveCount(2);
  await expect(page.getByTestId('d08-badge')).toHaveText('Shown slowed: the real shaft turns at 900 rev/min.');
  await expect(says(page)).toHaveText('');
  expect(await phi(page)).toBe(0);
  expect(errors).toEqual([]);
});

test('D08 activity 1: Release leaves the shaft where it is put, Play shakes both bearings', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await page.getByTestId('d08-release').click();
  await expect(says(page)).toHaveText('The shaft stays where it is put.');
  await play(page);
  await expect(says(page)).toHaveText('Spinning at 900 rev/min, each bearing is pushed 444 N, in opposite directions.');
  await expect.poll(() => phi(page)).toBeGreaterThan(20);
  await play(page);
  const held = await phi(page);
  await page.waitForTimeout(300);
  expect(await phi(page)).toBe(held);
  await expect(page.getByTestId('d08-done')).toBeVisible();
});

test('D08 activity 2: one mass in plane L leaves the couple', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  await expect(says(page)).toHaveText('The bearings feel 490 N and 398 N.');
  await page.getByTestId('d08-balance').click();
  await expect(page.getByTestId('d08-polygon')).toHaveCount(0);
  await play(page);
  await expect(page.getByTestId('d08-polygon')).toHaveAccessibleName(/Couple polygon.*It does not close/);
  await expect(says(page)).toContainText('each bearing is still pushed 406 N, in opposite directions');
  await expect(page.getByTestId('d08-done')).toContainText('removes the force, not the couple');
});

test('D08 activity 3 by keyboard and by dragging: both polygons close', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await expect(says(page)).toHaveText('The bearings feel 1080 N and 403 N.');
  await expect(page.getByTestId('d08-polygon')).toHaveCount(0);
  await page.getByRole('radio', { name: 'In plane M' }).check({ force: true });
  await slider(page).focus();
  await page.keyboard.press('Shift+ArrowRight');
  await page.keyboard.press('Shift+ArrowRight');
  await expect(page.getByTestId('d08-angle-text')).toHaveText('20°');
  await expect(says(page)).not.toHaveText('The bearings feel 1080 N and 403 N.');
  // drag the M mass in the end view to 44 degrees of its 125 mm circle
  const stage = page.getByTestId('d08-end'), hit = page.getByTestId('d08-drag');
  await hit.scrollIntoViewIfNeeded();
  const box = (await stage.boundingBox())!, viewBox = (await stage.getAttribute('viewBox'))!.split(' ').map(Number), k = box.width / viewBox[2]!;
  const at = (deg: number) => [box.x + box.width / 2 + 125 * k * Math.cos((deg * Math.PI) / 180), box.y + box.height / 2 - 125 * k * Math.sin((deg * Math.PI) / 180)] as const;
  const from = (await hit.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(...at(44), { steps: 8 });
  await page.mouse.up();
  await expect(page.getByTestId('d08-angle-text')).toHaveText('44°');
  await expect(page.getByTestId('d08-polygon').locator('[data-closed]')).toHaveText('closed');
  await page.getByRole('radio', { name: 'In plane L' }).check({ force: true });
  await slider(page).fill('208');
  await slider(page).dispatchEvent('pointerup');
  await expect(says(page)).toHaveText('The bearings feel 2.33 N and 3.40 N, against 490 N and 398 N before. Both polygons close.');
  await expect(page.getByTestId('d08-done')).toBeVisible();
});

test('D08 opens the case of a solved problem in the third activity', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page, '?case=P001');
  await expect(page.getByTestId('d08-case')).toContainText('Four masses, by parts');
  // Before the action: no plane chosen, no polygon.
  await expect(page.getByTestId('d08-wait')).toHaveText('The arrow diagram appears here once you pick the balance mass to turn.');
  await expect(page.getByTestId('d08-polygon')).toHaveCount(0);
  await page.getByRole('radio', { name: 'In plane M' }).check({ force: true });
  await expect(page.getByTestId('d08-polygon').locator('[data-arrow=mass]')).toHaveCount(4);
  await expect(page.getByTestId('d08-badge')).toContainText('600 rev/min');
});

test('D08 opens the other cases of solved problems before the action too', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const id of ['P003', 'P005', 'P008']) {
    await page.goto('about:blank');
    await open(page, '?case=' + id);
    await expect(page.getByTestId('d08-wait')).toHaveText('The arrow diagram appears here once you pick the balance mass to turn.');
    await expect(page.getByTestId('d08-polygon')).toHaveCount(0);
    await expect(page.getByTestId('d08-exact')).toHaveCount(0);
    await expect(page.getByTestId('d08-angle')).toHaveCount(0);
  }
});

test('D08 with reduced motion: nothing turns by itself, the rotor angle is set by hand', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.getByTestId('d08-release').click();
  await play(page);
  await page.waitForTimeout(300);
  expect(await phi(page)).toBe(0);
  await expect(says(page)).toContainText('444 N');
  await page.getByText('More', { exact: true }).click();
  await page.getByTestId('d08-forward').click();
  expect(await phi(page)).toBe(5);
});

test('D08 at 320 and 390 px: no sideways scroll, labels inside the drawings, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 700 });
    for (const n of [1, 2, 3]) {
      await page.goto('about:blank');
      await open(page);
      await activity(page, n);
      if (n === 1) { await page.getByTestId('d08-release').click(); await play(page); await play(page); }
      if (n === 2) { await page.getByTestId('d08-balance').click(); await play(page); await play(page); }
      if (n === 3) await page.getByRole('radio', { name: 'In plane M' }).check({ force: true });
      await page.getByText('More', { exact: true }).click();
      await expect.poll(() => page.locator('[data-testid=d08-experiment] svg[aria-label]').evaluateAll((all) => all.flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }))).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `activity ${n} at ${width}`).toBeLessThanOrEqual(0);
      const small = await page.locator('[data-testid=d08-experiment] :is(button,summary,a,label.gear-option,input[type=range],input[type=text])').evaluateAll((all) => all.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.height < 43.5 || r.width < 43.5); }).map((e) => e.outerHTML.slice(0, 80)));
      expect(small, `activity ${n} at ${width}`).toEqual([]);
    }
  }
});

test('D08 activity 3: the balance mass can be dragged again and again, and the slider keys still move it', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  await page.getByRole('radio', { name: 'In plane M' }).check({ force: true });
  const stage = page.getByTestId('d08-end'), text = page.getByTestId('d08-angle-text');
  await page.getByTestId('d08-drag').scrollIntoViewIfNeeded();
  const box = (await stage.boundingBox())!, view = await stage.evaluate((s: SVGSVGElement) => ({ x: s.viewBox.baseVal.x, y: s.viewBox.baseVal.y, width: s.viewBox.baseVal.width }));
  const k = (box.width - 2) / view.width;
  // A point of the 125 mm circle the balance mass moves round, inside the 1 px border of the drawing.
  const on = (deg: number) => [box.x + 1 + (125 * Math.cos(deg * Math.PI / 180) - view.x) * k, box.y + 1 + (-125 * Math.sin(deg * Math.PI / 180) - view.y) * k] as const;
  let now = 0;
  // Eight steps to a drag: with six, WebKit does not start the text selection that showed the fault.
  for (const angle of [180, 212, 60, 300]) {
    await page.mouse.move(...on(now));
    await page.mouse.down();
    await page.mouse.move(...on(angle), { steps: 8 });
    await page.mouse.up();
    await expect(text).toHaveText(`${angle}°`);
    now = angle;
  }
  expect(await page.evaluate(() => String(getSelection()))).toBe('');
  await slider(page).focus();
  await page.keyboard.press('ArrowRight');
  await expect(text).toHaveText('301°');
});

for (const width of [320, 390, 1366]) {
  test(`D08 at ${width} px: the labels of the turning shaft and its polygons do not cover each other`, async ({ page }) => {
    if (mode !== 'preview') return;
    await page.setViewportSize({ width, height: 800 });
    const covered = () => page.getByTestId('d08-experiment').locator('svg[aria-label]').evaluateAll((all) => all.flatMap((svg) => {
      const s = svg.getBoundingClientRect(), t = [...svg.querySelectorAll('text')].map((e) => ({ says: e.textContent, r: e.getBoundingClientRect() })).filter((e) => e.r.width > 0);
      return [
        ...t.filter(({ r }) => r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3).map((e) => `outside: ${e.says}`),
        ...t.flatMap((a, i) => t.slice(i + 1).filter((b) => Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1.5 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 1.5)
          .map((b) => `${a.says} | ${b.says}`)),
      ];
    }));
    // The third activity and a case with four masses, at several rotor angles and with a balance mass in each plane.
    for (const search of ['', '?case=P001']) {
      await page.goto('about:blank');
      await open(page, search);
      if (!search) await activity(page, 3);
      await page.getByText('More', { exact: true }).click();
      for (const angle of [0, 60, 150, 270]) {
        await page.getByTestId('d08-rotor').locator('input[type=text]').fill(String(angle));
        await expect.poll(covered, { message: `${search} rotor ${angle} at ${width}` }).toEqual([]);
      }
      for (const which of ['M', 'L']) {
        await page.getByRole('radio', { name: `In plane ${which}` }).check({ force: true });
        for (const angle of [15, 135, 208, 285]) {
          await slider(page).fill(String(angle));
          await slider(page).dispatchEvent('pointerup');
          await expect.poll(covered, { message: `${search} ${which} at ${angle}, ${width}` }).toEqual([]);
        }
      }
    }
  });
}
