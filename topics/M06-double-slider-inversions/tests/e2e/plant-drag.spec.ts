import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
import {gripAt,poseScene,project,shiftOf} from '../../driveView';
import type {GripSide} from '../../driveView';
import {slide} from '../../station';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:30000});
// This file runs on WebKit as well as Chromium; only Firefox is left out, with the reason the report gate knows.
test.skip(({browserName})=>browserName==='firefox','WebGL runs on Chromium only');
test.skip(mode!=='preview','The M06 Plant station exists only in the preview build');
// Hands on the machine (plan item P2-2) and the parts drawn apart (plan item P6-2) on the drive line station.
// The input shaft is turned by one of the two yellow knobs on its turning bar; the slider stays the equal route.
const url='/Theory-of-machines/#/lab/M06/experiment?sub=plant';
const stage=(page:Page)=>page.getByTestId('plant-stage');
const canvas=(page:Page)=>page.locator('canvas');
const slider=(page:Page)=>page.getByRole('slider',{name:'Handle: input shaft angle',exact:true});
const angle=async(page:Page)=>Number(await slider(page).inputValue());
const apartButton=(page:Page)=>page.getByRole('button',{name:'Draw the parts apart'});
/** Smallest difference between two angles, in degrees. */
const apart=(a:number,b:number)=>Math.abs(((a-b+540)%360)-180);
/** What the scene has drawn (PlantScene data-drawn): the angle in degrees and the place of the input hub, the disc and the output hub. */
const drawn=async(page:Page)=>{
 const parts=((await canvas(page).getAttribute('data-drawn'))??'').split(' | ').map(p=>p.split(' ').map(Number));
 return parts.map(([q,x,y,z])=>({deg:q!*180/Math.PI,x:x!,y:y!,z:z!}));
};
/** Wait until the picture shows the angle the page holds: the knobs and their targets move one drawn frame after the slider (the stage draws on demand while paused). */
const settle=async(page:Page)=>{await expect.poll(async()=>apart((await drawn(page))[0]?.deg??NaN,await angle(page))).toBeLessThan(0.6);await page.evaluate(()=>new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));};
const ready=async(page:Page)=>{
 await page.goto(url);await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect(canvas(page)).toHaveAttribute('data-grab-px',/\d+/); // the first frame is drawn: the targets stand on the knobs
 await expect(canvas(page)).toHaveAttribute('data-drawn',/\d/);
 await settle(page);
};
/** Where a knob is on screen for an input angle, from the station's own camera arithmetic. */
const knob=async(page:Page,deg:number,side:GripSide=1)=>{
 const box=(await canvas(page).boundingBox())!,p=project(gripAt(deg,side),box.width/box.height);
 return {x:box.x+p.x*box.width,y:box.y+p.y*box.height};
};
/** Take hold of a knob where it is now and carry it round by `turn` degrees (positive is counter-clockwise), in steps of about 10 degrees. */
const dragBy=async(page:Page,turn:number,side:GripSide=1)=>{
 await page.evaluate(()=>scrollTo(0,0)); // a click further down may have left the upper knob under the page's fixed header
 await settle(page);
 const from=(await drawn(page))[0]!.deg,start=await knob(page,from,side),steps=Math.ceil(Math.abs(turn)/10);
 await page.mouse.move(start.x,start.y);await page.mouse.down();
 await expect(canvas(page)).toHaveAttribute('data-grab','on');
 for(let i=1;i<=steps;i++){const p=await knob(page,from+turn*i/steps,side);await page.mouse.move(p.x,p.y);}
 await page.mouse.up();
 await expect(canvas(page)).not.toHaveAttribute('data-grab','on');
};
/** A finger or a pen as pointer events made in the page, for what the test driver cannot send as real input. The browser refuses to capture a pointer it did not make, so capture is switched off. */
const synthetic=async(page:Page,pointerType:'touch'|'pen',points:readonly {x:number;y:number}[])=>canvas(page).evaluate((el,{points,pointerType})=>{
 Element.prototype.setPointerCapture=()=>undefined;Element.prototype.releasePointerCapture=()=>undefined;
 const send=(type:string,p:{x:number;y:number},down:boolean)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:77,pointerType,isPrimary:true,button:type==='pointermove'?-1:0,buttons:down?1:0,clientX:p.x,clientY:p.y}));
 send('pointerdown',points[0]!,true);for(const p of points.slice(1))send('pointermove',p,true);send('pointerup',points[points.length-1]!,false);
},{points,pointerType});

