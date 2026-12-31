import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The M08 Plant station exists only in the preview build');
const url='/Theory-of-machines/#/lab/M08/experiment?sub=plant';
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
const cases=(page:Page)=>page.getByRole('group',{name:'Case'});
const ACROSS='Peg across (mm)',UP='Peg up (mm)',TURN='Turn of the wiper (percent)';
/** Put the peg at (x, y) and turn the wiper the full way, the way a learner does with the sliders. */
const tryPeg=async(page:Page,x:number,y:number)=>{await setSlider(page,ACROSS,x);await setSlider(page,UP,y);await setSlider(page,TURN,100);};

test('M08 Plant station opens paused with a question, an optional guess, two cases, the peg and the turn, and no outcome yet',async({page})=>{
 await page.goto(url);
 await expect(page.getByTestId('current-section')).toHaveText('Plant visit');
 await expect(stage(page)).toHaveAttribute('data-rung','full');
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect(page.locator('canvas')).toHaveCount(1);
 const station=page.getByTestId('plant-station');
 await expect(station.locator('.try-instruction')).toHaveText('Move the peg, then swing the wiper.');
 await expect(page.getByTestId('plant-question')).toHaveText('The wiper must turn from the first position to the second. How many peg positions can do it?');
 await expect(outcome(page)).toHaveText('');
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 await expect(cases(page).getByRole('button')).toHaveCount(2);
 await expect(guess(page).getByRole('button')).toHaveCount(3);
 await expect(page.getByTestId('plant-found')).toHaveText('Pegs tried: 0 · Pivot found: not yet');
 await expect(page.getByTestId('plant-readout')).toHaveText('Peg (-20, 15) mm · Turn 0° of 90°');
 // X1 and PV3: the controls on screen stay few. Three guesses, two cases, three sliders, Swing, Show the centre lines, Reset, Labels, Next, More, Move, Hide and Look around: at most 18.
 const controls=station.locator('button,select,a[href],summary,input');
 const visible=await controls.evaluateAll(nodes=>nodes.filter(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&!n.closest('details:not([open]) > :not(summary)');}).map(n=>(n.getAttribute('aria-label')||n.textContent||n.tagName).trim().slice(0,30)));
 // PV4a adds precisely one display control. Preserve the existing bound on all lesson controls.
 expect(visible.filter(label=>label==='Inspect 360°')).toHaveLength(1);
 expect(visible.filter(label=>label!=='Inspect 360°').length,visible.join(' | ')).toBeLessThanOrEqual(18);
});

test('M08 Plant station: a peg off the pivot misses by the model\'s distance; the right peg lands on both marks and, after a miss, the learned line follows',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await guess(page).getByRole('button',{name:'Guess: Only one place'}).click();
 await setSlider(page,TURN,100);
 await expect(outcome(page)).toHaveText('The wiper turned 90° about the peg at (-20, 15) mm. Mark A landed 35.4 mm from its target and mark B 35.4 mm: the blade points the right way but is in the wrong place.');
 await expect(page.getByTestId('plant-found')).toHaveText('Pegs tried: 1 · Pivot found: not yet');
 await expect(guess(page).getByRole('button',{name:'Guess: Anywhere'})).toBeDisabled(); // the guess locks after the first swing
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 await tryPeg(page,0,0);
 await expect(outcome(page)).toHaveText('The wiper turned 90° about the peg at (0, 0) mm and the blade landed on both marks.');
 await expect(page.getByTestId('plant-found')).toHaveText('Pegs tried: 2 · Pivot found: yes');
 await expect(page.getByTestId('plant-learned')).toContainText('exactly one pivot, (0, 0) mm');
 await expect(page.getByTestId('plant-learned')).toContainText('1.41 mm for each millimetre');
 await expect(page.getByTestId('plant-learned')).toContainText('You guessed only one place: that matches.');
 await setSlider(page,ACROSS,1); // a new peg puts the wiper back at the first position
 await expect(page.getByTestId('plant-readout')).toHaveText('Peg (1, 0) mm · Turn 0° of 90°');
 await setSlider(page,TURN,100);
 await expect(outcome(page)).toContainText('Mark A landed 1.4 mm from its target and mark B 1.4 mm');
});

test('M08 Plant station: finding the pivot first asks for one more try before the learned line appears',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await tryPeg(page,0,0);
 await expect(outcome(page)).toHaveText('The wiper turned 90° about the peg at (0, 0) mm and the blade landed on both marks. Now move the peg a little and swing again: does any other peg work?');
 await expect(page.getByTestId('plant-found')).toHaveText('Pegs tried: 1 · Pivot found: yes');
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 await setSlider(page,ACROSS,1);await setSlider(page,TURN,100);
 await expect(page.getByTestId('plant-learned')).toContainText('exactly one pivot, (0, 0) mm');
});

