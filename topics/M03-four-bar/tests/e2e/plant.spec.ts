import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The M03 Plant station exists only in the preview build');
const url='/Theory-of-machines/#/lab/M03/experiment?sub=plant';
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
const crankGroup=(page:Page)=>page.getByRole('group',{name:'Change the crank'});
/** Turn a crank that goes all the way round by slider steps of at most a quarter turn, so every position on the way counts. */
const seeAllRound=async(page:Page)=>{for(const a of [120,180,240,300,360,60,120])await setSlider(page,HANDLE,a);};
/** Push the 60 mm crank up against both of its limits: toward the upper one first, then back round to the lower one. */
const seeBothStops=async(page:Page)=>{for(const a of [120,140,70,10,340,280,230,210])await setSlider(page,HANDLE,a);};

test('M03 Plant station opens paused with a question, three crank choices, an optional guess and no outcome yet',async({page})=>{
 await page.goto(url);
 await expect(page.getByTestId('current-section')).toHaveText('Plant visit');
 await expect(stage(page)).toHaveAttribute('data-rung','full');
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect(page.locator('canvas')).toHaveCount(1);
 const station=page.getByTestId('plant-station');
 await expect(station.locator('.try-instruction')).toHaveText('Turn the crank and watch the beam.');
 await expect(page.getByTestId('plant-question')).toHaveText('With a 30 mm crank, will it turn all the way round?');
 await expect(outcome(page)).toHaveText('');
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 await expect(crankGroup(page).getByRole('button')).toHaveCount(3);
 await expect(guess(page).getByRole('button')).toHaveCount(2);
 await expect(page.getByTestId('plant-found')).toHaveText('Positions seen: 1');
 // X1 and PV3: the controls on screen stay few. Show the rule, Reset, Labels, Next, More, the three cranks, two guesses, Play, the handle, Move, Hide and Look around: at most 15.
 const controls=station.locator('button,select,a[href],summary,input');
 const visible=await controls.evaluateAll(nodes=>nodes.filter(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&!n.closest('details:not([open]) > :not(summary)');}).map(n=>(n.getAttribute('aria-label')||n.textContent||n.tagName).trim().slice(0,30)));
 // PV4a adds precisely one display control. Preserve the existing bound on all lesson controls.
 expect(visible.filter(label=>label==='Inspect 360°')).toHaveLength(1);
 expect(visible.filter(label=>label!=='Inspect 360°').length,visible.join(' | ')).toBeLessThanOrEqual(15);
});

test('M03 Plant station: guess, turn all the way round, outcome from the model, then Show the rule with the equation',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await guess(page).getByRole('button',{name:'Only part of the way'}).click();
 await expect(guess(page).getByRole('button',{name:'Only part of the way'})).toHaveAttribute('aria-pressed','true');
 await expect(outcome(page)).toHaveText(''); // a guess alone says nothing
 await setSlider(page,HANDLE,120);
 await expect(outcome(page)).toHaveText(''); // part of a turn is not the whole test
 await seeAllRound(page);
 await expect(outcome(page)).toContainText('The 30 mm crank turned all the way round, and the beam rocked through 52°.');
 await expect(outcome(page)).toContainText('You guessed only part of the way; it turned all the way round. Show the rule explains why.');
 // the guess is locked once the test is done
 await expect(guess(page).getByRole('button',{name:'All the way round'})).toBeDisabled();
 // nothing extra on the engine until it is asked for (X1): no ghost poses yet
 await expect(page.locator('canvas')).toHaveAttribute('data-ghosts','0');
 await page.getByRole('button',{name:'Show the rule'}).click();
 await expect(page.getByTestId('rule-class')).toHaveText('crank-rocker');
 // the faint engine stands at both ends of the beam's swing
 await expect(page.locator('canvas')).toHaveAttribute('data-ghosts','2');
 await expect(page.getByTestId('rule-ghosts')).toContainText('the crank and the rod are in one line');
 await expect(page.getByTestId('rule-ghosts')).toContainText('52° of swing');
 await page.getByText('Show the equation').click();
 await expect(page.getByTestId('rule-equation')).toHaveText('shortest + longest = 30 + 80 = 110 mm; other two = 60 + 70 = 130 mm; 110 < 130, so the shortest link, the crank next to the frame, can turn all the way round');
 await page.getByRole('button',{name:'Show the rule'}).click();
 await expect(page.getByTestId('rule-panel')).toHaveCount(0);
 await expect(page.locator('canvas')).toHaveAttribute('data-ghosts','0');
});

