import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
test('M01 comparison requires three explicitly captured non-home poses',async({page})=>{
 await page.goto('/Theory-of-machines/#/lab/M01/experiment');
 if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();return;}
 await page.getByLabel('Choose an activity').selectOption('1');
 await page.getByLabel('Your prediction').selectOption('Cylindrical');
 await page.getByRole('button',{name:'Record prediction'}).click();
 await page.getByLabel('What did you observe? Explain why.').fill('Rotation and axial travel are independent only in the cylindrical pair.');
 const capture=page.getByRole('button',{name:'Capture comparison pose'});
 await expect(capture).toBeDisabled();
 const set=async(label:string,value:string)=>{const input=page.getByLabel(label);await input.fill(value);await input.press('Enter');};
 await set('Exact rotation about z','45');await expect(capture).toBeEnabled();await capture.click();
 await page.getByLabel('Joint type').selectOption('P');await expect(capture).toBeDisabled();
 await set('Exact axial travel','10');await expect(capture).toBeEnabled();await capture.click();
 await page.getByLabel('Joint type').selectOption('C');await set('Exact rotation about z','45');await expect(capture).toBeDisabled();
 await set('Exact axial travel','10');await expect(capture).toBeEnabled();await capture.click();
 await expect(page.getByRole('button',{name:'Save observation'})).toBeEnabled();
 await page.getByRole('button',{name:'Save observation'}).click();
 await expect(page.getByText('Observation saved in your notebook.')).toBeVisible();
 await page.getByRole('link',{name:'Open notebook',exact:true}).click();
 await page.getByText('View record details',{exact:true}).click();
 await expect(page.getByRole('img',{name:/recorded orientation/})).toHaveCount(3);
});
