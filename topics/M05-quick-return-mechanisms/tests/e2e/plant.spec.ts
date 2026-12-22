import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
import {cslRun} from '../../model';
import {parts} from '../../parts';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and a full turn at 30 rpm.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The M05 Plant station exists only in the preview build');
const url='/Theory-of-machines/#/lab/M05/experiment?sub=plant';
const stage=(page:Page)=>page.getByTestId('plant-stage');
const noWebGL=(page:Page)=>page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,id:string,...rest:unknown[]){return /webgl/.test(id)?null:(original as (...a: unknown[])=>unknown).call(this,id,...rest);} as typeof original;});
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
 // PV3: Play/Pause, Reset, X-ray, More, Next, plus the Part selector and at most three what-if choices. The owner asked on 17 Dec 2026 for a movable, hideable panel and a way to hide the labels:
 // Labels, Move and Hide are window controls on top of those nine (SSOT PV3).
 const controls=station.locator('button,select,a[href],summary');
 const visible=await controls.evaluateAll(nodes=>nodes.filter(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&!n.closest('details:not([open]) > :not(summary)');}).map(n=>(n.getAttribute('aria-label')||n.textContent||n.tagName).trim().slice(0,30)));
 // PV4a adds precisely one display control. Preserve the existing bound on all lesson controls.
 expect(visible.filter(label=>label==='Inspect 360°')).toHaveLength(1);
 // The three optional guesses of the teaching loop (PV15) sit in the choice panel.
 expect(visible.filter(label=>label!=='Inspect 360°').length,visible.join(' | ')).toBeLessThanOrEqual(16);
 await expect(station.getByRole('group',{name:'Change the crank radius'}).getByRole('button')).toHaveCount(3);
 await expect(page.getByTestId('plant-undo')).toHaveCount(0);
 await expect(page.getByTestId('plant-role')).toHaveText('Tap a part of the machine, or pick one here, to see what it does.');
});
test('M05 Plant station: a full turn gives the model outcome, a what-if changes it, X-ray is display only',async({page})=>{
 test.setTimeout(90000); // two full turns in software WebGL: 12 s alone, over 30 s on a loaded shared runner (sync PR 35 run)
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
 expect(requested.filter(u=>/PlantStage|PlantScene|three|\.hdr/.test(u))).toEqual([]);
});
test('M05 2D Experiment requests no 3D code',async({page})=>{
 const requested:string[]=[];
 page.on('request',r=>requested.push(r.url()));
 await page.goto('/Theory-of-machines/#/lab/M05/experiment');
 await expect(page.getByTestId('try-shaper')).toBeVisible();
 expect(requested.filter(u=>/PlantStage|PlantScene|three|\.hdr/.test(u))).toEqual([]);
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

// ---- Part picking (plan phase 1): pointer, touch-size, keyboard, Undo, poster ----
const role=(page:Page)=>page.getByTestId('plant-role');
type Probe=Record<string,{x:number;y:number;px:number|null}>;
const probe=async(page:Page):Promise<Probe>=>JSON.parse(await page.locator('canvas').getAttribute('data-parts')??'{}') as Probe;
// The canvas must be in view and settled before a click: react-three-fiber re-measures the canvas offset after a scroll (debounced),
// so a click made while it is still scrolling is tested against a stale position. Each attempt is bounded; a real miss still fails.
const clickPart=async(page:Page,id:string,name:string)=>{
 for(let attempt=0;attempt<3;attempt++){
  await page.locator('canvas').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const p=(await probe(page))[id];expect(p,'probe for '+id).toBeTruthy();
  await page.locator('canvas').click({position:{x:p!.x,y:p!.y}});
  try{await baseExpect(role(page)).toContainText(name,{timeout:5000});return;}catch(error){if(attempt===2)throw error;}
 }
};
test('M05 Plant: clicking a part in 3D selects it, names it and says what it does; hit targets are at least 44 px',async({page})=>{
 test.setTimeout(90000); // software WebGL on a shared runner; each click is bounded separately
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect.poll(async()=>Object.keys(await probe(page)).length).toBe(6);
 const parts=await probe(page);
 // Thin parts have an enlarged invisible target (U6).
 for(const id of ['lever','rod','ram'])expect(parts[id]!.px,id+' target px').toBeGreaterThanOrEqual(44);
 await clickPart(page,'ram','Ram.');
 await clickPart(page,'rod','Connecting rod.');
 await clickPart(page,'frame','Frame.');
 await clickPart(page,'cover','Cover.');
 await expect(page.getByTestId('plant-hint')).toHaveText('Press X-ray to look inside.');
 // The guard glass never catches a click, so the crank behind it is pickable with X-ray on or off (X-ray only clears the glass's reflections).
 await page.getByRole('button',{name:'X-ray'}).click();
 await expect.poll(async()=>(await probe(page)).crank?.px).not.toBeUndefined();
 await clickPart(page,'crank','Crank.');
 await expect(page.getByRole('group',{name:'Change the crank radius'}).getByRole('button')).toHaveCount(3);
 await clickPart(page,'lever','Slotted lever.');
 // A click on empty space deselects. Selection never changes the model: the case is unchanged.
 await page.locator('canvas').click({position:{x:4,y:4}});
 await expect(role(page)).toContainText('Tap a part');
 await page.getByRole('button',{name:'Play',exact:true}).click();
 await expect(page.getByTestId('plant-outcome')).toContainText('With the 100 mm crank, cutting takes about 2.0 times as long as the return.');
});
test('M05 Plant: keyboard path through the Part list, a change, Undo and Reset station',async({page})=>{
 test.setTimeout(90000); // many steps in software WebGL: 9 to 16 s alone, 24 to 34 s on a loaded shared runner (pull request 67, run 50254039165), past the 30 s default
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const pick=page.getByLabel('Part',{exact:true});
 await pick.focus();
 await pick.selectOption('lever');
 await expect(role(page)).toContainText('Slotted lever.');
 // A part behind the cover turns X-ray on so it can be seen.
 await expect(page.getByRole('button',{name:'X-ray'})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('group',{name:'Change the lever length'}).getByRole('button')).toHaveCount(3);
 await pick.selectOption('ram');
 await expect(page.getByTestId('plant-hint')).toContainText('Select one of those');
 await pick.selectOption('crank');
 await page.getByRole('button',{name:'Crank 120 mm'}).click();
 await expect(page.getByTestId('plant-undo')).toContainText('Undo (crank back to 100 mm)');
 await page.getByTestId('plant-undo').click();
 await expect(page.getByRole('button',{name:'Crank 100 mm (start)'})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByTestId('plant-undo')).toHaveCount(0);
 await page.getByRole('button',{name:'Crank 80 mm'}).click();
 await page.getByRole('button',{name:'Reset',exact:true}).click();
 await expect(page.getByRole('button',{name:'Crank 100 mm (start)'})).toHaveAttribute('aria-pressed','true');
 await expect(role(page)).toContainText('Tap a part');
 await expect(page.getByRole('button',{name:'X-ray'})).toHaveAttribute('aria-pressed','false');
});
test('M05 Plant poster rung: tapping the schematic picks a part with 44 px targets, and the same panel works',async({page})=>{
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,id:string,...rest:unknown[]){return /webgl/.test(id)?null:(original as (...a: unknown[])=>unknown).call(this,id,...rest);} as typeof original;});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-rung','poster');
 // Every poster target is at least 44 CSS px in both directions at this width and at a narrow one (U6).
 const measure=()=>page.locator('[data-hit]').evaluateAll(nodes=>nodes.map(n=>{
  const el=n as SVGGraphicsElement,scale=el.getScreenCTM()?.a??0;
  if(el.tagName==='rect'){return {id:el.getAttribute('data-hit'),w:scale*parseFloat(el.getAttribute('width')??'0'),h:scale*parseFloat(el.getAttribute('height')??'0')};}
  const stroke=scale*parseFloat(getComputedStyle(el).strokeWidth);return {id:el.getAttribute('data-hit'),w:stroke,h:stroke};
 }));
 for(const width of [1100,320]){
  await page.setViewportSize({width,height:900});
  // The stage re-measures its scale after a resize, so poll until the grown targets settle (bounded).
  await expect.poll(async()=>{
   const targets=await measure();
   return targets.length===4&&targets.every(t=>t.w>=43.5&&t.h>=43.5);
  },{message:'poster targets at '+width,timeout:10000}).toBe(true);
  expect((await measure()).map(t=>t.id).sort()).toEqual(['crank','lever','ram','rod']);
 }
 await page.setViewportSize({width:1280,height:720});
 await page.locator('[data-part="rod"]').dispatchEvent('click');
 await expect(role(page)).toContainText('Connecting rod.');
 await page.locator('[data-part="crank"]').dispatchEvent('click');
 await expect(role(page)).toContainText('Crank.');
 await page.getByRole('button',{name:'Crank 120 mm'}).click();
 await page.getByTestId('plant-undo').click();
 await expect(page.getByRole('button',{name:'Crank 100 mm (start)'})).toHaveAttribute('aria-pressed','true');
});
test('M05 Plant: no accessibility violations with a part selected, in 3D and on the poster',async({page})=>{
 test.setTimeout(90000); // many steps in software WebGL: 9 to 16 s alone, 24 to 34 s on a loaded shared runner (pull request 67, run 50254039165), past the 30 s default
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await page.getByLabel('Part',{exact:true}).selectOption('crank');
 await page.getByRole('button',{name:'Crank 120 mm'}).click();
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
 await page.getByText('More',{exact:true}).click();
 await page.getByLabel('View quality').selectOption('poster');
 await page.locator('[data-part="rod"]').dispatchEvent('click');
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
});

