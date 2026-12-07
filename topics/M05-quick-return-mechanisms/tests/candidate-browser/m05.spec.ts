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
 await page.getByRole('button',{name:'Second arrangement',exact:true}).click();
 await page.getByRole('textbox',{name:'What will the slot do during one driver revolution?'}).fill('It completes one full turn.');
 await page.getByRole('button',{name:'Record prediction'}).click();
 for(const angle of ['0°','90°','180°','270°','360°']){await page.getByRole('button',{name:angle,exact:true}).click();await page.getByRole('button',{name:'Capture paused position'}).click();}
 await expect(page.getByText('5 positions captured for this stage.')).toBeVisible();
 await page.getByRole('button',{name:'Explore',exact:true}).click();
 await page.getByRole('button',{name:'Crank and slotted lever',exact:true}).click();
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

test('P2-R invalid angle hides current geometry and export; exact recovery and dimension layers',async({page})=>{
 await page.goto('/#/lab/M05/experiment');await page.getByRole('button',{name:'Explore',exact:true}).click();
 const exportButton=page.getByRole('button',{name:'Download run JSON'}),angle=page.getByRole('textbox',{name:'Exact driver angle'});
 await expect(exportButton).toBeEnabled();
 await expect(page.locator('.m05-stage [data-dimension]')).toHaveCount(5);
 await angle.fill('361');await expect(exportButton).toBeDisabled();await expect(page.locator('.m05-stage')).toHaveCount(0);await expect(page.locator('.m05-plot')).toHaveCount(0);
 await angle.press('Enter');await expect(exportButton).toBeDisabled();
 await angle.fill('360');await angle.press('Enter');await expect(exportButton).toBeEnabled();
 await expect(page.locator('.m05-stage')).toContainText('360.00°');
 await page.getByRole('checkbox',{name:'Dimensions'}).uncheck();await expect(page.locator('.m05-stage [data-dimension]')).toHaveCount(0);
 await page.getByRole('button',{name:'Whitworth',exact:true}).click();await page.getByRole('button',{name:'Crank and slotted lever',exact:true}).click();await expect(exportButton).toBeEnabled();
 await expect(page.getByRole('heading',{name:'Mechanism parameters'})).toBeVisible();
});
test('P2-R assessment stays formative after reveal, retry, remount and notebook clear',async({page})=>{
 await page.goto('/#/lab/M05/assessment');
 await expect(page.getByText('independent mastery is not awarded')).toBeVisible();
 await page.getByRole('button',{name:'Show next hint'}).click();await page.getByRole('button',{name:'Reveal solution'}).click();
 await page.getByRole('button',{name:'Retry'}).click();
 await page.getByRole('button',{name:'Question 2'}).click();await page.getByRole('button',{name:'Question 1'}).click();
 await page.reload();await expect(page.getByText('independent mastery is not awarded')).toBeVisible();
 // P2-R is fail closed, independent of the presence or absence of notebook storage.
 await page.evaluate(()=>new Promise<void>((resolve,reject)=>{const r=indexedDB.deleteDatabase('tomm-review-notebook-v1');r.onsuccess=()=>resolve();r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Notebook database blocked'));}));
 await page.reload();await expect(page.getByText('independent mastery is not awarded')).toBeVisible();
});
test('P2-R storage failure never announces a saved observation',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window.indexedDB,'open',{value:()=>{throw Error('Notebook storage blocked');}});});
 await page.goto('/#/lab/M05/experiment');await page.getByRole('button',{name:'Explore',exact:true}).click();
 await page.getByRole('textbox',{name:'Your observation'}).fill('Paused observation');
 await page.getByRole('button',{name:'Save observation'}).click();
 await expect(page.getByText('Notebook storage blocked')).toBeVisible();await expect(page.getByText('Observation saved in the notebook.')).toHaveCount(0);
});

test('P2-R A003 retains the other design when a submitted dimension is edited',async({page})=>{
 await page.goto('/#/lab/M05/experiment');await page.getByRole('button',{name:'Investigation 3',exact:true}).click();
 await page.getByRole('textbox',{name:'Which way must you change r to achieve the target?'}).fill('Decrease r.');await page.getByRole('button',{name:'Record prediction'}).click();
 const r=page.getByRole('textbox',{name:'Exact Crank radius r'});await r.fill('100');await r.press('Enter');
 for(const label of ['Minimum ram position','Maximum ram position']){await page.getByRole('button',{name:label}).click();await page.getByRole('button',{name:'Capture paused position'}).click();}
 await page.getByRole('button',{name:'Whitworth design',exact:true}).click();await page.getByRole('textbox',{name:'Which way must you change d to achieve the target?'}).fill('Decrease d.');await page.getByRole('button',{name:'Record prediction'}).click();
 const d=page.getByRole('textbox',{name:'Exact Pivot separation d'});await d.fill('40');await d.press('Enter');
 for(const label of ['Minimum ram position','Maximum ram position']){await page.getByRole('button',{name:label}).click();await page.getByRole('button',{name:'Capture paused position'}).click();}
 await page.getByText('Recorded investigations and comparison',{exact:true}).click();
 const rocking=page.getByRole('row').filter({hasText:'Rocking design'}),wh=page.getByRole('row').filter({hasText:'Whitworth design'});
 await expect(rocking).toContainText('180.00');await expect(wh).toContainText('100.00');
 await rocking.getByRole('button',{name:'Compare recorded case'}).click();await expect(page.getByText('reference case at the same absolute driver angle')).toBeVisible();
 await d.fill('41');await d.press('Enter');await expect(rocking).toContainText('180.00');await expect(wh).not.toContainText('100.00');
});
test('P2-R P009 two typed designs, notebook formative-only, and stale edit',async({page})=>{
 await page.goto('/#/lab/M05/assessment');await page.getByRole('button',{name:'Question 3'}).click();await page.getByRole('button',{name:'Open design experiment'}).click();
 await page.getByRole('textbox',{name:'Crank radius r (mm)'}).fill('149.638');await page.getByRole('button',{name:'Commit design'}).click();await page.getByRole('button',{name:'Capture paused position'}).click();
 await page.getByRole('button',{name:'Whitworth',exact:true}).click();await page.getByRole('textbox',{name:'Pivot separation d (mm)'}).fill('74.819');await page.getByRole('button',{name:'Commit design'}).click();await page.getByRole('button',{name:'Capture paused position'}).click();
 await page.getByRole('link',{name:'Return to design question'}).click();
 await page.getByRole('textbox',{name:'Rocking stroke from your design (mm)'}).fill('187.05');await page.getByRole('textbox',{name:'Whitworth stroke from your design (mm)'}).fill('160');
 await page.getByRole('combobox',{name:'Why can the strokes differ even at equal time ratio?'}).selectOption('Rocking: 2Lr/d; Whitworth: 2L');
 await page.getByRole('button',{name:'Check response'}).click();await expect(page.getByText('Independent credit is unavailable; this is formative practice.',{exact:false})).toBeVisible();await expect(page.getByText('Response saved in the notebook.')).toBeVisible();
 await page.getByRole('button',{name:'Open design experiment'}).click();await page.getByRole('textbox',{name:'Pivot separation d (mm)'}).fill('75.5');await page.getByRole('button',{name:'Commit design'}).click();await page.getByRole('link',{name:'Return to design question'}).click();
 await page.getByRole('button',{name:'Check response'}).click();await expect(page.getByText('Return to a valid paused design before checking.')).toBeVisible();
 await page.goto('/#/notebook');await expect(page.getByText('Validated assessment responses: 0 correct.',{exact:false})).toBeVisible();
});
