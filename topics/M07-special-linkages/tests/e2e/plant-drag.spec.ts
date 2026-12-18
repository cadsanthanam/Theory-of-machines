import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {poseScene,project} from '../../clampView';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The M07 Plant station exists only in the preview build');
// Hands on the machine (plan item P2-2): the learner takes hold of the rubber grip of the toggle clamp's handle and lowers or lifts it. The slider stays the equal route.
const url='/Theory-of-machines/#/lab/M07/experiment?sub=plant';
const GRIP_MM=87,K=0.06,RAD=Math.PI/180; // the middle of the grip, measured from the handle pivot A (PlantScene GRIP.at); scene units per millimetre (clampView CLAMP.k)
const stage=(page:Page)=>page.getByTestId('plant-stage');
const slider=(page:Page)=>page.getByRole('slider',{name:'Handle: angle from the stop',exact:true});
const angle=async(page:Page)=>Number(await slider(page).inputValue());
/** Where the middle of the grip is on screen for a handle angle H, from the station's own camera arithmetic. The grip is on the far side of the pivot A from the pin B, and the handle crank turns one degree per degree of H, so H may run past the stop or past fully open: that is where a hand can pull to, not where the handle can go. */
const gripAt=async(page:Page,H:number)=>{
 const box=(await stage(page).boundingBox())!,at0=poseScene(0),phi=at0.phi+H*RAD+Math.PI;
 const p=project([at0.a[0]+GRIP_MM*K*Math.cos(phi),at0.a[1]+GRIP_MM*K*Math.sin(phi),0],box.width/box.height);
 return {x:box.x+p.x*box.width,y:box.y+p.y*box.height};
};
/** Let the 3D stage draw: the handle and its target move one drawn frame after the page (the stage draws on demand while paused). */
const settle=(page:Page)=>page.evaluate(()=>new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
const ready=async(page:Page)=>{
 await page.goto(url);await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect(page.locator('canvas')).toHaveAttribute('data-grab-px',/\d+/); // the first frame is drawn: the target stands on the grip
 await settle(page);
};
/** Take hold of the grip where it is now and carry it to where it would be at handle angle `to`. */
const dragTo=async(page:Page,to:number,steps=12)=>{
 await settle(page);
 const from=await angle(page),start=await gripAt(page,from);
 await page.mouse.move(start.x,start.y);await page.mouse.down();
 await expect(page.locator('canvas')).toHaveAttribute('data-grab','on');
 for(let i=1;i<=steps;i++){const p=await gripAt(page,from+(to-from)*i/steps);await page.mouse.move(p.x,p.y);}
 await page.mouse.up();
 await expect(page.locator('canvas')).not.toHaveAttribute('data-grab','on');
};

test('M07 Plant station: lowering the handle by its grip moves it through the window, and the test completes as with the slider',async({page})=>{
 test.setTimeout(90000); // several drags in a row: every pointer move draws a frame, and on the shared runner's software WebGL the whole test takes past the 30 s default
 await ready(page);
 await expect(page.getByTestId('plant-hand-hint')).toHaveText('Drag the black grip to move the handle');
 await expect(page.getByTestId('plant-outcome')).toHaveText('');
 expect(await angle(page)).toBe(105);
 await dragTo(page,50,14);
 // The handle followed the hand, to within what the perspective of the view and a 1 degree slider allow.
 await expect.poll(async()=>Math.abs(await angle(page)-50)).toBeLessThan(4);
 await expect(page.getByTestId('plant-hand-hint')).toHaveCount(0); // the hint retires at the first drag
 // On down to 40 so both ends of the middle window (60 and 50) are certainly passed: the same record as with the slider.
 await dragTo(page,40,4);
 await expect(page.getByTestId('plant-found')).toHaveText('Ends reached: 2 of 2');
 await expect(page.getByTestId('plant-outcome')).toContainText('With the handle going from 60° to 50°, the jaw moved 21.6 mm along its arc.');
});

test('M07 Plant station: a hand cannot push the handle past its stop or lift it past fully open',async({page})=>{
 test.setTimeout(90000); // several drags in a row: every pointer move draws a frame, and on the shared runner's software WebGL the whole test takes past the 30 s default
 await ready(page);
 await dragTo(page,20,16);
 await dragTo(page,-30,10); // 30 degrees beyond the stop
 await expect(slider(page)).toHaveValue('0');
 await dragTo(page,60,12);
 await dragTo(page,105,10);
 await dragTo(page,135,8); // 30 degrees beyond fully open
 await expect(slider(page)).toHaveValue('105');
});

test('M07 Plant station: while looking around, a drag on the grip moves the camera, not the handle',async({page})=>{
 await ready(page);
 await page.getByRole('button',{name:'Look around'}).click();
 await expect(page.getByTestId('plant-hand-hint')).toHaveCount(0);
 const a=await gripAt(page,105),b=await gripAt(page,60);
 await page.mouse.move(a.x,a.y);await page.mouse.down();
 for(let i=1;i<=8;i++)await page.mouse.move(a.x+(b.x-a.x)*i/8,a.y+(b.y-a.y)*i/8);
 await page.mouse.up();
 expect(await angle(page)).toBe(105);
 await expect(page.locator('canvas')).toHaveAttribute('data-view','moved');
});

test('M07 Plant station: on a phone a finger on the grip moves the handle without scrolling the page, and the target is at least 44 px',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const page=await context.newPage();
 await ready(page);
 await stage(page).scrollIntoViewIfNeeded();
 await expect.poll(async()=>Number(await page.locator('canvas').getAttribute('data-grab-px'))).toBeGreaterThanOrEqual(44);
 await settle(page);
 const scroll=await page.evaluate(()=>scrollY),start=await gripAt(page,105);
 const client=await context.newCDPSession(page);
 const touch=(type:string,p?:{x:number;y:number})=>client.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:Math.round(p.x),y:Math.round(p.y)}]:[]} as never);
 await touch('touchStart',start);
 for(let i=1;i<=8;i++)await touch('touchMove',await gripAt(page,105-45*i/8));
 await touch('touchEnd');
 await expect.poll(async()=>Math.abs(await angle(page)-60)).toBeLessThan(8);
 expect(await page.evaluate(()=>scrollY)).toBe(scroll);
 await context.close();
});

test('M07 Plant station: the slider still moves the handle after a drag (the keyboard route is unchanged)',async({page})=>{
 await ready(page);
 await dragTo(page,80,6);
 await slider(page).focus();
 const at=await angle(page);
 await page.keyboard.press('ArrowLeft');
 expect(await angle(page)).toBe(at-1);
});
