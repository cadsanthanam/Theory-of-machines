import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
const mode=JSON.parse(readFileSync('dist/build-info.json','utf8')).mode as string;
const base='/Theory-of-machines/#/lab/M01/';
test('modern design measured shell, stage and learner screens',async({page},info)=>{
 test.setTimeout(120000);
 const errors:string[]=[],external:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(new URL(r.url()).origin!=='http://127.0.0.1:4173')external.push(r.url());});
 await page.setViewportSize({width:1366,height:768});
 await page.goto(base+'experiment');
 await page.evaluate(()=>document.fonts.ready);
 expect(await page.evaluate(()=>[...document.fonts].some(f=>f.family.includes('Inter')&&f.status==='loaded'))).toBe(true);
 await expect(page.locator('.app-header')).toBeVisible();
 expect(await page.locator('.app-header').evaluate(e=>Math.round(e.getBoundingClientRect().top))).toBe(0);
 if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();return;}
 await expect(page.getByTestId('lesson-content')).toBeVisible();
 await expect(page.getByTestId('axial-travel')).toHaveText('0.00 mm');
 const sizes=[[1280,720],[1366,768],[1920,1080]] as const;
 const measurements=[];
 for(const [width,height] of sizes){
   await page.setViewportSize({width,height});await page.evaluate(()=>window.scrollTo(0,0));
   await expect(page.locator('.joint-stage')).toBeVisible();
   const result=await page.evaluate(()=>{const bounds=(selector:string)=>{const r=document.querySelector(selector)!.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom};};
     return {viewport:[innerWidth,innerHeight],header:bounds('.app-header'),stage:bounds('.joint-stage'),playback:bounds('[aria-label="Playback controls"]'),settings:bounds('.joint-coordinate'),overflow:document.documentElement.scrollWidth>innerWidth};});
   expect(result.header.y).toBe(0);expect(result.overflow).toBe(false);expect(result.stage.w).toBeGreaterThan(300);expect(result.stage.h).toBeGreaterThan(220);
   {expect(result.stage.bottom).toBeLessThanOrEqual(height);expect(result.playback.bottom).toBeLessThanOrEqual(height);expect(result.settings.bottom).toBeLessThanOrEqual(height);}
   measurements.push(result);
   await page.screenshot({path:info.outputPath('experiment-'+width+'.png')});
 }
 await page.setViewportSize({width:1366,height:768});
 await page.getByLabel('Joint type').selectOption('H');
 await page.getByLabel('Exact rotation about z').fill('240');await page.getByLabel('Exact rotation about z').press('Enter');
 await expect(page.getByTestId('axial-travel')).toHaveText('8.00 mm');
 await page.getByRole('button',{name:'Expand',exact:true}).click();await expect(page.getByTestId('axial-travel')).toHaveText('8.00 mm');
 await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Expand',exact:true})).toBeFocused();
 await page.getByRole('button',{name:'Switch to dark theme'}).click();
 await page.screenshot({path:info.outputPath('experiment-dark.png')});
 expect((await new AxeBuilder({page}).include('.joint-lesson').analyze()).violations).toEqual([]);
 await page.getByRole('button',{name:'Switch to light theme'}).click();
 for(const [width,height] of [[1366,768],[390,844],[320,640]] as const){
   await page.setViewportSize({width,height});
   for(const section of ['intro','concepts','experiment','solve','assessment','summary']){
     await page.goto(base+section);await expect(page.getByTestId('lesson-content')).toBeVisible();
     expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
     expect(await page.locator('.app-header').evaluate(e=>Math.round(e.getBoundingClientRect().top))).toBe(0);
     if(width!==320)await page.screenshot({path:info.outputPath(section+'-'+width+'.png')});
   }
 }
 expect(errors).toEqual([]);expect(external).toEqual([]);
 await info.attach('actual-workspace-bounds',{body:JSON.stringify(measurements),contentType:'application/json'});
});
test('modern design preserves assessment draft and guided task validity',async({page})=>{
 await page.goto(base+'assessment');
 if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();return;}
 await page.getByRole('button',{name:'Question 7',exact:true}).click();
 const card=page.locator('article.exercise-card');await card.getByLabel('Signed travel (mm)').fill('8');
 await card.getByRole('link',{name:'Open Experiment'}).click();
 await page.getByLabel('Joint type').selectOption('H');await page.getByLabel('Exact rotation about z').fill('240');await page.getByLabel('Exact rotation about z').press('Enter');
 await page.getByRole('link',{name:'Assessment',exact:true}).click();
 await expect(card.getByLabel('Signed travel (mm)')).toHaveValue('8');
 await card.getByLabel('Independent freedoms').fill('1');await card.getByLabel('Restraints').fill('5');await card.getByRole('button',{name:'Check response'}).click();
 await expect(card.getByRole('status')).toContainText('Correct.');
 await page.getByRole('link',{name:'Experiment',exact:true}).click();
 await page.getByLabel('Choose an activity').selectOption('3');
 await page.getByLabel('Your prediction').selectOption('+4.5 mm');
 await page.getByRole('button',{name:'Record prediction'}).click();
 await page.getByLabel('What did you observe? Explain why.').fill('Travel equals the lead times the fraction of a turn.');
 await expect(page.getByRole('button',{name:'Save observation'})).toBeDisabled();
 await page.getByLabel('Exact rotation about z').fill('135');await page.getByLabel('Exact rotation about z').press('Enter');
 await expect(page.getByTestId('axial-travel')).toHaveText('4.50 mm');
 await page.getByRole('button',{name:'Save observation'}).click();
 await expect(page.getByText('Observation saved in your notebook.')).toBeVisible();
});