// ---- What-if choices on every part (plan phase 2) ----
test('M05 Plant: every choice of crank, lever, rod and frame gives the model numbers and the three-choice limit holds',async({page})=>{
 test.setTimeout(90000); // many steps in software WebGL: 9 to 16 s alone, 24 to 34 s on a loaded shared runner (pull request 67, run 50254039165), past the 30 s default
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await page.getByText('More',{exact:true}).click();
 const base={r:100,L:180,d:200,rod:270} as Record<string,number>;
 const pick=page.getByLabel('Part',{exact:true});
 for(const p of parts.filter(q=>q.param)){
  await pick.selectOption(p.id);
  const group=page.getByRole('group',{name:p.changeLabel!});
  await expect(group.getByRole('button')).toHaveCount(3);
  for(const c of p.choices){
   await group.getByRole('button',{name:c.label,exact:true}).click();
   const now={...base,[p.param!]:c.value};
   const run=cslRun({d:now.d!/1000,r:now.r!/1000,L:now.L!/1000,rodLength:now.rod!/1000,omega:Math.PI});
   await expect(page.getByTestId('plant-stroke')).toHaveText((run.stroke*1000).toFixed(1)+' mm');
   if('ratio' in run.timing)await expect(page.getByTestId('plant-ratio')).toHaveText(run.timing.ratio.toFixed(2));
   await expect(group.getByRole('button',{name:c.label,exact:true})).toHaveAttribute('aria-pressed','true');
  }
  // back to the start value for the next part
  await group.getByRole('button',{name:/\(start\)/}).click();
 }
});
test('M05 Plant: the outcome gives the reason for the part just changed, Undo goes back, and the 2D Experiment keeps the case',async({page})=>{
 test.setTimeout(90000); // many steps in software WebGL: 9 to 16 s alone, 24 to 34 s on a loaded shared runner (pull request 67, run 50254039165), past the 30 s default
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await page.getByLabel('Part',{exact:true}).selectOption('lever');
 await page.getByRole('button',{name:'Lever 210 mm'}).click();
 await page.getByRole('button',{name:'Play',exact:true}).click();
 await expect(page.getByTestId('plant-outcome')).toContainText('With the 100 mm crank, cutting takes about 2.0 times as long as the return. The lever length sets the ram stroke (now 210 mm). The two times do not depend on it.');
 await page.getByRole('button',{name:'Pause'}).click();
 await expect(page.getByTestId('plant-undo')).toContainText('Undo (lever back to 180 mm)');
 // the 2D Experiment shows the same case
 await page.getByText('More',{exact:true}).click();
 await page.getByRole('link',{name:'Open the 2D experiment'}).click();
 await expect(page.getByTestId('try-shaper')).toBeVisible();
 await page.getByText('More',{exact:true}).click();
 await expect(page.getByTestId('shaper-numbers')).toContainText('210 mm');
 await page.getByRole('link',{name:'Plant visit',exact:true}).click();
 await expect(page.getByTestId('plant-station')).toBeVisible();
 await page.getByTestId('plant-undo').click();
 await page.getByText('More',{exact:true}).click();
 await expect(page.getByTestId('plant-stroke')).toHaveText('180.0 mm');
});

