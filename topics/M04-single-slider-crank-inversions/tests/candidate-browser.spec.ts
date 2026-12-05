// Deliberately outside the baseline testMatch. Coordinator must supply an authorized candidate-only build/config.
import {test,expect} from '@playwright/test';
test('candidate exact cursor, pose capture and stale dimension invalidation',async({page})=>{
 await page.goto('/Theory-of-machines/#/lab/M04/experiment');
 await page.getByRole('button',{name:'Open free exploration'}).click();
 const lab=page.getByRole('region',{name:'Explore the mechanism'});
 await expect(lab).toBeVisible();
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

test('guided prediction gate and four matched-frame observations',async({page})=>{
 await page.goto('/Theory-of-machines/#/lab/M04/experiment');
 const guided=page.getByRole('article',{name:'Which link is held?'});
 await expect(guided.getByRole('button',{name:'Record this position'})).toHaveCount(0);
 await expect(page.getByRole('region',{name:'Explore the mechanism'})).toHaveCount(0);
 await guided.getByLabel('Your prediction').fill('The fixed link changes the reference frame.');
 await guided.getByRole('button',{name:'Check prediction'}).click();
 await guided.getByRole('button',{name:'Start at the initial position'}).click();
 for(let i=0;i<4;i++){
  if(i>0)await guided.getByRole('button',{name:'Select required configuration'}).click();
  const capture=guided.getByRole('button',{name:'Record this position'});
  await expect(capture).toBeEnabled({timeout:20000});await capture.click();
 }
 await expect(guided.getByText('Compare recorded positions (4 of 4)')).toBeVisible();
 await expect(guided.getByRole('button',{name:'Check explanation'})).toBeDisabled();
 await guided.getByRole('button',{name:'Undo last observation'}).click();
 await expect(guided.getByText('Compare recorded positions (3 of 4)')).toBeVisible();
 await expect(guided.getByRole('button',{name:'Check explanation'})).toHaveCount(0);
});
test('assessment response is formative and persists across question navigation',async({page})=>{
 await page.goto('/Theory-of-machines/#/lab/M04/assessment');
 await page.getByRole('button',{name:'Question 2',exact:true}).click();
 await page.getByLabel('Position at 0° (mm)',{exact:true}).fill('-120');
 await page.getByLabel('Position at 180° (mm)',{exact:true}).fill('-240');
 await page.getByLabel('Stroke (mm)',{exact:true}).fill('120');
 await page.getByLabel('0° classification',{exact:true}).selectOption('Regular dead centre');
 await page.getByLabel('180° classification',{exact:true}).selectOption('Regular dead centre');
 await page.getByRole('button',{name:'Check response'}).click();
 await expect(page.getByText('Correct response (formative).',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Question 1',exact:true}).click();
 await page.getByRole('button',{name:'Question 2',exact:true}).click();
 await expect(page.getByLabel('Position at 0° (mm)',{exact:true})).toHaveValue('-120');
 await page.getByRole('button',{name:'Explore exact case (assisted)'}).click();
 await expect(page.getByRole('region',{name:'Explore the mechanism'})).toBeVisible();
 await expect(page.getByText('These study checks do not award independent mastery credit.',{exact:false})).toBeVisible();
});
test('paused export is disabled on dirty edits and grid download is explicit',async({page})=>{
 await page.goto('/Theory-of-machines/#/lab/M04/experiment');
 await page.getByRole('button',{name:'Open free exploration'}).click();
 const lab=page.getByRole('region',{name:'Explore the mechanism'});
 const exportButton=lab.getByRole('button',{name:'Download full grid CSV'});
 await expect(exportButton).toBeEnabled({timeout:20000});
 const download=page.waitForEvent('download');await exportButton.click();expect((await download).suggestedFilename()).toBe('m04-position.csv');
 await lab.getByLabel('Crank angle (°)',{exact:true}).fill('90');await expect(exportButton).toBeDisabled();
});
