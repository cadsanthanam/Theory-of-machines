import {test,expect} from '@playwright/test';
test('draft M04 remains excluded from the baseline build',async({page})=>{
 await page.goto('/Theory-of-machines/#/lab/M04/experiment');
 await expect(page.getByTestId('topic-placeholder')).toBeVisible();
 await expect(page.getByRole('region',{name:'Explore the mechanism'})).toHaveCount(0);
});
