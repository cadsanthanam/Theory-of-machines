import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
const mode = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as { mode: string }).mode;
// K01 is in the preview review build only; in production the route is not admitted and each test returns at once.
test.beforeEach(async ({ page }) => {
  if (mode !== 'preview') return;
  await page.goto('/Theory-of-machines/#/lab/K01/experiment');
  await expect(page.getByTestId('vel-stage')).toBeVisible();
  await page.getByTestId('vel-next').click();
  await page.getByTestId('vel-next').click();
  await expect(page.getByTestId('build-stage')).toBeVisible();
});

const diagram = (page: Page, label: string) => page.getByTestId('build-diagram').locator(`[data-arrow][data-label="${label}"]`);
const pair = async (page: Page, label: string, attr: 'data-start' | 'data-tip') => ((await diagram(page, label).getAttribute(attr)) ?? '').split(',').map(Number) as [number, number];

/** The right construction, by the form route: every choice is made by keyboard-reachable controls. */
async function buildRight(page: Page) {
  await page.getByTestId('build-link').selectOption('crank');
  await page.getByTestId('build-relation').selectOption('perpendicular');
  await page.getByTestId('build-way-0').check(); // left first: the velocity of A points left at 90 degrees
  await page.getByTestId('build-draw').click();
  await page.getByTestId('build-through').selectOption('a');
  await page.getByTestId('build-link').selectOption('rod');
  await page.getByTestId('build-relation').selectOption('perpendicular');
  await page.getByTestId('build-draw').click();
  await page.getByTestId('build-through').selectOption('o');
  await page.getByTestId('build-link').selectOption('rocker');
  await page.getByTestId('build-relation').selectOption('perpendicular');
  await page.getByTestId('build-draw').click();
  await page.getByTestId('build-draw').click(); // Mark the crossing
}

test('K01 activity 3 entry: one caption, one tool, nothing drawn, Compare not offered, no hint offered', async ({ page }) => {
  if (mode !== 'preview') return;
  await expect(page.getByTestId('vel-step')).toHaveText('Activity 3 of 3');
  await expect(page.getByTestId('build-caption')).toHaveText('Draw the velocity of A, starting at o. Its length is 0.30 m/s. Choose its link and way.');
  await expect(page.getByTestId('build-diagram').locator('[data-arrow]')).toHaveCount(0);
  await expect(page.getByTestId('build-draw')).toBeDisabled(); // nothing is chosen for the learner
  await expect(page.getByTestId('build-compare')).toHaveCount(0);
  await expect(page.getByTestId('build-hint-button')).toHaveCount(0);
  await expect(page.getByTestId('build-undo')).toBeDisabled();
});

test('K01 activity 3: the right choices build the triangle of the model, and Compare says they match', async ({ page }) => {
  if (mode !== 'preview') return;
  await buildRight(page);
  await expect(page.getByTestId('build-caption')).toHaveText('Press Compare.');
  await expect(diagram(page, 'vA')).toHaveCount(1); await expect(diagram(page, 'vB')).toHaveCount(1); await expect(diagram(page, 'vBA')).toHaveCount(1);
  // v_BA starts at the head of v_A and ends at the head of v_B (KV4)
  const aTip = await pair(page, 'vA', 'data-tip'), baStart = await pair(page, 'vBA', 'data-start'), baTip = await pair(page, 'vBA', 'data-tip'), bTip = await pair(page, 'vB', 'data-tip');
  expect(Math.hypot(aTip[0] - baStart[0], aTip[1] - baStart[1])).toBeLessThan(0.02);
  expect(Math.hypot(baTip[0] - bTip[0], baTip[1] - bTip[1])).toBeLessThan(0.02);
  await page.getByTestId('build-compare').click();
  await expect(page.getByTestId('build-result')).toHaveText('Your triangle gives v_B = 0.25 m/s. The model gives 0.25 m/s. They match.');
  await expect(page.getByTestId('build-hint-button')).toHaveCount(0);
  await page.getByText('More', { exact: true }).click();
  // fixture K01-F1: at 90 degrees w3 -2.17 and w4 +3.61 rad/s
  await expect(page.getByTestId('build-w3')).toHaveText('−2.17 rad/s, clockwise');
  await expect(page.getByTestId('build-w4')).toHaveText('+3.61 rad/s, counter-clockwise');
});