test('M08 Plant station: Case 2 has its own pivot, (5, -10), and a 53 degree turn; Case 1 findings stay',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await tryPeg(page,0,0);
 await expect(page.getByTestId('plant-found')).toHaveText('Pegs tried: 1 · Pivot found: yes');
 await cases(page).getByRole('button',{name:/^Case 2/}).click();
 await expect(page.getByTestId('plant-readout')).toHaveText('Peg (-20, 15) mm · Turn 0° of 53°');
 await expect(page.getByTestId('plant-found')).toHaveText('Pegs tried: 0 · Pivot found: not yet');
 await tryPeg(page,5,-10);
 await expect(outcome(page)).toContainText('The wiper turned 53° about the peg at (5, -10) mm and the blade landed on both marks.');
 await tryPeg(page,6,-10);
 await expect(page.getByTestId('plant-learned')).toContainText('(5, -10) mm');
 await expect(page.getByTestId('plant-learned')).toContainText('0.89 mm for each millimetre');
 await cases(page).getByRole('button',{name:/^Case 1/}).click();
 await expect(page.getByTestId('plant-found')).toHaveText('Pegs tried: 1 · Pivot found: yes');
});

test('M08 Plant station: Show the centre lines gives each distance and the crossing, and the equation',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await setSlider(page,ACROSS,10);await setSlider(page,UP,0);
 await page.getByRole('button',{name:'Show the centre lines'}).click();
 await expect(page.getByTestId('line-text')).toContainText('7.1 mm from that line');
 await expect(page.getByTestId('line-text')).toContainText('The lines cross at (0, 0) mm, the only place on both.');
 await page.getByText('Show the equation',{exact:true}).click();
 await expect(page.getByTestId('line-equation')).toContainText('2 sin(45.0°) × 10.0 mm = 14.1 mm');
 await page.getByRole('button',{name:'Show the centre lines'}).click();
 await expect(page.getByTestId('line-panel')).toHaveCount(0);
});

test('M08 Plant station: Swing the wiper turns it the full way at a steady pace and records the peg',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await page.getByRole('button',{name:'Swing the wiper'}).click();
 await expect(page.getByRole('button',{name:'Pause'})).toBeVisible();
 await expect(page.getByTestId('plant-readout')).toHaveText('Peg (-20, 15) mm · Turn 90° of 90°',{timeout:40000});
 await expect(page.getByRole('button',{name:'Swing the wiper'})).toBeVisible(); // it stops at the full turn
 await expect(page.getByTestId('plant-found')).toHaveText('Pegs tried: 1 · Pivot found: not yet');
});

test('M08 Plant station: labels toggle, Move and Hide the panel, and the marks show their letters',async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const labels=page.getByRole('button',{name:'Labels'});
 await expect(page.locator('.pivot-chip')).toHaveCount(5);
 await expect(page.locator('.pivot-pin')).toHaveCount(4);
 await labels.click();
 await expect(page.locator('.pivot-chip')).toHaveCount(0);
 await labels.click();
 await expect(page.locator('.pivot-chip')).toHaveCount(5);
 const panel=page.getByTestId('plant-panel'),grip=page.getByTestId('plant-grip');
 await expect(panel).toBeVisible();
 await page.getByTestId('plant-hide').click();
 await expect(panel).toBeHidden();
 await page.getByRole('button',{name:'Guess and test'}).click();
 await expect(panel).toBeVisible();
 await expect(grip).toBeVisible();
});

test('M08 Plant station: the chips stay on the stage and clear of the panel at 1280 wide, at the start and with the peg moved',async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 for(const [x,y,t] of [[-20,15,0],[0,0,100],[50,-40,100]] as const){
  await setSlider(page,ACROSS,x);await setSlider(page,UP,y);await setSlider(page,TURN,t);
  const s=(await stage(page).boundingBox())!,p=(await page.getByTestId('plant-panel').boundingBox())!;
  const chips=await page.locator('.pivot-chip').evaluateAll(n=>n.map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};}));
  for(const c of chips){
   expect(c.x).toBeGreaterThanOrEqual(s.x);expect(c.x+c.w).toBeLessThanOrEqual(s.x+s.width);expect(c.y).toBeGreaterThanOrEqual(s.y);expect(c.y+c.h).toBeLessThanOrEqual(s.y+s.height);
   const overlap=c.x<p.x+p.width&&c.x+c.w>p.x&&c.y<p.y+p.height&&c.y+c.h>p.y;
   expect(overlap,'a chip sits under the panel').toBe(false);
  }
 }
});

test('M08 without WebGL: poster rung with the live drawing, the same guess, test and outcome, and no 3D code requested',async({page})=>{
 const requested:string[]=[];
 page.on('request',r=>requested.push(r.url()));
 await page.addInitScript(noWebgl);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-rung','poster');
 await expect(page.getByTestId('plant-poster').locator('svg')).not.toHaveCount(0);
 await guess(page).getByRole('button',{name:'Guess: Only one place'}).click();
 await tryPeg(page,0,0);
 await tryPeg(page,2,2);
 await expect(page.getByTestId('plant-learned')).toContainText('You guessed only one place: that matches.');
 expect(requested.filter(u=>/PlantStage|PlantScene|three|\.hdr|pivot-/.test(u))).toEqual([]);
});

