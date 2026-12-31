import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
test.beforeEach(async({page})=>{await page.goto('/Theory-of-machines/#/lab/M06/experiment');});
test('M06 entry state is uncluttered, paused and shows no observation (X1, X8)',async({page})=>{
  if(mode!=='preview')return;
  await expect(page.getByTestId('try-double')).toBeVisible();
  await expect(page.getByTestId('observation')).toHaveText('');
  await expect(page.locator('.try-handle input')).toHaveCount(1);
  await expect(page.locator('.try-controls').getByRole('button')).toHaveCount(2); // Play, Reset (plus the machine and size choices and Next)
  await expect(page.getByLabel('Machine',{exact:true})).toHaveValue('trammel');
  await expect(page.getByRole('button',{name:'Play'})).toBeVisible();
});
test('M06 trammel: ellipse 120 by 60 mm, then the midpoint gives a circle',async({page})=>{
  if(mode!=='preview')return;
  const handle=page.getByLabel('Handle: turning angle'),obs=page.getByTestId('observation');
  await handle.fill('90');
  await expect(obs).toHaveText('The dot traces an ellipse 120 mm wide and 60 mm tall, though each slider only moves in a straight line.');
  await page.getByText('More',{exact:true}).click();
  await expect(page.getByTestId('ds-pos')).toHaveText('0.0 mm across, 30.0 mm up'); // P = (a cos 90, b sin 90)
  await handle.fill('0');
  await expect(page.getByTestId('ds-pos')).toHaveText('60.0 mm across, 0.0 mm up');
  await page.getByLabel('Size',{exact:true}).selectOption('1');
  await expect(obs).toHaveText('The dot traces a circle 90 mm across, though each slider only moves in a straight line.');
  await expect(page.getByTestId('ds-locus')).toHaveText('circle 90 by 90 mm');
});
test('M06 Scotch yoke: stroke is twice the crank (15, 25, 35 mm)',async({page})=>{
  if(mode!=='preview')return;
  await page.getByLabel('Machine',{exact:true}).selectOption('yoke');
  await expect(page.getByTestId('observation')).toHaveText('');
  const handle=page.getByLabel('Handle: turning angle');
  await handle.fill('180');
  await expect(page.getByTestId('observation')).toContainText('slides 50 mm to and fro');
  await page.getByText('More',{exact:true}).click();
  await expect(page.getByTestId('ds-pos')).toHaveText('-25.0 mm');
  for(const [i,s] of [['0','30'],['2','70']] as [string,string][]){
    await page.getByLabel('Size',{exact:true}).selectOption(i);
    await expect(page.getByTestId('observation')).toContainText(`slides ${s} mm to and fro`);
  }
});
test('M06 Oldham coupling: the disc centre circles a path as wide as the offset, twice per turn',async({page})=>{
  if(mode!=='preview')return;
  await page.getByLabel('Machine',{exact:true}).selectOption('oldham');
  const handle=page.getByLabel('Handle: turning angle');
  await handle.fill('45');
  await expect(page.getByTestId('observation')).toContainText('circle 20 mm across, twice for each turn');
  await page.getByText('More',{exact:true}).click();
  await expect(page.getByTestId('ds-pos')).toHaveText('10.0 mm across, 10.0 mm up');
  await handle.fill('225');
  await expect(page.getByTestId('ds-pos')).toHaveText('10.0 mm across, 10.0 mm up'); // after half a turn the centre is back
});
test('M06 Play turns the handle and Reset puts everything back',async({page})=>{
  if(mode!=='preview')return;
  const handle=page.getByLabel('Handle: turning angle');
  await expect(handle).toHaveValue('60');
  await page.getByRole('button',{name:'Play'}).click();
  await expect(page.getByRole('button',{name:'Pause'})).toBeVisible();
  await expect.poll(async()=>+(await handle.inputValue())).not.toBe(60);
  await page.getByRole('button',{name:'Pause'}).click();
  await page.getByLabel('Machine',{exact:true}).selectOption('oldham');
  await page.getByRole('button',{name:'Reset'}).click();
  await expect(page.getByLabel('Machine',{exact:true})).toHaveValue('trammel');
  await expect(handle).toHaveValue('60');
  await expect(page.getByTestId('observation')).toHaveText('');
});
test('M06 Scotch yoke: the rod moves with the yoke and keeps its length (review finding)',async({page})=>{
  if(mode!=='preview')return;
  await page.getByLabel('Machine',{exact:true}).selectOption('yoke');
  await page.getByLabel('Size',{exact:true}).selectOption('2'); // crank 35 mm: the largest travel
  const handle=page.getByLabel('Handle: turning angle'),rod=page.getByTestId('yoke-rod');
  // the small block on the pin is named as in the lesson, and moves with the pin
  await expect(page.locator('.ds-key')).toContainText('Small block on the pin = the sliding piece');
  await expect(page.getByTestId('yoke-piece')).toBeVisible();
  const length=async()=>+(await rod.getAttribute('x2'))!-+(await rod.getAttribute('x1'))!;
  const lengths:number[]=[],ends:number[]=[];
  for(const d of ['0','90','180','270']){await handle.fill(d);lengths.push(await length());ends.push(+(await rod.getAttribute('x2'))!);}
  expect(new Set(lengths.map((n)=>n.toFixed(6))).size).toBe(1);
  expect(Math.max(...ends)).toBeLessThanOrEqual(76); // inside the drawing
  expect(Math.max(...ends)-Math.min(...ends)).toBeCloseTo(70,5); // the whole rod travelled the stroke
});
