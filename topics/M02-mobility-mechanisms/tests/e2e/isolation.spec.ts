import {test,expect} from '@playwright/test';
test('M02 draft remains excluded from the baseline registry',async({page})=>{
 await page.goto('/#/lab/M02/experiment');
 await expect(page.getByText('Coming soon',{exact:false}).first()).toBeVisible();
 await expect(page.getByRole('heading',{name:'Investigate mechanism mobility'})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Submit prediction'})).toHaveCount(0);
});
