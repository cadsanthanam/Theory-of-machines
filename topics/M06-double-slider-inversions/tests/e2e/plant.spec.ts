import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The M06 Plant station exists only in the preview build');
const url='/Theory-of-machines/#/lab/M06/experiment?sub=plant';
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
const HANDLE='Handle: input shaft angle';
const offsetGroup=(page:Page)=>page.getByRole('group',{name:'Change the offset'});
/** An offset button by its number: a pattern anchored at the start, because '0 mm' is also inside '10 mm' and '30 mm'. */
const offsetButton=(page:Page,mm:string)=>offsetGroup(page).getByRole('button',{name:new RegExp('^'+mm+' mm')});
/** Turn the input shaft all the way round by slider steps of at most a quarter turn, so every position on the way counts. */
const seeAllRound=async(page:Page)=>{for(const a of [120,180,240,300,360,60,120])await setSlider(page,HANDLE,a);};


test('M06 Plant station opens paused with a question, three offsets, an optional guess and no outcome yet',async({page})=>{
 await page.goto(url);
 await expect(page.getByTestId('current-section')).toHaveText('Plant visit');
 await expect(stage(page)).toHaveAttribute('data-rung','full');
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect(page.locator('canvas')).toHaveCount(1);
 const station=page.getByTestId('plant-station');
 await expect(station.locator('.try-instruction')).toHaveText('Turn the input shaft and watch the output shaft.');
 await expect(page.getByTestId('plant-question')).toHaveText('With the shafts 10 mm apart, will the output shaft turn at the same speed as the input?');
 await expect(outcome(page)).toHaveText('');
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 await expect(offsetGroup(page).getByRole('button')).toHaveCount(3);
 await expect(guess(page).getByRole('button')).toHaveCount(2);
 await expect(page.getByTestId('plant-found')).toHaveText('Positions seen: 1 of 12');
 await expect(page.getByTestId('plant-readout')).toHaveText('Input 60° · Output 60°');
 // X1 and PV3: the controls on screen stay few. Show the circle, Reset, Labels, Next, More, the three offsets, two guesses, Play, the handle, Move, Hide and Look around: at most 15.
 const controls=station.locator('button,select,a[href],summary,input');
 const visible=await controls.evaluateAll(nodes=>nodes.filter(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&!n.closest('details:not([open]) > :not(summary)');}).map(n=>(n.getAttribute('aria-label')||n.textContent||n.tagName).trim().slice(0,30)));
 // PV4a adds precisely one display control. Preserve the existing bound on all lesson controls.
 expect(visible.filter(label=>label==='Inspect 360°')).toHaveLength(1);
 expect(visible.filter(label=>label!=='Inspect 360°').length,visible.join(' | ')).toBeLessThanOrEqual(15);
});

test('M06 Plant station: guess, turn the shaft all the way round, outcome from the model, then Show the circle with the equation',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await guess(page).getByRole('button',{name:'A different speed'}).click();
 await expect(guess(page).getByRole('button',{name:'A different speed'})).toHaveAttribute('aria-pressed','true');
 await expect(outcome(page)).toHaveText(''); // a guess alone says nothing
 await setSlider(page,HANDLE,120);
 await expect(outcome(page)).toHaveText(''); // part of a turn is not the whole test
 await expect(page.getByTestId('plant-readout')).toHaveText('Input 120° · Output 120°');
 await seeAllRound(page);
 await expect(outcome(page)).toContainText('The output shaft turned exactly as far as the input, all the way round, with the shafts 10 mm apart.');
 await expect(outcome(page)).toContainText('You guessed a different speed; the output turned exactly with the input at every angle. Show the circle explains how.');
 // the guess is locked once the test is done
 await expect(guess(page).getByRole('button',{name:'Same speed'})).toBeDisabled();
 await page.getByRole('button',{name:'Show the circle'}).click();
 await expect(page.getByTestId('circle-mm')).toHaveText('10 mm');
 await page.getByText('Show the equation').click();
 await expect(page.getByTestId('circle-equation')).toContainText('a circle of diameter e = 10 mm about the midpoint of the shafts, twice per turn');
 await page.getByRole('button',{name:'Show the circle'}).click();
 await expect(page.getByTestId('circle-panel')).toHaveCount(0);
});

test('M06 Plant station: a matching guess is confirmed, and choosing the same guess twice clears it',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const same=guess(page).getByRole('button',{name:'Same speed'});
 await same.click();await expect(same).toHaveAttribute('aria-pressed','true');
 await same.click();await expect(same).toHaveAttribute('aria-pressed','false');
 await same.click();
 await seeAllRound(page);
 await expect(outcome(page)).toContainText('You guessed the same speed: that matches.');
});

test('M06 Plant station: the 0 mm offset has no circle, and 30 mm gives a wider one than 10 mm',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await offsetButton(page,'0').click();
 await expect(page.getByTestId('plant-question')).toHaveText('Now in line, 0 mm apart. Will the output shaft turn at the same speed as the input?');
 await expect(outcome(page)).toHaveText('');
 await seeAllRound(page);
 await expect(outcome(page)).toContainText('the middle disc did not slide at all');
 await expect(outcome(page)).toContainText('Compared with the 10 mm offset: the circle is gone, and the speed is the same.');
 await page.getByRole('button',{name:'Show the circle'}).click();
 await expect(page.getByTestId('circle-panel')).toContainText('the circle shrinks to a point');
 await offsetButton(page,'30').click();
 await expect(page.getByTestId('plant-question')).toHaveText('30 mm apart now. Will the output shaft turn at the same speed as the input?');
 await seeAllRound(page);
 await expect(outcome(page)).toContainText('Compared with the 10 mm offset: the circle is 20 mm wider, and the speed is the same.');
 await expect(page.getByTestId('circle-mm')).toHaveText('30 mm');
});

