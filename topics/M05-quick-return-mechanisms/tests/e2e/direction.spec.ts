import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

test.skip(JSON.parse(readFileSync('dist/build-info.json', 'utf8')).mode !== 'preview', 'M05 is a draft');

// Capture the real station clock through the shared angle, independent of WebGL and wall time.
test('M05 advances counter-clockwise across the seam and hands the cut to Experiment', async ({ page }) => {
  await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,id:string,...rest:unknown[]){return /webgl/.test(id)?null:(original as (...a: unknown[])=>unknown).call(this,id,...rest);} as typeof original;});
  await page.goto('/#/lab/M05/experiment');
  const angle = page.getByRole('slider', { name: 'Handle: crank angle' });
  await angle.press('End');
  for (let n = 0; n < 10; n++) await angle.press('ArrowLeft');
  await expect(angle).toHaveValue('350');
  await page.getByRole('link', { name: 'Plant visit', exact: true }).click();
  await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-rung', 'poster');
  const now = new Date('2026-01-01T00:00:00Z');
  await page.clock.install({ time: now });
  await page.clock.pauseAt(new Date(now.getTime() + 5000));
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  // A quarter second at 30 rpm is 45 degrees, allowing two animation frames at the boundaries.
  await page.clock.runFor(256);
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.getByRole('link', { name: 'Experiment', exact: true }).click();
  await expect(angle).toBeVisible();
  const degrees = Number(await angle.inputValue());
  expect(degrees).toBeGreaterThanOrEqual(29);
  expect(degrees).toBeLessThanOrEqual(41);
  await expect(angle).toHaveAttribute('aria-valuetext', /cutting/);
});
