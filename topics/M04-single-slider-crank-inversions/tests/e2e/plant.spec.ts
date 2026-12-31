import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The M04 Plant station exists only in the preview build');
const url='/Theory-of-machines/#/lab/M04/experiment?sub=plant';
const stage=(page:Page)=>page.getByTestId('plant-stage');
const outcome=(page:Page)=>page.getByTestId('plant-outcome');
const noWebgl=()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,id:string,...rest:unknown[]){return /webgl/.test(id)?null:(original as (...a:unknown[])=>unknown).call(this,id,...rest);} as typeof HTMLCanvasElement.prototype.getContext;};
/** Set a range input the way a drag does: through the native setter and an input event, so React's onChange runs. */
const setSlider=(page:Page,name:string,value:number)=>page.getByRole('slider',{name,exact:true}).evaluate((el,v)=>{
 const input=el as HTMLInputElement;
 Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(input,String(v));
 input.dispatchEvent(new Event('input',{bubbles:true}));
},value);
const guess=(page:Page)=>page.getByRole('group',{name:'Your guess, optional'});
const HANDLE='Handle: crank angle';
/** Turn to both dead centres the way a learner does: a slow turn through the outer one, then the inner one. */
const seeBothEnds=async(page:Page)=>{for(const a of [30,0,90,170,180])await setSlider(page,HANDLE,a);};

/** The lowest text contrast inside the floating panel; 0 when a text has no opaque background inside the panel. */
const panelContrast=(page:Page)=>page.getByTestId('plant-panel').evaluate(panel=>{
 const pen=document.createElement('canvas').getContext('2d',{willReadFrequently:true})!;
 const rgba=(c:string)=>{pen.clearRect(0,0,1,1);pen.fillStyle=c;pen.fillRect(0,0,1,1);return [...pen.getImageData(0,0,1,1).data];};
 const lum=(c:number[])=>{const [r,g,b]=c.slice(0,3).map(v=>{const u=v/255;return u<=0.04045?u/12.92:((u+0.055)/1.055)**2.4;}) as [number,number,number];return 0.2126*r+0.7152*g+0.0722*b;};
 let lowest=21;
 for(const el of [panel,...panel.querySelectorAll('*')]){
  if(!el.getClientRects().length||el.closest('.sr-only')||![...el.childNodes].some(n=>n.nodeType===3&&n.textContent!.trim()))continue;
  let back:number[]|null=null;
  for(let n:Element|null=el;n&&panel.contains(n)&&!back;n=n.parentElement){const c=rgba(getComputedStyle(n).backgroundColor);if(c[3]===255)back=c;}
  if(!back)return 0;
  const a=lum(rgba(getComputedStyle(el).color)),b=lum(back);
  lowest=Math.min(lowest,(Math.max(a,b)+0.05)/(Math.min(a,b)+0.05));
 }
 return lowest;
});

test('M04 Plant station opens paused with a question, three crank choices, an optional guess and no outcome yet',async({page})=>{
 await page.goto(url);
 await expect(page.getByTestId('current-section')).toHaveText('Plant visit');
 await expect(stage(page)).toHaveAttribute('data-rung','full');
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect(page.locator('canvas')).toHaveCount(1);
 const station=page.getByTestId('plant-station');
 await expect(station.locator('.try-instruction')).toHaveCount(1);
 await expect(page.getByTestId('plant-question')).toHaveText('With a 40 mm crank, how far does the piston travel between its two ends?');
 await expect(outcome(page)).toHaveText('');
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 await expect(station.getByRole('group',{name:'Change the crank'}).getByRole('button')).toHaveCount(3);
 await expect(guess(page).getByRole('button')).toHaveCount(3);
 await expect(guess(page).getByRole('button').nth(1)).toHaveText('80 mm');
 await expect(page.getByTestId('plant-found')).toHaveText('Ends seen: 0 of 2');
 // X1 and PV3: the controls on screen stay few. Show the stroke, Reset, Labels, Next, More, the three cranks, three guesses, Play, the handle, Move, Hide and Look around: at most 16.
 const controls=station.locator('button,select,a[href],summary,input');
 const visible=await controls.evaluateAll(nodes=>nodes.filter(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&!n.closest('details:not([open]) > :not(summary)');}).map(n=>(n.getAttribute('aria-label')||n.textContent||n.tagName).trim().slice(0,30)));
 // PV4a adds precisely one display control. Preserve the existing bound on all lesson controls.
 expect(visible.filter(label=>label==='Inspect 360°')).toHaveLength(1);
 expect(visible.filter(label=>label!=='Inspect 360°').length,visible.join(' | ')).toBeLessThanOrEqual(16);
});