// ---- Realism (plan phase 3): real part shapes stay inside a render budget and release what they build ----
test('M05 Plant: the detailed machine stays within its render budget and does not leak geometry when the case changes',async({page})=>{
 test.setTimeout(90000);
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const cost=async()=>JSON.parse(await page.locator('canvas').getAttribute('data-cost')??'{}') as {calls:number;triangles:number;geometries:number};
 await expect.poll(async()=>(await cost()).calls).toBeGreaterThan(10); // the first frame is empty while the scene loads
 const first=await cost();
 expect(first.calls,'draw calls').toBeLessThanOrEqual(80);
 expect(first.triangles,'triangles').toBeLessThanOrEqual(150000);
 const pick=page.getByLabel('Part',{exact:true});
 // Rebuild the case-dependent parts (lever, rod, wheel pin) several times.
 for(const [part,label] of [['crank','Crank 120 mm'],['lever','Lever 210 mm'],['rod','Rod 310 mm'],['frame','Pivots 240 mm apart'],['crank','Crank 80 mm'],['lever','Lever 150 mm'],['rod','Rod 240 mm'],['frame','Pivots 160 mm apart']] as const){
  await pick.selectOption(part);
  await page.getByRole('button',{name:label,exact:true}).click();
 }
 await page.waitForTimeout(500);
 const later=await cost();
 expect(later.geometries,'geometries after eight rebuilds').toBeLessThanOrEqual(first.geometries+2);
 expect(later.calls).toBeLessThanOrEqual(80);
});

