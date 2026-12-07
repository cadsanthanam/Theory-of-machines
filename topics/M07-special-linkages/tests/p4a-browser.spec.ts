import {expect,test} from '@playwright/test';

const blockedMsg='Learning history could not be saved. The protected material remains closed.';

test('M07 protected reveals fail closed when learning history storage errors',async({page})=>{
 await page.addInitScript(()=>{
  const open=IDBFactory.prototype.open;
  IDBFactory.prototype.open=function(name:string,version?:number){
   if(name==='tomm-local-learning-history-v1')throw new DOMException('Blocked storage','InvalidStateError');
   return version===undefined?open.call(this,name):open.call(this,name,version);
  };
 });
 await page.goto('/#/lab/M07/solve');
 await page.getByRole('button',{name:'Show next hint'}).first().click();
 await expect(page.getByRole('alert').filter({hasText:blockedMsg}).first()).toBeVisible();
});

test('M07 guided observation saves into ReviewNotebook and renders planar diagram SVG',async({page})=>{
 await page.goto('/#/lab/M07/experiment');
 await page.getByLabel('Your prediction').fill('Watt linkage midpoint stays nearly straight');
 await page.getByRole('button',{name:'Record prediction'}).click();
 await page.getByRole('button',{name:'Load requested case'}).click();
 await page.getByLabel('What did you observe?').fill('Watt midpoint near straight line at 0 deg');
 const saveBtn=page.getByRole('button',{name:'Save observation'});
 await expect(saveBtn).toBeEnabled();
 await saveBtn.click();
 await expect(page.getByText(/Next observation \(2 of 4\)/)).toBeVisible();
 await page.goto('/#/notebook');
 await page.getByText('View record details').first().click();
 await expect(page.locator('figure.notebook-diagram svg[aria-label*="recorded planar geometry"]').first()).toBeVisible();
});
