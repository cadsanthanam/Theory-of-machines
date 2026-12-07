import {expect,test} from '@playwright/test';

const blockedMsg='Learning history could not be saved. The protected material remains closed.';

test('M08 protected reveals fail closed when learning history storage errors',async({page})=>{
 await page.addInitScript(()=>{
  const open=IDBFactory.prototype.open;
  IDBFactory.prototype.open=function(name:string,version?:number){
   if(name==='tomm-local-learning-history-v1')throw new DOMException('Blocked storage','InvalidStateError');
   return version===undefined?open.call(this,name):open.call(this,name,version);
  };
 });
 await page.goto('/#/lab/M08/solve');
 await page.getByRole('button',{name:'Next hint'}).first().click();
 await expect(page.getByRole('alert').filter({hasText:blockedMsg}).first()).toBeVisible();
});

test('M08 explore construction saves into ReviewNotebook and renders planar diagram SVG',async({page})=>{
 await page.goto('/#/lab/M08/experiment');
 await page.getByRole('button',{name:'Explore'}).click();
 const offsetLine=await page.getByText(/Required signed offset:/).textContent();
 const match=offsetLine?.match(/Required signed offset:\s*([^\s]+)\s*mm/);
 const offsetVal=match?.[1]??'0';
 await page.getByRole('button',{name:'Draw chord'}).click();
 await page.getByRole('button',{name:'Construct midpoint'}).click();
 await page.getByRole('button',{name:'Construct perpendicular'}).click();
 await page.getByLabel('Chosen signed offset (mm)').fill(offsetVal);
 await page.getByRole('button',{name:'Place along bisector'}).click();
 await page.getByRole('button',{name:'Draw through point'}).click();
 await page.getByRole('button',{name:'Measure distances'}).click();
 await page.getByRole('button',{name:'Check construction'}).click();
 await page.getByLabel('Observation and conclusion').fill('Valid two-point circle pivot construction');
 await page.getByRole('button',{name:'Save observation'}).click();
 await expect(page.getByText('Observation saved in Notebook.')).toBeVisible();
 await page.goto('/#/notebook');
 await page.getByText('View record details').first().click();
 await expect(page.locator('figure.notebook-diagram svg[aria-label*="recorded planar geometry"]').first()).toBeVisible();
});
