import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const build=JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string;commit:string};
test('M01 notebook backup import validates all records atomically and preserves history',async({page})=>{
 await page.goto('/Theory-of-machines/#/notebook');
 if(build.mode!=='preview'){await expect(page.getByRole('heading',{name:'Your notebook is empty'})).toBeVisible();return;}
 const base={schemaVersion:3,topicId:'M01',modelVersion:'0.2.0',contentVersion:'0.3.0',appCommit:build.commit};
 const row=(n:number,kind:string,note:string,data:unknown)=>({id:'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),topic:'Links, joints and constrained motion',kind,note,created:'2026-12-03T12:00:00.000Z',data});
 const note=row(1,'note','Saved local note',{...base,section:'concepts'});
 const correct=row(2,'attempt','Question 1: Correct',{...base,problemId:'M01-P009',question:1,response:['3'],correct:true});
 const old=row(3,'note','Old preview note',{section:'concepts',contentVersion:'0.1.0'});
 const upload=async(records:unknown[])=>page.getByLabel('Notebook backup file').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({schema:'tomm-review-notebook',version:2,records}))});
 await upload([note,correct,old]);
 await expect(page.getByRole('status')).toContainText('3 record(s) imported');
 await expect(page.getByText('Saved local note',{exact:true})).toBeVisible();
 await expect(page.getByText('Earlier preview record — retained without assessment credit.')).toBeVisible();
 await expect(page.getByText(/Validated assessment responses: 1 correct/)).toBeVisible();
 await upload([note,correct,old]);await expect(page.getByRole('status')).toContainText('0 record(s) imported');
 const newNote=row(4,'note','Must not be partially imported',{...base,section:'experiment'});
 await upload([newNote,row(5,'attempt','Question 1: Correct',{...base,problemId:'M01-P009',question:1,response:['2'],correct:true})]);
 await expect(page.getByRole('status')).toContainText('does not match regrading');
 await expect(page.getByText('Must not be partially imported',{exact:true})).toHaveCount(0);
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Download notebook',exact:true}).click();
 const file=await download;expect(file.suggestedFilename()).toBe('theory-of-machines-notebook.json');
 const path=await file.path();if(!path)throw Error('Download unavailable');
 const raw=JSON.parse(readFileSync(path,'utf8')) as {records:{id:string}[]};
 expect(raw.records.map(r=>r.id).sort()).toEqual([note.id,correct.id,old.id].sort());
 page.once('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'Clear notebook'}).click();
 await expect(page.getByRole('status')).toContainText('Notebook cleared');
 await expect(page.getByText('Saved local note',{exact:true})).toHaveCount(0);
 await upload([note,correct,old]);await expect(page.getByRole('status')).toContainText('3 record(s) imported');
 await page.reload();await expect(page.getByText('Saved local note',{exact:true})).toBeVisible();
});
test('M01 notebook keeps records of the earlier lesson version readable, with details and credit',async({page})=>{
 await page.goto('/Theory-of-machines/#/notebook');
 if(build.mode!=='preview'){await expect(page.getByRole('heading',{name:'Your notebook is empty'})).toBeVisible();return;}
 const records=JSON.parse(readFileSync('topics/M01-links-joints/tests/fixtures/records-0.2.0.json','utf8')) as unknown[];
 await page.getByLabel('Notebook backup file').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({schema:'tomm-review-notebook',version:2,records}))});
 await expect(page.getByRole('status')).toContainText('11 record(s) imported');
 await expect(page.getByText(/Validated assessment responses: 8 correct/)).toBeVisible();
 await expect(page.getByText(/Unverified record/)).toHaveCount(0);
 const screw=page.locator('article.notebook-record',{hasText:'Question 7: Correct'});
 await screw.getByText('View record details').click();await expect(screw).toContainText('Model version');await expect(screw).toContainText('0.1.0');
});
