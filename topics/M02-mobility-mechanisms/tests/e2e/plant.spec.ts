import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The M02 Plant station exists only in the preview build');
const url='/Theory-of-machines/#/lab/M02/experiment?sub=plant';
const stage=(page:Page)=>page.getByTestId('plant-stage');
const outcome=(page:Page)=>page.getByTestId('plant-outcome');
const noWebgl=()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,id:string,...rest:unknown[]){return /webgl/.test(id)?null:(original as (...a:unknown[])=>unknown).call(this,id,...rest);} as typeof original;};
/** Set a range input the way a drag does: through the native setter and an input event, so React's onChange runs. */
const setSlider=(page:Page,name:string,value:number)=>page.getByRole('slider',{name,exact:true}).evaluate((el,v)=>{
 const input=el as HTMLInputElement;
 Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(input,String(v));
 input.dispatchEvent(new Event('input',{bubbles:true}));
},value);
const guess=(page:Page)=>page.getByRole('group',{name:'Your guess, optional'});

test('M02 Plant station opens paused with a question, three frame choices, an optional guess and no outcome yet',async({page})=>{
 await page.goto(url);
 await expect(page.getByTestId('current-section')).toHaveText('Plant visit');
 await expect(stage(page)).toHaveAttribute('data-rung','full');
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect(page.locator('canvas')).toHaveCount(1);
 const station=page.getByTestId('plant-station');
 await expect(station.locator('.try-instruction')).toHaveCount(1);
 await expect(page.getByTestId('plant-question')).toHaveText('How many hands hold every bar still?');
 await expect(outcome(page)).toHaveText('');
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 await expect(station.getByRole('group',{name:'Change the frame'}).getByRole('button')).toHaveCount(3);
 await expect(guess(page).getByRole('button')).toHaveCount(3);
 // X1 and PV3: the controls on screen stay few. Count it, Reset, Labels, Next, More, the three frames, three guesses, Move, Hide, the hand and Look around: at most 15.
 const controls=station.locator('button,select,a[href],summary,input');
 const visible=await controls.evaluateAll(nodes=>nodes.filter(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&!n.closest('details:not([open]) > :not(summary)');}).map(n=>(n.getAttribute('aria-label')||n.textContent||n.tagName).trim().slice(0,30)));
 // PV4a adds precisely one display control. Preserve the existing bound on all lesson controls.
 expect(visible.filter(label=>label==='Inspect 360°')).toHaveLength(1);
 expect(visible.filter(label=>label!=='Inspect 360°').length,visible.join(' | ')).toBeLessThanOrEqual(15);
});

test('M02 Plant station: guess, test, outcome from the model, then Count it with the equation',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await guess(page).getByRole('button',{name:'2 hands'}).click();
 await expect(guess(page).getByRole('button',{name:'2 hands'})).toHaveAttribute('aria-pressed','true');
 await expect(outcome(page)).toHaveText(''); // a guess alone says nothing
 await setSlider(page,'Hand 1: crank angle',120);
 await expect(outcome(page)).toContainText('One hand moved every bar: this frame needs 1 hand.');
 await expect(outcome(page)).toContainText('You guessed 2; it needs 1. The count shows why.');
 // the guess is locked once the test is done
 await expect(guess(page).getByRole('button',{name:'1 hand'})).toBeDisabled();
 await page.getByRole('button',{name:'Count it'}).click();
 await expect(page.getByTestId('count-n')).toHaveText('4');
 await expect(page.getByTestId('count-j')).toHaveText('4');
 await expect(page.getByTestId('count-m')).toHaveText('1');
 await page.getByText('Show the equation').click();
 await expect(page.getByTestId('count-equation')).toHaveText('3 × (4 − 1) − 2 × 4 = 9 − 8 = 1');
 await expect(page.getByTestId('count-name')).toBeVisible();
 await expect(page.getByTestId('count-name')).toContainText('Kutzbach criterion');
 expect((await page.getByTestId('plant-station').textContent())!.match(/Kutzbach/g)).toHaveLength(1); // once on the station
 await expect(page.locator('.fixture-chip[data-label="AB"]')).toHaveText('Crank AB · Hand 1');
 await expect(page.locator('.fixture-chip[data-label="CD"]')).toHaveText('Rocker CD');
});

