// Coordinator-only integration suite: not discovered by the baseline browser allowlist.
// Run after an explicitly authorized M07 candidate evaluation route is enabled.
import { test, expect } from '@playwright/test';
test('assessment has neutral artwork and explicit solution reveal',async({page})=>{await page.goto('/#/lab/M07/assessment');await expect(page.getByTestId('lesson-content')).toBeVisible();await page.getByLabel('Question',{exact:true}).selectOption('1');await expect(page.getByAltText('Inverse-cell topology, schematic only.')).toBeVisible();await expect(page.getByText('65.454545',{exact:false})).toHaveCount(0);await page.getByRole('button',{name:'Show next hint'}).click();await expect(page.getByRole('button',{name:'Reveal solution'})).toBeEnabled();await page.getByRole('button',{name:'Reveal solution'}).click();await expect(page.getByText('65.454545',{exact:false})).toBeVisible();});
test('toggle alignment retains finite geometry and undefined ratio',async({page})=>{await page.goto('/#/lab/M07/experiment');await page.getByRole('button',{name:'Explore',exact:true}).click();await page.getByLabel('Mechanism',{exact:true}).selectOption('T');await page.getByRole('button',{name:/Alignment/}).click();await expect(page.getByText('The bars are straight. The ideal force ratio is not defined here.').first()).toBeVisible();});
test('steering straight and small viewport',async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('/#/lab/M07/experiment');await page.getByRole('button',{name:'Explore',exact:true}).click();await page.getByLabel('Mechanism',{exact:true}).selectOption('S');await page.getByRole('button',{name:/Straight ahead/}).click();await expect(page.getByText('Both wheels point straight ahead. There is no finite turning centre.').first()).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);});

test('Watt run, exact case and sampled error',async({page})=>{
 await page.goto('/#/lab/M07/experiment');await page.getByRole('button',{name:'Explore',exact:true}).click();
 await page.getByLabel('Mechanism',{exact:true}).selectOption('W');
 await expect(page.getByText('Sampled maximum',{exact:true})).toBeVisible();
 await page.getByLabel('Exact angle (degrees)').fill('10');await page.getByRole('button',{name:'Apply angle'}).click();
 await expect(page.getByText(/approximately straight/)).toBeVisible();
 await expect(page.getByText(/Signed path deviation/).first()).toBeVisible();
});
test('guided exact target and prediction precede capture',async({page})=>{
 await page.goto('/#/lab/M07/experiment');await expect(page.getByRole('button',{name:'Save observation'})).toHaveCount(0);
 await page.getByLabel('Your prediction').fill('The error changes with the motion window.');
 await page.getByRole('button',{name:'Record prediction'}).click();
 await page.getByRole('button',{name:'Load requested case'}).click();
 await page.getByLabel('What did you observe?').fill('At the central pose the point lies on the tangent.');
 await page.getByRole('button',{name:'Save observation'}).click();await expect(page.getByText('Observation saved.',{exact:true})).toBeVisible();
});