test('M06 Plant station: dragging a knob turns the input shaft, the readings and the circle follow the model, and a full turn by hand completes the test',async({page})=>{
 test.setTimeout(120000); // several drags in a row: every pointer move draws a frame
 await ready(page);
 await expect(page.getByTestId('plant-hand-hint')).toHaveText('Drag a yellow knob to turn the input shaft');
 await page.getByRole('button',{name:'Show the circle'}).click();
 await dragBy(page,90);
 // The shaft followed the hand: a quarter turn, to within a slider step and the rounding of the screen.
 expect(apart(await angle(page),150)).toBeLessThanOrEqual(2);
 await expect(page.getByTestId('plant-hand-hint')).toHaveCount(0); // the hint retires at the first drag
 await settle(page);
 // Everything on show belongs to the one angle: the drawn disc centre, both hubs, the readout and the two slides, all from the model.
 const [input,disc,output]=await drawn(page),c=poseScene(10,input!.deg).c,now=slide(10,input!.deg);
 expect(Math.hypot(disc!.x-c[0],disc!.y-c[1])).toBeLessThan(0.001);
 expect(apart(output!.deg,input!.deg)).toBeLessThan(0.01);
 await expect(page.getByTestId('plant-readout')).toHaveText(`Input ${Math.round(input!.deg)}° · Output ${Math.round(input!.deg)}°`);
 await expect(page.getByTestId('circle-mm')).toHaveText('10 mm');
 await page.getByText('More',{exact:true}).click();
 for(const [id,mm] of [['plant-slide-s',now.s],['plant-slide-t',now.t]] as const)expect(Math.abs(parseFloat((await page.getByTestId(id).textContent())!)-mm)).toBeLessThan(0.06);
 await page.getByText('More',{exact:true}).click();
 await expect(page.getByTestId('plant-outcome')).toHaveText(''); // a quarter turn is not the whole test
 // On round by hand, now by the other knob: the same record as with the slider.
 for(let i=0;i<3;i++)await dragBy(page,95,-1);
 await expect(page.getByTestId('plant-found')).toHaveText('Positions seen: 12 of 12');
 await expect(page.getByTestId('plant-outcome')).toContainText('The output shaft turned exactly as far as the input, all the way round, with the shafts 10 mm apart.');
});

test('M06 Plant station: taking hold of a knob pauses Play, and the slider still turns the shaft afterwards (the keyboard route is unchanged)',async({page})=>{
 await ready(page);
 await page.getByRole('button',{name:'Play',exact:true}).click();
 await expect(page.getByRole('button',{name:'Pause',exact:true})).toBeVisible();
 await expect.poll(()=>angle(page)).not.toBe(60); // it runs
 // The knob moves while the shaft turns, and the test driver's mouse is slower than the shaft: the press is made in the page, in one step, at the place of the angle just drawn.
 const places=await Promise.all(Array.from({length:360},(_,d)=>knob(page,d)));
 await canvas(page).evaluate((el,places)=>new Promise<void>(done=>requestAnimationFrame(()=>{
  Element.prototype.setPointerCapture=()=>undefined;Element.prototype.releasePointerCapture=()=>undefined;
  const deg=Math.round(parseFloat((el as HTMLElement).dataset.drawn!)*180/Math.PI)%360,at=places[deg]!;
  el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:77,pointerType:'mouse',isPrimary:true,button:0,buttons:1,clientX:at.x,clientY:at.y}));
  done();
 })),places);
 await expect(canvas(page)).toHaveAttribute('data-grab','on');
 await expect(page.getByRole('button',{name:'Play',exact:true})).toBeVisible();
 await canvas(page).evaluate(el=>{el.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,cancelable:true,pointerId:77,pointerType:'mouse',isPrimary:true,button:0,buttons:0}));});
 await expect(canvas(page)).not.toHaveAttribute('data-grab','on');
 const still=await angle(page);
 await page.waitForTimeout(400);
 expect(await angle(page)).toBe(still);
 await slider(page).focus();
 await page.keyboard.press(still<360?'ArrowRight':'ArrowLeft');
 expect(Math.abs(await angle(page)-still)).toBe(1);
});

