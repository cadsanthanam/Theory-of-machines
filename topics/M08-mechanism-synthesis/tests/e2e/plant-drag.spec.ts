import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {project,toScene} from '../../pivotView';
import {marksMm} from '../../station';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The M08 Plant station exists only in the preview build');
// Hands on the machine (plan item P2-2): the learner picks the peg up and places it on the drawing board, then takes hold of the blade and turns the wiper about the peg.
// The three sliders stay the equal route.
const url='/Theory-of-machines/#/lab/M08/experiment?sub=plant';
const PEG_H=10,BLADE_H=4,BLADE_AT=26/30; // heights off the paper (mm) and the share of the way from mark A to mark B where the blade's target stands (PlantScene HAND)
const stage=(page:Page)=>page.getByTestId('plant-stage');
const value=async(page:Page,name:string)=>Number(await page.getByRole('slider',{name,exact:true}).inputValue());
const peg=async(page:Page)=>[await value(page,'Peg across (mm)'),await value(page,'Peg up (mm)')] as const;
const turn=(page:Page)=>value(page,'Turn of the wiper (percent)');
/** A point of the drawing board (mm, and height off the paper) on screen, from the station's own camera arithmetic. */
const onScreen=async(page:Page,x:number,y:number,h:number)=>{
 const box=(await stage(page).boundingBox())!,p=project(toScene(x,y,h),box.width/box.height);
 return {x:box.x+p.x*box.width,y:box.y+p.y*box.height};
};
/** Where the blade's target is for a peg and a share of the full turn (Case 1). */
const bladeAt=(page:Page,pegMm:readonly [number,number],t:number)=>{const m=marksMm('source',pegMm,t);return onScreen(page,m.A[0]+(m.B[0]-m.A[0])*BLADE_AT,m.A[1]+(m.B[1]-m.A[1])*BLADE_AT,BLADE_H);};
/** Let the 3D stage draw: the parts and their targets move one drawn frame after the page (the stage draws on demand while paused). */
const settle=(page:Page)=>page.evaluate(()=>new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
const ready=async(page:Page)=>{
 await page.goto(url);await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect(page.locator('canvas')).toHaveAttribute('data-grab-px',/\d+/); // the first frame is drawn: the targets stand on the peg and the blade
 await settle(page);
};
const drag=async(page:Page,points:{x:number;y:number}[])=>{
 await settle(page);
 await page.mouse.move(points[0]!.x,points[0]!.y);await page.mouse.down();
 await expect(page.locator('canvas')).toHaveAttribute('data-grab','on');
 for(const p of points.slice(1))await page.mouse.move(p.x,p.y);
 await page.mouse.up();
 await expect(page.locator('canvas')).not.toHaveAttribute('data-grab','on');
};
/** Carry the peg from where it is to (x, y) mm in a straight line on the board. */
const movePeg=async(page:Page,x:number,y:number,steps=10)=>{
 const [x0,y0]=await peg(page),points=[];
 for(let i=0;i<=steps;i++)points.push(await onScreen(page,x0+(x-x0)*i/steps,y0+(y-y0)*i/steps,PEG_H));
 await drag(page,points);
};
/** Turn the wiper by the blade from the share of the turn it is at to the share `to`. */
const swing=async(page:Page,to:number,steps=12)=>{
 const p=await peg(page),from=await turn(page)/100,points=[];
 for(let i=0;i<=steps;i++)points.push(await bladeAt(page,p,from+(to-from)*i/steps));
 await drag(page,points);
};

test('M08 Plant station: the peg is placed by hand and the wiper is turned by its blade; the full turn counts as a try',async({page})=>{
 test.setTimeout(90000); // several drags in a row: every pointer move draws a frame, and on the shared runner's software WebGL the whole test takes past the 30 s default
 await ready(page);
 await expect(page.getByTestId('plant-hand-hint')).toHaveText('Drag the peg to place it, the blade to turn the wiper');
 await expect(page.getByTestId('plant-outcome')).toHaveText('');
 expect(await peg(page)).toEqual([-20,15]);
 await movePeg(page,0,0);
 expect(await peg(page)).toEqual([0,0]); // whole millimetres, as the sliders give
 await expect(page.getByTestId('plant-hand-hint')).toHaveCount(0); // the hint retires at the first drag
 expect(await turn(page)).toBe(0);
 await swing(page,0.5);
 await expect.poll(async()=>Math.abs(await turn(page)-50)).toBeLessThan(6);
 await swing(page,1.15); // a little beyond the full turn: the wiper stops at it
 await expect.poll(()=>turn(page)).toBe(100);
 await expect(page.getByTestId('plant-found')).toHaveText('Pegs tried: 1 · Pivot found: yes');
 await expect(page.getByTestId('plant-outcome')).toContainText('The wiper turned 90° about the peg at (0, 0) mm and the blade landed on both marks.');
 // A new place for the peg is a new try: the wiper goes back to its first position.
 await movePeg(page,10,5,6);
 expect(await peg(page)).toEqual([10,5]);
 expect(await turn(page)).toBe(0);
});

test('M08 Plant station: the peg cannot be carried off its range on the board',async({page})=>{
 await ready(page);
 await movePeg(page,90,15,12); // 30 mm beyond the right-hand end of the range
 expect(await peg(page)).toEqual([60,15]);
});

test('M08 Plant station: while looking around, a drag on the peg moves the camera, not the peg',async({page})=>{
 await ready(page);
 await page.getByRole('button',{name:'Look around'}).click();
 await expect(page.getByTestId('plant-hand-hint')).toHaveCount(0);
 // The button is below the stage, so the click scrolls the page and the page's sticky section bar then covers the top of the stage: go back up before reaching for the peg.
 await page.evaluate(()=>window.scrollTo(0,0));
 const a=await onScreen(page,-20,15,PEG_H); // start on the peg and pull sideways, as a hand turning the view would
 await page.mouse.move(a.x,a.y);await page.mouse.down();
 for(let i=1;i<=8;i++)await page.mouse.move(a.x-120*i/8,a.y);
 await page.mouse.up();
 expect(await peg(page)).toEqual([-20,15]);
 await expect(page.locator('canvas')).toHaveAttribute('data-view','moved');
});

test('M08 Plant station: on a phone a finger places the peg without scrolling the page, and the targets are at least 44 px',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const page=await context.newPage();
 await ready(page);
 await stage(page).scrollIntoViewIfNeeded();
 await expect.poll(async()=>Number(await page.locator('canvas').getAttribute('data-grab-px'))).toBeGreaterThanOrEqual(44);
 await settle(page);
 const scroll=await page.evaluate(()=>scrollY);
 const client=await context.newCDPSession(page);
 const touch=(type:string,p?:{x:number;y:number})=>client.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:Math.round(p.x),y:Math.round(p.y)}]:[]} as never);
 await touch('touchStart',await onScreen(page,-20,15,PEG_H));
 for(let i=1;i<=8;i++)await touch('touchMove',await onScreen(page,-20-25*i/8,15-20*i/8,PEG_H));
 await touch('touchEnd');
 // A finger is placed to the nearest CSS pixel, which is about a millimetre of the drawing at this size.
 await expect.poll(async()=>{const [x,y]=await peg(page);return Math.hypot(x+45,y+5);}).toBeLessThan(4);
 expect(await page.evaluate(()=>scrollY)).toBe(scroll);
 await context.close();
});

test('M08 Plant station: the sliders still place the peg after a drag (the keyboard route is unchanged)',async({page})=>{
 await ready(page);
 await movePeg(page,-10,10,6);
 const across=page.getByRole('slider',{name:'Peg across (mm)',exact:true});
 await across.focus();
 const [x]=await peg(page);
 await page.keyboard.press('ArrowRight');
 expect((await peg(page))[0]).toBe(x+1);
});
