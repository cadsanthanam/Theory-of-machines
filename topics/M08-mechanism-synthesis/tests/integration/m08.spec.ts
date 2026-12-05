// Not discovered by the baseline runner. Coordinator must authorize a draft M08 integration build
// and include this path in a separate integration test configuration. Do not bypass existing guards.
import {test,expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const go=async(page:Page,section:string)=>{await page.goto('/#/lab/M08/'+section);await expect(page.locator('[data-topic="M08"]')).toBeVisible();};
async function drawTwo(page:Page,scope=page.locator('.m08-workbench').first(),offset='40'){
 await scope.getByRole('button',{name:'Draw chord',exact:true}).click();
 await scope.getByRole('button',{name:'Construct midpoint',exact:true}).click();
 await scope.getByRole('button',{name:'Construct perpendicular',exact:true}).click();
 await scope.getByLabel('Chosen signed offset (mm)').fill(offset);
 await scope.getByRole('button',{name:'Place along bisector',exact:true}).click();
 await scope.getByRole('button',{name:'Draw through point',exact:true}).click();
 await scope.getByRole('button',{name:'Measure distances',exact:true}).click();
 await scope.getByRole('button',{name:'Check construction',exact:true}).click();
 await expect(scope.getByRole('status').filter({hasText:'The construction satisfies'})).toBeVisible();
}
for(const section of ['intro','concepts','experiment','solve','assessment','summary'])test('native '+section,async({page})=>{await go(page,section);});
test('static exact construction, undo, redo, no model answer before reveal',async({page})=>{await go(page,'experiment');await page.getByRole('button',{name:'Explore',exact:true}).click();await expect(page.getByText('Calculated centre (mm)')).toHaveCount(0);await drawTwo(page);await page.getByRole('button',{name:'Undo drawing'}).click();await expect(page.getByRole('table',{name:'Your measured distances (mm)'})).toHaveCount(0);await page.getByRole('button',{name:'Redo drawing'}).click();await expect(page.getByRole('table',{name:'Your measured distances (mm)'})).toHaveCount(0);await page.getByRole('button',{name:'Measure distances',exact:true}).click();await expect(page.getByRole('table',{name:'Your measured distances (mm)'})).toBeVisible();await page.getByRole('button',{name:'Reveal calculated result'}).click();await expect(page.getByText('Calculated centre (mm)')).toBeVisible();await page.getByLabel('X2 x (mm)').fill('');await expect(page.getByText('Calculated centre (mm)')).toHaveCount(0);await expect(page.getByRole('button',{name:'Check construction'})).toBeDisabled();});
test('P010 role masking for both variants, no hidden solved image',async({page})=>{await go(page,'assessment');await page.getByLabel('Question',{exact:true}).selectOption('1');await expect(page.locator('img[src*="P010a-two-givens"]')).toBeVisible();await expect(page.locator('img[src*="P010a-two-answer"]')).toHaveCount(0);await expect(page.locator('img[src*="P010b"]')).toHaveCount(0);await page.getByRole('button',{name:'Next hint'}).click();await expect(page.locator('img[src*="P010a-two-answer"]')).toHaveCount(0);await page.getByRole('button',{name:'Reveal solution (practice)'}).click();await expect(page.locator('img[src*="P010a-two-answer"]')).toBeVisible();await page.getByLabel('Question version').selectOption('reserve');await expect(page.locator('img[src*="P010b-two-givens"]')).toBeVisible();await expect(page.locator('img[src*="P010a"]')).toHaveCount(0);await expect(page.locator('img[src*="P010b-two-answer"]')).toHaveCount(0);});
test('P009 check and save a formative attempt, never claim independent mastery',async({page})=>{await go(page,'assessment');await page.getByLabel('Tray pickup and delivery poses').selectOption('Motion');await page.getByLabel('Brake-lever angle relationship').selectOption('Function');await page.getByLabel('Pen tip along an ellipse').selectOption('Path');await page.getByLabel('Do two positions determine a unique pivot? Choose the reason.').selectOption({label:'No — all points on the perpendicular bisector are possible centres'});await page.getByRole('button',{name:'Check response'}).click();await expect(page.getByRole('status').filter({hasText:'Saved in Notebook'})).toBeVisible();await expect(page.getByText('independent mastery credit is not awarded',{exact:false})).toBeVisible();});
test('conditional guide has paper study but no simulation or credit',async({page})=>{await go(page,'experiment');await page.getByLabel('Investigation').selectOption('2');await expect(page.getByText('Supplementary paper-based study.',{exact:false})).toBeVisible();await expect(page.locator('.m08-workbench')).toHaveCount(0);await expect(page.getByRole('button',{name:'Save investigation'})).toHaveCount(0);});
test('keyboard and responsive accessibility scan',async({page})=>{await page.setViewportSize({width:390,height:844});await go(page,'experiment');await page.getByRole('button',{name:'Explore',exact:true}).focus();await page.keyboard.press('Enter');await expect(page.getByRole('button',{name:'Draw chord'})).toBeVisible();await drawTwo(page);const results=await new AxeBuilder({page}).include('.m08-lab').analyze();expect(results.violations).toEqual([]);await expect(page.locator('.m08-lab')).toBeVisible();});

test('preserve the selected attempt in memory while leaving assessment; keep other variant masked',async({page})=>{await go(page,'assessment');await page.getByLabel('Tray pickup and delivery poses').selectOption('Motion');await page.getByRole('link',{name:'Experiment',exact:true}).click();await page.getByRole('link',{name:'Assessment',exact:true}).click();await expect(page.getByLabel('Tray pickup and delivery poses')).toHaveValue('Motion');await page.getByLabel('Question version').selectOption('reserve');await expect(page.getByLabel('Steering angle relationship')).toHaveValue('');await page.getByLabel('Question version').selectOption('primary');await expect(page.getByLabel('Tray pickup and delivery poses')).toHaveValue('Motion');});

test('measurement required and invalidated by changing parent; no initial evidence export',async({page})=>{
 await go(page,'experiment');await page.getByRole('button',{name:'Explore',exact:true}).click();
 const w=page.locator('.m08-workbench');await expect(page.getByRole('button',{name:'Download point CSV'})).toHaveCount(0);
 await w.getByRole('button',{name:'Draw chord',exact:true}).click();await w.getByRole('button',{name:'Construct midpoint',exact:true}).click();await w.getByRole('button',{name:'Construct perpendicular',exact:true}).click();await w.getByLabel('Chosen signed offset (mm)').fill('40');await w.getByRole('button',{name:'Place along bisector'}).click();await w.getByRole('button',{name:'Draw through point'}).click();
 await w.getByRole('button',{name:'Check construction'}).click();await expect(w.getByRole('status').filter({hasText:'Measure the current circle'})).toBeVisible();
 await w.getByRole('button',{name:'Measure distances'}).click();await w.getByRole('button',{name:'Check construction'}).click();await expect(page.getByRole('button',{name:'Download point CSV'})).toBeVisible();
 await w.getByRole('button',{name:'Construct midpoint',exact:true}).click();await expect(page.getByRole('button',{name:'Download point CSV'})).toHaveCount(0);
});
test('exact input link restores selected model and givens, never solved overlay',async({page})=>{
 await go(page,'experiment');await page.getByRole('button',{name:'Explore',exact:true}).click();await page.getByRole('button',{name:'Copy exact case link'}).click();
 const link=await page.getByLabel('Exact input-only case link').inputValue();await page.goto(link);
 await expect(page.getByLabel('X2 x (mm)')).toHaveValue('60');await expect(page.getByText('Calculated centre (mm)')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Download observation JSON'})).toHaveCount(0);
});
test('checked static record can be printed and downloaded only after measured construction and observation',async({page})=>{
 await go(page,'experiment');await page.getByRole('button',{name:'Explore',exact:true}).click();await drawTwo(page);await page.getByLabel('Observation and conclusion').fill('Both points are on the circle.');
 await expect(page.getByRole('region',{name:'Checked construction record'})).toBeVisible();
 const dl=page.waitForEvent('download');await page.getByRole('button',{name:'Download point CSV'}).click();expect((await dl).suggestedFilename()).toBe('m08-static-points.csv');
 await page.emulateMedia({media:'print'});await expect(page.getByText('this print is not physically calibrated',{exact:false})).toBeVisible();await page.emulateMedia({media:'screen'});
});
test('zoom and pan controls do not reveal model answer or change input',async({page})=>{
 await go(page,'experiment');await page.getByRole('button',{name:'Explore',exact:true}).click();
 const w=page.locator('.m08-workbench');await w.getByRole('button',{name:'Lock drawing scale'}).click();for(let i=0;i<4;i++)await w.getByRole('button',{name:'Zoom in'}).click();
 await w.getByRole('button',{name:'Pan right'}).click();await w.getByRole('button',{name:'Fit',exact:true}).click();await expect(w.getByLabel('X2 x (mm)')).toHaveValue('60');await expect(w.getByText('Calculated centre (mm)')).toHaveCount(0);
});
