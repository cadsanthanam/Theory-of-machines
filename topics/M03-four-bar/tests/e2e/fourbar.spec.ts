import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
test.beforeEach(async({page})=>{await page.goto('/Theory-of-machines/#/lab/M03/experiment');});
test('M03 entry state is uncluttered, paused and shows no observation (X1, X8)',async({page})=>{
  if(mode!=='preview')return;
  await expect(page.getByTestId('try-fourbar')).toBeVisible();
  await expect(page.getByTestId('observation')).toHaveText('');
  await expect(page.locator('.try-handle input')).toHaveCount(1);
  await expect(page.locator('.try-controls').getByRole('button')).toHaveCount(2); // Play, Reset (plus the fixed-link choice and Next)
  await expect(page.getByLabel('Fixed link',{exact:true})).toHaveValue('2');
  await expect(page.getByRole('button',{name:'Play'})).toBeVisible();
});
test('M03 turning the crank all the way round; each fixed link gives its own sentence',async({page})=>{
  if(mode!=='preview')return;
  const handle=page.getByLabel('Handle: input angle'),obs=page.getByTestId('observation');
  for(const d of ['0','90','180','270','360']){await handle.fill(d);await expect(handle).toHaveValue(d);}
  await expect(obs).toContainText('shortest link turns all the way round');
  const expected:Record<string,string>={'1':'Both links on the fixed link turn all the way round','2':'shortest link turns all the way round','3':'both only rock to and fro','4':'shortest link turns all the way round'};
  for(const [ground,text] of Object.entries(expected)){
    await page.getByLabel('Fixed link',{exact:true}).selectOption(ground);
    await expect(obs).toHaveText('');
    await page.getByLabel('Handle: input angle').press('ArrowRight');
    await expect(obs).toContainText(text);
  }
  // With the shortest link fixed, the two links joined to it turn and the shortest link stands still: the length rule must not say the shortest link is the one seen turning.
  await page.getByLabel('Fixed link',{exact:true}).selectOption('1');
  await expect(page.getByTestId('fb-class')).toHaveText(/double.crank/i);
  await expect(page.getByTestId('fb-rule')).toHaveText('If the shortest and longest links add up to less than the other two, the shortest link can turn all the way round relative to the two links joined to it. Which links you see turning depends on which link is fixed: fix the shortest link itself and the two links joined to it turn instead.');
});
test('M03 a limited input stops at its limit and says so; More shows the length rule',async({page})=>{
  if(mode!=='preview')return;
  await page.getByLabel('Fixed link',{exact:true}).selectOption('3'); // double-rocker: the input cannot turn fully
  const handle=page.getByLabel('Handle: input angle');
  const start=+(await handle.inputValue());
  await handle.fill('0');
  await expect(page.getByTestId('observation')).toContainText('as far as the handle can go');
  expect(+(await handle.inputValue())).not.toBe(0); // the refused angle was not applied: the handle stopped at the limit
  expect(+(await handle.inputValue())).not.toBe(start); // and the linkage moved to it (review finding on PR 31)
  await page.getByText('More',{exact:true}).click();
  await expect(page.getByTestId('fb-sl')).toHaveText('30 + 80 = 110 mm');
  await expect(page.getByTestId('fb-pq')).toHaveText('60 + 70 = 130 mm');
  await expect(page.getByTestId('fb-class')).toHaveText('double-rocker');
  await page.getByLabel('Change the lengths').selectOption('rocking');
  await expect(page.getByTestId('fb-class')).toHaveText('all links rock (triple-rocker)');
  await expect(page.getByTestId('fb-sl')).toHaveText('40 + 80 = 120 mm');
});
test('M03 Play turns the crank, and a hidden tab is not needed to pause it',async({page})=>{
  if(mode!=='preview')return;
  const handle=page.getByLabel('Handle: input angle'),before=+(await handle.inputValue());
  await page.getByRole('button',{name:'Play'}).click();
  await expect.poll(async()=>+(await handle.inputValue())).not.toBe(before);
  await page.getByRole('button',{name:'Pause'}).click();
  const paused=+(await handle.inputValue());
  await page.waitForTimeout(300);
  expect(+(await handle.inputValue())).toBe(paused);
});
test('M03 an unreachable handle angle stops at the real limit, where the links line up',async({page})=>{
  if(mode!=='preview')return;
  await page.getByLabel('Fixed link',{exact:true}).selectOption('3'); // 70 mm fixed in the first set: reachable arcs 21.8 to 73.4 and 286.6 to 338.2 degrees
  const handle=page.getByLabel('Handle: input angle');
  await handle.fill('0');
  await expect(page.getByTestId('observation')).toContainText('The links line up here');
  await expect(handle).toHaveValue('22'); // the limit at 21.79 degrees, shown on the whole-degree handle
  await page.getByText('More',{exact:true}).click();
  await expect(page.getByTestId('fb-numbers')).toContainText('0.0°'); // the drawn pose is the aligned one (coupler and output in line), not the old pose
});
// The five written sections (preview, DRAFT). Every number shown is checked in tests/content.test.ts; here only the page is exercised.
const written:[string,string,string][]=[['intro','fb-intro','Four links, one loop'],['concepts','fb-concepts','Six short ideas'],['solve','fb-solve','Worked examples and practice'],['assessment','fb-assessment','Check your understanding'],['summary','fb-summary','Key ideas']];
test('M03 every written section shows authored content and fits a phone screen',async({page})=>{
  if(mode!=='preview')return;
  for(const width of [1280,360]){
    await page.setViewportSize({width,height:800});
    for(const [section,testId,heading] of written){
      await page.goto(`/Theory-of-machines/#/lab/M03/${section}`);
      await expect(page.getByTestId(testId)).toBeVisible();
      await expect(page.getByRole('heading',{name:heading,exact:true})).toBeVisible();
      await expect(page.getByTestId('lesson-content')).not.toContainText('not written yet');
      // No sideways scrolling of the page (tables scroll inside their own box).
      expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth),`${section} at ${width}px`).toBeLessThanOrEqual(1);
    }
  }
});
test('M03 Solved problems: steps open one at a time, a practice answer is marked, and drafts survive a visit to another section',async({page})=>{
  if(mode!=='preview')return;
  await page.goto('/Theory-of-machines/#/lab/M03/solve');
  const example=page.getByTestId('fb-M03-P007'),practice=page.getByTestId('fb-M03-P011');
  await expect(example.locator('.fb-steps li')).toHaveCount(0);
  await example.getByTestId('fb-step').click();
  await expect(example.locator('.fb-steps li')).toHaveCount(1);
  await practice.getByTestId('fb-check').click();
  await expect(practice.getByTestId('fb-result')).toHaveText('Fill in every answer, then check.');
  await practice.getByRole('textbox').nth(0).fill('130');
  await practice.getByRole('textbox').nth(1).fill('80');
  await practice.getByTestId('fb-check').click();
  await expect(practice.getByTestId('fb-result')).toContainText('Not yet.');
  await expect(practice.getByTestId('fb-solution')).toBeVisible();
  await practice.getByRole('textbox').nth(1).fill('91.8');
  await practice.getByTestId('fb-check').click();
  await expect(practice.getByTestId('fb-result')).toContainText('Right.');
  await page.getByRole('link',{name:'Next: Assessment'}).click();
  await expect(page.getByTestId('fb-assessment')).toBeVisible();
  await page.goBack();
  await expect(page.getByTestId('fb-M03-P011').getByRole('textbox').nth(0)).toHaveValue('130');
  await expect(page.getByTestId('fb-M03-P007').locator('.fb-steps li')).toHaveCount(1);
});
test('M03 Assessment: a right answer is counted and a changed answer is not',async({page})=>{
  if(mode!=='preview')return;
  await page.goto('/Theory-of-machines/#/lab/M03/assessment');
  await expect(page.getByTestId('fb-count')).toHaveText('0 of 8 questions right');
  await page.getByRole('button',{name:'Question 3',exact:true}).click();
  const card=page.getByTestId('fb-M03-P017');
  await card.getByRole('textbox').fill('130');
  await card.getByRole('radio',{name:'No'}).check();
  await card.getByTestId('fb-check').click();
  await expect(card.getByTestId('fb-result')).toContainText('Right.');
  await expect(page.getByTestId('fb-count')).toHaveText('1 of 8 questions right');
  await expect(page.getByTestId('fb-outcome-2')).toHaveText('1 of 2 right');
  await card.getByRole('textbox').fill('131');
  await expect(page.getByTestId('fb-count')).toHaveText('0 of 8 questions right');
});
test('M03 40, 60, 60, 80 mm: Play stops where the links line up, and "Carry on the other way" goes on in the other shape',async({page})=>{
  if(mode!=='preview')return;
  await page.getByText('More',{exact:true}).click();
  await page.getByLabel('Change the lengths').selectOption('change');
  await page.getByLabel('Fixed link',{exact:true}).selectOption('4');
  const handle=page.getByLabel('Handle: input angle'),other=page.getByRole('button',{name:'Carry on the other way'}),shape=page.getByTestId('fb-shape');
  await expect(other).toHaveCount(0);
  await handle.fill('165');
  await page.getByRole('button',{name:'Play'}).click();
  await expect(other).toBeVisible();
  await expect(handle).toHaveValue('180');
  await expect(page.getByTestId('observation')).toContainText('two ways on');
  const box=(await other.boundingBox())!;
  expect(Math.min(box.width,box.height)).toBeGreaterThanOrEqual(44);
  await other.click();
  await expect(shape).toHaveText('the other shape');
  await expect(handle).toBeFocused();
  await expect.poll(async()=>+(await handle.inputValue())).toBeGreaterThan(185);
  await page.getByRole('button',{name:'Reset'}).click();
  await expect(shape).toHaveText('the opening shape');
  // The keyboard reaches the pose, is stopped there, and a new press goes on.
  await handle.fill('179');await handle.press('ArrowRight');await expect(handle).toHaveValue('180');
  await handle.press('ArrowRight');await expect(handle).toHaveValue('181');
});
test('M03 text contrast is at least 4.5 to 1 in both themes: station panel, Experiment, Recap names and marking rule',async({page,browserName})=>{
  if(mode!=='preview'||browserName!=='chromium')return;
  test.setTimeout(120000);
  const places:[string,string][]=[['experiment?sub=plant','.plant-panel'],['experiment','.try-fourbar'],['summary','[data-testid="fb-names"]'],['solve','[data-testid="fb-accuracy"]']];
  await page.setViewportSize({width:1280,height:800});
  for(const theme of ['light','dark'])for(const [path,selector] of places){
    await page.goto(`/Theory-of-machines/#/lab/M03/${path}`);
    await expect(page.locator(selector).first()).toBeVisible({timeout:30000});
    await page.evaluate(t=>{document.documentElement.dataset.theme=t;},theme);
    if(path==='experiment'){await page.getByText('More',{exact:true}).click();await page.getByLabel('Change the lengths').selectOption('change');await page.getByLabel('Handle: input angle').press('ArrowRight');}
    await page.waitForTimeout(400); // colour transitions
    const got=await page.locator(selector).first().evaluate(root=>{
      type C=[number,number,number,number];
      const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const g=canvas.getContext('2d',{willReadFrequently:true})!;
      const read=(css:string):C=>{g.clearRect(0,0,1,1);g.fillStyle=css;g.fillRect(0,0,1,1);const d=g.getImageData(0,0,1,1).data;return [d[0]!,d[1]!,d[2]!,d[3]!/255];};
      const over=(top:C,under:C):C=>[0,1,2].map(i=>top[i]!*top[3]+under[i]!*(1-top[3])).concat(1) as C;
      const lum=(c:C)=>{const f=(v:number)=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]);};
      const backs=(el:Element):C[]=>{ // what is behind the text; where nothing solid is found (the panel over the 3D stage), the worst of black and white
        const stack:C[]=[];
        for(let e:Element|null=el;e;e=e.parentElement){const c=read(getComputedStyle(e).backgroundColor);if(c[3]>0)stack.push(c);if(c[3]>.99)break;}
        const base:C[]=stack.length&&stack[stack.length-1]![3]>.99?[stack.pop()!]:[[0,0,0,1],[255,255,255,1]];
        return base.map(b=>stack.reduceRight((under,top)=>over(top,under),b));
      };
      const out:{text:string;ratio:number}[]=[],walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
      for(let n=walk.nextNode();n;n=walk.nextNode()){
        const el=n.parentElement!,text=n.textContent!.trim();
        if(!text||el.closest('svg,option,script,style,[aria-disabled="true"],:disabled')||!el.getClientRects().length)continue;
        const back=backs(el),front=read(getComputedStyle(el).color);
        out.push({text:text.slice(0,40),ratio:Math.min(...back.map(b=>{const [x,y]=[lum(over(front,b)),lum(b)];return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}))});
      }
      return out;
    });
    expect(got.length,`${theme} ${path}`).toBeGreaterThan(0);
    expect(got.filter(x=>x.ratio<4.5),`${theme} ${path}`).toEqual([]);
  }
});
