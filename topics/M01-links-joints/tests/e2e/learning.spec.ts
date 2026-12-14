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

test('M01 completes the full guided, practice, assessment and persisted notebook learning journey',async({page},info)=>{
 test.setTimeout(120000);
 const base='/Theory-of-machines/#/lab/M01/';
 await page.goto(base+'intro');
 if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();return;}
 await expect(page.getByRole('heading',{name:'What you will learn'})).toBeVisible();
 await page.screenshot({path:info.outputPath('01-introduction.png'),fullPage:true});
 await page.getByRole('link',{name:'Concepts',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Compare the six lower pairs'})).toBeVisible();
 await page.screenshot({path:info.outputPath('02-concepts.png'),fullPage:true});
 await page.getByRole('link',{name:'Experiment',exact:true}).click();
 const set=async(label:string,value:string)=>{const input=page.getByLabel(label,{exact:true});await input.fill(value);await input.press('Enter');};
 const choose=async(j:string)=>{await page.getByLabel('Joint type').selectOption(j);await expect(page.getByRole('button',{name:'Play',exact:true})).toBeEnabled();};
 const activity=async(i:number,prediction:string,observation:string)=>{
  await page.getByLabel('Choose an activity').selectOption(String(i));
  await page.getByLabel('Your prediction').selectOption(prediction);
  await page.getByRole('button',{name:'Record prediction'}).click();
  await page.getByLabel('What did you observe? Explain why.').fill(observation);
 };
 const save=async()=>{await page.getByRole('button',{name:'Save observation'}).click();await expect(page.getByText('Observation saved in your notebook.')).toBeVisible();};
 await activity(0,'4','Frame, crank, connecting rod and slider are four distinct rigid groups.');await save();
 await activity(1,'Cylindrical','Only the cylindrical pair admits independent turn and axial slide.');
 const capture=page.getByRole('button',{name:'Capture comparison pose'});
 await choose('R');await set('Exact rotation about z','45');await capture.click();
 await choose('P');await set('Exact axial travel','10');await capture.click();
 await choose('C');await set('Exact rotation about z','45');await set('Exact axial travel','10');await capture.click();await save();
 await activity(2,'Contact may be lost','The spring maintains contact; the captured guide relies on geometry.');await save();
 await activity(3,'+4.5 mm','At +135 degrees the screw advances +4.5 mm, from one independent coordinate.');
 await choose('H');await set('Exact rotation about z','135');await expect(page.getByTestId('axial-travel')).toHaveText('4.50 mm');await save();
 await page.screenshot({path:info.outputPath('03-experiment.png'),fullPage:true});
 await page.getByRole('link',{name:'Solve',exact:true}).click();
 const cards=page.locator('article.exercise-card');
 const answers=[['3','Binary'],['3','Normal translation and two in-plane rotations'],['-270','1'],['Slider: lower/form-closed; cam: higher/force-closed']];
 for(let i=0;i<4;i++){
  const worked=cards.nth(i*2);await worked.getByRole('button',{name:'Show first step'}).click();await worked.getByRole('button',{name:'Show result'}).click();
  const practice=cards.nth(i*2+1),fields=practice.locator('input,select');
  for(let k=0;k<answers[i]!.length;k++){const f=fields.nth(k);if(await f.evaluate(el=>el.tagName==='SELECT'))await f.selectOption(answers[i]![k]!);else await f.fill(answers[i]![k]!);}
  await practice.getByRole('button',{name:'Check answer'}).click();await expect(practice.getByRole('status')).toContainText('Correct.');
 }
 await page.screenshot({path:info.outputPath('04-solve.png'),fullPage:true});
 await page.getByRole('link',{name:'Assessment',exact:true}).click();
 const responses=[['3'],['Open chain / structure'],['Prismatic — 1'],['Spherical — all translations'],['Incomplete → complete'],['Higher / force-closed / load maintains contact'],['8','1','5'],['2','4','No']];
 for(let i=0;i<8;i++){
  if(i>=6){await page.getByRole('link',{name:'Experiment',exact:true}).click();await choose(i===6?'H':'C');await set('Exact rotation about z',i===6?'240':'-45');if(i===7)await set('Exact axial travel','-18');await page.getByRole('link',{name:'Assessment',exact:true}).click();}
  await page.getByRole('button',{name:new RegExp('^Question '+(i+1)+'(?:, correct)?$')}).click();
  const card=page.locator('article.exercise-card'),fields=card.locator('input,select');
  for(let k=0;k<responses[i]!.length;k++){const f=fields.nth(k);if(await f.evaluate(el=>el.tagName==='SELECT'))await f.selectOption(responses[i]![k]!);else await f.fill(responses[i]![k]!);}
  await card.getByRole('button',{name:'Check response'}).click();await expect(card.getByRole('status')).toContainText('Correct.');
  await expect(page.getByRole('button',{name:'Question '+(i+1)+', correct'})).toBeVisible();
 }
 await page.reload();await expect(page.getByRole('button',{name:'Question 8, correct'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Question 1, correct'})).toBeVisible();
 await expect(page.locator('article.exercise-card select').first()).toHaveValue('3');
 await page.screenshot({path:info.outputPath('05-assessment.png'),fullPage:true});
 await page.getByRole('link',{name:'Summary',exact:true}).click();await expect(page.getByRole('heading',{name:'Key ideas and reference'})).toBeVisible();
 await page.screenshot({path:info.outputPath('06-summary.png'),fullPage:true});
 await page.goto('/Theory-of-machines/#/notebook');
 await expect(page.getByText(/Validated assessment responses: 8 correct/)).toBeVisible();
 await page.screenshot({path:info.outputPath('07-notebook.png'),fullPage:true});
 const dl=page.waitForEvent('download');await page.getByRole('button',{name:'Download notebook',exact:true}).click();
 const download=await dl,p=await download.path();if(!p)throw Error('Notebook download unavailable');
 const data=JSON.parse(readFileSync(p,'utf8')) as {records:{kind:string}[]};
 expect(data.records.filter(r=>r.kind==='observation')).toHaveLength(4);expect(data.records.filter(r=>r.kind==='attempt')).toHaveLength(8);
 await download.saveAs(info.outputPath('08-notebook-export.json'));
});