test('refined global navigation, focus and notebook preserve state',async({page})=>{
 await page.setViewportSize({width:1366,height:768});
 await page.goto(base+'intro');
 const trigger=page.getByRole('button',{name:'Search topics',exact:true});
 await expect(trigger).toHaveAccessibleName('Search topics');
 await expect(trigger.locator('kbd')).toHaveCount(0);
 await expect(page.locator('.global-search-control > kbd')).toHaveText('Ctrl K');
 await expect(trigger).toHaveAttribute('aria-keyshortcuts','Control+K Meta+K');
 await page.setViewportSize({width:390,height:844});
 await expect(trigger).toHaveAccessibleName('Search topics');
 await expect(page.locator('.global-search-control > kbd')).toBeHidden();
 await page.setViewportSize({width:1366,height:768});
 await trigger.click();
 const search=page.getByRole('dialog',{name:'Search course topics'});
 await expect(search.getByRole('option')).toHaveCount(52);
 await search.getByRole('combobox').fill('G06');await expect(search.getByRole('option')).toHaveCount(1);
 await search.getByRole('combobox').press('Enter');await expect(page).toHaveURL(/#\/lab\/G06\/intro$/);
 await page.getByRole('button',{name:'Search topics'}).focus();
 await page.keyboard.press('Control+k');await expect(search).toBeVisible();
 await search.getByRole('combobox').fill('M01');await search.getByRole('combobox').press('Enter');
 await expect(page).toHaveURL(/#\/lab\/M01\/intro$/);
 await page.getByRole('button',{name:'Search topics'}).click();await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Search topics'})).toBeFocused();
 await expect(page.locator('#desktop-course .topic-link-text small')).toHaveCount(0);
 if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();return;}
 await expect(page.getByRole('heading',{name:'What you will learn'})).toBeVisible();
 expect(await page.locator('.intro-objectives').evaluate(e=>e.getBoundingClientRect().bottom)).toBeLessThanOrEqual(768);
 await page.getByRole('link',{name:'Start experiment'}).click();
 await page.getByLabel('Joint type').selectOption('H');await page.getByLabel('Exact rotation about z').fill('240');await page.getByLabel('Exact rotation about z').press('Enter');
 await expect(page.getByTestId('axial-travel')).toHaveText('8.00 mm');
 await page.getByRole('button',{name:'Enter focus mode'}).click();
 await expect(page.locator('.app-header')).toBeHidden();await expect(page.getByTestId('axial-travel')).toHaveText('8.00 mm');
 await page.getByRole('button',{name:'Reference & notes'}).click();
 const rail=page.getByRole('dialog',{name:'Lesson reference'});
 await expect(rail.getByRole('button',{name:'Formulas',exact:true})).toBeDisabled();
 await rail.getByLabel('Your note').fill('Independent review note');
 await rail.getByRole('button',{name:'Save note'}).click();await expect(rail.getByRole('status')).toHaveText('Saved to notebook.');
 await page.keyboard.press('Escape');await expect(rail).toBeHidden();await expect(page.locator('.app-header')).toBeHidden();
 await page.getByRole('button',{name:'Exit focus mode'}).click();await expect(page.locator('.app-header')).toBeVisible();
 await expect(page.getByTestId('axial-travel')).toHaveText('8.00 mm');
 await page.getByRole('button',{name:'Explore',exact:true}).click();await page.getByRole('button',{name:'Reference & notes'}).click();
 await rail.getByRole('button',{name:'Formulas',exact:true}).click();await expect(rail.getByText('s = Lθ / (2π)',{exact:true})).toBeVisible();
 await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'Notebook',exact:true}).click();const notebook=page.getByRole('dialog',{name:'Notebook',exact:true});
 await expect(notebook.getByText('Independent review note',{exact:true})).toBeVisible();
 await page.keyboard.press('Escape');await expect(page.getByTestId('axial-travel')).toHaveText('8.00 mm');
});
