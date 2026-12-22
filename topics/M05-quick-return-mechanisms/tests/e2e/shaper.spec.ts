import {test,expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
const open=async(page:Page)=>{
 await page.goto('/Theory-of-machines/#/lab/M05/experiment');
 if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();return false;}
 await expect(page.getByTestId('try-shaper')).toBeVisible();
 return true;
};
const setHandle=(page:Page,deg:number)=>page.getByRole('slider',{name:'Handle: crank angle'}).evaluate((el,v)=>{
 const input=el as HTMLInputElement;
 Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(input,String(v));
 input.dispatchEvent(new Event('input',{bubbles:true}));
},deg);
// Chapter SSOT X1 and X8 on the entry state of the shaper Experiment.
test('M05 Experiment entry state meets the clutter budget',async({page})=>{
 if(!await open(page))return;
 const lab=page.getByTestId('try-shaper');
 await expect(lab.locator('.try-instruction')).toHaveCount(1);
 await expect(lab.locator('svg.shaper-stage')).toHaveCount(1);
 await expect(lab.locator('input[type=range]:visible')).toHaveCount(1);
 await expect(page.getByText('Drag me',{exact:true})).toBeVisible();
 // Persistent controls besides the handle: crank choice, Play, Reset, More, Next.
 const controls=lab.locator('button,select,a[href],summary,input:not([type=range]),textarea');
 const visible=await controls.evaluateAll(nodes=>nodes.filter(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&!n.closest('details:not([open]) > :not(summary)');}).map(n=>(n.getAttribute('aria-label')||n.textContent||n.tagName).trim().slice(0,30)));
 expect(visible.length,visible.join(' | ')).toBeLessThanOrEqual(5);
 // Nothing is claimed before an action; no numbers or tables; no marks; paused.
 await expect(page.getByTestId('observation')).toHaveText('');
 await expect(lab.locator('table:visible,dl:visible,[role=dialog]:visible')).toHaveCount(0);
 await expect(lab.locator('[data-mark]')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Play',exact:true})).toBeVisible();
});
test('M05 handle moves the ram and names the stroke; one cycle gives the ratio',async({page})=>{
 if(!await open(page))return;
 const ram=()=>page.locator('svg.shaper-stage rect[rx="4"]').getAttribute('x').then(Number);
 const start=await ram();
 await setHandle(page,90);
 await expect(page.getByTestId('observation')).toHaveText('The ram moves left, cutting.');
 await expect(page.getByText('Drag me',{exact:true})).toHaveCount(0);
 expect(await ram()).not.toBe(start);
 await setHandle(page,270);
 await expect(page.getByTestId('observation')).toHaveText('The ram moves right, returning.');
 await expect(page.locator('[data-mark]')).toHaveCount(0);
 // One full cycle at constant speed: 16 equal-time marks cutting, 8 returning (ratio 2).
 await page.getByRole('button',{name:'Reset'}).click();
 await page.getByRole('button',{name:'Play',exact:true}).click();
 await expect(page.getByTestId('observation')).toHaveText('Cutting takes about 2.0 times as long as the return: 16 equal-time marks against 8.',{timeout:10000});
 await expect(page.locator('[data-mark=cutting]')).toHaveCount(16);
 await expect(page.locator('[data-mark=returning]')).toHaveCount(8);
 // A manual drag is not a timing measurement: it clears the marks.
 await setHandle(page,45);
 await expect(page.locator('[data-mark]')).toHaveCount(0);
});
test('M05 smaller crank radius gives a smaller ratio; numbers are in More',async({page})=>{
 if(!await open(page))return;
 await page.getByLabel('Crank radius').selectOption('80');
 await page.getByRole('button',{name:'Play',exact:true}).click();
 await expect(page.getByTestId('observation')).toHaveText(/^Cutting takes about 1\.7 times as long as the return: 15 equal-time marks against 9\.$/,{timeout:10000});
 await page.getByRole('button',{name:'Pause'}).click();
 await page.getByText('More',{exact:true}).click();
 await expect(page.getByTestId('ratio')).toHaveText('1.71');
});
// The five written sections (preview only). The answers typed below are read from the independent reference file, not from the page.
const reference=(JSON.parse(readFileSync('topics/M05-quick-return-mechanisms/tests/content-reference.json','utf8')) as {cases:Record<string,Record<string,number>>}).cases;
const answer=(id:string,key:string,digits:number)=>reference[id]![key]!.toFixed(digits);
const section=(page:Page,name:string)=>page.goto('/Theory-of-machines/#/lab/M05/'+name);
test('M05 written sections show authored content and no internal identifier',async({page})=>{
 if(mode!=='preview')return;
 const pages:[string,string,string][]=[['intro','shaper-intro','Why does the tool come back faster than it cuts?'],['concepts','shaper-concepts','1. Name the parts'],['solve','lrn-solve','Worked examples and practice'],['assessment','lrn-assessment','Check your understanding'],['summary','shaper-recap','Key ideas']];
 for(const [name,testId,heading] of pages){
  await section(page,name);
  await expect(page.getByTestId(testId)).toBeVisible();
  await expect(page.getByRole('heading',{name:heading,exact:true})).toBeVisible();
  await expect(page.getByText('not written yet')).toHaveCount(0);
  await expect(page.getByTestId('lesson-content')).not.toContainText(/\bM05\b|\bLO[12]\b|Whitworth/);
 }
});
test('M05 Overview states the goals and leads to the experiment; Concepts opens one idea at a time',async({page})=>{
 if(mode!=='preview')return;
 await section(page,'intro');
 await expect(page.getByTestId('shaper-parts-figure').getByRole('img')).toBeVisible();
 await expect(page.getByText('Explain why the cutting stroke takes longer than the return')).toBeVisible();
 await expect(page.getByText('About 30 minutes for the topic')).toBeVisible();
 await page.getByRole('link',{name:'Start the experiment'}).click();
 await expect(page.getByTestId('try-shaper')).toBeVisible();
 await section(page,'concepts');
 await expect(page.locator('[data-concept]')).toHaveCount(6);
 await expect(page.locator('[data-concept] details[open]')).toHaveCount(1);
 await expect(page.getByTestId('shaper-parts-figure')).toBeVisible();
 await expect(page.getByTestId('shaper-ends-figure').locator('[data-arc]')).toHaveCount(2);
 await expect(page.getByTestId('shaper-ends-figure').locator('[data-pin=B]')).toHaveCount(2);
 await expect(page.getByText('sin α = r / d',{exact:true})).toBeVisible();
 // The question to think about comes before the first idea, and its answer stays closed until it is asked for.
 const think=page.getByTestId('shaper-think');
 expect(await think.evaluate(node=>!!(node.compareDocumentPosition(document.querySelector('[data-concept="1"]')!)&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
 await expect(think.getByText('Both times are halved',{exact:false})).toBeHidden();
 await think.getByText('Show the answer',{exact:true}).click();
 await expect(think.getByText('Both times are halved',{exact:false})).toBeVisible();
});
test('M05 Solved problems: steps on request, a hint, advice after a slip and the right answers accepted',async({page})=>{
 if(mode!=='preview')return;
 await section(page,'solve');
 const worked=page.getByTestId('lrn-M05-P011'),practice=page.getByTestId('lrn-M05-P012');
 await expect(worked.getByTestId('lrn-answer-list')).toHaveCount(0);
 await expect(worked.locator('ol li')).toHaveCount(0);
 await worked.getByTestId('lrn-step-0').click();
 await expect(worked.locator('ol li')).toHaveText(['The ram turns back where the crank is at right angles to the lever. There sin α = r / d = 100 / 200 = 0.5, so α = 30°.']);
 await worked.getByTestId('lrn-answers').click();
 await expect(worked.getByTestId('lrn-answer-list')).toContainText('240.0 degrees');
 // Practice: empty at the start, no answer shown.
 const fields:[string,string,number][]=[['Cutting angle of the crank','cutAngleDeg',1],['Return angle of the crank','returnAngleDeg',1],['Cutting time','cutTimeS',2],['Return time','returnTimeS',2],['Time ratio','ratio',2],['Stroke of the ram','strokeMm',1]];
 for(const [label] of fields)await expect(practice.getByLabel(label)).toHaveValue('');
 await practice.getByTestId('lrn-check').click();
 await expect(practice.getByTestId('lrn-result')).toHaveText('Fill in every answer, then check.');
 await expect(practice.getByTestId('lrn-hint')).toHaveCount(0);
 await practice.getByTestId('lrn-hint-button').click();
 await expect(practice.getByTestId('lrn-hint')).toContainText('sin α = r / d');
 // The two angles exchanged: marked, with advice, and the right value is not disclosed.
 for(const [label,key,digits] of fields)await practice.getByLabel(label).fill(answer('M05-P012',key==='cutAngleDeg'?'returnAngleDeg':key==='returnAngleDeg'?'cutAngleDeg':key,digits));
 await practice.getByTestId('lrn-check').click();
 await expect(practice.getByTestId('lrn-result')).toContainText('Not yet. Cutting angle of the crank');
 await expect(practice.getByTestId('lrn-result')).not.toContainText(answer('M05-P012','cutAngleDeg',1));
 for(const [label,key,digits] of fields)await practice.getByLabel(label).fill(answer('M05-P012',key,digits));
 await practice.getByTestId('lrn-check').click();
 await expect(practice.getByTestId('lrn-result')).toContainText('Right.');
 await page.getByRole('link',{name:'Next: Assessment'}).click();
 await expect(page.getByTestId('lrn-assessment')).toBeVisible();
});
test('M05 Assessment: nothing disclosed at the start, free retry, count of right answers kept while moving between sections',async({page})=>{
 if(mode!=='preview')return;
 await section(page,'assessment');
 await expect(page.getByTestId('lrn-count')).toHaveText('0 of 6 right so far');
 await expect(page.locator('[data-testid^="lrn-M05-P0"]')).toHaveCount(6);
 await expect(page.locator('input[type=radio]:checked')).toHaveCount(0);
 await expect(page.getByTestId('lrn-hint-button')).toHaveCount(0);
 const why=page.getByTestId('lrn-M05-P015');
 await why.getByLabel('The crank turns through 180° on each stroke.').check();
 await why.getByTestId('lrn-check').click();
 await expect(why.getByTestId('lrn-result')).toContainText('Not yet. The true statement');
 await expect(page.getByTestId('lrn-count')).toHaveText('0 of 6 right so far');
 await why.getByLabel(`The crank turns through ${answer('M05-P015','cutAngleDeg',0)}° during the cut and ${answer('M05-P015','returnAngleDeg',0)}° during the return.`).check();
 await why.getByTestId('lrn-check').click();
 await expect(why.getByTestId('lrn-result')).toContainText('Right.');
 const angle=page.getByTestId('lrn-M05-P016');
 for(const [label,key,digits] of [['Return angle of the crank','returnAngleDeg',1],['Cutting time','cutTimeS',2],['Return time','returnTimeS',2],['Time ratio','ratio',2]] as const)await angle.getByLabel(label).fill(answer('M05-P016',key,digits));
 await angle.getByTestId('lrn-check').click();
 await expect(angle.getByTestId('lrn-result')).toContainText('Right.');
 await expect(page.getByTestId('lrn-count')).toHaveText('2 of 6 right so far');
 // The Experiment can be used in between: the answers are still there on return.
 await page.getByRole('navigation',{name:'Learning sections'}).getByRole('link',{name:'Experiment'}).click();
 await expect(page.getByTestId('try-shaper')).toBeVisible();
 await page.getByRole('navigation',{name:'Learning sections'}).getByRole('link',{name:'Assessment'}).click();
 await expect(page.getByTestId('lrn-count')).toHaveText('2 of 6 right so far');
 await page.getByRole('link',{name:'Next: Recap'}).click();
 await expect(page.getByTestId('shaper-recap')).toBeVisible();
 await expect(page.getByRole('link',{name:'Next topic: Double-slider inversions'})).toBeVisible();
});
test('M05 written sections fit a 320 px screen and figure labels stay at least 12 px',async({page})=>{
 if(mode!=='preview')return;
 await page.setViewportSize({width:320,height:640});
 for(const name of ['intro','concepts','solve','assessment','summary']){
  await section(page,name);
  await expect(page.getByTestId('lesson-content')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' has no sideways scroll').toBe(true);
 }
 await section(page,'concepts');
 await expect.poll(async()=>{
  const sizes=await page.locator('.shaper-figure svg[role=img] text').evaluateAll(n=>n.map(e=>e.getBoundingClientRect().height));
  return sizes.length ? Math.min(...sizes) : 0;
 }).toBeGreaterThanOrEqual(12);
});
test('M05 a hidden tab pauses playback at once',async({page})=>{
 if(!await open(page))return;
 await page.getByRole('button',{name:'Play',exact:true}).click();
 await expect(page.getByRole('button',{name:'Pause'})).toBeVisible();
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});
 await expect(page.getByRole('button',{name:'Play',exact:true})).toBeVisible();
});
test('M05 stage labels stay at least 12 px rendered at 320 px',async({page})=>{
 if(mode!=='preview')return;
 await page.setViewportSize({width:320,height:640});
 await open(page);
 // The drawing uses the first ResizeObserver callback to set a CSS-pixel label floor.
 await expect.poll(async()=>{
  const sizes=await page.locator('svg.shaper-stage text').evaluateAll(n=>n.map(e=>e.getBoundingClientRect().height));
  return sizes.length ? Math.min(...sizes) : 0;
 }).toBeGreaterThanOrEqual(12);
});
