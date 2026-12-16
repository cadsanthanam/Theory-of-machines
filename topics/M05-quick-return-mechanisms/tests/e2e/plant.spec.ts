import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and a full turn at 30 rpm.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The M05 Plant station exists only in the preview build');
const url='/Theory-of-machines/#/lab/M05/experiment?sub=plant';
const stage=(page:Page)=>page.getByTestId('plant-stage');
test('M05 Plant station opens paused with the five controls and three choices',async({page})=>{
 await page.goto(url);
 await expect(page.getByTestId('current-section')).toHaveText('Plant visit');
 await expect(stage(page)).toHaveAttribute('data-rung','full');
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect(page.locator('canvas')).toHaveCount(1);
 const station=page.getByTestId('plant-station');
 await expect(station.locator('.try-instruction')).toHaveCount(1);
 await expect(page.getByTestId('plant-outcome')).toHaveText('');
 await expect(page.getByRole('button',{name:'Play',exact:true})).toBeVisible();
 // PV3: Play/Pause, Reset, X-ray, More, Next, plus at most three what-if choices.
 const controls=station.locator('button,select,a[href],summary');
 const visible=await controls.evaluateAll(nodes=>nodes.filter(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&!n.closest('details:not([open]) > :not(summary)');}).map(n=>(n.getAttribute('aria-label')||n.textContent||n.tagName).trim().slice(0,30)));
 expect(visible.length,visible.join(' | ')).toBeLessThanOrEqual(8);
 await expect(station.getByRole('group',{name:'Change the crank radius'}).getByRole('button')).toHaveCount(3);
});
test('M05 Plant station: a full turn gives the model outcome, a what-if changes it, X-ray is display only',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await page.getByRole('button',{name:'Play',exact:true}).click();
 await expect(page.getByTestId('plant-outcome')).toContainText('With the 100 mm crank, cutting takes about 2.0 times as long as the return.');
 await page.getByRole('button',{name:'Pause'}).click();
 const xray=page.getByRole('button',{name:'X-ray'});
 await expect(xray).toHaveAttribute('aria-pressed','false');
 await xray.click();
 await expect(xray).toHaveAttribute('aria-pressed','true');
 await expect(page.getByTestId('plant-outcome')).toContainText('about 2.0 times');
 await page.getByRole('button',{name:'Crank 120 mm'}).click();
 await expect(page.getByTestId('plant-outcome')).toHaveText('');
 await page.getByRole('button',{name:'Play',exact:true}).click();
 await expect(page.getByTestId('plant-outcome')).toContainText('With the 120 mm crank, cutting takes about 2.4 times as long as the return.');
 await page.getByRole('button',{name:'Pause'}).click();
 await page.getByText('More',{exact:true}).click();
 await expect(page.getByTestId('plant-ratio')).toHaveText('2.39');
});
test('M05 without WebGL: poster rung with the live schematic, and no 3D code requested',async({page})=>{
 const requested:string[]=[];
 page.on('request',r=>requested.push(r.url()));
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,id:string,...rest:unknown[]){return /webgl/.test(id)?null:(original as (...a: unknown[])=>unknown).call(this,id,...rest);} as typeof original;});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-rung','poster');
 await expect(page.getByTestId('plant-poster').locator('svg.shaper-stage')).toHaveCount(1);
 await page.getByRole('button',{name:'Crank 80 mm'}).click();
 await page.getByRole('button',{name:'Play',exact:true}).click();
 await expect(page.getByTestId('plant-outcome')).toContainText('With the 80 mm crank, cutting takes about 1.7 times as long as the return.');
 expect(requested.filter(u=>/PlantStage|PlantScene|three/.test(u))).toEqual([]);
});
test('M05 2D Experiment requests no 3D code',async({page})=>{
 const requested:string[]=[];
 page.on('request',r=>requested.push(r.url()));
 await page.goto('/Theory-of-machines/#/lab/M05/experiment');
 await expect(page.getByTestId('try-shaper')).toBeVisible();
 expect(requested.filter(u=>/PlantStage|PlantScene|three/.test(u))).toEqual([]);
});
test('M05 the same case and angle carry between the 2D Experiment and the Plant visit',async({page})=>{
 await page.goto(url);
 await expect(page.getByTestId('plant-station')).toBeVisible();
 await page.getByRole('button',{name:'Crank 120 mm'}).click();
 await expect(page.getByRole('button',{name:'Crank 120 mm'})).toHaveAttribute('aria-pressed','true');
 await page.getByText('More',{exact:true}).click();
 await page.getByRole('link',{name:'Open the 2D experiment'}).click();
 await expect(page.getByTestId('try-shaper')).toBeVisible();
 await expect(page.getByLabel('Crank radius')).toHaveValue('120');
 await page.getByRole('slider',{name:'Handle: crank angle'}).evaluate(el=>{
  const input=el as HTMLInputElement;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(input,'90');
  input.dispatchEvent(new Event('input',{bubbles:true}));
 });
 await page.getByRole('link',{name:'Plant visit',exact:true}).click();
 await expect(page.getByTestId('plant-station')).toBeVisible();
 await expect(page.getByRole('button',{name:'Crank 120 mm'})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('button',{name:'Play',exact:true})).toBeVisible();
 // and back: the handle still shows the angle set in the 2D view
 await page.getByRole('link',{name:'Experiment',exact:true}).click();
 await expect(page.getByRole('slider',{name:'Handle: crank angle'})).toHaveValue('90');
});
