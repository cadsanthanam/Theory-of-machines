import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
test.beforeEach(async({page})=>{await page.goto('/Theory-of-machines/#/lab/M02/experiment');});
test('M02 entry state is uncluttered, paused and shows no observation (X1, X8)',async({page})=>{
  if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();return;}
  await expect(page.getByTestId('try-mobility')).toBeVisible();
  await expect(page.getByTestId('observation')).toHaveText('');
  await expect(page.getByTestId('count-panel')).toHaveCount(0);
  // One handle for the four-bar; controls: case choice, Count it, Reset, Next, plus the More disclosure.
  await expect(page.locator('.try-handle input')).toHaveCount(1);
  await expect(page.locator('.try-controls').getByRole('button')).toHaveCount(2);
  await expect(page.locator('.try-controls select')).toHaveCount(1);
});
test('M02 handles: four-bar one, five-bar two, rigid ones cannot be moved',async({page})=>{
  if(mode!=='preview')return;
  const select=page.getByLabel('Mechanism');
  await page.getByLabel('Handle: crank angle').fill('200');
  await expect(page.getByTestId('observation')).toContainText('one hand');
  await select.selectOption('fivebar');
  await expect(page.locator('.try-handle input')).toHaveCount(2);
  await page.getByLabel('Handle: left crank angle').fill('100');
  await expect(page.getByTestId('observation')).toContainText('two hands');
  // An impossible closure is refused and named, not drawn.
  await page.getByLabel('Handle: left crank angle').fill('180');
  await page.getByLabel('Handle: right crank angle').fill('0');
  await expect(page.getByTestId('observation')).toContainText('cannot reach any further');
  for(const rigid of ['triangle','braced']){
    await select.selectOption(rigid);
    const handle=page.getByLabel('Handle: push the frame');
    await handle.fill('80');
    await expect(handle).toHaveValue('0');
    await expect(page.getByTestId('observation')).toContainText('needs no hands');
  }
});
test('M02 Count it gives n, j and mobility from the model, with the equation on request',async({page})=>{
  if(mode!=='preview')return;
  const expected:Record<string,[string,string,string]>={fourbar:['4','4','1'],triangle:['3','3','0'],fivebar:['5','5','2'],braced:['5','6','0']};
  for(const [id,[n,j,m]] of Object.entries(expected)){
    await page.getByLabel('Mechanism').selectOption(id);
    await page.getByRole('button',{name:'Count it'}).click();
    await expect(page.getByTestId('count-n')).toHaveText(n);
    await expect(page.getByTestId('count-j')).toHaveText(j);
    await expect(page.getByTestId('count-m')).toHaveText(m);
    await page.getByText('Show the equation').click();
    await expect(page.getByTestId('count-equation')).toContainText('3 × ('+n+' − 1) − 2 × '+j);
    // Changing the mechanism closes the panel; the shared-pin note appears only for the braced case.
    await page.getByLabel('Mechanism').selectOption('fourbar');
    await expect(page.getByTestId('count-panel')).toHaveCount(0);
  }
  await page.getByLabel('Mechanism').selectOption('braced');
  await page.getByRole('button',{name:'Count it'}).click();
  await expect(page.getByTestId('count-panel')).toContainText('B and D');
});
