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
test('M05 sections without content say so honestly',async({page})=>{
 if(mode!=='preview')return;
 await page.goto('/Theory-of-machines/#/lab/M05/solve');
 await expect(page.getByRole('heading',{name:'Draft: not written yet'})).toBeVisible();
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
