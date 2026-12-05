// Deliberately outside the baseline testMatch. Coordinator must supply an authorized candidate-only build/config.
import {test,expect} from '@playwright/test';
test('candidate exact cursor, pose capture and stale dimension invalidation',async({page})=>{
 await page.goto('/Theory-of-machines/#/lab/M04/experiment');
 const lab=page.getByRole('region',{name:'Explore the mechanism'});
 await expect(lab).toBeVisible();
 await lab.getByRole('button',{name:'Calculate',exact:true}).click();
 await expect(lab.getByRole('button',{name:'Record this position'})).toBeEnabled({timeout:20000});
 await lab.getByLabel('Crank angle (°)',{exact:true}).fill('90');
 await expect(lab.getByRole('button',{name:'Record this position'})).toBeDisabled();
 await lab.getByRole('button',{name:'Select exact angle'}).click();
 await lab.getByRole('button',{name:'Record this position'}).click();
 await expect(lab.getByText('Recorded positions (this session)')).toBeVisible();
 await lab.getByLabel('Crank length (mm)',{exact:true}).fill('0');
 await expect(lab.getByRole('button',{name:'Record this position'})).toBeDisabled();
});
test('candidate assessment reveals only on explicit request',async({page})=>{
 await page.goto('/Theory-of-machines/#/lab/M04/assessment');
 await expect(page.getByRole('button',{name:'Show solution (assisted)'})).toBeVisible();
 await expect(page.getByText('This is a study comparison, not an independently scored attempt.')).toHaveCount(0);
 await page.getByRole('button',{name:'Show solution (assisted)'}).click();
 await expect(page.getByText('This is a study comparison, not an independently scored attempt.')).toBeVisible();
});