// ---- Light (plan phase 4): bundled studio map, soft shadow on the full rung only, graceful fallback ----
const environment=(page:Page)=>page.locator('canvas').getAttribute('data-environment');
test('M05 Plant: the full rung loads the bundled workshop map once, from this site, and casts a soft shadow',async({page,baseURL})=>{
 const hdr:string[]=[];
 page.on('response',r=>{if(/\.hdr/.test(r.url()))hdr.push(r.url()+' '+r.status());});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect.poll(()=>environment(page)).toBe('workshop');
 expect(hdr.length).toBe(1);
 // "This site" is the origin the tests run against (Playwright's baseURL), whatever its port.
 expect(baseURL,'Playwright baseURL').toBeTruthy();
 expect(hdr[0]).toContain(new URL('/Theory-of-machines/assets/',baseURL).href);
 expect(hdr[0]).toMatch(/ 200$/);
 await expect(page.locator('canvas')).toHaveAttribute('data-shadows','true');
});
test('M05 Plant: if the map cannot load, the procedural room still lights the machine and everything works',async({page})=>{
 // the light map is shipped gzipped as <name>.hdr-<hash>.gz (plan item P1-1); the count shows that the request was really made and stopped
 let stopped=0;
 await page.route(/\.hdr-[\w-]{8}\.gz$/,route=>{stopped+=1;return route.abort();});
 await page.goto(url);
 await expect.poll(()=>stopped).toBe(1);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect.poll(async()=>JSON.parse(await page.locator('canvas').getAttribute('data-cost')??'{"calls":0}').calls).toBeGreaterThan(10);
 expect(await environment(page)).toBe('room');
 await page.getByLabel('Part',{exact:true}).selectOption('ram');
 await expect(role(page)).toContainText('Ram.');
});
test('M05 Plant: the lighter view uses no map and no shadow, and requests no map',async({page})=>{
 const hdr:string[]=[];
 page.on('request',r=>{if(/\.hdr/.test(r.url()))hdr.push(r.url());});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect.poll(()=>environment(page)).toBe('workshop'); // the full rung's own load has finished
 await page.getByText('More',{exact:true}).click();
 hdr.length=0;
 await page.getByLabel('View quality').selectOption('light');
 await expect.poll(()=>environment(page)).toBe('none');
 await expect(page.locator('canvas')).toHaveAttribute('data-shadows','false');
 await page.waitForTimeout(500);
 expect(hdr).toEqual([]);
});
test('M05 Plant station: the choice panel moves by mouse and keys, stays on the stage, hides, and Undo stays within reach',async({page})=>{
 test.setTimeout(90000);
 await page.setViewportSize({width:1280,height:800});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const panel=page.getByTestId('plant-panel'),grip=page.getByTestId('plant-grip');
 const box=async(l:ReturnType<Page['locator']>)=>{const b=await l.boundingBox();if(!b)throw new Error('no box');return b;};
 const start=await box(panel),g=await box(grip);
 expect(g.height).toBeGreaterThanOrEqual(44);
 await expect(page.getByTestId('plant-hide')).toBeVisible();
 // Mouse: drag the handle to the left and down; the panel follows by the same distance.
 await page.mouse.move(g.x+g.width/2,g.y+g.height/2);await page.mouse.down();await page.mouse.move(g.x+g.width/2-200,g.y+g.height/2+60,{steps:8});await page.mouse.up();
 const moved=await box(panel);
 expect(Math.round(start.x-moved.x)).toBeGreaterThanOrEqual(190);expect(Math.round(moved.y-start.y)).toBeGreaterThanOrEqual(50);
 // Far outside the stage, with the More disclosure open below it: the panel stops at the edge of the stage, not of the whole block.
 await page.getByText('More',{exact:true}).click();
 const g2=await box(grip),h=await box(stage(page));
 await page.mouse.move(g2.x+g2.width/2,g2.y+g2.height/2);await page.mouse.down();await page.mouse.move(g2.x+g2.width/2+2000,g2.y+g2.height/2+2000,{steps:6});await page.mouse.up();
 const edge=await box(panel);
 expect(edge.x+edge.width).toBeLessThanOrEqual(h.x+h.width+1);expect(edge.y+edge.height).toBeLessThanOrEqual(h.y+h.height+1);
 // Keyboard: arrows move it, Home puts it back.
 await grip.focus();await page.keyboard.press('Home');
 const home=await box(panel);expect(await panel.evaluate(n=>[n.style.getPropertyValue('--px'),n.style.getPropertyValue('--py')])).toEqual(['0px','0px']); // the page layout moved when More opened, so compare the shift, not the position
 await page.keyboard.press('ArrowLeft');
 const left=await box(panel);expect(Math.round(home.x-left.x)).toBe(20);
 // A change, then hide the panel: Undo is still there, and a button brings the panel back.
 await page.getByRole('group',{name:'Change the crank radius'}).getByRole('button',{name:/Crank 120/}).click();
 await page.getByTestId('plant-hide').click();
 await expect(panel).toBeHidden();
 await expect(page.getByRole('button',{name:'Parts and choices'})).toBeVisible();
 await page.getByTestId('plant-undo-closed').click();
 await expect(page.getByTestId('plant-undo-closed')).toHaveCount(0);
 await page.getByRole('button',{name:'Parts and choices'}).click();
 await expect(panel).toBeVisible();
 // Labels can be cleared for a better view and brought back.
 const labels=page.getByRole('button',{name:'Labels',exact:true});
 await expect(page.locator('.shaper-chip')).toHaveCount(5);
 await labels.click();await expect(page.locator('.shaper-chip')).toHaveCount(0);await expect(labels).toHaveAttribute('aria-pressed','false');
 await labels.click();await expect(page.locator('.shaper-chip')).toHaveCount(5);
});
test('M05 Plant station: on a phone the panel stays below the stage and shows no window controls',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect(page.getByTestId('plant-panel')).toBeVisible();
 await expect(page.getByTestId('plant-grip')).toBeHidden();
 await expect(page.getByTestId('plant-hide')).toBeHidden();
 await expect(page.getByTestId('plant-reopen')).toBeHidden();
});

