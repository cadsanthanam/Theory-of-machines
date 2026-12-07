import {expect,test} from '@playwright/test';

const blockedMsg='Learning history could not be saved. The protected material remains closed.';

test('M06 protected reveals fail closed when learning history storage errors',async({page})=>{
 await page.addInitScript(()=>{
  const open=IDBFactory.prototype.open;
  IDBFactory.prototype.open=function(name:string,version?:number){
   if(name==='tomm-local-learning-history-v1')throw new DOMException('Blocked storage','InvalidStateError');
   return version===undefined?open.call(this,name):open.call(this,name,version);
  };
 });
 await page.goto('/#/lab/M06/concepts');
 await page.getByRole('button',{name:'Compare ground frames (optional)'}).click();
 await expect(page.getByRole('alert').filter({hasText:blockedMsg}).first()).toBeVisible();
 await expect(page.getByRole('button',{name:'Hide explanation'})).toHaveCount(0);
});

test('M06 guided Scotch yoke observation saves into ReviewNotebook and renders planar diagram SVGs',async({page})=>{
 await page.goto('/#/lab/M06/experiment');
 await page.getByLabel('Investigation').selectOption('M06-A003');
 for(let i=0;i<4;i++){
  await page.getByLabel('Prediction').fill('Step '+(i+1)+' velocity prediction');
  await page.getByRole('button',{name:'Record prediction'}).click();
  await page.getByRole('button',{name:'Set exact required pose'}).click();
  const capBtn=page.getByRole('button',{name:'Capture paused pose'});
  await expect(capBtn).toBeEnabled();
  await capBtn.click();
 }
 const fieldset=page.locator('fieldset').filter({hasText:'Explain your observations'});
 const inputs=fieldset.locator('input');
 const count=await inputs.count();
 for(let i=0;i<count;i++)await inputs.nth(i).fill('10');
 const selects=fieldset.locator('select');
 const sCount=await selects.count();
 for(let i=0;i<sCount;i++)await selects.nth(i).selectOption({index:1});
 await page.getByLabel('Explain your observations').fill('Yoke speed peaks at 90 degrees');
 await page.getByRole('button',{name:'Check and save observations'}).click();
 await expect(page.getByText(/Observation[s]? .*saved/i)).toBeVisible();
 await page.goto('/#/notebook');
 await page.getByText('View record details').first().click();
 await expect(page.locator('figure.notebook-diagram svg[aria-label*="recorded planar geometry"]').first()).toBeVisible();
});
