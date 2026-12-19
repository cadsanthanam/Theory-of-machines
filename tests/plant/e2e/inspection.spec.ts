import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const preview = (JSON.parse(readFileSync('dist/build-info.json', 'utf8')) as {mode: string}).mode === 'preview';
test.skip(({ browserName }) => browserName !== 'chromium' || !preview, '3D preview on Chromium');
const station = '/Theory-of-machines/#/lab/M04/experiment?sub=plant';

test('360° inspection crosses the rear, covers both poles, leaves the crank alone and returns to the same canvas', async ({ page }) => {
  test.setTimeout(100000);
  await page.setViewportSize({ width: 720, height: 800 });
  await page.goto(station);
  const canvas = page.locator('canvas'), slider = page.getByRole('slider').first();
  await page.locator('canvas[data-environment=workshop]').waitFor();
  const original = await slider.inputValue(), originalCanvas = await canvas.elementHandle();
  await page.getByRole('button', { name: 'Inspect 360°' }).click();
  const views = page.getByLabel('Machine viewpoint');
  await views.selectOption('rear');
  await expect(canvas).toHaveAttribute('data-orbit', '180');
  await page.getByRole('button', { name: 'Fit machine' }).focus();
  await page.keyboard.press('ArrowRight'); await expect(canvas).toHaveAttribute('data-orbit', '195');
  await views.selectOption('bottom'); await expect(canvas).toHaveAttribute('data-elevation', '-90');
  await views.selectOption('top'); await expect(canvas).toHaveAttribute('data-elevation', '90');
  await views.selectOption('front'); await expect(canvas).toHaveAttribute('data-orbit', '0');
  const spin = page.getByRole('button', { name: 'Auto orbit' });
  await spin.click(); await expect(canvas).not.toHaveAttribute('data-orbit', '0');
  await page.getByRole('button', {name:'Fit machine'}).click();
  await expect(spin).toHaveAttribute('aria-pressed','false');
  await expect(slider).toHaveValue(original);
  await page.getByRole('button', { name: 'Close 360° inspection' }).click();
  await expect(page.getByTestId('plant-panel')).toBeVisible();
  await expect(slider).toHaveValue(original);
  expect(await canvas.evaluate((node, before) => node === before, originalCanvas)).toBe(true);
  await expect(canvas).not.toHaveAttribute('data-orbit', /.+/);
});

test('narrow inspection supports station changes and repeat visits, then returns to the lesson', async ({page}) => {
  test.setTimeout(100000);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(station + '&view=360');
  const picker = page.getByLabel('Plant station', { exact: true });
  for (const id of ['M04', 'M01', 'M05', 'M04']) {
    if (await picker.inputValue() !== id) await picker.selectOption(id);
    await expect(picker).toHaveValue(id, {timeout: 25000});
    await page.locator('canvas[data-environment=workshop][data-orbit]').waitFor();
    await expect(page.locator('canvas')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    expect(await page.locator('.inspect-foot').evaluate(e => e.scrollWidth - e.clientWidth)).toBe(0);
  }
  await page.getByRole('button', {name:'Play machine'}).click();
  await expect(page.getByRole('button', {name:'Pause machine'})).toBeVisible();
  await page.getByRole('button', {name:'Pause machine'}).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', {name:'Inspect 360°'})).toBeVisible();
  await expect(page).toHaveURL(/experiment\?sub=plant$/);
});

test('two full turns, a drag, wheel and a manual crank change use independent controls', async ({page}) => {
  test.setTimeout(90000);
  await page.setViewportSize({width: 844, height: 768});
  await page.goto(station + '&view=360');
  await page.locator('canvas[data-orbit]').waitFor();
  await page.getByLabel('Machine viewpoint').selectOption('front');
  const fit = page.getByRole('button', {name:'Fit machine'});
  const samples = await fit.evaluate(button => Array.from({length:48}, () => {
    button.dispatchEvent(new KeyboardEvent('keydown', {key:'ArrowRight', bubbles:true, cancelable:true}));
    return Number(document.querySelector('canvas')?.dataset.orbit);
  }));
  expect(samples).toEqual(Array.from({length:48}, (_,i) => (i + 1) * 15 % 360));
  const canvas = page.locator('canvas'), range = page.getByRole('slider').first();
  const start = await range.inputValue(), rect = (await canvas.boundingBox())!;
  const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x+97, y+18, {steps:3}); await page.mouse.up();
  await expect(canvas).not.toHaveAttribute('data-orbit','0');
  const before = Number(await canvas.getAttribute('data-distance'));
  await page.mouse.wheel(0, -150);
  await expect.poll(async () => Number(await canvas.getAttribute('data-distance'))).toBeLessThan(before);
  await expect(range).toHaveValue(start);
  const angle = await canvas.getAttribute('data-orbit');
  await range.press('ArrowRight'); await expect(range).toHaveValue(String(Number(start)+1));
  expect(await canvas.getAttribute('data-orbit')).toBe(angle);
  await page.getByRole('button',{name:'Close 360° inspection'}).click();
  await expect(page.getByRole('slider').first()).toHaveValue(String(Number(start)+1));
});
