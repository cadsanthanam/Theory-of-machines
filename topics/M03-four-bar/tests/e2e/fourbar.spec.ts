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
  const expected:Record<string,string>={'1':'Both links on the fixed link turn all the way round','2':'shortest link turns all the way round','3':'both only rock to and fro','4':'shortest link turns all the way round'};
  for(const [ground,text] of Object.entries(expected)){
    await page.getByLabel('Fixed link',{exact:true}).selectOption(ground);
    await expect(obs).toHaveText('');
    await page.getByLabel('Handle: input angle').press('ArrowRight');
    await expect(obs).toContainText(text);
  }
  // With the shortest link fixed, the two links joined to it turn and the shortest link stands still: the length rule must not say the shortest link is the one seen turning.
  await page.getByLabel('Fixed link',{exact:true}).selectOption('1');
  await expect(page.getByTestId('fb-class')).toHaveText(/double.crank/i);
  await expect(page.getByTestId('fb-rule')).toHaveText('If the shortest and longest links add up to less than the other two, the shortest link can turn all the way round relative to the two links joined to it. Which links you see turning depends on which link is fixed: fix the shortest link itself and the two links joined to it turn instead.');
});
test('M03 a limited input stops at its limit and says so; More shows the length rule',async({page})=>{
  if(mode!=='preview')return;
  await page.getByLabel('Fixed link',{exact:true}).selectOption('3'); // double-rocker: the input cannot turn fully
  const handle=page.getByLabel('Handle: input angle');
  const start=+(await handle.inputValue());
  await handle.fill('0');
  await expect(page.getByTestId('observation')).toContainText('as far as the handle can go');
  expect(+(await handle.inputValue())).not.toBe(0); // the refused angle was not applied: the handle stopped at the limit
  expect(+(await handle.inputValue())).not.toBe(start); // and the linkage moved to it (review finding on PR 31)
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
test('M03 an unreachable handle angle stops at the real limit, where the links line up',async({page})=>{
  if(mode!=='preview')return;
  await page.getByLabel('Fixed link',{exact:true}).selectOption('3'); // 70 mm fixed in the first set: reachable arcs 21.8 to 73.4 and 286.6 to 338.2 degrees
  const handle=page.getByLabel('Handle: input angle');
  await handle.fill('0');
  await expect(page.getByTestId('observation')).toContainText('The links line up here');
  await expect(handle).toHaveValue('22'); // the limit at 21.79 degrees, shown on the whole-degree handle
  await page.getByText('More',{exact:true}).click();
  await expect(page.getByTestId('fb-numbers')).toContainText('0.0°'); // the drawn pose is the aligned one (coupler and output in line), not the old pose
});