test('M08 2D Experiment: the same peg and wiper, an observation after the first move, and no 3D code requested',async({page})=>{
 const requested:string[]=[];
 page.on('request',r=>requested.push(r.url()));
 await page.goto('/Theory-of-machines/#/lab/M08/experiment');
 await expect(page.getByTestId('try-find')).toBeVisible();
 await expect(page.getByTestId('observation')).toHaveText('');
 await setSlider(page,TURN,100);
 await expect(page.getByTestId('observation')).toContainText('Mark A landed 35.4 mm from its target and mark B 35.4 mm');
 await setSlider(page,ACROSS,0);await setSlider(page,UP,0);await setSlider(page,TURN,100);
 await expect(page.getByTestId('observation')).toContainText('landed on both marks');
 await page.getByText('More',{exact:true}).click();
 await expect(page.getByTestId('fp-found')).toHaveText('Pegs tried: 2 · Pivot found: yes');
 expect(requested.filter(u=>/PlantStage|PlantScene|three|\.hdr|pivot-/.test(u))).toEqual([]);
});

test('M08 2D Experiment: the drawing widens so the landing is never clipped at the far corner of the peg range (Codex P2 on PR 60)',async({page})=>{
 await page.goto('/Theory-of-machines/#/lab/M08/experiment');
 const svg=page.locator('svg.fp-stage');
 const box=async()=>{const [x=0,y=0,w=0,h=0]=(await svg.getAttribute('viewBox'))!.split(' ').map(Number);return {x,y,w,h};};
 const home=await box();
 await setSlider(page,ACROSS,60);await setSlider(page,UP,-45);await setSlider(page,TURN,100);
 const far=await box();
 expect(far.w).toBeGreaterThan(home.w);expect(far.h).toBeGreaterThan(home.h);
 // SVG y is flipped: the landed mark A is at (15, -85) mm, that is svg y = 85, which must sit inside the viewBox
 expect(far.y+far.h).toBeGreaterThan(85);expect(far.y).toBeLessThanOrEqual(home.y);
 await setSlider(page,ACROSS,-20);await setSlider(page,UP,15);
 expect(await box()).toEqual(home);
});

test('M08 Plant station fits a phone: no sideways scroll, panel below the stage, nothing hidden by the stage',async({page})=>{
 await page.setViewportSize({width:360,height:740});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
 expect(overflow).toBeLessThanOrEqual(0);
 const s=(await stage(page).boundingBox())!,p=(await page.getByTestId('plant-panel').boundingBox())!;
 expect(p.y).toBeGreaterThanOrEqual(s.y+s.height-1); // below the stage, not over it
 await expect(page.getByTestId('plant-grip')).toBeHidden();
 await tryPeg(page,0,0);
 await expect(outcome(page)).toContainText('landed on both marks');
});

test('M08 Plant station: no accessibility violations in 3D with the centre lines open, and on the poster',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await tryPeg(page,10,0);
 await page.getByRole('button',{name:'Show the centre lines'}).click();
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
 await page.getByText('More',{exact:true}).click();
 await page.getByLabel('View quality').selectOption('poster');
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
});

test('M08 Plant station: the lighting map falls back to the procedural room light if the office map fails',async({page})=>{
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
test('M08 Plant station: Swing keeps turning the wiper even when the host reports the page hidden',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true});});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const turn=async()=>Number(await page.getByRole('slider',{name:TURN,exact:true}).inputValue());
 await page.getByRole('button',{name:'Swing the wiper'}).click();
 await expect.poll(turn,{timeout:25000}).toBeGreaterThan(8);
});

test('M08: the peg, the turn and the case are one session across the 2D Experiment and the Plant visit (N6, X3)',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toBeVisible();
 await setSlider(page,ACROSS,12);await setSlider(page,UP,-7);await setSlider(page,TURN,40);
 await page.getByText('More',{exact:true}).click();
 await page.getByRole('link',{name:'Open the 2D experiment'}).click();
 await expect(page.getByTestId('try-find')).toBeVisible();
 await expect(page.getByRole('slider',{name:ACROSS,exact:true})).toHaveValue('12');
 await expect(page.getByRole('slider',{name:UP,exact:true})).toHaveValue('-7');
 await expect(page.getByRole('slider',{name:TURN,exact:true})).toHaveValue('40');
 await setSlider(page,ACROSS,-3);
 await page.getByRole('link',{name:'Plant visit',exact:true}).first().click();
 await expect(stage(page)).toBeVisible();
 await expect(page.getByTestId('plant-readout')).toHaveText(/^Peg \(-3, -7\) mm · Turn 0° of 90°$/);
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

test('M08 Plant station: the floating panel and its reopen button are filled and their text is readable in light and dark',async({page},info)=>{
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
   info.annotations.push({type:'contrast',description:`M08 ${part} ${theme} ${p.is} ${p.lowest.toFixed(2)}`});
  }
  await page.getByTestId('plant-reopen').getByRole('button').click();
 }
});