test('M06 Plant station: while looking around, a drag on a knob moves the camera, not the shaft',async({page})=>{
 await ready(page);
 await page.getByRole('button',{name:'Look around'}).click();
 await expect(page.getByTestId('plant-hand-hint')).toHaveCount(0);
 const a=await knob(page,60),b=await knob(page,110);
 await page.mouse.move(a.x,a.y);await page.mouse.down();
 for(let i=1;i<=8;i++)await page.mouse.move(a.x+(b.x-a.x)*i/8,a.y+(b.y-a.y)*i/8);
 await page.mouse.up();
 await expect(canvas(page)).toHaveAttribute('data-view','moved');
 expect(await angle(page)).toBe(60);
});

test('M06 Plant station: on a phone a finger on a knob turns the shaft without scrolling the page, a pen does the same, and the target is at least 44 px',async({browser,browserName})=>{
 const context=await browser.newContext({viewport:{width:320,height:700},hasTouch:true,isMobile:true});
 const page=await context.newPage();
 await ready(page);
 await stage(page).scrollIntoViewIfNeeded();
 expect(Number(await canvas(page).getAttribute('data-grab-px'))).toBeGreaterThanOrEqual(44);
 const path=async(from:number,turn:number)=>Promise.all(Array.from({length:9},(_,i)=>knob(page,from+turn*i/8)));
 const scroll=await page.evaluate(()=>scrollY);
 if(browserName==='chromium'){
  // real touch input, through the browser's own debugging protocol
  const client=await context.newCDPSession(page),points=await path(60,-60);
  const touch=(type:string,p?:{x:number;y:number})=>client.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:Math.round(p.x),y:Math.round(p.y)}]:[]} as never);
  await touch('touchStart',points[0]);
  for(const p of points.slice(1))await touch('touchMove',p);
  await touch('touchEnd');
 }else await synthetic(page,'touch',await path(60,-60));
 await expect.poll(async()=>apart(await angle(page),0)).toBeLessThan(6);
 expect(await page.evaluate(()=>scrollY)).toBe(scroll);
 await settle(page);
 const from=(await drawn(page))[0]!.deg;
 await synthetic(page,'pen',await path(from,45));
 await expect.poll(async()=>apart(await angle(page),from+45)).toBeLessThan(3);
 await context.close();
});

test('M06 Plant station: Draw the parts apart is in More, is labelled as a drawing, changes no reading, and closing it brings back the exact picture',async({page})=>{
 await ready(page);
 await expect(apartButton(page)).toBeHidden(); // not one more control on the screen
 await page.getByText('More',{exact:true}).click();
 await expect(apartButton(page)).toHaveAttribute('aria-pressed','false');
 const pins=()=>page.locator('.drive-pin').evaluateAll(n=>n.map(e=>e.getAttribute('style')));
 const readings=async()=>[await angle(page),await page.getByTestId('plant-readout').textContent(),await page.getByTestId('plant-numbers').textContent(),await page.getByTestId('plant-found').textContent(),await page.getByTestId('plant-outcome').textContent()];
 const before=await canvas(page).getAttribute('data-drawn'),beforePins=await pins(),beforeReadings=await readings(),was=await drawn(page);
 await apartButton(page).focus();await page.keyboard.press('Enter');
 await expect(apartButton(page)).toHaveAttribute('aria-pressed','true');
 await expect(page.getByTestId('plant-apart-tag')).toHaveText('Drawn apart, not moved');
 await expect(page.getByTestId('plant-apart-note')).toContainText('The machine has not moved.');
 await expect(page.getByRole('img',{name:'Drive line, drawn apart: input hub, middle disc and output hub'})).toBeVisible();
 await expect(canvas(page)).not.toHaveAttribute('data-drawn',before!);
 // only the places along the shafts differ
 const s=shiftOf(true),open=await drawn(page);
 expect(open).toEqual(was.map((p,i)=>({...p,z:[s.input,s.disc,s.output][i]!})));
 expect(await readings()).toEqual(beforeReadings);
 expect((await new AxeBuilder({page}).include('[data-testid="plant-station"]').analyze()).violations).toEqual([]);
 await page.keyboard.press('Enter');
 await expect(canvas(page)).toHaveAttribute('data-drawn',before!);
 expect(await pins()).toEqual(beforePins); // the station's camera is back too
 expect(await readings()).toEqual(beforeReadings);
 await expect(page.getByTestId('plant-apart-tag')).toHaveCount(0);
 await expect(page.getByTestId('plant-apart-note')).toHaveText('');
});