test('M04 Plant station: guess, turn to both ends, outcome from the model, then Show the stroke with the equation',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await guess(page).getByRole('button',{name:'40 mm'}).click();
 await expect(guess(page).getByRole('button',{name:'40 mm'})).toHaveAttribute('aria-pressed','true');
 await expect(outcome(page)).toHaveText(''); // a guess alone says nothing
 await setSlider(page,HANDLE,0);
 await expect(page.getByTestId('plant-found')).toHaveText('Ends seen: 1 of 2');
 await expect(outcome(page)).toHaveText(''); // one end is not the whole test
 await setSlider(page,HANDLE,180);
 await expect(page.getByTestId('plant-found')).toHaveText('Ends seen: 2 of 2');
 await expect(outcome(page)).toContainText('The piston travelled 80 mm between its two ends: twice the 40 mm crank.');
 await expect(outcome(page)).toContainText('You guessed 40 mm; the stroke is 80 mm.');
 await expect(outcome(page)).toContainText('180 mm from the crank pivot');
 await expect(outcome(page)).toContainText('and 100 mm with it folded back');
 // the guess is locked once the test is done
 await expect(guess(page).getByRole('button',{name:'80 mm'})).toBeDisabled();
 // nothing extra on the engine until it is asked for (X1): no ghost poses yet
 await expect(page.locator('canvas')).toHaveAttribute('data-ghosts','0');
 await page.getByRole('button',{name:'Show the stroke'}).click();
 await expect(page.getByTestId('stroke-mm')).toHaveText('80 mm');
 // the faint engine stands at both ends, and the ticks' sentence reads the steps from the model
 await expect(page.locator('canvas')).toHaveAttribute('data-ghosts','2');
 await expect(page.getByTestId('stroke-ghosts')).toContainText('The faint crank, rod and piston stand at the two ends');
 await expect(page.getByTestId('stroke-ghosts')).toContainText('3.9 mm between 150 and 180 degrees, 21.5 mm between 60 and 90 degrees');
 await expect(page.getByTestId('stroke-out')).toHaveText('180 mm');
 await expect(page.getByTestId('stroke-in')).toHaveText('100 mm');
 await expect(page.getByTestId('engine-stroke')).toHaveText('Stroke 80 mm');
 await page.getByText('Show the equation').click();
 await expect(page.getByTestId('stroke-equation')).toHaveText('stroke = (rod + crank) − (rod − crank) = (140 + 40) − (140 − 40) = 180 − 100 = 80 mm = 2 × 40 mm');
 await page.getByRole('button',{name:'Show the stroke'}).click();
 await expect(page.getByTestId('engine-stroke')).toHaveCount(0);
 await expect(page.locator('canvas')).toHaveAttribute('data-ghosts','0');
});