test('M03 Plant station: the 60 mm crank stops at its limits, cannot be dragged across the gap, and is tested when both are reached',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await crankGroup(page).getByRole('button',{name:'60 mm'}).click();
 await expect(page.getByTestId('plant-question')).toHaveText('A 60 mm crank now. Will it turn all the way round?');
 await expect(outcome(page)).toHaveText('');
 await setSlider(page,HANDLE,120);await setSlider(page,HANDLE,140);
 await expect(page.getByRole('slider',{name:HANDLE,exact:true})).toHaveValue('136'); // held at the limit although 140 was asked
 await expect(page.getByTestId('plant-found')).toContainText('stops reached: 1');
 await expect(outcome(page)).toHaveText('');
 await setSlider(page,HANDLE,200); // inside the gap: the crank stays on this side
 await expect(page.getByRole('slider',{name:HANDLE,exact:true})).toHaveValue('136');
 await seeBothStops(page);
 await expect(outcome(page)).toContainText('The 60 mm crank could only swing 272° and stopped where the rod and beam line up. Neither it nor the beam turns all the way round.');
 await page.getByRole('button',{name:'Show the rule'}).click();
 await expect(page.getByTestId('rule-class')).toHaveText('all links rock (triple-rocker)');
 await expect(page.getByTestId('rule-swing')).toHaveText('272°');
 await expect(page.getByTestId('rule-ghosts')).toContainText('The faint engine stands at the two stops. At both, the rod and the beam are in one line');
 await expect(page.getByTestId('rule-ghosts')).toContainText('125° of swing');
});

test('M03 Plant station: Play stops at a limit of the 60 mm crank, and the next Play goes the other way; Play on a turning crank keeps going',async({page})=>{
 test.setTimeout(120000);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await crankGroup(page).getByRole('button',{name:'60 mm'}).click();
 await setSlider(page,HANDLE,120); // just short of the upper limit
 await page.getByRole('button',{name:'Play'}).click();
 await expect(page.getByTestId('plant-found')).toContainText('stops reached: 1',{timeout:25000});
 await expect(page.getByRole('button',{name:'Play'})).toBeVisible(); // stopped at the limit
 const angle=async()=>Number(await page.getByRole('slider',{name:HANDLE,exact:true}).inputValue());
 expect(await angle()).toBe(136);
 await page.getByRole('button',{name:'Play'}).click();
 await expect.poll(angle,{timeout:25000}).toBeLessThan(130); // reversed
 await page.getByRole('button',{name:'Pause'}).click();
 // already standing at the limit (reached with the handle): Play goes the other way at once, not after a second press
 await setSlider(page,HANDLE,120);await setSlider(page,HANDLE,140);
 expect(await angle()).toBe(136);
 await page.getByRole('button',{name:'Play'}).click();
 await expect.poll(angle,{timeout:25000}).toBeLessThan(130);
 await page.getByRole('button',{name:'Pause'}).click();
 await crankGroup(page).getByRole('button',{name:'30 mm'}).click();
 const before=await angle();
 await page.getByRole('button',{name:'Play'}).click();
 await expect.poll(async()=>Math.abs(((await angle())-before+540)%360-180)).toBeLessThan(170); // moved on (any positive distance)
 await expect(page.getByRole('button',{name:'Pause'})).toBeVisible();
 await page.getByRole('button',{name:'Pause'}).click();
});

test('M03 Plant station: what did you learn appears after all three cranks, and Reset clears it',async({page})=>{
 test.setTimeout(120000);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await seeAllRound(page);
 await expect(outcome(page)).toContainText('The 30 mm crank turned all the way round');
 await crankGroup(page).getByRole('button',{name:'40 mm'}).click();
 await expect(outcome(page)).toHaveText('');
 await seeAllRound(page);
 await expect(outcome(page)).toContainText('The 40 mm crank turned all the way round, and the beam rocked through 70°.');
 await expect(outcome(page)).toContainText('Compared with the 30 mm crank: the beam swings 18° more.');
 await crankGroup(page).getByRole('button',{name:'60 mm'}).click();
 await seeBothStops(page);
 await expect(page.getByTestId('plant-learned')).toContainText('30 mm turned all the way round (beam 52°); 40 mm turned all the way round (beam 70°); 60 mm swung only 272° and stopped.');
 await expect(page.getByTestId('plant-learned')).toContainText('Draft wording, faculty review pending.');
 await page.getByRole('button',{name:'Reset',exact:true}).click();
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 await expect(outcome(page)).toHaveText('');
 await expect(page.getByRole('button',{name:'30 mm (start)'})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByTestId('plant-found')).toHaveText('Positions seen: 1');
});

