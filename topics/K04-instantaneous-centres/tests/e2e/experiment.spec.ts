import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
// K04 is in the preview review build only; in production the route is not admitted and each test returns at once.
test.beforeEach(async ({ page }) => { if (mode !== 'preview') return; await page.goto('/Theory-of-machines/#/lab/K04/experiment'); await expect(page.getByTestId('vel-stage')).toBeVisible(); });
const t = (page: Page, id: string) => page.getByTestId(id);
const arrow = (page: Page, label: string) => page.locator(`[data-arrow][data-label="${label}"]`);

async function line(page: Page, through: string, link: string) { await t(page, 'build-through').selectOption(through); await t(page, 'build-link').selectOption(link); await t(page, 'build-relation').selectOption('perpendicular'); await t(page, 'build-draw').click(); }
async function allSteps(page: Page) { await line(page, 'A', 'vA'); await line(page, 'B', 'vB'); await t(page, 'build-draw').click(); }
const clipped = (page: Page, id: string) => t(page, id).evaluate((svg: SVGSVGElement) => { const r = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((x) => { const b = x.getBoundingClientRect(); return b.width > 0 && (b.left < r.left - 1 || b.right > r.right + 1 || b.top < r.top - 1 || b.bottom > r.bottom + 1); }).map((x) => x.textContent); });

test('K04 entry state: activity 1 of 3, its instruction, one arrow at the wheel centre, no observation, the slider at 0 and three buttons', async ({ page }) => {
  if (mode !== 'preview') return;
  await expect(t(page, 'vel-step')).toHaveText('Activity 1 of 3');
  await expect(t(page, 'vel-instruction')).toHaveText('Roll the wheel. Then press Measure from the contact point.');
  await expect(t(page, 'vel-observation')).toHaveText('');
  await expect(page.locator('[data-arrow]')).toHaveCount(1);
  await expect(arrow(page, 'vC')).toHaveAttribute('data-shape', 'arrow');
  await expect(t(page, 'vel-slider')).toHaveValue('0');
  await expect(page.locator('.vel-controls').getByRole('button')).toHaveCount(3);
});

test('K04 activity 1: Measure shows the still contact point and the two speeds from the model; the numbers are under More', async ({ page }) => {
  if (mode !== 'preview') return;
  await t(page, 'vel-slider').fill('120');
  await t(page, 'k04-measure-button').click();
  await expect(t(page, 'vel-state')).toHaveText('The contact point is still for this instant, though the wheel is moving.');
  await expect(arrow(page, 'vP')).toHaveAttribute('data-shape', 'zero');
  await expect(arrow(page, 'vS')).toHaveAttribute('data-shape', 'arrow'); await expect(arrow(page, 'vT')).toHaveAttribute('data-shape', 'arrow');
  await expect(t(page, 'vel-observation')).toContainText('10 rad/s × 0.141 m = 1.41 m/s');
  await expect(t(page, 'vel-observation')).toContainText('10 rad/s × 0.200 m = 2.00 m/s');
  await page.getByText('More', { exact: true }).click();
  await expect(t(page, 'vel-contact')).toHaveText('0.00 m/s'); await expect(t(page, 'vel-centre')).toHaveText('1.00 m/s');
  await expect(t(page, 'vel-side')).toHaveText('1.41 m/s'); await expect(t(page, 'vel-top')).toHaveText('2.00 m/s');
  await t(page, 'vel-reset').click(); await expect(page.locator('[data-arrow]')).toHaveCount(1); await expect(t(page, 'vel-observation')).toHaveText('');
});

test('K04 activity 2 at 60 degrees: the right choices find the instantaneous centre of the rod; Compare says the numbers from the model', async ({ page }) => {
  if (mode !== 'preview') return;
  await t(page, 'vel-next').first().click();
  await expect(t(page, 'vel-step')).toHaveText('Activity 2 of 3');
  await expect(t(page, 'k04-angle-60')).toBeChecked();
  await expect(t(page, 'build-compare')).toHaveCount(0);
  await allSteps(page);
  await expect(t(page, 'build-caption')).toHaveText('Press Compare.');
  await t(page, 'build-compare').click();
  await expect(t(page, 'build-result')).toHaveText('Your point gives the rod a turning speed of 14.74 rad/s. The model gives 14.74 rad/s. They match.');
  await page.getByText('More', { exact: true }).click();
  await expect(t(page, 'build-w3')).toHaveText('14.74 rad/s, clockwise');
});

