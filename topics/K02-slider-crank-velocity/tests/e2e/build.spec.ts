import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
test.beforeEach(async ({ page }) => {
  if (mode !== 'preview') return;
  await page.goto('/Theory-of-machines/#/lab/K02/experiment');
  await expect(page.getByTestId('vel-stage')).toBeVisible();
  await page.getByTestId('vel-next').click(); await page.getByTestId('vel-next').click();
  await expect(page.getByTestId('build-stage')).toBeVisible();
});
const diagram = (page: Page, label: string) => page.getByTestId('build-diagram').locator(`[data-arrow][data-label="${label}"]`);
const t = (page: Page, id: string) => page.getByTestId(id);

async function stepA(page: Page, relation = 'perpendicular') { await t(page, 'build-link').selectOption('crank'); await t(page, 'build-relation').selectOption(relation); await t(page, 'build-way-0').check(); await t(page, 'build-draw').click(); }
async function line(page: Page, through: string, link: string, relation: string) { await t(page, 'build-through').selectOption(through); await t(page, 'build-link').selectOption(link); await t(page, 'build-relation').selectOption(relation); await t(page, 'build-draw').click(); }

test('K02 activity 3 entry: one caption, one tool, nothing drawn, Compare not offered', async ({ page }) => {
  if (mode !== 'preview') return;
  await expect(t(page, 'vel-step')).toHaveText('Activity 3 of 3');
  await expect(t(page, 'build-diagram').locator('[data-arrow]')).toHaveCount(0);
  await expect(t(page, 'build-draw')).toBeDisabled();
  await expect(t(page, 'build-compare')).toHaveCount(0); await expect(t(page, 'build-hint-button')).toHaveCount(0);
});

test('K02 activity 3: the right choices build the triangle of the model; Compare says they match; the readings follow', async ({ page }) => {
  if (mode !== 'preview') return;
  await stepA(page); // way-0 is the left-pointing one: at 75 degrees the pin moves up and to the left
  await line(page, 'a', 'rod', 'perpendicular'); await line(page, 'o', 'guide', 'parallel'); await t(page, 'build-draw').click();
  await expect(t(page, 'build-caption')).toHaveText('Press Compare.');
  await expect(diagram(page, 'vA')).toHaveCount(1); await expect(diagram(page, 'vB')).toHaveCount(1); await expect(diagram(page, 'vBA')).toHaveCount(1);
  await t(page, 'build-compare').click();
  await expect(t(page, 'build-result')).toHaveText('Your triangle gives v_B = 4.16 m/s. The model gives 4.16 m/s. They match.');
  await page.getByText('More', { exact: true }).click();
  await expect(t(page, 'build-piston')).toHaveText('4.16 m/s toward the crank shaft');
  await expect(t(page, 'build-w3')).toContainText('rad/s');
});

test('K02 activity 3: a wrong choice is drawn as chosen, Compare shows the difference, and the hint ladder has three rungs; Undo restarts the ladder', async ({ page }) => {
  if (mode !== 'preview') return;
  await stepA(page); await line(page, 'a', 'rod', 'perpendicular'); await line(page, 'o', 'guide', 'perpendicular'); await t(page, 'build-draw').click(); // the piston line at right angles to the stroke
  await t(page, 'build-compare').click();
  await expect(t(page, 'build-result')).toContainText('They do not match.');
  await t(page, 'build-hint-button').click();
  await expect(t(page, 'build-hint')).toHaveText('The piston is held in its guide, so it moves along the stroke line.');
  await t(page, 'build-hint-button').click();
  await expect(page.locator('[data-link="guide"][data-hint="on"]')).toHaveCount(1);
  await t(page, 'build-hint-button').click();
  await expect(t(page, 'build-faint')).toHaveCount(1); await expect(t(page, 'build-hint-button')).toBeDisabled();
  for (let i = 0; i < 3; i++) await t(page, 'build-undo').click();
  await expect(t(page, 'build-faint')).toHaveCount(0); await expect(t(page, 'build-hint-button')).toBeEnabled();
});

test('K02 activity 3: parallel lines are refused in words; Redo and Reset work', async ({ page }) => {
  if (mode !== 'preview') return;
  await stepA(page); await line(page, 'a', 'rod', 'perpendicular'); await line(page, 'o', 'rod', 'perpendicular'); await t(page, 'build-draw').click();
  await expect(t(page, 'build-state')).toHaveText('The two lines are parallel. They never cross, so there is no point b.');
  await t(page, 'build-undo').click(); await expect(page.locator('[data-line]')).toHaveCount(1);
  await t(page, 'build-redo').click(); await expect(page.locator('[data-line]')).toHaveCount(2);
  await t(page, 'vel-reset').click(); await expect(page.locator('[data-line]')).toHaveCount(0);
});

test('K02 activity 3 at 320 px: no horizontal scroll and nothing clipped by the stage edge', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  await stepA(page); await line(page, 'a', 'rod', 'perpendicular'); await line(page, 'o', 'guide', 'parallel'); await t(page, 'build-draw').click();
  const w = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  expect(w.doc).toBeLessThanOrEqual(w.win);
  const bad = await t(page, 'build-stage').evaluate((svg: SVGSVGElement) => { const r = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((x) => { const b = x.getBoundingClientRect(); return b.width > 0 && (b.left < r.left - 1 || b.right > r.right + 1 || b.top < r.top - 1 || b.bottom > r.bottom + 1); }).map((x) => x.textContent); });
  expect(bad).toEqual([]);
});
