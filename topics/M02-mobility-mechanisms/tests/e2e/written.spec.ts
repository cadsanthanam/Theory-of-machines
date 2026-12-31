import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
test.skip(mode!=='preview','The written sections of M02 exist only in the preview build');
const url=(section:string)=>'/Theory-of-machines/#/lab/M02/'+section;

test('M02 written sections name the count once in Concepts and once in the glossary',async({page})=>{
 for(const [section,id] of [['concepts','mob-concepts'],['summary','mob-recap']] as const){
  await page.goto(url(section));
  const text=(await page.getByTestId(id).textContent())!;
  expect(text.match(/Kutzbach criterion/g),section).toHaveLength(1);
 }
});
test('M02 assessment: a wrong option is answered with the mistake behind it, the right one is accepted, and every option is at least 44 px',async({page})=>{
 await page.goto(url('assessment'));
 await page.getByRole('button',{name:'Question 8'}).click();
 for(const [label,value] of [['Links, counting the frame','3'],['Pin and slide joints to count (j₁)','3'],['Contact joints (j₂)','0'],['Mobility (M)','0']] as const)await page.getByLabel(label).fill(value);
 const options=page.locator('.mob-option');
 await expect(options).toHaveCount(3);
 for(const box of await options.evaluateAll(xs=>xs.map(x=>{const r=x.getBoundingClientRect();return [r.width,r.height];})))expect(Math.min(...box)).toBeGreaterThanOrEqual(44);
 await options.filter({hasText:'are one link'}).click();
 await page.getByTestId('mob-check').click();
 await expect(page.getByTestId('mob-result')).toContainText('You merged two bars because they line up.');
 await expect(page.getByTestId('mob-count')).toHaveText('0 of 8 right so far');
 await options.filter({hasText:'Not on its own'}).click();
 await page.getByTestId('mob-check').click();
 await expect(page.getByTestId('mob-result')).toContainText('Right.');
 await expect(page.getByTestId('mob-count')).toHaveText('1 of 8 right so far');
});
