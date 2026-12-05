// Coordinator-only candidate suite: intentionally outside current Playwright testMatch.
// Requires separately authorized isolated review registry/build. Do not skip a mandatory test.
import {test,expect} from '@playwright/test';
test('M02 neutral prediction and static diagnostic admission',async({page})=>{
 await page.goto('/#/lab/M02/experiment');
 await expect(page.getByRole('heading',{name:'Investigate mechanism mobility'})).toBeVisible();
 await page.getByLabel('Investigation',{exact:true}).selectOption('M02-A004');
 await expect(page.getByRole('heading',{name:'Guide arrangement A'})).toBeVisible();
 await expect(page.getByText('Nominal count is negative',{exact:false})).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'Mobility ledger'})).toHaveCount(0);
 await page.getByLabel('Predict signed nominal mobility').fill('-1');
 await page.getByLabel('Can finite movement occur?').selectOption('yes');
 await page.getByRole('button',{name:'Submit prediction'}).click();
 await expect(page.getByRole('heading',{name:'Mobility ledger'})).toBeVisible();
 await expect(page.getByText('Nominal count is negative',{exact:false})).toBeVisible();
 page.once('dialog',d=>d.accept());
 await page.getByLabel('Arrangement',{exact:true}).selectOption('M02-F15');
 await expect(page.getByRole('heading',{name:'Guide arrangement B'})).toBeVisible();
 await expect(page.getByText('No assembly: the specified guides require incompatible offsets.')).toHaveCount(0);
 await page.getByLabel('Can both required offsets be satisfied?').selectOption('conflict');
 await page.getByRole('button',{name:'Submit prediction'}).click();
 await expect(page.getByText('Diagnostic inventory — not a valid assembly result')).toBeVisible();
 await expect(page.getByRole('button',{name:'Export count CSV'})).toHaveCount(0);
});
test('M02 protected study and retry do not grant independent credit',async({page})=>{
 await page.goto('/#/lab/M02/assessment');
 await expect(page.getByRole('button',{name:'Question 1',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Solution',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Hint',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Solution',exact:true})).toHaveCount(0);
 page.once('dialog',d=>d.dismiss());
 await page.getByRole('button',{name:'Reveal solution'}).click();
 await expect(page.getByRole('heading',{name:'Solution',exact:true})).toHaveCount(0);
 page.once('dialog',d=>d.accept());
 await page.getByRole('button',{name:'Reveal solution'}).click();
 await expect(page.getByRole('heading',{name:'Solution',exact:true})).toBeVisible();
 await expect(page.getByText('Independent completion is not recorded in this study version.',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Reserve 1',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Solution',exact:true})).toHaveCount(0);
});
test('M02 six sections and narrow keyboard-accessible diagram controls',async({page})=>{
 await page.setViewportSize({width:320,height:640});
 for(const section of ['intro','concepts','experiment','solve','assessment','summary']){
  await page.goto('/#/lab/M02/'+section);
  await expect(page.locator('.m02-lab')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.goto('/#/lab/M02/experiment');
 await page.getByRole('button',{name:'Connection view'}).focus();
 await page.keyboard.press('Enter');
 await expect(page.getByRole('button',{name:'Connection view'})).toHaveAttribute('aria-pressed','true');
});
