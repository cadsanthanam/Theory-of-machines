import {test,expect} from '@playwright/test';
// P0 keeps M05 out of both currently authorized builds.
test('M05 remains a catalogue placeholder on every section',async({page})=>{
 for(const section of ['intro','concepts','experiment','solve','assessment','summary']){
  await page.goto('/#/lab/M05/'+section);
  await expect(page.getByTestId('topic-status')).toHaveText('Coming soon');
  await expect(page.getByTestId('topic-placeholder')).toBeVisible();
  await expect(page.locator('.m05')).toHaveCount(0);
  await expect(page.locator('img[src*="csl-c5"],img[src*="whitworth-w5"]')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Check response'})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Capture paused position'})).toHaveCount(0);
 }
});