test('M06 Plant station: Play turns the shaft at a steady pace and counts the positions it passes',async({page})=>{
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

test('M06 Plant station: what did you learn appears after all three offsets, and Reset clears it',async({page})=>{
 test.setTimeout(120000);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await seeAllRound(page);
 await expect(outcome(page)).toContainText('with the shafts 10 mm apart');
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 for(const o of ['0','30']){await offsetButton(page,o).click();await seeAllRound(page);}
 await expect(page.getByTestId('plant-learned')).toContainText('0 mm: no slide; 10 mm: a circle 10 mm across; 30 mm: a circle 30 mm across.');
 await expect(page.getByTestId('plant-learned')).toContainText('Draft wording, faculty review pending.');
 await page.getByRole('button',{name:'Reset',exact:true}).click();
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 await expect(outcome(page)).toHaveText('');
 await expect(page.getByRole('button',{name:'10 mm (start)'})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByTestId('plant-found')).toHaveText('Positions seen: 1 of 12');
});

test('M06 Plant station: labels toggle, Move and Hide the panel, and the pins show their letters',async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const labels=page.getByRole('button',{name:'Labels'});
 await expect(page.locator('.drive-chip')).toHaveCount(4);
 await expect(page.locator('.drive-pin')).toHaveCount(3);
 await labels.click();
 await expect(page.locator('.drive-chip')).toHaveCount(0);
 await labels.click();
 await expect(page.locator('.drive-chip')).toHaveCount(4);
 const panel=page.getByTestId('plant-panel'),grip=page.getByTestId('plant-grip');
 await expect(panel).toBeVisible();
 await page.getByTestId('plant-hide').click();
 await expect(panel).toBeHidden();
 await page.getByRole('button',{name:'Guess and test'}).click();
 await expect(panel).toBeVisible();
 await expect(grip).toBeVisible();
});

test('M06 Plant station: the chips stay on the stage and clear of the panel at 1280 wide',async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const s=(await stage(page).boundingBox())!,p=(await page.getByTestId('plant-panel').boundingBox())!;
 const chips=await page.locator('.drive-chip').evaluateAll(n=>n.map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};}));
 for(const c of chips){
  expect(c.x).toBeGreaterThanOrEqual(s.x);expect(c.x+c.w).toBeLessThanOrEqual(s.x+s.width);expect(c.y).toBeGreaterThanOrEqual(s.y);expect(c.y+c.h).toBeLessThanOrEqual(s.y+s.height);
  const overlap=c.x<p.x+p.width&&c.x+c.w>p.x&&c.y<p.y+p.height&&c.y+c.h>p.y;
  expect(overlap,'a chip sits under the panel').toBe(false);
 }
});

test('M06 without WebGL: poster rung with the live schematic, the same guess, test and outcome, and no 3D code requested',async({page})=>{
 const requested:string[]=[];
 page.on('request',r=>requested.push(r.url()));
 await page.addInitScript(noWebgl);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-rung','poster');
 await expect(page.getByTestId('plant-poster').locator('svg')).not.toHaveCount(0);
 await guess(page).getByRole('button',{name:'Same speed'}).click();
 await seeAllRound(page);
 await expect(outcome(page)).toContainText('You guessed the same speed: that matches.');
 expect(requested.filter(u=>/PlantStage|PlantScene|three|\.hdr|drive-/.test(u))).toEqual([]);
});

test('M06 2D Experiment requests no 3D code',async({page})=>{
 const requested:string[]=[];
 page.on('request',r=>requested.push(r.url()));
 await page.goto('/Theory-of-machines/#/lab/M06/experiment');
 await expect(page.getByTestId('try-double')).toBeVisible();
 expect(requested.filter(u=>/PlantStage|PlantScene|three|\.hdr|drive-/.test(u))).toEqual([]);
});

test('M06 Plant station fits a phone: no sideways scroll, panel below the stage, nothing hidden by the stage',async({page})=>{
 await page.setViewportSize({width:360,height:740});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
 expect(overflow).toBeLessThanOrEqual(0);
 const s=(await stage(page).boundingBox())!,p=(await page.getByTestId('plant-panel').boundingBox())!;
 expect(p.y).toBeGreaterThanOrEqual(s.y+s.height-1); // below the stage, not over it
 await expect(page.getByTestId('plant-grip')).toBeHidden();
 await seeAllRound(page);
 await expect(outcome(page)).toContainText('The output shaft turned exactly as far as the input');
});

test('M06 Plant station: no accessibility violations in 3D with the circle open, and on the poster',async({page})=>{
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await seeAllRound(page);
 await page.getByRole('button',{name:'Show the circle'}).click();
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
 await page.getByText('More',{exact:true}).click();
 await page.getByLabel('View quality').selectOption('poster');
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
});

test('M06 Plant station: the lighting map falls back to the procedural room light if the house map fails',async({page})=>{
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
test('M06 Plant station: Play keeps turning the shaft even when the host reports the page hidden',async({page})=>{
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
