import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
test.beforeEach(async({page})=>{await page.goto('/Theory-of-machines/#/lab/M04/experiment');});
test('M04 entry state is uncluttered, paused and shows no observation (X1, X8)',async({page})=>{
  if(mode!=='preview')return;
  await expect(page.getByTestId('try-slider')).toBeVisible();
  await expect(page.getByTestId('observation')).toHaveText('');
  await expect(page.locator('.try-handle input')).toHaveCount(1);
  await expect(page.locator('.try-controls').getByRole('button')).toHaveCount(2); // Play, Reset (plus the crank choice and Next)
  await expect(page.getByLabel('Crank length',{exact:true})).toHaveValue('40');
  await expect(page.getByRole('button',{name:'Play'})).toBeVisible();
  await expect(page.getByRole('list',{name:'Key'}).getByRole('listitem')).toHaveText(['Cylinder (the fixed guide)','Crank (handle)','Rod','Piston (the slider)','Stroke']);
});
test('M04 stroke is twice the crank length and dead centres are named',async({page})=>{
  if(mode!=='preview')return;
  const handle=page.getByLabel('Handle: crank angle'),obs=page.getByTestId('observation');
  await handle.fill('90');
  await expect(obs).toHaveText('The piston travels 80 mm between the two ends of its travel, the dead centres: twice the crank length.');
  await handle.fill('0');
  await expect(obs).toContainText('Dead centre');
  await page.getByText('More',{exact:true}).click();
  await expect(page.getByTestId('sc-dead')).toHaveText('100 mm and 180 mm');
  await expect(page.getByTestId('sc-x')).toHaveText('180.0 mm');
  await handle.fill('180');
  await expect(page.getByTestId('sc-x')).toHaveText('100.0 mm');
  await expect(page.getByTestId('sc-stroke')).toHaveText('80 mm = 2 × 40 mm');
});
test('M04 a longer or shorter crank changes the stroke (30, 40, 50 mm)',async({page})=>{
  if(mode!=='preview')return;
  const obs=page.getByTestId('observation');
  for(const [r,s] of [['30','60'],['50','100'],['40','80']] as [string,string][]){
    await page.getByLabel('Crank length',{exact:true}).selectOption(r);
    await expect(obs).toContainText(`${s} mm between the two ends of its travel`);
  }
});
test('M04 Play turns the crank and Reset puts everything back',async({page})=>{
  if(mode!=='preview')return;
  const handle=page.getByLabel('Handle: crank angle');
  await expect(handle).toHaveValue('60');
  await page.getByRole('button',{name:'Play'}).click();
  await expect(page.getByRole('button',{name:'Pause'})).toBeVisible();
  await expect.poll(async()=>+(await handle.inputValue())).not.toBe(60);
  await page.getByRole('button',{name:'Pause'}).click();
  await page.getByRole('button',{name:'Reset'}).click();
  await expect(handle).toHaveValue('60');
  await expect(page.getByTestId('observation')).toHaveText('');
});