test('M06 Plant station: while the parts are apart the knobs rest, and the slider, Play, another offset and Reset put them together first',async({page})=>{
 test.setTimeout(90000);
 await ready(page);
 await page.getByText('More',{exact:true}).click();
 const open=async()=>{await apartButton(page).click();await expect.poll(async()=>(await drawn(page))[2]!.z).toBe(shiftOf(true).output);};
 const together=async()=>{await expect(apartButton(page)).toHaveAttribute('aria-pressed','false');await expect.poll(async()=>(await drawn(page)).map(p=>p.z)).toEqual([0,0,0]);};
 await open();
 await expect(page.getByTestId('plant-hand-hint')).toHaveCount(0);
 // a drag from where a knob stands on the station's own view takes hold of nothing
 await page.evaluate(()=>scrollTo(0,0));
 const a=await knob(page,60),b=await knob(page,100);
 await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y,{steps:5});await page.mouse.up();
 expect(await angle(page)).toBe(60);
 await expect(apartButton(page)).toHaveAttribute('aria-pressed','true');
 await slider(page).focus();await page.keyboard.press('ArrowRight');
 await together();expect(await angle(page)).toBe(61);
 await open();
 await page.getByRole('button',{name:'Play',exact:true}).click();
 await together();
 await expect(page.getByRole('button',{name:'Pause',exact:true})).toBeVisible();
 // opening it while the machine runs stops the machine
 await open();
 await expect(page.getByRole('button',{name:'Play',exact:true})).toBeVisible();
 const still=await angle(page);await page.waitForTimeout(400);expect(await angle(page)).toBe(still);
 await page.getByRole('button',{name:/^30 mm/}).click();
 await together();
 await open();
 await page.getByRole('button',{name:'Reset',exact:true}).click();
 await together();expect(await angle(page)).toBe(60);
});

test('M06 Plant station: the parts stay apart while the learner looks around or inspects, go together in the still-image view, and the control fits a 320 px phone',async({page})=>{
 test.setTimeout(90000);
 await page.setViewportSize({width:320,height:740});
 await ready(page);
 await page.getByText('More',{exact:true}).click();
 await apartButton(page).click();
 expect((await apartButton(page).boundingBox())!.height).toBeGreaterThanOrEqual(44);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
 const out=shiftOf(true).output,isApart=()=>expect.poll(async()=>(await drawn(page))[2]!.z).toBe(out);
 await isApart();
 await page.getByRole('button',{name:'Look around'}).click();
 await page.getByRole('button',{name:'Turn right'}).click();
 await expect(canvas(page)).toHaveAttribute('data-view','moved');
 await isApart();
 await page.getByRole('button',{name:'Look around'}).click();
 await page.getByRole('button',{name:'Inspect 360°'}).click();
 await expect(page.getByRole('img',{name:/^Drive line, drawn apart/})).toBeVisible(); // the inspection hides the tag, so its title says it
 await isApart();
 await page.getByRole('button',{name:'Close 360° inspection'}).click();
 await isApart();
 await page.getByLabel('View quality').selectOption('poster');
 await expect(page.getByTestId('plant-poster')).toBeVisible();
 await expect(apartButton(page)).toBeHidden();
 await expect(page.getByTestId('plant-apart-note')).toHaveText('');
 await expect(page.getByText('The two slots are a quarter turn apart.')).toBeVisible(); // the same facts in words
});