test('M04 Plant station: Play passes both ends by itself, and what did you learn appears after all three cranks',async({page})=>{
 test.setTimeout(120000);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 // Play is timed by the page clock, which software WebGL slows, so the test starts it just short of each end and waits for the crossing, not for a full turn.
 await setSlider(page,HANDLE,100);await setSlider(page,HANDLE,175); // neither moves passes an end
 await expect(page.getByTestId('plant-found')).toHaveText('Ends seen: 0 of 2');
 await page.getByRole('button',{name:'Play'}).click();
 await expect(page.getByRole('button',{name:'Pause'})).toBeVisible();
 await expect(page.getByTestId('plant-found')).toHaveText('Ends seen: 1 of 2',{timeout:25000}); // playback passed 180 degrees by itself
 await page.getByRole('button',{name:'Pause'}).click();
 await setSlider(page,HANDLE,345); // a long jump counts only where it lands, so 0 is not seen yet
 await expect(page.getByTestId('plant-found')).toHaveText('Ends seen: 1 of 2');
 await page.getByRole('button',{name:'Play'}).click();
 await expect(outcome(page)).toContainText('The piston travelled 80 mm',{timeout:25000}); // playback passed 0 degrees by itself
 await page.getByRole('button',{name:'Pause'}).click();
 for(const c of ['30 mm','50 mm']){
  await page.getByRole('group',{name:'Change the crank'}).getByRole('button',{name:c}).click();
  await expect(outcome(page)).toHaveText('');
  await seeBothEnds(page);
  await expect(outcome(page)).toContainText('The piston travelled '+(c==='30 mm'?'60':'100')+' mm');
 }
 await expect(outcome(page)).toContainText('Compared with the 40 mm crank: 10 mm more crank gives 20 mm more stroke.');
 await expect(page.getByTestId('plant-learned')).toContainText('You found strokes of 60 mm for a 30 mm crank, 80 mm for a 40 mm crank, 100 mm for a 50 mm crank.');
 await expect(page.getByTestId('plant-learned')).toContainText('Draft wording, faculty review pending.');
 await page.getByRole('button',{name:'Reset',exact:true}).click();
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 await expect(outcome(page)).toHaveText('');
 await expect(page.getByRole('button',{name:'40 mm (start)'})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByTestId('plant-found')).toHaveText('Ends seen: 0 of 2');
});

test('M04 Plant station: labels toggle, Move and Hide the panel, and the pins show their letters',async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const labels=page.getByRole('button',{name:'Labels'});
 await expect(page.locator('.engine-chip')).toHaveCount(4);
 await expect(page.locator('.engine-pin')).toHaveCount(3);
 await labels.click();
 await expect(page.locator('.engine-chip')).toHaveCount(0);
 await labels.click();
 await expect(page.locator('.engine-chip')).toHaveCount(4);
 const panel=page.getByTestId('plant-panel'),grip=page.getByTestId('plant-grip');
 await expect(panel).toBeVisible();
 // The panel is filled, and every text in it stands at 4.5 to 1 or better against its own background, in both themes.
 for(const theme of ['light','dark']){
  const control=page.locator('.app-header').getByRole('button',{name:theme==='dark'?'Switch to dark theme':'Switch to light theme'});
  if(await control.count())await control.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  await expect.poll(()=>panelContrast(page),{message:theme}).toBeGreaterThanOrEqual(4.5);
 }
 const before=await panel.boundingBox();
 await grip.focus();
 await page.keyboard.press('ArrowLeft');
 await expect.poll(async()=>(await panel.boundingBox())!.x).toBeLessThan(before!.x);
 await page.keyboard.press('Home');
 await expect.poll(async()=>Math.round((await panel.boundingBox())!.x)).toBe(Math.round(before!.x));
 await page.getByTestId('plant-hide').click();
 await expect(panel).toBeHidden();
 await page.getByRole('button',{name:'Guess and test'}).click();
 await expect(panel).toBeVisible();
});

test('M04 Plant station: the chips and pin letters stay on the stage and clear of the panel at 1280 wide',async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const s=(await stage(page).boundingBox())!,p=(await page.getByTestId('plant-panel').boundingBox())!;
 const chips=await page.locator('.engine-chip').evaluateAll(n=>n.map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};}));
 for(const c of chips){
  expect(c.x).toBeGreaterThanOrEqual(s.x);expect(c.x+c.w).toBeLessThanOrEqual(s.x+s.width);expect(c.y).toBeGreaterThanOrEqual(s.y);expect(c.y+c.h).toBeLessThanOrEqual(s.y+s.height);
  const overlap=c.x<p.x+p.width&&c.x+c.w>p.x&&c.y<p.y+p.height&&c.y+c.h>p.y;
  expect(overlap,'a chip sits under the panel').toBe(false);
 }
});

