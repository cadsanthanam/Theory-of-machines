import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The M03 Plant station exists only in the preview build');
// Hands on the machine (plan item P2-2): the learner takes hold of the crank pin (letter A, on its yellow knob) of the beam engine and turns the crank. The slider stays the equal route.
// The engine is drawn turned (beamView BEAM.rho), so the test reads the pin's place from the pin letters on screen, not from the model angle.
const url='/Theory-of-machines/#/lab/M03/experiment?sub=plant';
const stage=(page:Page)=>page.getByTestId('plant-stage');
const slider=(page:Page)=>page.getByRole('slider',{name:'Handle: crank angle',exact:true});
const angle=async(page:Page)=>Number(await slider(page).inputValue());
const centreOf=async(page:Page,pin:string)=>{const b=(await page.locator(`.beam-pin[data-pin="${pin}"]`).boundingBox())!;return {x:b.x+b.width/2,y:b.y+b.height/2};};
/** Screen points on the circle the crank pin moves on, from where the pin is now, turning by `turn` degrees (positive is counter-clockwise on screen). */
const arc=async(page:Page,turn:number,steps=12)=>{
 const o=await centreOf(page,'O'),a=await centreOf(page,'A'),r=Math.hypot(a.x-o.x,a.y-o.y),start=Math.atan2(-(a.y-o.y),a.x-o.x);
 return {a,points:Array.from({length:steps},(_,i)=>{const t=start+(turn*Math.PI/180)*(i+1)/steps;return {x:o.x+r*Math.cos(t),y:o.y-r*Math.sin(t)};})};
};
/** Smallest signed difference between two angles, in degrees. */
const apart=(a:number,b:number)=>Math.abs(((a-b+540)%360)-180);
/** Let the 3D stage draw: the pin letters move with the page at once, the knob and its target one drawn frame later (the stage draws on demand while paused). */
const settle=(page:Page)=>page.evaluate(()=>new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
const ready=async(page:Page)=>{
 await page.goto(url);await expect(stage(page)).toHaveAttribute('data-ready','true');await expect(page.locator('.beam-pin[data-pin="A"]')).toBeVisible();
 await expect(page.locator('canvas')).toHaveAttribute('data-grab-px',/\d+/); // the first frame is drawn: the target stands on the knob
 await settle(page);
};
/** Take hold of the pin where it is now and turn it by `turn` degrees. */
const dragBy=async(page:Page,turn:number,steps=12)=>{
 await settle(page);
 const {a,points}=await arc(page,turn,steps);
 await page.mouse.move(a.x,a.y);await page.mouse.down();
 await expect(page.locator('canvas')).toHaveAttribute('data-grab','on');
 for(const p of points)await page.mouse.move(p.x,p.y);
 await page.mouse.up();
 await expect(page.locator('canvas')).not.toHaveAttribute('data-grab','on');
};

test('M03 Plant station: dragging the crank pin with the mouse turns the crank, and a full turn by hand completes the test',async({page})=>{
 test.setTimeout(90000); // several drags in a row: every pointer move draws a frame, and on the shared runner's software WebGL the whole test takes past the 30 s default
 await ready(page);
 await expect(page.getByTestId('plant-hand-hint')).toHaveText('Drag pin A to turn the crank');
 await expect(page.getByTestId('plant-outcome')).toHaveText('');
 const before=await angle(page);
 await dragBy(page,90);
 // The crank followed the hand: a quarter turn counter-clockwise, to within what the perspective of the view and a 1 degree slider allow.
 await expect.poll(async()=>apart(await angle(page),before+90)).toBeLessThan(8);
 await expect(page.getByTestId('plant-hand-hint')).toHaveCount(0); // the hint retires at the first drag
 // On round the circle by hand, in quarter turns, so the crank stands in every position: the same record as with the slider.
 for(let i=0;i<4;i++)await dragBy(page,90);
 await expect(page.getByTestId('plant-outcome')).toContainText('The 30 mm crank turned all the way round, and the beam rocked through 52°.');
});

test('M03 Plant station: a hand cannot pull the 60 mm crank past its stop',async({page})=>{
 await ready(page);
 await page.getByRole('group',{name:'Change the crank'}).getByRole('button',{name:'60 mm'}).click();
 await expect(page.getByTestId('plant-question')).toHaveText('A 60 mm crank now. Will it turn all the way round?');
 const before=await angle(page);
 expect(before).toBeLessThan(136);
 // Pull the pin round the circle it would move on if nothing stopped it, well past the stop at 136 degrees.
 await dragBy(page,136-before+40,16);
 await expect(slider(page)).toHaveValue('136');
 await expect(page.getByTestId('plant-found')).toContainText('stops reached: 1');
});

test('M03 Plant station: while looking around, a drag on the knob moves the camera, not the crank',async({page})=>{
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

test('M03 Plant station: on a phone a finger on the knob turns the crank without scrolling the page, and the target is at least 44 px',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const page=await context.newPage();
 await ready(page);
 await stage(page).scrollIntoViewIfNeeded();
 await expect.poll(async()=>Number(await page.locator('canvas').getAttribute('data-grab-px'))).toBeGreaterThanOrEqual(44);
 await settle(page);
 const before=await angle(page),scroll=await page.evaluate(()=>scrollY),{a,points}=await arc(page,-60,8);
 const client=await context.newCDPSession(page);
 const touch=(type:string,p?:{x:number;y:number})=>client.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:Math.round(p.x),y:Math.round(p.y)}]:[]} as never);
 await touch('touchStart',a);
 for(const p of points)await touch('touchMove',p);
 await touch('touchEnd');
 await expect.poll(async()=>apart(await angle(page),before-60)).toBeLessThan(10);
 expect(await page.evaluate(()=>scrollY)).toBe(scroll);
 await context.close();
});

test('M03 Plant station: the slider still turns the crank after a drag (the keyboard route is unchanged)',async({page})=>{
 await ready(page);
 await dragBy(page,45,6);
 await slider(page).focus();
 const at=await angle(page);
 await page.keyboard.press('ArrowRight');
 expect(await angle(page)).toBe(at+1);
});
