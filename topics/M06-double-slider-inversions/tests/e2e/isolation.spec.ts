import {test,expect} from '@playwright/test';
// Existing P0 build modes intentionally exclude M06. This is an actual guard regression,
// not a claim of M06 interactive browser coverage. Coordinator must retain it in ordinary builds.
for(const section of ['intro','concepts','experiment','solve','assessment','summary'])test('M06 draft is isolated: '+section,async({page})=>{await page.goto('/#/lab/M06/'+section);await expect(page.getByRole('heading',{name:'Double-slider inversions',exact:true})).toBeVisible();await expect(page.getByTestId('topic-placeholder')).toBeVisible();await expect(page.getByTestId('topic-status')).toHaveText('Coming soon');await expect(page.getByRole('button',{name:'Play',exact:true})).toHaveCount(0);});
