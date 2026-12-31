import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The M07 Plant station exists only in the preview build');
const url='/Theory-of-machines/#/lab/M07/experiment?sub=plant';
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
const HANDLE='Handle: angle from the stop';
const windows=(page:Page)=>page.getByRole('group',{name:"Choose a 10 degree window of the handle's swing"});
const windowButton=(page:Page,id:'Opening end'|'Middle'|'Last 10°')=>windows(page).getByRole('button',{name:new RegExp('^'+id)});
/** Lower the handle through a window the way a drag does: steps of at most 10 degrees, so the ends on the way are passed. */
const lower=async(page:Page,from:number,to:number)=>{for(let h=from-5;h>to;h-=5)await setSlider(page,HANDLE,h);await setSlider(page,HANDLE,to);};
const doAll=async(page:Page)=>{
 await windowButton(page,'Opening end').click();await lower(page,100,90);
 await windowButton(page,'Middle').click();await lower(page,60,50);
 await windowButton(page,'Last 10°').click();await lower(page,15,5);
};

test('M07 Plant station opens paused with a question, three windows, an optional guess and no outcome yet',async({page})=>{
 await page.goto(url);
 await expect(page.getByTestId('current-section')).toHaveText('Plant visit');
 await expect(stage(page)).toHaveAttribute('data-rung','full');
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect(page.locator('canvas')).toHaveCount(1);
 const station=page.getByTestId('plant-station');
 await expect(station.locator('.try-instruction')).toHaveText('Lower the handle and watch the jaw.');
 await expect(page.getByTestId('plant-question')).toHaveText('The handle turns the same 10° at three places in its swing. Where does the jaw move the most?');
 await expect(outcome(page)).toHaveText('');
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 await expect(windows(page).getByRole('button')).toHaveCount(3);
 await expect(guess(page).getByRole('button')).toHaveCount(3);
 await expect(page.getByTestId('plant-found')).toHaveText('Ends reached: 0 of 2');
 await expect(page.getByTestId('plant-prompt')).toHaveText('Lower the handle from 60° to 50°.');
 await expect(page.getByTestId('plant-readout')).toHaveText('Handle 105° · Jaw 162.4 mm along its arc');
 // X1 and PV3: the controls on screen stay few. Show toggle position, Reset, Labels, Next, More, three guesses, three windows, Play, the handle, Move, Hide and Look around: at most 17.
 const controls=station.locator('button,select,a[href],summary,input');
 const visible=await controls.evaluateAll(nodes=>nodes.filter(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&!n.closest('details:not([open]) > :not(summary)');}).map(n=>(n.getAttribute('aria-label')||n.textContent||n.tagName).trim().slice(0,30)));
 // PV4a adds precisely one display control. Preserve the existing bound on all lesson controls.
 expect(visible.filter(label=>label==='Inspect 360°')).toHaveLength(1);
 expect(visible.filter(label=>label!=='Inspect 360°').length,visible.join(' | ')).toBeLessThanOrEqual(17);
});

test('M07 Plant station: guess, lower the handle through the middle window, outcome from the model',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await guess(page).getByRole('button',{name:'Guess: Last 10° before the links line up'}).click();
 await expect(guess(page).getByRole('button',{name:'Guess: Last 10° before the links line up'})).toHaveAttribute('aria-pressed','true');
 await expect(outcome(page)).toHaveText(''); // a guess alone says nothing
 await setSlider(page,HANDLE,60);
 await expect(page.getByTestId('plant-found')).toHaveText('Ends reached: 1 of 2');
 await expect(outcome(page)).toHaveText(''); // part of the window is not the whole test
 await setSlider(page,HANDLE,55);await setSlider(page,HANDLE,50);
 await expect(page.getByTestId('plant-readout')).toHaveText('Handle 50° · Jaw 68.0 mm along its arc');
 await expect(outcome(page)).toHaveText('With the handle going from 60° to 50°, the jaw moved 21.6 mm along its arc.');
 // the guess is locked once a window is tested, and says nothing about it until all three are done
 await expect(guess(page).getByRole('button',{name:'Guess: Middle'})).toBeDisabled();
});

