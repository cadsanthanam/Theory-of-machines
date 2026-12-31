import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
// The badge P and the names of a very small gear at 320 px. G02 and G03 are in the preview review build only; in production the route shows a placeholder.
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
const open = async (page: Page, id: string) => {
  await page.setViewportSize({ width: 320, height: 900 }); await page.goto(`/Theory-of-machines/#/lab/${id}/experiment`);
  if (mode !== 'preview') { await expect(page.getByTestId('topic-placeholder')).toBeVisible(); return false; }
  await expect(page.getByTestId(`${id.toLowerCase()}-stage`)).toBeVisible(); return true;
};
const activity = (page: Page, n: number) => page.getByRole('navigation', { name: 'Activities' }).getByRole('button').nth(n - 1).click();
const fill = (page: Page, id: string, value: string) => page.getByTestId(id).locator('input[type=text]').fill(value);
/** Centre and radius on the screen, without the edge line. */
const disc = (page: Page, selector: string) => page.locator(selector).evaluate((e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2 }; });
const badge = (page: Page) => disc(page, '[data-pitch-point] circle:last-of-type');
/** A gear as a disc: its shaft, and the largest half-width of its outline before it is turned. The driven gear is drawn first. */
const gear = (page: Page, stage: string, which: 'driver' | 'driven') => page.locator(`[data-testid=${stage}] [data-gear] [data-angle]`).nth(which === 'driver' ? 1 : 0).evaluate((e: SVGGElement) => { const m = e.getScreenCTM()!, b = e.getBBox(); return { x: m.e, y: m.f, r: (Math.max(b.width, b.height) / 2) * Math.hypot(m.a, m.b) }; });
/** Free space between the letters of a name and a gear. Negative when the name lies over the gear. The box of a word is taller than its letters, so the height comes from the base line. */
const room = async (page: Page, stage: string, name: string, which: 'driver' | 'driven') => {
  const g = await gear(page, stage, which), b = await page.getByTestId(stage).getByText(name, { exact: true }).evaluate((e: SVGTextElement) => { const m = e.getScreenCTM()!, r = e.getBoundingClientRect(), base = m.d * Number(e.getAttribute('y')) + m.f, size = m.d * Number(e.getAttribute('font-size')); return { x0: r.left, x1: r.right, y0: base - 0.73 * size, y1: base }; });
  return Math.hypot(Math.max(b.x0 - g.x, 0, g.x - b.x1), Math.max(b.y0 - g.y, 0, g.y - b.y1)) - g.r;
};

for (const id of ['G02', 'G03'] as const) test(`${id} at 320 px: the contact dot at 6 degrees does not cover the badge P, and the badge does not move with the gears`, async ({ page }) => {
  if (!(await open(page, id))) return;
  if (id === 'G02') await activity(page, 3);
  const t = id.toLowerCase(), before = await badge(page), stage = await page.getByTestId(`${t}-stage`).boundingBox();
  await fill(page, `${t}-turn`, '6'); await expect.poll(async () => Number(await page.getByTestId(`${t}-stage`).getAttribute('data-turn'))).toBeCloseTo(0.10472, 4);
  const b = await badge(page), dot = await disc(page, id === 'G02' ? '[data-contact="0"]' : '[data-testid=g03-followed]'), now = await page.getByTestId(`${t}-stage`).boundingBox();
  expect(Math.hypot(b.x - dot.x, b.y - dot.y)).toBeGreaterThan(b.r + dot.r);
  expect(b.x - now!.x).toBeCloseTo(before.x - stage!.x, 1); expect(b.y - now!.y).toBeCloseTo(before.y - stage!.y, 1);
});

for (const id of ['G02', 'G03'] as const) test(`${id} at 320 px, the whole of 12 and 120 teeth: the names and the badge P are off the small driver, and its name is off the driven gear`, async ({ page }) => {
  if (!(await open(page, id))) return;
  const t = id.toLowerCase(); await activity(page, id === 'G02' ? 3 : 2);
  await page.getByText('More', { exact: true }).click();
  await fill(page, `${t}-z1`, '12'); await fill(page, `${t}-z2`, '120'); await page.getByLabel('Whole gears').check();
  for (const name of id === 'G02' ? ['Driver', 'N1'] : ['Driver']) expect(await room(page, `${t}-stage`, name, 'driver'), name).toBeGreaterThan(0);
  expect(await room(page, `${t}-stage`, 'Driver', 'driven')).toBeGreaterThan(0); // nor on the teeth of the other gear
  const b = await badge(page), g = await gear(page, `${t}-stage`, 'driver');
  expect(Math.hypot(b.x - g.x, b.y - g.y)).toBeGreaterThan(b.r + g.r);
});
