import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// F03 is a draft. These specs need a preview build that admits it; in a production build its route is not admitted, and one test below says so.
// The lesson is in a build only once the topic is on the preview review list. Until then every build shows the placeholder, as production does.
const listed = readFileSync('src/topic-registry.ts', 'utf8').includes('../topics/F03-pivot-collar-bearings/topic');
const mode = listed ? (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode : 'closed';
const open = async (page: Page) => { await page.goto('/Theory-of-machines/#/lab/F03/experiment'); await expect(page.getByTestId('f03-rig')).toBeVisible(); };
const says = (page: Page) => page.getByTestId('f03-says');
const rig = (page: Page) => page.getByTestId('f03-rig');
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const assume = (page: Page, name: 'pressure' | 'wear') => page.locator('.f03-choice').getByText(new RegExp('^Uniform ' + name)).click();
const more = (page: Page) => page.locator('.vel-more > summary').click();
/** Labels that leave their drawing. The graph library's own tick labels are left to it. */
const outside = (page: Page) => page.locator('svg[role=img]').evaluateAll((all) => all.filter((svg) => !svg.matches('.plot-svg')).flatMap((svg) => { const s = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((t) => { const r = t.getBoundingClientRect(); return r.width > 0 && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 3 || r.bottom > s.bottom + 3); }).map((t) => t.textContent); }));
const crowded = (page: Page) => page.locator('svg[role=img]:not(.plot-svg)').evaluateAll((all) => all.flatMap((svg) => {
  const t = [...svg.querySelectorAll('text')].map((e) => ({ name: e.textContent, r: e.getBoundingClientRect() })).filter((e) => e.r.width > 0);
  return t.flatMap((a, i) => t.slice(i + 1).filter((b) => a.r.left < b.r.right - 1 && b.r.left < a.r.right - 1 && a.r.top < b.r.bottom - 4 && b.r.top < a.r.bottom - 4).map((b) => `${a.name} / ${b.name}`));
}));

test('F03 is not offered as a lesson in production', async ({ page }) => {
  await page.goto('/Theory-of-machines/#/lab/F03/experiment');
  await expect(page.getByTestId(mode === 'preview' ? 'f03-experiment' : 'topic-placeholder')).toBeVisible();
  await expect(page.getByTestId(mode === 'preview' ? 'topic-placeholder' : 'f03-experiment')).toHaveCount(0);
});

test('F03 entry: the collar as a ring with a turning arrow, no number, no graph', async ({ page }) => {
  if (mode !== 'preview') return;
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await expect(rig(page)).toHaveAccessibleName('A ring-shaped face seen along the shaft, with its hole and an arrow for the turning. Nothing is moving and no values are shown yet.');
  await expect(page.getByTestId('f03-instruction')).toHaveText('Switch between new faces and run-in faces.');
  expect(await rig(page).locator('text').allTextContents()).toEqual(['turning']);
  await expect(says(page)).toHaveText('');
  await expect(page.getByTestId('f03-strip')).toHaveCount(0);
  await expect(page.getByTestId('f03-metrics')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('F03 activity 1: new faces, run-in faces, then the hole closed', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await assume(page, 'pressure');
  await expect(says(page)).toHaveText('New faces press evenly: 1.415 MPa everywhere.');
  await expect(page.getByTestId('f03-metrics')).toContainText('28.00 N·m');
  await expect(page.getByTestId('f03-metrics')).not.toContainText('27.00');
  await expect(page.getByTestId('f03-strip')).toHaveAttribute('data-curves', 'uniformPressure');
  const first = page.getByRole('navigation', { name: 'Activities' }).getByRole('button').first();
  await expect(first).toHaveAccessibleName('1. See the pressure');
  await expect(page.getByTestId('f03-strip')).not.toHaveAttribute('data-faint', /./);
  await expect(page.getByTestId('f03-waiting')).toBeVisible();
  await assume(page, 'wear');
  await expect(page.getByTestId('f03-strip').locator('.plot-legend li:visible')).toHaveText(['Uniform pressure (new faces)', 'Uniform wear (run-in faces)']);
  await expect(says(page)).toContainText('2.122 MPa against 1.061 MPa');
  await expect(page.getByTestId('f03-metrics')).toContainText('27.00 N·m');
  await expect(first).toHaveAccessibleName('1. See the pressure (explored)');
  await more(page);
  await page.getByText('Close the hole').click();
  await expect(says(page)).toContainText('without limit');
  await expect(rig(page).locator('[data-inner]')).toHaveCount(0);
  await expect(page.getByTestId('f03-strip')).toContainText('no limit');
});

test('F03 activity 2: move the thin ring by keys and by dragging on the face', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 2);
  const slider = page.getByRole('slider', { name: 'Radius of the thin ring' });
  await slider.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('f03-value')).toHaveText('33 mm');
  await expect(rig(page).locator('[data-radius]')).toHaveCount(0);
  await rig(page).scrollIntoViewIfNeeded();
  const box = (await rig(page).boundingBox())!, k = box.width / 360;
  // 55 mm from the centre, straight down: 2.5 stage units for each millimetre.
  await page.mouse.move(box.x + 180 * k, box.y + (180 + 137.5) * k);
  await page.mouse.down();
  await page.mouse.up();
  await expect(page.getByTestId('f03-value')).toHaveText('55 mm');
  await expect(says(page)).toContainText('the ring at 55 mm');
  await expect(page.getByTestId('f03-found')).toContainText('A ring near the outside gives more torque');
  await expect(rig(page).locator('[data-radius]')).toHaveCount(1);
  await expect(page.getByRole('button', { name: '2. Where does the torque come from? (explored)' })).toBeVisible();
  // Two drags running, in to 40 mm and out to 50 mm: the second still moves the ring, and no text is selected. A whole pixel may be 1 mm.
  const value = page.getByTestId('f03-value');
  for (const [from, to, shown] of [[55, 40, /^(39|40|41) mm$/], [40, 50, /^(49|50|51) mm$/]] as const) {
    await page.mouse.move(box.x + 180 * k, box.y + (180 + 2.5 * from) * k);
    await page.mouse.down();
    await page.mouse.move(box.x + 180 * k, box.y + (180 + 2.5 * to) * k, { steps: 8 });
    await page.mouse.up();
    await expect(value).toHaveText(shown);
  }
  expect(await page.evaluate(() => String(window.getSelection()))).toBe('');
  const dragged = Number.parseFloat((await value.textContent())!);
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(async () => Number.parseFloat((await value.textContent())!)).toBeGreaterThan(dragged);
  await assume(page, 'wear');
  await expect(page.getByTestId('f03-bars').locator('[data-bar]')).toHaveCount(2);
});

