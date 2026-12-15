import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const buildInfo=JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string;commit:string};
const mode=buildInfo.mode;
test('first topic lesson is isolated from production and functional in preview',async({page},info)=>{
 const base='/Theory-of-machines/#/lab/M01/';
 await page.goto(base+'intro');
 if(mode==='production'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();await expect(page.getByTestId('lesson-content')).toHaveCount(0);return;}
 await expect(page.getByRole('heading',{name:'Where motion comes from'})).toBeVisible();
 await page.getByRole('link',{name:'Concepts',exact:true}).click();await expect(page.getByRole('heading',{name:'Compare the six lower pairs'})).toBeVisible();
 await page.getByRole('button',{name:'Explore helical joint'}).click();await expect(page.getByLabel('Joint type')).toHaveValue('H');
 await page.getByText('More',{exact:true}).click();
 await page.getByLabel(/^Rotation about z/).fill('240');await page.getByLabel(/^Rotation about z/).press('Enter');
 await expect(page.getByTestId('axial-travel')).toHaveText('8.00 mm');
 await page.getByRole('button',{name:'Step −'}).click();await expect(page.getByTestId('axial-travel')).not.toHaveText('8.00 mm');
 await page.getByRole('button',{name:'Undo'}).click();await expect(page.getByTestId('axial-travel')).toHaveText('8.00 mm');
 await page.screenshot({path:info.outputPath('joint-experiment.png'),fullPage:true});
 await page.getByRole('link',{name:'Assessment',exact:true}).click();
 await page.getByRole('button',{name:'Question 7',exact:true}).click();
 const card=page.locator('article.exercise-card');
 await card.getByLabel('Signed travel (mm)').fill('8');await card.getByLabel('Independent freedoms').fill('1');await card.getByLabel('Restraints').fill('5');await card.getByRole('button',{name:'Check response'}).click();await expect(card.getByRole('status')).toContainText('Correct.');
 await expect(page.getByText('Response saved in your notebook.')).toBeVisible();
 // Check the actual persisted record, not a DOM-derived or reconstructed result.
 const records=await page.evaluate(async()=>{
   const db=await new Promise<IDBDatabase>((resolve,reject)=>{
     const r=indexedDB.open('tomm-review-notebook-v1',1);
     r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
   });
   try{return await new Promise<unknown[]>((resolve,reject)=>{
     const tx=db.transaction('records','readonly'),r=tx.objectStore('records').getAll();
     r.onsuccess=()=>resolve(r.result as unknown[]);r.onerror=()=>reject(r.error);
   });}finally{db.close();}
 });
 const record=records.find(r=>typeof r==='object'&&r!==null&&'note' in r&&r.note==='Question 7: Correct') as {
   data:{topicId:string;appCommit:string;scientific:{cursorSI:number;run:{runId:string;input:{parametersSI:unknown};result:{status:string}};query:{status:string;data:{pM:number[]}}}}
 }|undefined;
 expect(record?.data.topicId).toBe('M01');
 expect(record?.data.appCommit).toBe(buildInfo.commit);
 expect(record?.data.scientific.run.runId).toMatch(/^[a-f0-9]{64}$/);
 expect(record?.data.scientific.run.input.parametersSI).toEqual({joint:'H',drive:'gRad',fixedSI:{}});
 expect(record?.data.scientific.run.result.status).toBe('valid');
 expect(record?.data.scientific.cursorSI).toBeCloseTo(4*Math.PI/3,12);
 expect(record?.data.scientific.query.status).toBe('valid');
 expect(record?.data.scientific.query.data.pM[2]).toBeCloseTo(.008,12);

 await page.getByRole('link',{name:'Review saved responses'}).click();await expect(page.getByText('Question 7: Correct')).toBeVisible();
 await page.goto(base+'solve');await expect(page.getByRole('heading',{name:'Worked examples and practice'})).toBeVisible();
 const first=page.locator('article.exercise-card').nth(1);
 await first.getByLabel('Number of links').fill('3');await first.getByLabel('Link type').selectOption('Binary');await first.getByRole('button',{name:'Check answer'}).click();await expect(first.getByRole('status')).toContainText('Correct.');
 await page.goto(base+'summary');await expect(page.getByRole('heading',{name:'Key ideas and reference'})).toBeVisible();
});
