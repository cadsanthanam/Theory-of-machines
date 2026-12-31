import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The M01 Plant station exists only in the preview build');
const url='/Theory-of-machines/#/lab/M01/experiment?sub=plant';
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
const jointGroup=(page:Page)=>page.getByRole('group',{name:'Change the joint'});
const jointButton=(page:Page,name:string)=>jointGroup(page).getByRole('button',{name:new RegExp('^'+name)});
/** Turn the crank all the way round by slider steps of at most a quarter turn, so every position on the way counts. */
const seeAllRound=async(page:Page)=>{for(const a of [120,180,240,300,360,60,120])await setSlider(page,HANDLE,a);};


test('M01 Plant station opens paused with a question, three joints, an optional guess and no outcome yet',async({page})=>{
 await page.goto(url);
 await expect(page.getByTestId('current-section')).toHaveText('Plant visit');
 await expect(stage(page)).toHaveAttribute('data-rung','full');
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect(page.locator('canvas')).toHaveCount(1);
 const station=page.getByTestId('plant-station');
 await expect(station.locator('.try-instruction')).toHaveText('Turn the crank and watch the joint.');
 await expect(page.getByTestId('plant-question')).toHaveText('Crank pin: it joins the crank and the connecting rod. How can they move relative to each other?');
 await expect(outcome(page)).toHaveText('');
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 await expect(jointGroup(page).getByRole('button')).toHaveCount(3);
 await expect(guess(page).getByRole('button')).toHaveCount(3);
 await expect(page.getByTestId('plant-found')).toHaveText('Positions seen: 1 of 12');
 await expect(page.getByTestId('plant-readout')).toHaveText(/^Turned -?\d+° · Slid 0\.0 mm$/);
 // X1 and PV3: the controls on screen stay few. Show the joint type, Reset, Labels, Next, More, three joints, three guesses, Play, the handle, Move, Hide and Look around: at most 16.
 const controls=station.locator('button,select,a[href],summary,input');
 const visible=await controls.evaluateAll(nodes=>nodes.filter(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&!n.closest('details:not([open]) > :not(summary)');}).map(n=>(n.getAttribute('aria-label')||n.textContent||n.tagName).trim().slice(0,30)));
 // PV4a adds precisely one display control. Preserve the existing bound on all lesson controls.
 expect(visible.filter(label=>label==='Inspect 360°')).toHaveLength(1);
 expect(visible.filter(label=>label!=='Inspect 360°').length,visible.join(' | ')).toBeLessThanOrEqual(16);
});

test('M01 Plant station: guess, turn the crank all the way round, outcome from the models, then Show the joint type with the equation',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await guess(page).getByRole('button',{name:'Turn and slide'}).click();
 await expect(guess(page).getByRole('button',{name:'Turn and slide'})).toHaveAttribute('aria-pressed','true');
 await expect(outcome(page)).toHaveText(''); // a guess alone says nothing
 await setSlider(page,HANDLE,120);
 await expect(outcome(page)).toHaveText(''); // part of a turn is not the whole test
 await seeAllRound(page);
 await expect(outcome(page)).toContainText('The crank pin only turned: the crank and the connecting rod turned through 360° relative to each other, and nothing slid.');
 await expect(outcome(page)).toContainText('The joint model calls this a revolute pair: 1 freedom (rotation about z) and 5 restraints.');
 await expect(outcome(page)).toContainText('You guessed turn and slide; it allows only turning. Show the joint type explains why.');
 await expect(guess(page).getByRole('button',{name:'Only turn'})).toBeDisabled(); // locked once the joint is tested
 await page.getByRole('button',{name:'Show the joint type'}).click();
 await expect(page.getByTestId('rule-pair')).toHaveText('revolute');
 await expect(page.getByTestId('rule-motion')).toHaveText('rotation about z');
 await expect(page.getByTestId('rule-freedoms')).toHaveText('1 freedom');
 await page.getByText('Show the equation').click();
 await expect(page.getByTestId('rule-equation')).toHaveText('restraints = 6 − freedoms = 6 − 1 = 5: a revolute pair leaves only rotation about z');
 await page.getByRole('button',{name:'Show the joint type'}).click();
 await expect(page.getByTestId('rule-panel')).toHaveCount(0);
});

test('M01 Plant station: the piston in its cylinder only slides, and the readout shows it live',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await jointButton(page,'Piston in its cylinder').click();
 await expect(page.getByTestId('plant-question')).toHaveText('Piston in its cylinder: it joins the piston and the frame. How can they move relative to each other in the assembled engine?');
 await expect(outcome(page)).toHaveText('');
 await setSlider(page,HANDLE,120);
 await expect(page.getByTestId('plant-readout')).toHaveText(/^Turned 0° · Slid [1-9]\d*\.\d mm$/);
 await guess(page).getByRole('button',{name:'Only slide'}).click();
 await seeAllRound(page);
 await expect(outcome(page)).toContainText('The piston in its cylinder only slid: the piston travelled 80 mm along the cylinder, and did not turn.');
 await expect(outcome(page)).toContainText('The round bore alone would also let the piston turn. The piston pin and the connecting rod prevent that');
 await expect(outcome(page)).toContainText('prismatic (sliding) pair: 1 freedom (axial travel) and 5 restraints.');
 await page.getByRole('button',{name:'Show the joint type'}).click();
 await expect(page.getByTestId('rule-condition')).toContainText('cylindrical pair with 2 freedoms');
 await expect(outcome(page)).toContainText('You guessed only slide: that matches.');
});

