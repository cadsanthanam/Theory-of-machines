// Candidate-only browser suite. Requires coordinator-authorized M03 review build.
// Deliberately outside baseline tests/e2e discovery; do not weaken production isolation.
import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const route=(section:string)=>'/Theory-of-machines/#/lab/M03/'+section;
for(const section of ['intro','concepts','experiment','solve','assessment','summary']){
 test('M03 candidate '+section+' renders the native lesson',async({page})=>{
  await page.goto(route(section));await expect(page.getByTestId('m03-native-lab')).toBeVisible();
  await expect(page.getByTestId('topic-placeholder')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText('B01-B04.1-provisional');
 });
}
test('M03 guided prediction masks computed outputs until explicit commit',async({page})=>{
 await page.goto(route('experiment'));
 await expect(page.getByRole('img',{name:'Current four-bar configuration and sampled coupler path'})).toHaveCount(0);
 await expect(page.getByText('The selected inputs turn fully, fully, fully and through a limited arc respectively.',{exact:false})).toHaveCount(0);
 await page.getByLabel('My prediction').fill('The selected input may rock.');
 await page.getByRole('button',{name:'Commit prediction and inspect'}).click();
 await expect(page.getByRole('img',{name:'Current four-bar configuration and sampled coupler path'})).toBeVisible();
 await page.getByLabel('What did you observe, and why?').fill('The shortest link is the selected input.');
 await page.getByRole('button',{name:'Record observation',exact:true}).click();
 await expect(page.getByText('Observation saved.',{exact:true})).toBeVisible();
});
test('M03 stale edits, exact event stop, seam and invalid cursor',async({page})=>{
 await page.goto(route('experiment'));await page.getByRole('button',{name:'Explore all parameters'}).click();
 await expect(page.getByRole('img',{name:'Current four-bar configuration and sampled coupler path'})).toBeVisible();
 const angle=page.getByLabel('Input angle (degrees)',{exact:true});
 await angle.fill('');await expect(page.getByRole('button',{name:'Save run',exact:true})).toBeDisabled();
 await expect(page.getByRole('img',{name:'Current four-bar configuration and sampled coupler path'})).toHaveCount(0);
 await angle.fill('360');await angle.press('Enter');
 await expect(page.getByRole('img',{name:'Current four-bar configuration and sampled coupler path'})).toBeVisible();
 await page.getByLabel('Example',{exact:true}).selectOption('R05');
 await page.getByRole('button',{name:/Outer limit 123/}).click();
 await expect(page.getByRole('button',{name:'Play',exact:true})).toBeDisabled();
 await page.getByRole('button',{name:'Reverse into reachable range'}).click();
 await page.getByRole('button',{name:'−1°',exact:true}).click();
 await expect(page.getByRole('button',{name:'Save run',exact:true})).toBeEnabled();
 await angle.fill('180');await angle.press('Enter');
 await expect(page.getByRole('img',{name:'Current four-bar configuration and sampled coupler path'})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Export JSON and CSV',exact:true})).toBeDisabled();
 const len=page.getByLabel(/Link 1 length \(mm\) — frame/).first();
 await len.fill('70.5');await expect(page.getByRole('button',{name:'Save run',exact:true})).toBeDisabled();
 await page.getByRole('button',{name:'Cancel edits'}).click();
});
test('M03 primary/alternate assessment reveals no initial answers and uses formative check',async({page})=>{
 await page.goto(route('assessment'));
 await expect(page.getByText('J and M are fixed; JM is frame',{exact:false})).toHaveCount(0);
 await expect(page.getByText('L and K are fixed; LK is frame',{exact:false})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Commit reasoning'})).toBeDisabled();
 await page.getByLabel('Fixed pivots',{exact:true}).selectOption('JM');
 await page.getByLabel('Frame',{exact:true}).selectOption('JM');
 await page.getByLabel('Input',{exact:true}).selectOption('JK');
 await page.getByLabel('Coupler',{exact:true}).selectOption('KL');
 await page.getByLabel('Output',{exact:true}).selectOption('LM');
 await page.getByLabel('Number of pin joints').fill('4');await page.getByLabel('Independent inputs').fill('1');
 await page.getByRole('button',{name:'Commit reasoning'}).click();
 await page.getByRole('button',{name:'Check understanding'}).click();
 await expect(page.getByText(/Reasoning correct.*Practice only/)).toBeVisible();
 await page.getByRole('button',{name:'Reveal solution step'}).click();
 await expect(page.getByText('J and M are fixed; JM is frame',{exact:false})).toBeVisible();
 await page.getByLabel('Question version').selectOption('alternate');
 await expect(page.getByText('J and M are fixed; JM is frame',{exact:false})).toHaveCount(0);
 await expect(page.getByText('L and K are fixed; LK is frame',{exact:false})).toHaveCount(0);
 await page.getByRole('button',{name:'Build a mechanism'}).click();
 await expect(page.getByRole('img',{name:'Current four-bar configuration and sampled coupler path'})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Commit reasoning'})).toBeDisabled();
});
test('M03 keyboard navigation and narrow viewport accessibility',async({page})=>{
 await page.setViewportSize({width:320,height:800});
 await page.goto(route('experiment'));await page.getByRole('button',{name:'Explore all parameters'}).click();
 await expect(page.getByRole('img',{name:'Current four-bar configuration and sampled coupler path'})).toBeVisible();
 await page.getByRole('button',{name:'Play',exact:true}).focus();await page.keyboard.press('Enter');
 await expect(page.getByRole('button',{name:'Pause',exact:true})).toBeVisible();await page.keyboard.press('Enter');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 const axe=await new AxeBuilder({page}).analyze();expect(axe.violations).toEqual([]);
 await page.screenshot({path:test.info().outputPath('m03-narrow.png'),fullPage:true});
});

test('M03 protected reveal and guided case fail closed on learning history storage failure',async({page})=>{
 await page.addInitScript(()=>{
   const open=IDBFactory.prototype.open;
   IDBFactory.prototype.open=function(name:string,version?:number){
     if(name==='tomm-local-learning-history-v1')throw new DOMException('Test storage denial','QuotaExceededError');
     return open.call(this,name,version);
   };
 });
 await page.goto(route('assessment'));
 await page.getByRole('button',{name:'Reveal solution step'}).click();
 await expect(page.getByRole('alert').filter({hasText:'Learning history could not be saved'})).toBeVisible();
 await expect(page.getByText('J and M are fixed; JM is frame',{exact:false})).toHaveCount(0);
 await page.goto(route('experiment'));
 await page.getByLabel('My prediction').fill('The selected input may rock.');
 await page.getByRole('button',{name:'Commit prediction and inspect'}).click();
 await expect(page.getByRole('alert').filter({hasText:'Learning history could not be saved'})).toBeVisible();
 await expect(page.getByRole('img',{name:'Current four-bar configuration and sampled coupler path'})).toHaveCount(0);
});
