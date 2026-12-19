import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
const preview = JSON.parse(readFileSync('dist/build-info.json', 'utf8')).mode === 'preview';
test('Follow the seven benches in teaching order and compare every alternate case', async ({ page }) => {
  test.skip(!preview, 'Chapter 2 is excluded in production');
  test.setTimeout(150000);
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }));
  await page.goto('/#/plant');
  const machines = page.getByRole('list', { name: 'Plant stations' });
  const benches = page.getByRole('list', { name: 'Strobe bench' });
  await expect(machines.getByRole('link')).toHaveCount(8);
  await expect(benches.getByRole('link')).toHaveCount(7);
  await expect(page.getByText(/One station is open so far/)).toBeHidden();
  await expect(page.getByRole('link', { name: /Skip the visit/ })).toHaveAttribute('href', /#\/topics$/);
  await page.getByRole('link', { name: 'Kinematics chapter map' }).click();
  const keys = [1, 2, 3, 0, 2, 1, 3];
  for (const [i, key] of keys.entries()) {
    await page.locator('.kin-read > section').last().locator('button[aria-pressed]').nth(i).click();
    const quiz = page.locator('.kin-quiz');
    await expect(quiz.locator('svg')).toHaveCount(4);
    await quiz
      .getByRole('button')
      .nth((key + 1) % 4)
      .click();
    await expect(quiz.getByRole('status')).toContainText('Try again');
    await quiz.getByRole('button').nth(key).click();
    await expect(quiz.getByRole('status')).toContainText('Correct.');
  }
  await page.getByRole('link', { name: /Start here/ }).click();
  for (const topic of ['K02', 'K01', 'K03', 'K04', 'K06', 'K05', 'K07']) {
    const view = page.locator('[data-station="' + topic + '"]');
    await expect(view).toBeVisible();
    await view.getByRole('group', { name: 'Optional prediction' }).getByRole('button').first().click();
    if (topic === 'K04') await view.getByRole('button', { name: 'P', exact: true }).click();
    const advance = view.getByTestId('bench-run');
    await advance.click();
    if (topic === 'K02') {
      await view.getByText('Show me', { exact: true }).click();
      await view.getByText('Replay the dots', { exact: true }).click();
      await view.getByText('Show me', { exact: true }).click();
    }
    await advance.click();
    await advance.click();
    await expect(view.getByTestId('outcome')).toBeVisible();
    await view.getByText('Why?', { exact: true }).click();
    for (let k = 1; k <= 3; k++) {
      await view.locator('.kin-choices button').nth(k).click();
      if (topic === 'K04' && k === 3) await view.getByRole('button', { name: 'P', exact: true }).click();
      await expect(view.locator('.kin-choices button').nth(k)).toHaveAttribute('aria-pressed', 'true');
      for (let step = 0; step < 3 && (await advance.innerText()) !== 'Run again'; step++) await advance.click();
      await expect(advance).toHaveText('Run again');
      await expect(view.getByTestId('outcome')).not.toContainText(/NaN|undefined|Infinity/);
    }
    await view.getByRole('link', { name: /Next bench|Finish the walk/ }).click();
  }
  await expect(page.getByRole('heading', { name: 'Chapter map' })).toBeVisible();
  expect(errors).toEqual([]);
});
test('The entry hint waits 15 seconds and the picture glossary is available on request', async ({ page }) => {
  test.skip(!preview, 'Chapter 2 is excluded in production');
  await page.addInitScript(() => Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }));
  await page.clock.install();
  await page.goto('/#/lab/K01/experiment?sub=plant');
  const view = page.locator('[data-station=K01]');
  await view.waitFor();
  const hint = view.getByRole('button', { name: 'Hint', exact: true });
  await expect(hint).toHaveCount(0);
  await page.clock.fastForward(15100);
  await hint.click();
  await hint.click();
  await expect(view.locator('.bench-hint')).toHaveCount(1);
  await view.locator('.bench-word').first().click();
  await expect(view.locator('header .bench-definition')).toBeVisible();
  await view.getByRole('button', { name: 'More', exact: true }).click();
  await view.getByText('Picture glossary', { exact: true }).click();
  await expect(view.locator('details .bench-definition')).toHaveCount(13);
});
