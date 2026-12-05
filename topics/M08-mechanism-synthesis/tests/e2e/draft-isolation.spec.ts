import {test,expect} from '@playwright/test';
for(const section of ['intro','concepts','experiment','solve','assessment','summary']){
 test('M08 stays excluded from the authorized build: '+section,async({page})=>{
  await page.goto('/#/lab/M08/'+section);
  await expect(page.getByTestId('topic-status')).toHaveText('Coming soon');
  await expect(page.getByTestId('topic-placeholder')).toBeVisible();
  await expect(page.locator('[data-topic="M08"]')).toHaveCount(0);
 });
}