test('M07 Plant station: all three windows, then the comparison, the guess line and what did you learn; Reset clears it',async({page})=>{
 test.setTimeout(120000);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await guess(page).getByRole('button',{name:'Guess: Last 10° before the links line up'}).click();
 await doAll(page);
 await expect(outcome(page)).toHaveText('With the handle going from 15° to 5°, the jaw moved 3.9 mm along its arc. It moved most in the middle and least in the last 10° before the links line up. You guessed last 10° before the links line up; the jaw moved most in the middle. Show toggle position explains why.');
 await expect(page.getByTestId('plant-learned')).toContainText('13.7 mm, 21.6 mm, 3.9 mm');
 await expect(page.getByTestId('plant-learned')).toContainText('on the stop, 5° further, it has come back 0.8 mm');
 await expect(page.getByTestId('plant-learned')).toContainText('Draft wording, faculty review pending.');
 await page.getByRole('button',{name:'Reset',exact:true}).click();
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 await expect(outcome(page)).toHaveText('');
 await expect(page.getByTestId('plant-found')).toHaveText('Ends reached: 0 of 2');
 await expect(page.getByTestId('plant-readout')).toHaveText('Handle 105° · Jaw 162.4 mm along its arc');
 await expect(guess(page).getByRole('button',{name:'Guess: Middle'})).toBeEnabled();
});

test('M07 Plant station: a matching guess is confirmed, and choosing the same guess twice clears it',async({page})=>{
 test.setTimeout(120000);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const middle=guess(page).getByRole('button',{name:'Guess: Middle'});
 await middle.click();await expect(middle).toHaveAttribute('aria-pressed','true');
 await middle.click();await expect(middle).toHaveAttribute('aria-pressed','false');
 await middle.click();
 await doAll(page);
 await expect(outcome(page)).toContainText('You guessed middle: that matches.');
});

test('M07 Plant station: choosing a window puts the handle at its start; Show toggle position gives the numbers and the equation',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await windowButton(page,'Last 10°').click();
 await expect(page.getByTestId('plant-prompt')).toHaveText('Lower the handle from 15° to 5°.');
 await expect(page.getByTestId('plant-readout')).toHaveText('Handle 15° · Jaw 3.9 mm along its arc');
 await expect(page.getByTestId('plant-found')).toHaveText('Ends reached: 1 of 2');
 await setSlider(page,HANDLE,5);
 // nothing extra on the clamp until it is asked for (X1): no ghost pose yet
 await expect(page.locator('canvas')).toHaveAttribute('data-ghosts','0');
 await page.getByRole('button',{name:'Show toggle position'}).click();
 await expect(page.getByTestId('line-angle')).toHaveText('180.0°');
 // the faint clamp stands in the toggle position, and the rate bar is empty there
 await expect(page.locator('canvas')).toHaveAttribute('data-ghosts','1');
 await expect(page.getByTestId('line-ghost')).toContainText('The faint clamp stands in the toggle position, handle at 5°');
 await expect(page.getByTestId('line-rate-bar')).toHaveAttribute('data-share','0.000');
 await expect(page.getByTestId('line-rate-text')).toHaveText('Jaw movement per degree of handle: 0.00 mm here; the most anywhere in the swing is 2.25 mm, with the handle at 45°.');
 await setSlider(page,HANDLE,45);
 await expect(page.getByTestId('line-rate-bar')).toHaveAttribute('data-share','1.000');
 await setSlider(page,HANDLE,5);
 await expect(page.getByTestId('line-rate')).toHaveText('0.00 mm');
 await expect(page.getByTestId('line-over')).toHaveText('0.8 mm');
 await page.getByText('Show the equation').click();
 await expect(page.getByTestId('line-equation')).toContainText('β = 180.0°');
 await setSlider(page,HANDLE,60);
 await expect(page.getByTestId('line-rate')).toHaveText('2.08 mm');
 await page.getByRole('button',{name:'Show toggle position'}).click();
 await expect(page.getByTestId('line-panel')).toHaveCount(0);
});

test('M07 Plant station: Play lowers the handle at a steady pace and counts the ends it passes',async({page})=>{
 test.setTimeout(120000);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const angle=async()=>Number(await page.getByRole('slider',{name:HANDLE,exact:true}).inputValue());
 const before=await angle();
 await page.getByRole('button',{name:'Play'}).click();
 await expect(page.getByRole('button',{name:'Pause'})).toBeVisible();
 await expect.poll(angle,{timeout:60000}).toBeLessThan(before-8); // moved on, lowering
 await page.getByRole('button',{name:'Pause'}).click();
 await expect(page.getByRole('button',{name:'Play'})).toBeVisible();
});

test('M07 Plant station: labels toggle, Move and Hide the panel, and the pins show their letters',async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const labels=page.getByRole('button',{name:'Labels'});
 await expect(page.locator('.clamp-chip')).toHaveCount(6);
 await expect(page.locator('.clamp-pin')).toHaveCount(4);
 await labels.click();
 await expect(page.locator('.clamp-chip')).toHaveCount(0);
 await labels.click();
 await expect(page.locator('.clamp-chip')).toHaveCount(6);
 const panel=page.getByTestId('plant-panel'),grip=page.getByTestId('plant-grip');
 await expect(panel).toBeVisible();
 await page.getByTestId('plant-hide').click();
 await expect(panel).toBeHidden();
 await page.getByRole('button',{name:'Guess and test'}).click();
 await expect(panel).toBeVisible();
 await expect(grip).toBeVisible();
});