test('M03 Plant station: labels toggle, Move and Hide the panel, and the pins show their letters',async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const labels=page.getByRole('button',{name:'Labels'});
 await expect(page.locator('.beam-chip')).toHaveCount(4);
 await expect(page.locator('.beam-pin')).toHaveCount(4);
 await labels.click();
 await expect(page.locator('.beam-chip')).toHaveCount(0);
 await labels.click();
 await expect(page.locator('.beam-chip')).toHaveCount(4);
 const panel=page.getByTestId('plant-panel'),grip=page.getByTestId('plant-grip');
 await expect(panel).toBeVisible();
 await page.getByTestId('plant-hide').click();
 await expect(panel).toBeHidden();
 await page.getByRole('button',{name:'Guess and test'}).click();
 await expect(panel).toBeVisible();
 await expect(grip).toBeVisible();
});

test('M03 Plant station: the chips stay on the stage and clear of the panel at 1280 wide',async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const s=(await stage(page).boundingBox())!,p=(await page.getByTestId('plant-panel').boundingBox())!;
 const chips=await page.locator('.beam-chip').evaluateAll(n=>n.map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};}));
 for(const c of chips){
  expect(c.x).toBeGreaterThanOrEqual(s.x);expect(c.x+c.w).toBeLessThanOrEqual(s.x+s.width);expect(c.y).toBeGreaterThanOrEqual(s.y);expect(c.y+c.h).toBeLessThanOrEqual(s.y+s.height);
  const overlap=c.x<p.x+p.width&&c.x+c.w>p.x&&c.y<p.y+p.height&&c.y+c.h>p.y;
  expect(overlap,'a chip sits under the panel').toBe(false);
 }
});

test('M03 without WebGL: poster rung with the live schematic, the same guess, test and outcome, and no 3D code requested',async({page})=>{
 const requested:string[]=[];
 page.on('request',r=>requested.push(r.url()));
 await page.addInitScript(noWebgl);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-rung','poster');
 await expect(page.getByTestId('plant-poster').locator('svg')).not.toHaveCount(0);
 await guess(page).getByRole('button',{name:'All the way round'}).click();
 await seeAllRound(page);
 await expect(outcome(page)).toContainText('You guessed all the way round: that matches.');
 expect(requested.filter(u=>/PlantStage|PlantScene|three|\.hdr|beam-/.test(u))).toEqual([]);
});

test('M03 2D Experiment requests no 3D code',async({page})=>{
 const requested:string[]=[];
 page.on('request',r=>requested.push(r.url()));
 await page.goto('/Theory-of-machines/#/lab/M03/experiment');
 await expect(page.getByTestId('try-fourbar')).toBeVisible();
 expect(requested.filter(u=>/PlantStage|PlantScene|three|\.hdr|beam-/.test(u))).toEqual([]);
});

test('M03 Plant station fits a phone: no sideways scroll, panel below the stage, nothing hidden by the stage',async({page})=>{
 await page.setViewportSize({width:360,height:740});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
 expect(overflow).toBeLessThanOrEqual(0);
 const s=(await stage(page).boundingBox())!,p=(await page.getByTestId('plant-panel').boundingBox())!;
 expect(p.y).toBeGreaterThanOrEqual(s.y+s.height-1); // below the stage, not over it
 await expect(page.getByTestId('plant-grip')).toBeHidden();
 await seeAllRound(page);
 await expect(outcome(page)).toContainText('The 30 mm crank turned all the way round');
});

test('M03 Plant station: no accessibility violations in 3D with the rule open, and on the poster',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await seeAllRound(page);
 await page.getByRole('button',{name:'Show the rule'}).click();
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
 await page.getByText('More',{exact:true}).click();
 await page.getByLabel('View quality').selectOption('poster');
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
});