// ---- The teaching loop (chapter SSOT PV15): question, optional guess, outcome, equation on request, learned line ----
test('M05 Plant station: a guess is optional and locks after the test, and the learned line comes after all three cranks',async({page})=>{
 test.setTimeout(120000); // three full turns
 await noWebGL(page); // the poster rung has the same loop and runs at full speed
 await page.goto(url);
 const guesses=page.getByRole('group',{name:'Your guess, optional'}),outcome=page.getByTestId('plant-outcome');
 await expect(page.getByTestId('plant-question')).toHaveText('The ram goes equally far both ways. How does the time for the cut compare with the time for the return?');
 await expect(guesses.getByRole('button')).toHaveText(['Less time','The same time','More time']);
 for(const box of await guesses.getByRole('button').evaluateAll(n=>n.map(e=>{const r=e.getBoundingClientRect();return [r.width,r.height];})))expect(Math.min(...box)).toBeGreaterThanOrEqual(44);
 await expect(page.getByTestId('plant-equation')).toHaveCount(0);
 await guesses.getByRole('button',{name:'The same time'}).click();
 const turn=async(text:string)=>{await page.getByRole('button',{name:'Play',exact:true}).click();await expect(outcome).toContainText(text);await page.getByRole('button',{name:'Pause',exact:true}).click();};
 await turn('about 2.0 times as long as the return. You guessed the same time; the cut takes more time. The distance is the same both ways, but the crank turns 240° during the cut and only 120° during the return.');
 await expect(guesses.getByRole('button',{name:'More time'})).toBeDisabled();
 await page.getByText('Show the equation',{exact:true}).click();
 await expect(page.getByTestId('plant-equation')).toContainText('cutting time / return time = 240 / 120 = 2.');
 await expect(page.getByTestId('plant-progress')).toHaveText('Cranks tested: 1 of 3');
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);
 await page.getByRole('button',{name:'Crank 80 mm'}).click();
 await expect(page.getByTestId('plant-question')).toContainText('Compared with the start machine');
 await guesses.getByRole('button',{name:'A smaller share'}).click();
 await turn('You guessed a smaller share: that matches.');
 await page.getByRole('button',{name:'Crank 120 mm'}).click();
 await turn('about 2.4 times as long as the return. The crank radius'); // no guess, no comment on one
 await expect(page.getByTestId('plant-learned')).toContainText('cutting took about 1.7, 2.0 and 2.4 times as long as the return for cranks of 80, 100 and 120 mm.');
 await expect(page.getByTestId('plant-learned')).toContainText('Draft wording, faculty review pending.');
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
 await page.getByRole('button',{name:'Reset',exact:true}).click();
 await expect(page.getByTestId('plant-learned')).toHaveCount(0);await expect(outcome).toHaveText('');
});
for(const colorScheme of ['light','dark'] as const)test('M05 Plant station: text in the floating panel has a contrast of at least 4.5 to 1 in the '+colorScheme+' theme',async({page})=>{
 await page.emulateMedia({colorScheme});
 await page.setViewportSize({width:1280,height:900});
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 const measured=await page.getByTestId('plant-panel').evaluate(panel=>{
  const ctx=Object.assign(document.createElement('canvas'),{width:1,height:1}).getContext('2d',{willReadFrequently:true})!;
  const rgba=(css:string)=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=css;ctx.fillRect(0,0,1,1);const [r,g,b,a]=ctx.getImageData(0,0,1,1).data;return [r!,g!,b!,a!/255];};
  const lum=(c:number[])=>{const f=(v:number)=>{const x=v/255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4;};return .2126*f(c[0]!)+.7152*f(c[1]!)+.0722*f(c[2]!);};
  const over=(top:number[],under:number[])=>[0,1,2].map(i=>top[i]!*top[3]!+under[i]!*(1-top[3]!));
  const base=rgba(getComputedStyle(panel).backgroundColor);
  // The worst case behind the slightly see-through panel: a pure black and a pure white picture.
  const ratios=[...panel.querySelectorAll('p,label,button')].filter(n=>n.textContent?.trim()).map(n=>{
   const s=getComputedStyle(n),own=rgba(s.backgroundColor),ink=rgba(s.color);
   return Math.min(...[[0,0,0],[255,255,255]].map(behind=>{const bg=over(own,over(base,behind)),fg=over(ink,bg),a=lum(bg),b=lum(fg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);}));
  });
  return {alpha:base[3]!,count:ratios.length,least:Math.min(...ratios)};
 });
 console.log('M05 panel contrast',colorScheme,JSON.stringify(measured));
 expect(measured.alpha).toBeGreaterThan(.9);expect(measured.count).toBeGreaterThan(8);expect(measured.least).toBeGreaterThanOrEqual(4.5);
});
