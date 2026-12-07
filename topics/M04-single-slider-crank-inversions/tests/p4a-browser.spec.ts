import {expect,test} from '@playwright/test';

const blockedMsg='Learning history could not be saved. The protected material remains closed.';

test('M04 protected reveals fail closed when learning history storage errors',async({page})=>{
 await page.addInitScript(()=>{
  const open=IDBFactory.prototype.open;
  IDBFactory.prototype.open=function(name:string,version?:number){
   if(name==='tomm-local-learning-history-v1')throw new DOMException('Blocked storage','InvalidStateError');
   return version===undefined?open.call(this,name):open.call(this,name,version);
  };
 });
 await page.goto('/#/lab/M04/solve');
 await page.getByRole('button',{name:/Show worked solution|Show solution/i}).first().click();
 await expect(page.getByRole('alert').filter({hasText:blockedMsg}).first()).toBeVisible();
 await expect(page.locator('.m04-reveal')).toHaveCount(0);
});

test('M04 experiment saves paused position into ReviewNotebook and renders planar diagram SVG',async({page})=>{
 await page.goto('/#/lab/M04/experiment');
 await page.getByRole('button',{name:'Open free exploration'}).click();
 const saveBtn=page.getByRole('button',{name:'Save to notebook'});
 await expect(saveBtn).toBeEnabled();
 await saveBtn.click();
 await expect(page.getByText('Paused position saved to the notebook.')).toBeVisible();
 await page.goto('/#/notebook');
 await page.getByText('View record details').first().click();
 await expect(page.locator('figure.notebook-diagram svg[aria-label*="recorded planar geometry"]').first()).toBeVisible();
});
