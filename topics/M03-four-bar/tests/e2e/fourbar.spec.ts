import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
test.beforeEach(async({page})=>{await page.goto('/Theory-of-machines/#/lab/M03/experiment');});
test('M03 entry state is uncluttered, paused and shows no observation (X1, X8)',async({page})=>{
  if(mode!=='preview')return;
  await expect(page.getByTestId('try-fourbar')).toBeVisible();
  await expect(page.getByTestId('observation')).toHaveText('');
  await expect(page.locator('.try-handle input')).toHaveCount(1);
  await expect(page.locator('.try-controls').getByRole('button')).toHaveCount(2); // Play, Reset (plus the fixed-link choice and Next)
  await expect(page.getByLabel('Fixed link',{exact:true})).toHaveValue('2');
  await expect(page.getByRole('button',{name:'Play'})).toBeVisible();
});
test('M03 turning the crank all the way round; each fixed link gives its own sentence',async({page})=>{
  if(mode!=='preview')return;
  const handle=page.getByLabel('Handle: input angle'),obs=page.getByTestId('observation');
  for(const d of ['0','90','180','270','360']){await handle.fill(d);await expect(handle).toHaveValue(d);}
  await expect(obs).toContainText('shortest link turns all the way round');
  const expected:Record<string,string>={'1':'Both links on the fixed link turn all the way round','2':'shortest link turns all the way round','3':'only the coupler does','4':'shortest link turns all the way round'};
  for(const [ground,text] of Object.entries(expected)){
    await page.getByLabel('Fixed link',{exact:true}).selectOption(ground);
    await expect(obs).toHaveText('');
    await page.getByLabel('Handle: input angle').press('ArrowRight');
    await expect(obs).toContainText(text);
  }
});
test('M03 a limited input stops at its limit and says so; More shows the length rule',async({page})=>{
  if(mode!=='preview')return;
  await page.getByLabel('Fixed link',{exact:true}).selectOption('3'); // double-rocker: the input cannot turn fully
  const handle=page.getByLabel('Handle: input angle');
  const start=+(await handle.inputValue());
  await handle.fill('0');
  await expect(page.getByTestId('observation')).toContainText('as far as the handle can go');
  expect(+(await handle.inputValue())).toBe(start); // the refused angle was not applied
  await page.getByText('More',{exact:true}).click();
  await expect(page.getByTestId('fb-sl')).toHaveText('30 + 80 = 110 mm');
  await expect(page.getByTestId('fb-pq')).toHaveText('60 + 70 = 130 mm');
  await expect(page.getByTestId('fb-class')).toHaveText('double-rocker');
  await page.getByLabel('Change the lengths').selectOption('rocking');
  await expect(page.getByTestId('fb-class')).toHaveText('not Grashof: all links rock');
  await expect(page.getByTestId('fb-sl')).toHaveText('40 + 80 = 120 mm');
});
test('M03 Play turns the crank, and a hidden tab is not needed to pause it',async({page})=>{
  if(mode!=='preview')return;
  const handle=page.getByLabel('Handle: input angle'),before=+(await handle.inputValue());
  await page.getByRole('button',{name:'Play'}).click();
  await expect.poll(async()=>+(await handle.inputValue())).not.toBe(before);
  await page.getByRole('button',{name:'Pause'}).click();
  const paused=+(await handle.inputValue());
  await page.waitForTimeout(300);
  expect(+(await handle.inputValue())).toBe(paused);
});
