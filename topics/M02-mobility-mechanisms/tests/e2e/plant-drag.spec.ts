import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The M02 Plant station exists only in the preview build');
// Hands on the machine (plan item P2-2): the learner takes hold of a hand pin on the fixture (letter B, in the five-bar also D, on its yellow knob) and turns the bar. The sliders stay the equal route.
const url='/Theory-of-machines/#/lab/M02/experiment?sub=plant';
const stage=(page:Page)=>page.getByTestId('plant-stage');
const slider=(page:Page,name='Hand 1: crank angle')=>page.getByRole('slider',{name,exact:true});
const angle=async(page:Page,name?:string)=>Number(await slider(page,name).inputValue());
const centreOf=async(page:Page,pin:string)=>{const b=(await page.locator(`.fixture-pin[data-pin="${pin}"]`).boundingBox())!;return {x:b.x+b.width/2,y:b.y+b.height/2};};
/** Screen points on the circle a hand pin moves on about its fixed pin, from where the pin is now, turning by `turn` degrees (positive is counter-clockwise on screen). */
const arc=async(page:Page,turn:number,steps=12,pin='B',about='A')=>{
 const o=await centreOf(page,about),a=await centreOf(page,pin),r=Math.hypot(a.x-o.x,a.y-o.y),start=Math.atan2(-(a.y-o.y),a.x-o.x);
 return {a,points:Array.from({length:steps},(_,i)=>{const t=start+(turn*Math.PI/180)*(i+1)/steps;return {x:o.x+r*Math.cos(t),y:o.y-r*Math.sin(t)};})};
};
/** Smallest signed difference between two angles, in degrees. */
const apart=(a:number,b:number)=>Math.abs(((a-b+540)%360)-180);
/** Let the 3D stage draw: the pin letters move with the page at once, the knob and its target one drawn frame later (the stage draws on demand while paused). */
const settle=(page:Page)=>page.evaluate(()=>new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
const ready=async(page:Page)=>{
 await page.goto(url);await expect(stage(page)).toHaveAttribute('data-ready','true');await expect(page.locator('.fixture-pin[data-pin="B"]')).toBeVisible();
 await expect(page.locator('canvas')).toHaveAttribute('data-grab-px',/\d+/); // the first frame is drawn: the target stands on the knob
 await settle(page);
};
/** Take hold of a hand pin where it is now and turn it by `turn` degrees about its fixed pin. */
const dragBy=async(page:Page,turn:number,steps=12,pin='B',about='A')=>{
 await settle(page);
 const {a,points}=await arc(page,turn,steps,pin,about);
 await page.mouse.move(a.x,a.y);await page.mouse.down();
 await expect(page.locator('canvas')).toHaveAttribute('data-grab','on');
 for(const p of points)await page.mouse.move(p.x,p.y);
 await page.mouse.up();
 await expect(page.locator('canvas')).not.toHaveAttribute('data-grab','on');
};

test('M02 Plant station: dragging pin B with the mouse turns the bar, and the test completes as with the slider',async({page})=>{
 await ready(page);
 await expect(page.getByTestId('plant-hand-hint')).toHaveText('Drag pin B to turn the bar');
 await expect(page.getByTestId('plant-outcome')).toHaveText('');
 const before=await angle(page);
 await dragBy(page,60);
 // The bar followed the hand, to within what the perspective of the view and a 1 degree slider allow.
 await expect.poll(async()=>apart(await angle(page),before+60)).toBeLessThan(8);
 await expect(page.getByTestId('plant-hand-hint')).toHaveCount(0); // the hint retires at the first drag
 await expect(page.getByTestId('plant-outcome')).toContainText('One hand moved every bar: this frame needs 1 hand.');
});

test('M02 Plant station: on the five-bar each hand pin turns its own bar, and a braced frame offers nothing to drag',async({page})=>{
 test.setTimeout(90000); // several drags in a row: every pointer move draws a frame, and on the shared runner's software WebGL the whole test takes past the 30 s default
 await ready(page);
 await page.getByRole('button',{name:'Swap for a five-bar'}).click();
 await expect(page.locator('.fixture-pin[data-pin="E"]')).toBeVisible();
 await expect(page.getByTestId('plant-hand-hint')).toHaveText('Drag pin B or pin D to turn a bar');
 const left='Hand 1: left crank angle',right='Hand 2: right crank angle';
 const l0=await angle(page,left),r0=await angle(page,right);
 await dragBy(page,-25,8,'B','A');
 await expect.poll(async()=>Math.abs(await angle(page,left)-(l0-25))).toBeLessThan(8);
 expect(await angle(page,right)).toBe(r0); // the other hand held still
 await dragBy(page,25,8,'D','E');
 await expect.poll(async()=>Math.abs(await angle(page,right)-(r0+25))).toBeLessThan(8);
 await expect(page.getByTestId('plant-outcome')).not.toHaveText('');
 await page.getByRole('button',{name:'Add a brace'}).click();
 await expect(page.getByTestId('plant-hand-hint')).toHaveCount(0);
});

test('M02 Plant station: while looking around, a drag on the knob moves the camera, not the bar',async({page})=>{
 await ready(page);
 const before=await angle(page);
 await page.getByRole('button',{name:'Look around'}).click();
 await expect(page.getByTestId('plant-hand-hint')).toHaveCount(0);
 const {a,points}=await arc(page,60);
 await page.mouse.move(a.x,a.y);await page.mouse.down();
 for(const p of points)await page.mouse.move(p.x,p.y);
 await page.mouse.up();
 expect(await angle(page)).toBe(before);
 await expect(page.locator('canvas')).toHaveAttribute('data-view','moved');
});

test('M02 Plant station: on a phone a finger on the knob turns the bar without scrolling the page, and the target is at least 44 px',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const page=await context.newPage();
 await ready(page);
 await stage(page).scrollIntoViewIfNeeded();
 await expect.poll(async()=>Number(await page.locator('canvas').getAttribute('data-grab-px'))).toBeGreaterThanOrEqual(44);
 await settle(page);
 const before=await angle(page),scroll=await page.evaluate(()=>scrollY),{a,points}=await arc(page,-40,8);
 const client=await context.newCDPSession(page);
 const touch=(type:string,p?:{x:number;y:number})=>client.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:Math.round(p.x),y:Math.round(p.y)}]:[]} as never);
 await touch('touchStart',a);
 for(const p of points)await touch('touchMove',p);
 await touch('touchEnd');
 await expect.poll(async()=>apart(await angle(page),before-40)).toBeLessThan(10);
 expect(await page.evaluate(()=>scrollY)).toBe(scroll);
 await context.close();
});

test('M02 Plant station: the slider still turns the bar after a drag (the keyboard route is unchanged)',async({page})=>{
 await ready(page);
 await dragBy(page,45,6);
 await slider(page).focus();
 const at=await angle(page);
 await page.keyboard.press('ArrowRight');
 expect(await angle(page)).toBe(at+1);
});
