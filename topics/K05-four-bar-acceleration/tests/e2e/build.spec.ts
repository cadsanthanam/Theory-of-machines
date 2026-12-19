import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
test.beforeEach(async ({ page }) => {
  if (mode !== 'preview') return;
  await page.goto('/Theory-of-machines/#/lab/K05/experiment');
  await expect(page.getByTestId('vel-stage')).toBeVisible();
  await page.getByTestId('vel-next').click(); await page.getByTestId('vel-next').click();
  await expect(page.getByTestId('build-stage')).toBeVisible();
});
const diagram = (page: Page, label: string) => page.getByTestId('build-diagram').locator(`[data-arrow][data-label="${label}"]`);
const t = (page: Page, id: string) => page.getByTestId(id);

// The ways are those of the answer-neutral order of the form (left first, then the lower): 0, 0 and 1 for the three vector steps (tested in build.test.ts).
async function vec(page: Page, link: string, relation: string, way: number) { await t(page, 'build-link').selectOption(link); await t(page, 'build-relation').selectOption(relation); await t(page, `build-way-${way}`).check(); await t(page, 'build-draw').click(); }
async function line(page: Page, through: string, link: string, relation: string) { await t(page, 'build-through').selectOption(through); await t(page, 'build-link').selectOption(link); await t(page, 'build-relation').selectOption(relation); await t(page, 'build-draw').click(); }
async function all(page: Page) {
  await vec(page, 'crank', 'parallel', 0); await vec(page, 'rod', 'parallel', 0); await line(page, 'c', 'rod', 'perpendicular');
  await vec(page, 'rocker', 'parallel', 1); await line(page, 'd', 'rocker', 'perpendicular'); await t(page, 'build-draw').click();
}

test('K05 activity 3 entry: one caption, one tool, nothing drawn, Compare not offered, six steps', async ({ page }) => {
  if (mode !== 'preview') return;
  await expect(t(page, 'vel-step')).toHaveText('Activity 3 of 3');
  await expect(t(page, 'build-diagram').locator('[data-arrow]')).toHaveCount(0);
  await expect(t(page, 'build-draw')).toBeDisabled();
  await expect(t(page, 'build-compare')).toHaveCount(0); await expect(t(page, 'build-hint-button')).toHaveCount(0);
  await expect(t(page, 'build-caption')).toHaveText("Draw the pin's acceleration, starting at o. Its length is 3.00 m/s². Choose its link and way.");
});

test('K05 activity 3: the right choices build the diagram of the model; Compare says they match; the readings follow', async ({ page }) => {
  if (mode !== 'preview') return;
  await all(page);
  await expect(t(page, 'build-caption')).toHaveText('Press Compare.');
  for (const l of ['aA', 'aBAn', 'aBn', 'aBAt', 'aBt', 'aB']) await expect(diagram(page, l)).toHaveCount(1);
  await t(page, 'build-compare').click();
  await expect(t(page, 'build-result')).toHaveText('Your diagram gives a_B = 2.05 m/s². The model gives 2.05 m/s². They match.');
  await page.getByText('More', { exact: true }).click();
  await expect(t(page, 'build-alpha3')).toHaveText('+31.0 rad/s², counter-clockwise'); await expect(t(page, 'build-alpha4')).toHaveText('+26.2 rad/s², counter-clockwise');
});

test('K05 activity 3: a wrong choice is drawn as chosen, Compare shows the difference, and the hint ladder has three rungs; Undo restarts the ladder', async ({ page }) => {
  if (mode !== 'preview') return;
  await vec(page, 'crank', 'parallel', 0); await vec(page, 'rod', 'parallel', 0); await line(page, 'c', 'rod', 'perpendicular');
  await vec(page, 'rocker', 'parallel', 0); // the rocker part pointing away from the pivot: wrong
  await line(page, 'd', 'rocker', 'perpendicular'); await t(page, 'build-draw').click();
  await t(page, 'build-compare').click();
  await expect(t(page, 'build-result')).toContainText('They do not match.');
  await t(page, 'build-hint-button').click();
  await expect(t(page, 'build-hint')).toHaveText('B turns about O4, so one part of its acceleration points along the rocker, toward O4.');
  await t(page, 'build-hint-button').click();
  await expect(page.locator('[data-link="rocker"][data-hint="on"]')).toHaveCount(1);
  await t(page, 'build-hint-button').click();
  await expect(t(page, 'build-faint')).toHaveCount(1); await expect(t(page, 'build-hint-button')).toBeDisabled();
  for (let i = 0; i < 4; i++) await t(page, 'build-undo').click(); // back to two items: the next step is no longer the one the ladder talked about
  await expect(t(page, 'build-faint')).toHaveCount(0); await expect(t(page, 'build-hint-button')).toBeEnabled();
});

test('K05 activity 3: parallel lines are refused in words; Redo and Reset work', async ({ page }) => {
  if (mode !== 'preview') return;
  await vec(page, 'crank', 'parallel', 0); await vec(page, 'rod', 'parallel', 0); await line(page, 'c', 'rod', 'perpendicular');
  await vec(page, 'rocker', 'parallel', 1); await line(page, 'd', 'rod', 'perpendicular'); await t(page, 'build-draw').click(); // the second line across the coupler too: parallel
  await expect(t(page, 'build-state')).toHaveText('The two lines are parallel. They never cross, so there is no point b.');
  await t(page, 'build-undo').click(); await expect(page.locator('[data-line]')).toHaveCount(1);
  await t(page, 'build-redo').click(); await expect(page.locator('[data-line]')).toHaveCount(2);
  await t(page, 'vel-reset').click(); await expect(page.locator('[data-line]')).toHaveCount(0);
});

test('K05 activity 3 at 320 px: no horizontal scroll and nothing clipped by the stage edge', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  await all(page);
  const w = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  expect(w.doc).toBeLessThanOrEqual(w.win);
  const bad = await t(page, 'build-stage').evaluate((svg: SVGSVGElement) => { const r = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((x) => { const b = x.getBoundingClientRect(); return b.width > 0 && (b.left < r.left - 1 || b.right > r.right + 1 || b.top < r.top - 1 || b.bottom > r.bottom + 1); }).map((x) => x.textContent); });
  expect(bad, JSON.stringify(bad)).toEqual([]);
});
