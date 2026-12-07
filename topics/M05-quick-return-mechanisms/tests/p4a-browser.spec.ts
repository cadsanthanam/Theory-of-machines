import {expect,test} from '@playwright/test';

const blockedMsg='Learning history could not be saved. The protected material remains closed.';

test('M05 protected reveals fail closed when learning history storage errors',async({page})=>{
 await page.addInitScript(()=>{
  const open=IDBFactory.prototype.open;
  IDBFactory.prototype.open=function(name:string,version?:number){
   if(name==='tomm-local-learning-history-v1')throw new DOMException('Blocked storage','InvalidStateError');
   return version===undefined?open.call(this,name):open.call(this,name,version);
  };
 });
 await page.goto('/#/lab/M05/concepts');
 await page.getByLabel('Your prediction').fill('Cutting takes longer than return stroke');
 await page.getByRole('button',{name:'Check prediction'}).click();
 await expect(page.getByRole('alert').filter({hasText:blockedMsg}).first()).toBeVisible();
});

test('M05 explore observation saves into ReviewNotebook and renders planar diagram SVG',async({page})=>{
 await page.goto('/#/lab/M05/experiment');
 await page.getByRole('button',{name:'Explore'}).click();
 await page.getByLabel('Your observation').fill('Crank and slotted lever pose captured at start');
 const saveBtn=page.getByRole('button',{name:'Save observation'});
 await expect(saveBtn).toBeEnabled();
 await saveBtn.click();
 await expect(page.getByText('Observation saved in the notebook.')).toBeVisible();
 await page.goto('/#/notebook');
 await page.getByText('View record details').first().click();
 await expect(page.locator('figure.notebook-diagram svg[aria-label*="recorded planar geometry"]').first()).toBeVisible();
});