test('M02 Plant station: the brace needs no hands, the five-bar needs two, and what did you learn appears after all three',async({page})=>{
 test.setTimeout(90000);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await setSlider(page,'Hand 1: crank angle',100);
 await page.getByRole('button',{name:'Add a brace'}).click();
 await expect(page.getByTestId('plant-question')).toContainText('A brace now joins B to D');
 await guess(page).getByRole('button',{name:'1 hand'}).click();
 await expect(outcome(page)).toHaveText('');
 await expect(page.getByTestId('plant-push')).toBeVisible();
 await page.getByTestId('plant-push').click();
 await expect(outcome(page)).toContainText('Nothing moved: this frame needs 0 hands, because it is rigid.');
 await expect(outcome(page)).toContainText('You guessed 1; it needs 0.');
 await expect(outcome(page)).toContainText('one more bar adds 3, two more joints take away 4, so 1 + 3 − 4 = 0.');
 await expect(outcome(page)).toContainText('The pins at B and D join three links (at D the frame is one of them), so each counts as two joints.');
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 await page.getByRole('button',{name:'Swap for a five-bar'}).click();
 await setSlider(page,'Hand 1: left crank angle',80);
 await expect(outcome(page)).toHaveText(''); // one hand is not the whole test: the other must be turned too
 await setSlider(page,'Hand 2: right crank angle',100);
 await expect(outcome(page)).toContainText('Each hand moves the bars on its own: this frame needs 2 hands.');
 await expect(page.getByTestId('plant-learned')).toContainText('You found: four-bar 1, four-bar with a brace 0, five-bar 2.');
 await expect(page.getByTestId('plant-learned')).toContainText('Draft wording, faculty review pending.');
 // Reset station puts everything back.
 await page.getByRole('button',{name:'Reset',exact:true}).click();
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 await expect(outcome(page)).toHaveText('');
 await expect(page.getByRole('button',{name:'Four-bar (start)'})).toHaveAttribute('aria-pressed','true');
});

test('M02 Plant station: a reach the bars cannot make is refused and said so',async({page})=>{
 await page.goto(url);
 await page.getByRole('button',{name:'Swap for a five-bar'}).click();
 await setSlider(page,'Hand 2: right crank angle',0);
 await setSlider(page,'Hand 1: left crank angle',180);
 await expect(outcome(page)).toHaveText('The bars cannot reach any further: this is the end of the hand’s travel.');
 await expect(page.getByRole('slider',{name:'Hand 1: left crank angle',exact:true})).toHaveValue('70');
});

test('M02 Plant station: labels toggle, Move and Hide the panel, and the pins show their letters',async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const labels=page.getByRole('button',{name:'Labels'});
 await expect(page.locator('.fixture-chip')).toHaveCount(4);
 await expect(page.locator('.fixture-pin')).toHaveCount(4);
 await labels.click();
 await expect(page.locator('.fixture-chip')).toHaveCount(0);
 await labels.click();
 await expect(page.locator('.fixture-chip')).toHaveCount(4);
 const panel=page.getByTestId('plant-panel'),grip=page.getByTestId('plant-grip');
 await expect(panel).toBeVisible();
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

test('M02 Plant station: Count it rings the pins that join three links and reads the same model counts',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await page.getByRole('button',{name:'Add a brace'}).click();
 await page.getByRole('button',{name:'Count it'}).click();
 await expect(page.locator('.fixture-pin.is-shared')).toHaveCount(2);
 await expect(page.getByTestId('count-n')).toHaveText('5');
 await expect(page.getByTestId('count-j')).toHaveText('6');
 await expect(page.getByTestId('count-m')).toHaveText('0');
 await page.getByRole('button',{name:'Count it'}).click();
 await expect(page.locator('.fixture-pin.is-shared')).toHaveCount(0);
});