test('M07 Plant station: the chips stay on the stage and clear of the panel at 1280 wide, open and closed',async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 for(const h of [105,5]){
  await setSlider(page,HANDLE,h);
  const s=(await stage(page).boundingBox())!,p=(await page.getByTestId('plant-panel').boundingBox())!;
  const chips=await page.locator('.clamp-chip').evaluateAll(n=>n.map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};}));
  for(const c of chips){
   expect(c.x).toBeGreaterThanOrEqual(s.x);expect(c.x+c.w).toBeLessThanOrEqual(s.x+s.width);expect(c.y).toBeGreaterThanOrEqual(s.y);expect(c.y+c.h).toBeLessThanOrEqual(s.y+s.height);
   const overlap=c.x<p.x+p.width&&c.x+c.w>p.x&&c.y<p.y+p.height&&c.y+c.h>p.y;
   expect(overlap,'a chip sits under the panel').toBe(false);
  }
 }
});

test('M07 without WebGL: poster rung with the live schematic, the same guess, test and outcome, and no 3D code requested',async({page})=>{
 const requested:string[]=[];
 page.on('request',r=>requested.push(r.url()));
 await page.addInitScript(noWebgl);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-rung','poster');
 await expect(page.getByTestId('plant-poster').locator('svg')).not.toHaveCount(0);
 await guess(page).getByRole('button',{name:'Guess: Middle'}).click();
 await doAll(page);
 await expect(outcome(page)).toContainText('You guessed middle: that matches.');
 expect(requested.filter(u=>/PlantStage|PlantScene|three|\.hdr|clamp-/.test(u))).toEqual([]);
});

test('M07 2D Experiment: one handle, an observation after the first move, and no 3D code requested',async({page})=>{
 const requested:string[]=[];
 page.on('request',r=>requested.push(r.url()));
 await page.goto('/Theory-of-machines/#/lab/M07/experiment');
 await expect(page.getByTestId('try-toggle')).toBeVisible();
 await expect(page.getByTestId('observation')).toHaveText('');
 await setSlider(page,HANDLE,50);
 await expect(page.getByTestId('observation')).toContainText('The jaw has moved 68.0 mm along its arc from its lowest point');
 await setSlider(page,HANDLE,10);
 await expect(page.getByTestId('observation')).toContainText('The links are nearly in a line, so the jaw barely moves.');
 await page.getByText('More',{exact:true}).click();
 await expect(page.getByTestId('tg-angle')).toHaveText('172.8°');
 expect(requested.filter(u=>/PlantStage|PlantScene|three|\.hdr|clamp-/.test(u))).toEqual([]);
});

test('M07 Plant station fits a phone: no sideways scroll, panel below the stage, nothing hidden by the stage',async({page})=>{
 await page.setViewportSize({width:360,height:740});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
 expect(overflow).toBeLessThanOrEqual(0);
 const s=(await stage(page).boundingBox())!,p=(await page.getByTestId('plant-panel').boundingBox())!;
 expect(p.y).toBeGreaterThanOrEqual(s.y+s.height-1); // below the stage, not over it
 await expect(page.getByTestId('plant-grip')).toBeHidden();
 await doAll(page);
 await expect(outcome(page)).toContainText('With the handle going from 15° to 5°, the jaw moved 3.9 mm along its arc.');
});

test('M07 Plant station: no accessibility violations in 3D with Show toggle position open, and on the poster',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await lower(page,105,50);
 await page.getByRole('button',{name:'Show toggle position'}).click();
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
 await page.getByText('More',{exact:true}).click();
 await page.getByLabel('View quality').selectOption('poster');
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
});

test('M07 Plant station: the lighting map falls back to the procedural room light if the shop map fails',async({page})=>{
 // the light map is shipped gzipped as <name>.hdr-<hash>.gz (plan item P1-1); the count shows that the request was really made and stopped
 let stopped=0;
 await page.route(/\.hdr-[\w-]{8}\.gz$/,route=>{stopped+=1;return route.abort();});
 await page.goto(url);
 await expect.poll(()=>stopped).toBe(1);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect(page.locator('canvas')).toHaveAttribute('data-environment','room');
 await expect(page.getByTestId('plant-question')).toBeVisible();
});

// Owner report on the engine station, 17 December 2026: a host that reports the page as hidden while it is on screen must not stop Play.
test('M07 Plant station: Play keeps moving the handle even when the host reports the page hidden',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true});});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const angle=async()=>Number(await page.getByRole('slider',{name:HANDLE,exact:true}).inputValue());
 const start=await angle();
 await page.getByRole('button',{name:'Play'}).click();
 await expect(page.getByRole('button',{name:'Pause'})).toBeVisible();
 await expect.poll(angle,{timeout:25000}).toBeLessThan(start-8);
 await page.getByRole('button',{name:'Pause'}).click();
});