test('M04 without WebGL: poster rung with the live schematic, the same guess, test and outcome, and no 3D code requested',async({page})=>{
 const requested:string[]=[];
 page.on('request',r=>requested.push(r.url()));
 await page.addInitScript(noWebgl);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-rung','poster');
 await expect(page.getByTestId('plant-poster').locator('svg.sc-stage')).toHaveCount(1);
 await guess(page).getByRole('button',{name:'80 mm'}).click();
 await seeBothEnds(page);
 await expect(outcome(page)).toContainText('You guessed 80 mm: that matches.');
 expect(requested.filter(u=>/PlantStage|PlantScene|three|\.hdr|engine-/.test(u))).toEqual([]);
});

test('M04 2D Experiment requests no 3D code',async({page})=>{
 const requested:string[]=[];
 page.on('request',r=>requested.push(r.url()));
 await page.goto('/Theory-of-machines/#/lab/M04/experiment');
 await expect(page.getByTestId('try-slider')).toBeVisible();
 expect(requested.filter(u=>/PlantStage|PlantScene|three|\.hdr|engine-/.test(u))).toEqual([]);
});

test('M04 the same crank and angle carry between the 2D Experiment and the Plant visit',async({page})=>{
 await page.goto(url);
 await expect(page.getByTestId('plant-station')).toBeVisible();
 await page.getByRole('group',{name:'Change the crank'}).getByRole('button',{name:'50 mm'}).click();
 await setSlider(page,HANDLE,120);
 await page.getByText('More',{exact:true}).click();
 await page.getByRole('link',{name:'Open the 2D experiment'}).click();
 await expect(page.getByTestId('try-slider')).toBeVisible();
 await expect(page.getByLabel('Crank length')).toHaveValue('50');
 await expect(page.getByRole('slider',{name:HANDLE})).toHaveValue('120');
 await page.getByLabel('Crank length').selectOption('30');
 await page.getByRole('link',{name:'Plant visit',exact:true}).click();
 await expect(page.getByRole('group',{name:'Change the crank'}).getByRole('button',{name:'30 mm'})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('slider',{name:HANDLE,exact:true})).toHaveValue('120');
});

test('M04 Plant station fits a phone: no sideways scroll, panel below the stage, nothing hidden by the stage',async({page})=>{
 await page.setViewportSize({width:360,height:740});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
 expect(overflow).toBeLessThanOrEqual(0);
 const s=(await stage(page).boundingBox())!,p=(await page.getByTestId('plant-panel').boundingBox())!;
 expect(p.y).toBeGreaterThanOrEqual(s.y+s.height-1); // below the stage, not over it
 await expect(page.getByTestId('plant-grip')).toBeHidden();
 await seeBothEnds(page);
 await expect(outcome(page)).toContainText('The piston travelled 80 mm');
});

test('M04 Plant station: no accessibility violations in 3D with the stroke open, and on the poster',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await seeBothEnds(page);
 await page.getByRole('button',{name:'Show the stroke'}).click();
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
 await page.getByText('More',{exact:true}).click();
 await page.getByLabel('View quality').selectOption('poster');
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
});

test('M04 Plant station: the lighting map falls back to the procedural room light if the house map fails',async({page})=>{
 // the light map is shipped gzipped as <name>.hdr-<hash>.gz (plan item P1-1); the count shows that the request was really made and stopped
 let stopped=0;
 await page.route(/\.hdr-[\w-]{8}\.gz$/,route=>{stopped+=1;return route.abort();});
 await page.goto(url);
 await expect.poll(()=>stopped).toBe(1);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect(page.locator('canvas')).toHaveAttribute('data-environment','room');
 await expect(page.getByTestId('plant-question')).toBeVisible();
});

// Owner report, 17 December 2026: the engine did not run. A host that reports the page as hidden while it is on screen stopped Play at the first frame.
test('M04 Plant station: Play keeps turning the engine even when the host reports the page hidden',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true});});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const angle=async()=>Number(await page.getByRole('slider',{name:HANDLE,exact:true}).inputValue());
 const start=await angle();
 await page.getByRole('button',{name:'Play'}).click();
 await expect(page.getByRole('button',{name:'Pause'})).toBeVisible();
 await expect.poll(angle,{timeout:25000}).toBeGreaterThan(start+10);
 await expect(page.getByRole('button',{name:'Pause'})).toBeVisible(); // still running, not stopped by the hidden flag
 await page.getByRole('button',{name:'Pause'}).click();
});
