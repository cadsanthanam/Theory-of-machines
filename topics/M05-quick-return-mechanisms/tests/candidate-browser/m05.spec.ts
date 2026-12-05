// Candidate-only suite: coordinator must authorize M05 test preview and include this path.
// Deliberately outside the current global e2e match; not skipped/pass-counted in M01 qualification.
import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('six routes, guided predictions, captures, invalid masking and keyboard controls',async({page})=>{
 await page.goto('/#/lab/M05/intro');await expect(page.getByText('Why should a cutting tool return quickly?')).toBeVisible();
 await page.goto('/#/lab/M05/concepts');await expect(page.getByText('Your prediction')).toBeVisible();
 await page.goto('/#/lab/M05/experiment');await expect(page.getByText('Record a prediction to unlock')).toBeVisible();
 await expect(page.getByRole('button',{name:'Capture paused position'})).toHaveCount(0);
 await page.getByRole('textbox',{name:'Will the slot rock or turn continuously? Why?'}).fill('It rocks between limits.');
 await page.getByRole('button',{name:'Record prediction'}).click();
 await page.getByRole('button',{name:'Minimum ram position'}).click();await page.getByRole('button',{name:'Capture paused position'}).click();
 await page.getByRole('button',{name:'Maximum ram position'}).click();await page.getByRole('button',{name:'Capture paused position'}).click();
 await expect(page.getByText('2 positions captured for this stage.')).toBeVisible();
 await page.getByRole('button',{name:'Explore',exact:true}).click();
 const exact=page.getByRole('textbox',{name:'Exact Crank radius r'});await exact.fill('300');await exact.press('Enter');
 await expect(page.getByText('The crank pin meets the slot pivot')).toBeVisible();await expect(page.getByRole('button',{name:'Download run JSON'})).toBeDisabled();
 await exact.fill('120');await exact.press('Enter');await expect(page.getByRole('button',{name:'Download run JSON'})).toBeEnabled();
 await page.getByRole('slider',{name:'Driver angle slider'}).focus();await page.keyboard.press('ArrowRight');
 await page.getByRole('button',{name:'Set comparison reference'}).click();
 await page.getByRole('button',{name:'Whitworth',exact:true}).click();
 await expect(page.getByText('reference case at the same absolute driver angle')).toBeVisible();
 await page.goto('/#/lab/M05/solve');await expect(page.getByRole('button',{name:'Show first step'})).toBeVisible();
 await page.goto('/#/lab/M05/assessment');await expect(page.getByRole('button',{name:'Check response'})).toBeVisible();
 await page.getByRole('button',{name:'Question 3'}).click();await expect(page.locator('img[src*="csl-c5"]')).toHaveCount(0);await expect(page.locator('img[src*="whitworth-w5"]')).toHaveCount(0);
 await page.getByRole('button',{name:'Reveal solution'}).click();await expect(page.locator('.m05-figure img').first()).toBeVisible();
 await page.goto('/#/lab/M05/summary');await expect(page.getByRole('button',{name:'Print formula sheet'})).toBeVisible();
});
test('mobile overflow, keyboard focus, accessible name and contrast scan',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/#/lab/M05/experiment');await page.getByRole('button',{name:'Explore',exact:true}).click();
 await expect(page.getByRole('button',{name:'Download run JSON'})).toBeEnabled();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.keyboard.press('Tab');expect(await page.evaluate(()=>document.activeElement!==document.body)).toBe(true);
 const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(results.violations).toEqual([]);
 await page.screenshot({path:testInfo.outputPath('m05-mobile.png'),fullPage:true});
});