test('K01 activity 3: a wrong choice is drawn as chosen, Compare shows the difference, and the hint ladder has three rungs', async ({ page }) => {
  if (mode !== 'preview') return;
  // the common slip: v_A drawn along the crank
  await page.getByTestId('build-link').selectOption('crank');
  await page.getByTestId('build-relation').selectOption('parallel');
  await page.getByTestId('build-way-0').check();
  await page.getByTestId('build-draw').click();
  await expect(diagram(page, 'vA')).toHaveCount(1); // drawn, not refused and not corrected
  await page.getByTestId('build-through').selectOption('a');
  await page.getByTestId('build-link').selectOption('rod'); await page.getByTestId('build-relation').selectOption('perpendicular'); await page.getByTestId('build-draw').click();
  await page.getByTestId('build-through').selectOption('o');
  await page.getByTestId('build-link').selectOption('rocker'); await page.getByTestId('build-relation').selectOption('perpendicular'); await page.getByTestId('build-draw').click();
  await page.getByTestId('build-draw').click();
  await page.getByTestId('build-compare').click();
  await expect(page.getByTestId('build-result')).toContainText('The model gives 0.25 m/s. They do not match.');
  await expect(page.getByTestId('build-result')).not.toContainText('v_B = 0.25 m/s. The model');
  // the ladder: plain words, then the tool and the link, then the faint answer
  await page.getByTestId('build-hint-button').click();
  await expect(page.getByTestId('build-hint')).toHaveText('A point on a turning link moves at right angles to that link.');
  await expect(page.getByTestId('build-faint')).toHaveCount(0);
  await page.getByTestId('build-hint-button').click();
  await expect(page.getByTestId('build-hint')).toHaveText('Choose the crank O2A and at right angles to it. The crank turns counter-clockwise.');
  await expect(page.locator('[data-link="crank"][data-hint="on"]')).toHaveCount(1);
  await page.getByTestId('build-hint-button').click();
  await expect(page.getByTestId('build-hint')).toHaveText('The faint arrow is the velocity of A.');
  await expect(page.getByTestId('build-faint')).toHaveCount(1);
  await expect(page.getByTestId('build-hint-button')).toBeDisabled();
});

test('K01 activity 3: parallel lines are refused in words, Undo and Redo work, Reset starts again', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('build-link').selectOption('crank'); await page.getByTestId('build-relation').selectOption('perpendicular'); await page.getByTestId('build-way-0').check(); await page.getByTestId('build-draw').click();
  await page.getByTestId('build-through').selectOption('o'); await page.getByTestId('build-link').selectOption('rod'); await page.getByTestId('build-relation').selectOption('perpendicular'); await page.getByTestId('build-draw').click();
  await page.getByTestId('build-through').selectOption('o'); await page.getByTestId('build-link').selectOption('rod'); await page.getByTestId('build-relation').selectOption('perpendicular'); await page.getByTestId('build-draw').click();
  await page.getByTestId('build-draw').click(); // the crossing of two parallel lines
  await expect(page.getByTestId('build-state')).toHaveText('The two lines are parallel. They never cross, so there is no point b.');
  await expect(page.getByTestId('build-diagram').locator('[data-point="b"]')).toHaveCount(0);
  await page.getByTestId('build-undo').click();
  await expect(page.locator('[data-line]')).toHaveCount(1);
  await expect(page.getByTestId('build-redo')).toBeVisible();
  await page.getByTestId('build-redo').click();
  await expect(page.locator('[data-line]')).toHaveCount(2);
  await page.getByTestId('vel-reset').click();
  await expect(page.locator('[data-line]')).toHaveCount(0);
  await expect(page.getByTestId('build-caption')).toHaveText('Draw the velocity of A, starting at o. Its length is 0.30 m/s. Choose its link and way.');
});

