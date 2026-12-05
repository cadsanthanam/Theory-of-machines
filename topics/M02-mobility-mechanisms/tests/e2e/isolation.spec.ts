import {test,expect} from '@playwright/test';
test('M02 draft remains excluded from the baseline registry',async({page})=>{
 const requested:string[]=[];page.on('request',r=>requested.push(r.url()));
 for(const section of ['intro','concepts','experiment','solve','assessment','summary']){
 await page.goto('/#/lab/M02/'+section);
 await expect(page.getByTestId('topic-placeholder')).toBeVisible();
 await expect(page.locator('.m02-lab')).toHaveCount(0);
 await expect(page.getByText('Coming soon',{exact:false}).first()).toBeVisible();
 await expect(page.getByRole('heading',{name:'Investigate mechanism mobility'})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Submit prediction'})).toHaveCount(0);
 }
 expect(requested.filter(u=>/m02-(?:f|t)\d+.*\.svg/i.test(u))).toEqual([]);
});