test('M07: the handle is one session across the 2D Experiment and the Plant visit (N6, X3)',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toBeVisible();
 await setSlider(page,HANDLE,50);
 await expect(page.getByTestId('plant-readout')).toHaveText('Handle 50° · Jaw 68.0 mm along its arc');
 await page.getByText('More',{exact:true}).click();
 await page.getByRole('link',{name:'Open the 2D experiment'}).click();
 await expect(page.getByTestId('try-toggle')).toBeVisible();
 await expect(page.getByRole('slider',{name:HANDLE,exact:true})).toHaveValue('50');
 await expect(page.getByTestId('observation')).toContainText('The jaw has moved 68.0 mm along its arc from its lowest point');
 await setSlider(page,HANDLE,20);
 await page.getByRole('link',{name:'Plant visit',exact:true}).first().click();
 await expect(stage(page)).toBeVisible();
 await expect(page.getByTestId('plant-readout')).toHaveText(/^Handle 20° · /);
});

/** The fill and text colour of an element, and the lowest text contrast inside it with see-through layers blended; 0 when a text has no opaque background inside the element. */
const paint=(page:Page,id:string)=>page.getByTestId(id).evaluate(root=>{
 const pen=document.createElement('canvas').getContext('2d',{willReadFrequently:true})!;
 const rgba=(c:string)=>{pen.clearRect(0,0,1,1);pen.fillStyle=c;pen.fillRect(0,0,1,1);return [...pen.getImageData(0,0,1,1).data];};
 const over=(top:number[],under:number[])=>[0,1,2].map(i=>top[i]!*top[3]!/255+under[i]!*(1-top[3]!/255));
 const lum=(c:number[])=>{const [r,g,b]=c.slice(0,3).map(v=>{const u=v/255;return u<=0.04045?u/12.92:((u+0.055)/1.055)**2.4;}) as [number,number,number];return 0.2126*r+0.7152*g+0.0722*b;};
 const lowest=()=>{
  let low=21,texts=0;
  for(const el of [root,...root.querySelectorAll('*')]){
   if(!el.getClientRects().length||el.closest('.sr-only')||![...el.childNodes].some(n=>n.nodeType===3&&n.textContent!.trim()))continue;
   texts++;
   const layers:number[][]=[];
   for(let n:Element|null=el;n&&root.contains(n)&&layers.at(-1)?.[3]!==255;n=n.parentElement)layers.push(rgba(getComputedStyle(n).backgroundColor));
   if(layers.at(-1)![3]!==255)return 0;
   const back=layers.reduceRight((under,top)=>over(top,under),[0,0,0]);
   const a=lum(over(rgba(getComputedStyle(el).color),back)),b=lum(back);
   low=Math.min(low,(Math.max(a,b)+0.05)/(Math.min(a,b)+0.05));
  }
  return texts?low:0;
 };
 const probe=document.createElement('i');probe.style.cssText='background:var(--surface);color:var(--text)';root.append(probe);
 const colours=(el:Element)=>{const s=getComputedStyle(el);return s.backgroundColor+' / '+s.color;},is=colours(root),wanted=colours(probe);probe.remove();
 return {is,wanted,lowest:lowest()};
});

test('M07 Plant station: the floating panel and its reopen button are filled and their text is readable in light and dark',async({page},info)=>{
 test.setTimeout(120000);
 await page.setViewportSize({width:1280,height:900});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await guess(page).getByRole('button').first().click(); // a chosen guess has its own colours
 const soft=expect.configure({soft:true,timeout:20000}); // beside a 3D scene drawn in software, one reading alone can take over 5 s on the pull request runner
 for(const theme of ['light','dark']){
  const control=page.locator('.app-header').getByRole('button',{name:theme==='dark'?'Switch to dark theme':'Switch to light theme'});
  if(await control.count())await control.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  for(const part of ['plant-panel','plant-reopen']){
   if(part==='plant-reopen')await page.getByTestId('plant-hide').click();
   await expect(page.getByTestId(part)).toBeVisible();
   await soft.poll(async()=>{const p=await paint(page,part);return p.is===p.wanted?'filled':`${p.is}, not ${p.wanted}`;},{message:`${part} ${theme}: fill`}).toBe('filled');
   await soft.poll(async()=>(await paint(page,part)).lowest,{message:`${part} ${theme}: contrast`}).toBeGreaterThanOrEqual(4.5);
   const p=await paint(page,part);
   info.annotations.push({type:'contrast',description:`M07 ${part} ${theme} ${p.is} ${p.lowest.toFixed(2)}`});
  }
  await page.getByTestId('plant-reopen').getByRole('button').click();
 }
});