test('F03 activity 3: close and open the hole, make it a cone, go on to the problems and back from their links', async ({ page }) => {
  if (mode !== 'preview') return;
  await open(page);
  await activity(page, 3);
  const slider = page.getByRole('slider', { name: 'Inner radius' });
  await slider.fill('0');
  await expect(rig(page).locator('[data-inner]')).toHaveCount(0);
  await slider.fill('55');
  await expect(page.getByTestId('f03-found')).toContainText('As the ring narrows');
  await slider.fill('30');
  await more(page);
  await expect(page.getByTestId('f03-sweep-table').locator('tbody tr')).toHaveCount(12);
  await page.getByText('Half-angle 60°').click();
  await expect(page.getByTestId('f03-cone')).toBeVisible();
  await expect(page.getByTestId('f03-metrics')).toContainText('32.33 N·m');
  await expect(rig(page)).toHaveAccessibleName(/Cone with a half-angle of 60°/);
  await page.getByTestId('f03-next').click();
  await expect(page.getByTestId('gear-solve')).toBeVisible();
  await page.getByRole('link', { name: 'See a face with no hole in the lab' }).click();
  await expect(page.getByRole('button', { name: '1. See the pressure' })).toHaveAttribute('aria-current', 'step');
  await expect(page.getByTestId('f03-close')).toBeChecked();
  await expect(rig(page).locator('[data-inner]')).toHaveCount(0);
});

test('F03 at 320 and 390 px: no sideways scroll, labels inside their drawings and apart, targets of 44 px', async ({ page }) => {
  if (mode !== 'preview') return;
  const check = async (where: string) => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), where).toBeLessThanOrEqual(0);
    await expect.poll(() => outside(page), where).toEqual([]);
    await expect.poll(() => crowded(page), where).toEqual([]);
    const small = await page.getByTestId('f03-experiment').locator('button:visible, input:visible:not([type=radio]):not([type=checkbox]), .gear-option:visible, summary:visible, a:visible').evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 80)));
    expect(small, where).toEqual([]);
  };
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('about:blank'); // a fresh page for each width: the same address alone would keep the state of the last one
    await open(page);
    await check(`entry at ${width}`);
    await more(page);
    await assume(page, 'pressure'); await assume(page, 'wear'); await check(`both at ${width}`);
    await page.getByText('Close the hole').click(); await check(`no hole at ${width}`);
    await activity(page, 2);
    for (const v of ['30', '60']) { await page.getByRole('slider', { name: 'Radius of the thin ring' }).fill(v); await assume(page, 'wear'); await check(`ring ${v} at ${width}`); }
    await activity(page, 3);
    if (!await page.locator('details.vel-more').evaluate((d) => (d as HTMLDetailsElement).open)) await more(page);
    for (const angle of [60, 30]) {
      await page.getByText(`Half-angle ${angle}°`).click();
      for (const v of ['0', '25', '55']) { await page.getByRole('slider', { name: 'Inner radius' }).fill(v); await check(`cone ${angle} hole ${v} at ${width}`); }
    }
  }
});
