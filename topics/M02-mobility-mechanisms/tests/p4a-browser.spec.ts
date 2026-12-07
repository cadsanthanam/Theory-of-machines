import {expect,test} from '@playwright/test';

const blockedMsg='Learning history could not be saved. The protected material remains closed.';

test('M02 protected reveals fail closed when learning history storage errors',async({page})=>{
 await page.addInitScript(()=>{
  const open=IDBFactory.prototype.open;
  IDBFactory.prototype.open=function(name:string,version?:number){
   if(name==='tomm-local-learning-history-v1')throw new DOMException('Blocked storage','InvalidStateError');
   return version===undefined?open.call(this,name):open.call(this,name,version);
  };
 });
 await page.goto('/#/lab/M02/solve');
 await page.getByRole('button',{name:'Hint'}).first().click();
 await expect(page.getByRole('alert').filter({hasText:blockedMsg}).first()).toBeVisible();
 await expect(page.getByRole('heading',{name:'Solution'})).toHaveCount(0);
});

test('M02 triangle explore observation saves into ReviewNotebook and renders planar diagram SVG',async({page})=>{
 await page.goto('/#/lab/M02/experiment');
 await page.getByRole('button',{name:'Explore'}).click();
 await page.getByLabel('Arrangement').selectOption('M02-F05');
 await expect(page.getByLabel('Physical explanation')).toBeVisible();
 await page.getByLabel('Observation',{exact:true}).fill('Three pinned bars form a rigid triangle frame');
 await page.getByLabel('Physical explanation').fill('Zero DOF by exact triangle geometry');
 await page.getByRole('button',{name:'Save observation'}).click();
 await expect(page.getByRole('heading',{name:/Mechanism observation/i})).toBeVisible();
 await page.goto('/#/notebook');
 await page.getByText('View record details').first().click();
 await expect(page.locator('figure.notebook-diagram svg[aria-label*="recorded planar geometry"]').first()).toBeVisible();
});