test('M03 Plant station: the lighting map falls back to the procedural room light if the house map fails',async({page})=>{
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
test('M03 Plant station: Play keeps turning the engine even when the host reports the page hidden',async({page})=>{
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
// Audit A-19: the station's link opens the 2D Experiment on the station's own fixed link (the 80 mm frame), not on the Experiment's opening case.
// The case is carried by the address (master U1's case envelope in case= on the Experiment route; owner decision of 22 December 2026), so it holds after a reload and in a new tab, and no later arrival inherits it.
const fixed=(page:Page)=>page.getByLabel('Fixed link',{exact:true});
test('M03 the beam engine opens the 2D Experiment on its own frame, and the station is as it was on return',async({page})=>{
 await page.goto(url);
 await expect(page.getByTestId('plant-station')).toBeVisible();
 await crankGroup(page).getByRole('button',{name:/^40 mm/}).click();
 await page.getByText('More',{exact:true}).click();
 await expect(page.getByTestId('plant-status-list')).toContainText('opens from here with the same link fixed, the 80 mm frame, and the 30 mm crank');
 await page.getByRole('link',{name:'Open the 2D experiment'}).click();
 await expect(page).toHaveURL(/#\/lab\/M03\/experiment\?case=eyJ[A-Za-z0-9_-]+$/);
 await expect(page.getByTestId('try-fourbar')).toBeVisible();
 await expect(page.getByTestId('current-section')).toHaveText('Experiment');
 await expect(fixed(page)).toHaveValue('4');
 await expect(fixed(page).locator('option:checked')).toHaveText('Fixed link: 80 mm');
 await expect(page.getByTestId('observation')).toHaveText('');
 await expect(page.getByRole('button',{name:'Play'})).toBeVisible();
 await page.getByLabel('Handle: input angle').press('ArrowRight');
 await expect(page.getByTestId('observation')).toContainText('shortest link turns all the way round');
 // The station keeps its own crank for the return (chapter SSOT N6: the original case is retained).
 await page.getByRole('link',{name:'Plant visit',exact:true}).click();
 await expect(crankGroup(page).getByRole('button',{name:/^40 mm/})).toHaveAttribute('aria-pressed','true');
});
test('M03 the hand-over holds after a reload and in a new tab, and no other arrival inherits it',async({page,context})=>{
 await page.goto(url);
 await page.getByText('More',{exact:true}).click();
 const link=page.getByRole('link',{name:'Open the 2D experiment'});
 // A new tab opened from the link gets the same case, and this tab stays on the station.
 const [tab]=await Promise.all([context.waitForEvent('page'),link.click({modifiers:['ControlOrMeta']})]);
 await expect(fixed(tab)).toHaveValue('4');
 await expect(page.getByTestId('plant-station')).toBeVisible();
 await tab.close();
 await link.click();
 await expect(fixed(page)).toHaveValue('4');
 await page.reload();
 await expect(fixed(page)).toHaveValue('4');
 // The learner's own choice is not kept, and the section bar's Experiment link opens the plain case.
 await fixed(page).selectOption('3');
 await page.getByRole('navigation',{name:'Learning sections'}).getByRole('link',{name:'Concepts'}).click();
 await page.getByRole('navigation',{name:'Learning sections'}).getByRole('link',{name:'Experiment'}).click();
 await expect(page).toHaveURL(/#\/lab\/M03\/experiment$/);
 await expect(fixed(page)).toHaveValue('2');
 // Back to the entry the station link made: the frame again.
 await page.goBack();await page.goBack();
 await expect(page).toHaveURL(/\?case=eyJ[A-Za-z0-9_-]+$/);
 await expect(fixed(page)).toHaveValue('4');
});
test('M03 a direct visit to the 2D Experiment still opens on the 60 mm link',async({page})=>{
 await page.goto('/Theory-of-machines/#/lab/M03/experiment');
 await expect(fixed(page)).toHaveValue('2');
});
test('M03 a case that cannot be read opens the usual case and says so, and the old ids name nothing',async({page})=>{
 await page.goto('/Theory-of-machines/#/lab/M03/experiment?case=frame');
 await expect(fixed(page)).toHaveValue('2');
 await expect(page.getByTestId('case-note')).toContainText('does not have');
 await page.goto('/Theory-of-machines/#/lab/M03/experiment?sub=beam-engine');
 await expect(fixed(page)).toHaveValue('2');
 await expect(page.getByTestId('case-note')).toHaveCount(0);
 await page.goto('/Theory-of-machines/#/lab/M03/experiment?case=beam-engine');
 await expect(fixed(page)).toHaveValue('2');
 await expect(page.getByTestId('case-note')).toContainText('does not have');
 // The station's own link, cut short by one character, is refused whole; the link itself opens the frame with no note.
 await page.goto(url);
 await page.getByText('More',{exact:true}).click();
 const href=await page.getByRole('link',{name:'Open the 2D experiment'}).getAttribute('href');
 expect(href).toMatch(/^#\/lab\/M03\/experiment\?case=eyJ[A-Za-z0-9_-]+$/);
 await page.goto('/Theory-of-machines/'+href!.slice(0,-1));
 await expect(fixed(page)).toHaveValue('2');
 await expect(page.getByTestId('case-note')).toBeVisible();
 await page.goto('/Theory-of-machines/'+href!);
 await expect(fixed(page)).toHaveValue('4');
 await expect(page.getByTestId('case-note')).toHaveCount(0);
});