test('M01 Plant station: Play turns the crank at a steady pace and counts the positions it passes',async({page})=>{
 test.setTimeout(120000);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const angle=async()=>Number(await page.getByRole('slider',{name:HANDLE,exact:true}).inputValue());
 const before=await angle();
 await page.getByRole('button',{name:'Play'}).click();
 await expect(page.getByRole('button',{name:'Pause'})).toBeVisible();
 await expect.poll(async()=>Math.abs(((await angle())-before+540)%360-180)).toBeLessThan(170); // moved on
 await page.getByRole('button',{name:'Pause'}).click();
 await expect(page.getByRole('button',{name:'Play'})).toBeVisible();
});

test('M01 Plant station: what did you learn appears after all three joints, and Reset clears it',async({page})=>{
 test.setTimeout(120000);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await seeAllRound(page);
 await expect(outcome(page)).toContainText('The crank pin only turned');
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 for(const j of ['Piston pin','Piston in its cylinder']){await jointButton(page,j).click();await seeAllRound(page);}
 await expect(outcome(page)).toContainText('The piston in its cylinder only slid');
 await expect(page.getByTestId('plant-learned')).toContainText('crank pin: only turns (360°); piston pin: only turns (33°); piston in its cylinder: only slides (80 mm).');
 await expect(page.getByTestId('plant-learned')).toContainText('Draft wording, faculty review pending.');
 await page.getByRole('button',{name:'Reset',exact:true}).click();
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 await expect(outcome(page)).toHaveText('');
 await expect(page.getByRole('button',{name:'Crank pin (start)'})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByTestId('plant-found')).toHaveText('Positions seen: 1 of 12');
});

test('M01 Plant station: labels toggle, the chosen joint stands out, and Move and Hide the panel',async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const labels=page.getByRole('button',{name:'Labels'});
 await expect(page.locator('.engine-chip')).toHaveCount(3);
 await expect(page.locator('.engine-chip.is-selected')).toHaveText('Crank pin');
 await jointButton(page,'Piston pin').click();
 await expect(page.locator('.engine-chip.is-selected')).toHaveText('Piston pin');
 await labels.click();
 await expect(page.locator('.engine-chip')).toHaveCount(0);
 await labels.click();
 await expect(page.locator('.engine-chip')).toHaveCount(3);
 const panel=page.getByTestId('plant-panel'),grip=page.getByTestId('plant-grip');
 await expect(panel).toBeVisible();
 await page.getByTestId('plant-hide').click();
 await expect(panel).toBeHidden();
 await page.getByRole('button',{name:'Guess and test'}).click();
 await expect(panel).toBeVisible();
 await expect(grip).toBeVisible();
});

test('M01 Plant station: the chips stay on the stage and clear of the panel at 1280 wide',async({page})=>{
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

test('M01 without WebGL: poster rung with the live schematic, the same guess, test and outcome, and no 3D code requested',async({page})=>{
 const requested:string[]=[];
 page.on('request',r=>requested.push(r.url()));
 await page.addInitScript(noWebgl);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-rung','poster');
 await expect(page.getByTestId('plant-poster').locator('svg')).not.toHaveCount(0);
 await guess(page).getByRole('button',{name:'Only turn'}).click();
 await seeAllRound(page);
 await expect(outcome(page)).toContainText('You guessed only turn: that matches.');
 expect(requested.filter(u=>/PlantStage|PlantScene|three|\.hdr|engine-/.test(u))).toEqual([]);
});

test('M01 2D Experiment requests no 3D code',async({page})=>{
 const requested:string[]=[];
 page.on('request',r=>requested.push(r.url()));
 await page.goto('/Theory-of-machines/#/lab/M01/experiment');
 await expect(page.getByTestId('try-joint')).toBeVisible();
 expect(requested.filter(u=>/PlantStage|PlantScene|three|\.hdr|engine-/.test(u))).toEqual([]);
});

test('M01 Plant station fits a phone: no sideways scroll, panel below the stage, nothing hidden by the stage',async({page})=>{
 await page.setViewportSize({width:360,height:740});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
 expect(overflow).toBeLessThanOrEqual(0);
 const s=(await stage(page).boundingBox())!,p=(await page.getByTestId('plant-panel').boundingBox())!;
 expect(p.y).toBeGreaterThanOrEqual(s.y+s.height-1); // below the stage, not over it
 await expect(page.getByTestId('plant-grip')).toBeHidden();
 await seeAllRound(page);
 await expect(outcome(page)).toContainText('The crank pin only turned');
});

test('M01 Plant station: no accessibility violations in 3D with the joint type open, and on the poster',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await seeAllRound(page);
 await page.getByRole('button',{name:'Show the joint type'}).click();
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
 await page.getByText('More',{exact:true}).click();
 await page.getByLabel('View quality').selectOption('poster');
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
});

test('M01 Plant station: the lighting map falls back to the procedural room light if the house map fails',async({page})=>{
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
test('M01 Plant station: Play keeps turning the crank even when the host reports the page hidden',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true});});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const angle=async()=>Number(await page.getByRole('slider',{name:HANDLE,exact:true}).inputValue());
 const start=await angle();
 await page.getByRole('button',{name:'Play'}).click();
 await expect(page.getByRole('button',{name:'Pause'})).toBeVisible();
 await expect.poll(angle,{timeout:25000}).toBeGreaterThan(start+10);
 await expect(page.getByRole('button',{name:'Pause'})).toBeVisible();
 await page.getByRole('button',{name:'Pause'}).click();
});