test('K04 activity 2: a line drawn parallel to the pin velocity is drawn as chosen, Compare says so, and the three hint rungs appear', async ({ page }) => {
  if (mode !== 'preview') return;
  await t(page, 'vel-next').first().click();
  await t(page, 'build-through').selectOption('A'); await t(page, 'build-link').selectOption('vA'); await t(page, 'build-relation').selectOption('parallel'); await t(page, 'build-draw').click();
  await line(page, 'B', 'vB'); await t(page, 'build-draw').click();
  await t(page, 'build-compare').click();
  await expect(t(page, 'build-result')).toContainText('They do not match.');
  await t(page, 'build-hint-button').click();
  await expect(t(page, 'build-hint')).toHaveText('A point on a turning link moves at right angles to the line joining it to its instantaneous centre. So that centre is on this line.');
  await t(page, 'build-hint-button').click(); await t(page, 'build-hint-button').click();
  await expect(t(page, 'build-faint')).toHaveCount(1); await expect(t(page, 'build-hint-button')).toBeDisabled();
});

test('K04 activity 2 at 60 degrees: two parallel lines from a wrong choice are not called a rod that is not turning (review finding)', async ({ page }) => {
  if (mode !== 'preview') return;
  await t(page, 'vel-next').first().click();
  await line(page, 'A', 'vB'); await line(page, 'B', 'vB'); await t(page, 'build-draw').click(); // both lines across the stroke: parallel
  await expect(t(page, 'build-state')).toHaveText('Your two lines are parallel, so they never cross. Check the direction you chose for each line.');
});

test('K04 activity 2 at 90 degrees: the two lines are parallel and the tool says the rod is not turning', async ({ page }) => {
  if (mode !== 'preview') return;
  await t(page, 'vel-next').first().click();
  await t(page, 'k04-angle-90').check();
  await line(page, 'A', 'vA'); await line(page, 'B', 'vB'); await t(page, 'build-draw').click();
  await expect(t(page, 'build-state')).toHaveText('Your two lines are parallel. They never cross: the rod is not turning at this instant.');
});

test('K04 activity 3: extending the rod\'s line finds the third centre and the model\'s speed ratio at 300 degrees', async ({ page }) => {
  if (mode !== 'preview') return;
  await t(page, 'vel-next').first().click(); await t(page, 'vel-next').last().click();
  await expect(t(page, 'vel-step')).toHaveText('Activity 3 of 3');
  await expect(t(page, 'vel-slider')).toHaveValue('300');
  await expect(t(page, 'k04-extension')).toHaveCount(0);
  await t(page, 'k04-extend').click();
  await expect(t(page, 'k04-extension')).toHaveCount(1);
  await expect(t(page, 'vel-observation')).toHaveText('Rocker turning speed / crank turning speed = 16.6 / 63.4 = 0.26. They turn opposite ways.');
  await page.getByText('More', { exact: true }).click();
  await expect(t(page, 'vel-count')).toHaveText('A mechanism of n links has n (n − 1) / 2 centres. This four-bar has 4 links, so 6 centres.');
});

test('K04 nothing on any stage is clipped at 320 px, and there is no horizontal scroll', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  const noScroll = async () => { const w = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth })); expect(w.doc).toBeLessThanOrEqual(w.win); };
  await t(page, 'k04-measure-button').click(); await noScroll(); expect(await clipped(page, 'vel-stage')).toEqual([]);
  await t(page, 'vel-next').first().click(); await allSteps(page); await noScroll(); expect(await clipped(page, 'build-stage')).toEqual([]);
  await t(page, 'vel-next').last().click(); await t(page, 'k04-extend').click(); await noScroll(); expect(await clipped(page, 'vel-stage')).toEqual([]);
});

test('K04 Concepts: the block on the speed ratio holds the clamp in two poses, and nothing is cut off or scrolls sideways at 320 px', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/Theory-of-machines/#/lab/K04/concepts');
  const block = page.locator('[data-concept="K04-C7"]');
  await expect(block.getByTestId('k04-clamp')).toHaveCount(1); await expect(page.getByTestId('k04-clamp')).toHaveCount(1);
  await expect(block.getByTestId('k04-clamp')).toBeHidden();
  await block.locator('summary').click();
  for (const id of ['k04-clamp-55', 'k04-clamp-5']) {
    const figure = block.getByTestId(id); await expect(figure).toBeVisible();
    const outside = await figure.locator('svg').evaluate((svg: SVGSVGElement) => { const r = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((x) => { const b = x.getBoundingClientRect(); return b.left < r.left || b.right > r.right || b.top < r.top || b.bottom > r.bottom; }).map((x) => x.textContent); });
    expect(outside).toEqual([]);
  }
  await expect(block.getByTestId('k04-clamp-5')).toContainText('The jaw does not move at this instant');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await page.goto('/Theory-of-machines/#/lab/K04/summary'); await expect(page.getByTestId('kin-summary')).toBeVisible(); await expect(page.getByTestId('k04-clamp')).toHaveCount(0);
});