test('M02 without WebGL: poster rung with the live schematic, the same guess, test and outcome, and no 3D code requested',async({page})=>{
 const requested:string[]=[];
 page.on('request',r=>requested.push(r.url()));
 await page.addInitScript(noWebgl);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-rung','poster');
 await expect(page.getByTestId('plant-poster').locator('svg.mob-stage')).toHaveCount(1);
 await guess(page).getByRole('button',{name:'1 hand'}).click();
 await setSlider(page,'Hand 1: crank angle',200);
 await expect(outcome(page)).toContainText('You guessed 1: that matches.');
 expect(requested.filter(u=>/PlantStage|PlantScene|three|\.hdr|fixture-/.test(u))).toEqual([]);
});

test('M02 2D Experiment requests no 3D code',async({page})=>{
 const requested:string[]=[];
 page.on('request',r=>requested.push(r.url()));
 await page.goto('/Theory-of-machines/#/lab/M02/experiment');
 await expect(page.getByTestId('try-mobility')).toBeVisible();
 expect(requested.filter(u=>/PlantStage|PlantScene|three|\.hdr|fixture-/.test(u))).toEqual([]);
});

test('M02 the same frame and hand carry between the 2D Experiment and the Plant visit',async({page})=>{
 await page.goto(url);
 await expect(page.getByTestId('plant-station')).toBeVisible();
 await page.getByRole('button',{name:'Swap for a five-bar'}).click();
 await setSlider(page,'Hand 1: left crank angle',90);
 await page.getByText('More',{exact:true}).click();
 await page.getByRole('link',{name:'Open the 2D experiment'}).click();
 await expect(page.getByTestId('try-mobility')).toBeVisible();
 await expect(page.getByLabel('Mechanism')).toHaveValue('fivebar');
 await expect(page.getByRole('slider',{name:'Handle: left crank angle'})).toHaveValue('90');
 await page.getByRole('link',{name:'Plant visit',exact:true}).click();
 await expect(page.getByRole('button',{name:'Swap for a five-bar'})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('slider',{name:'Hand 1: left crank angle',exact:true})).toHaveValue('90');
});

test('M02 Plant station fits a phone: no sideways scroll, panel below the stage, nothing hidden by the stage',async({page})=>{
 await page.setViewportSize({width:360,height:740});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
 expect(overflow).toBeLessThanOrEqual(0);
 const s=(await stage(page).boundingBox())!,p=(await page.getByTestId('plant-panel').boundingBox())!;
 expect(p.y).toBeGreaterThanOrEqual(s.y+s.height-1); // below the stage, not over it
 await expect(page.getByTestId('plant-grip')).toBeHidden();
 await setSlider(page,'Hand 1: crank angle',50);
 await expect(outcome(page)).toContainText('this frame needs 1 hand');
});

test('M02 Plant station: no accessibility violations in 3D with the count open, and on the poster',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await setSlider(page,'Hand 1: crank angle',70);
 await page.getByRole('button',{name:'Count it'}).click();
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
 await page.getByText('More',{exact:true}).click();
 await page.getByLabel('View quality').selectOption('poster');
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
});

test('M02 Plant station keeps within its draw budget and the studio map falls back to the room if the bay map fails',async({page})=>{
 // the light map is shipped gzipped as <name>.hdr-<hash>.gz (plan item P1-1); the count shows that the request was really made and stopped
 let stopped=0;
 await page.route(/\.hdr-[\w-]{8}\.gz$/,route=>{stopped+=1;return route.abort();});
 await page.goto(url);
 await expect.poll(()=>stopped).toBe(1);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect(page.locator('canvas')).toHaveAttribute('data-environment','room');
 await expect(page.getByTestId('plant-question')).toBeVisible();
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

test('M02 Plant station: the floating panel and its reopen button are filled and their text is readable in light and dark',async({page},info)=>{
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
   info.annotations.push({type:'contrast',description:`M02 ${part} ${theme} ${p.is} ${p.lowest.toFixed(2)}`});
  }
  await page.getByTestId('plant-reopen').getByRole('button').click();
 }
});