test('K01 activity 3 at 320 px: no horizontal scroll, the tool and the stage fit, nothing clipped by the stage edge', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.setViewportSize({ width: 320, height: 640 });
  await buildRight(page);
  const w = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  expect(w.doc).toBeLessThanOrEqual(w.win);
  const bad = await page.getByTestId('build-stage').evaluate((svg: SVGSVGElement) => {
    const r = svg.getBoundingClientRect();
    return [...svg.querySelectorAll('text')].filter((t) => { const b = t.getBoundingClientRect(); return b.width > 0 && (b.left < r.left - 1 || b.right > r.right + 1 || b.top < r.top - 1 || b.bottom > r.bottom + 1); }).map((t) => t.textContent);
  });
  expect(bad).toEqual([]);
});

test('K01 activity 3 by keyboard only: the tool is reachable and the whole right construction can be made', async ({ page }) => {
  if (mode !== 'preview') return;
  await page.getByTestId('build-link').focus();
  await page.keyboard.press('ArrowDown'); // crank
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); // at right angles
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space'); // first way (the two ways are one radio group: one Tab stop)
  await page.keyboard.press('Tab'); // the button
  await expect(page.getByTestId('build-draw')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(diagram(page, 'vA')).toHaveCount(1);
});

test('K01 activity 3: after the last hint rung, Undo to an earlier step starts that step\'s ladder again', async ({ page }) => {
  if (mode !== 'preview') return;
  // steps 1 and 2 right; step 3 wrong (the rocker line parallel to the rocker); then the crossing and a failed Compare
  await page.getByTestId('build-link').selectOption('crank'); await page.getByTestId('build-relation').selectOption('perpendicular'); await page.getByTestId('build-way-0').check(); await page.getByTestId('build-draw').click();
  await page.getByTestId('build-through').selectOption('a'); await page.getByTestId('build-link').selectOption('rod'); await page.getByTestId('build-relation').selectOption('perpendicular'); await page.getByTestId('build-draw').click();
  await page.getByTestId('build-through').selectOption('o'); await page.getByTestId('build-link').selectOption('rocker'); await page.getByTestId('build-relation').selectOption('parallel'); await page.getByTestId('build-draw').click();
  await page.getByTestId('build-draw').click(); await page.getByTestId('build-compare').click();
  for (let i = 0; i < 3; i++) await page.getByTestId('build-hint-button').click();
  await expect(page.getByTestId('build-hint-button')).toBeDisabled();
  await expect(page.getByTestId('build-faint')).toHaveCount(1); // the faint answer of step 3
  // Undo the crossing and both lines: the hint now talks about step 2, so its ladder starts again at the first rung
  for (let i = 0; i < 3; i++) await page.getByTestId('build-undo').click();
  await expect(page.getByTestId('build-faint')).toHaveCount(0);
  await expect(page.getByTestId('build-hint-button')).toBeEnabled();
  await page.getByTestId('build-hint-button').click();
  await expect(page.getByTestId('build-hint')).toHaveText('Seen from A, the end B can only swing round A, so it moves at right angles to the rod.');
});

test('K01 drag from the pole chooses the same perpendicular as the form and waits for Draw', async ({page})=>{
 if(mode!=='preview')return;
 const svg=page.getByTestId('build-stage');await svg.scrollIntoViewIfNeeded();
 const p=await svg.evaluate((el:SVGSVGElement)=>{const p=new DOMPoint(235,-20).matrixTransform(el.getScreenCTM()!);return [p.x,p.y] as const});
 await page.mouse.move(...p);await page.mouse.down();await page.mouse.move(p[0]-66,p[1],{steps:6});await page.mouse.up();
 await expect(page.getByTestId('build-link')).toHaveValue('crank');
 await expect(page.getByTestId('build-relation')).toHaveValue('perpendicular');
 await expect(page.getByTestId('try-build')).toHaveAttribute('data-step','0');
 await page.getByTestId('build-draw').click();await expect(page.getByTestId('try-build')).toHaveAttribute('data-step','1');
});
