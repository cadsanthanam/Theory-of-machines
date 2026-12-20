import { test, expect as baseExpect } from '@playwright/test';
import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';

// Real-browser checks of the shared Plant visit shell through a test-only fixture page.
// The page is served by a cold Vite dev server, and CI runs two workers on two cores, so the first load of the 3D code can take far longer than the 5 s default.
const expect = baseExpect.configure({ timeout: 20000 });
// Chromium only: this runs against a Vite dev server, not the production build.
test.skip(({ browserName }) => browserName !== 'chromium', 'WebGL fixture runs on Chromium only');
let server: ViteDevServer | undefined, url: string;
test.beforeAll(async () => {
  server = await createServer({
    logLevel: 'silent',
    server: { host: '127.0.0.1', port: 0 },
    // Pre-bundle the lazily imported 3D packages so Vite does not re-optimise and reload the page mid-test.
    optimizeDeps: { include: ['three', '@react-three/fiber', 'three/addons/environments/RoomEnvironment.js'] },
  });
  await server.listen();
  url = server.resolvedUrls!.local[0]! + 'tests/plant/harness.html';
});
test.afterAll(async () => { await server?.close(); });

test('full rung renders a canvas with the shared stage', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(url);
  await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-rung', 'full');
  // The first load on a cold dev server in CI can take longer than 5 s; wait for the stage to report ready before measuring.
  await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('canvas')).toHaveCount(1);
  // Measure the canvas and the stage; if the canvas never gets a size, fail with what the page actually looked like.
  const measure = () => page.evaluate(() => {
    const canvas = document.querySelector('canvas')?.getBoundingClientRect();
    const stage = document.querySelector('[data-testid=plant-stage]')!.getBoundingClientRect();
    return { canvas: canvas ? { w: canvas.width, h: canvas.height } : null, stage: { w: stage.width, h: stage.height }, notice: document.querySelector('[data-testid=plant-notice]')?.textContent ?? '' };
  });
  try {
    await expect.poll(async () => (await measure()).canvas?.w ?? 0, { timeout: 20000 }).toBeGreaterThan(200);
  } catch (error) {
    throw new Error(`Canvas stayed unsized: ${JSON.stringify(await measure())}`, { cause: error });
  }
  expect(errors).toEqual([]);
});

test('no WebGL: poster rung, and no 3D code is requested', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', r => requested.push(r.url()));
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, id: string, ...rest: unknown[]) {
      return /webgl/.test(id) ? null : (original as (...a: unknown[]) => unknown).call(this, id, ...rest);
    } as typeof original;
  });
  await page.goto(url);
  await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-rung', 'poster');
  await expect(page.getByTestId('plant-poster')).toContainText('Still-image alternative');
  await expect(page.locator('canvas')).toHaveCount(0);
  expect(requested.filter(u => /three|PlantStage|FixtureScene/.test(u))).toEqual([]);
});

test('context loss falls back to the poster without losing state, and 3D can be retried', async ({ page }) => {
  await page.goto(url);
  await page.getByRole('button', { name: /^Tap/ }).click();
  await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-ready', 'true');
  await page.evaluate(() => { document.querySelector('canvas')!.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext(); });
  await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-rung', 'poster');
  await expect(page.getByTestId('plant-notice')).toHaveText('The 3D view stopped. Still images are showing.');
  await expect(page.getByRole('button', { name: 'Tap 1' })).toBeVisible();
  await page.getByText('More', { exact: true }).click();
  await page.getByRole('button', { name: 'Try 3D again' }).click();
  // Wait for the stage to be ready (as for the first load) before counting canvases; a slow shared runner needs longer than 5 s.
  await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-ready', 'true');
  await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-rung', 'full');
  await expect(page.getByTestId('plant-notice')).toHaveText('');
  await expect(page.locator('canvas')).toHaveCount(1);
});

test('learner can switch down to the lighter view and to still images', async ({ page }) => {
  await page.goto(url);
  await page.getByText('More', { exact: true }).click();
  await page.getByLabel('View quality').selectOption('light');
  await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-rung', 'light');
  await expect(page.locator('canvas')).toHaveCount(1);
  await page.getByLabel('View quality').selectOption('poster');
  await expect(page.getByTestId('plant-poster')).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(0);
});

test('a failed 3D code download shows the poster, and Try 3D again fetches it again', async ({ page }) => {
  let blocked = true;
  await page.route(/PlantStage/, route => (blocked ? route.abort() : route.continue()));
  await page.goto(url);
  await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-rung', 'poster');
  await expect(page.getByTestId('plant-notice')).toHaveText('The 3D view could not load. Still images are showing.');
  blocked = false;
  await page.getByText('More', { exact: true }).click();
  await page.getByRole('button', { name: 'Try 3D again' }).click();
  await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-rung', 'full');
  await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-ready', 'true');
});
