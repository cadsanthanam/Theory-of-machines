import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {project,toScene} from '../../../../src/shared/plant/engine/engineView';
import {poseMm} from '../../station';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The M01 Plant station exists only in the preview build');
// Hands on the machine (plan item P2-2): station 1 draws the engine exhibit that station 4 shows too, and the learner can turn it by the knob on the crank pin.
const url='/Theory-of-machines/#/lab/M01/experiment?sub=plant';
const KNOB_Z=0.69; // the depth of the knob's middle in the engine frame
const stage=(page:Page)=>page.getByTestId('plant-stage');
const slider=(page:Page)=>page.getByRole('slider',{name:'Handle: crank angle',exact:true});
const angle=async(page:Page)=>Number(await slider(page).inputValue());
const apart=(a:number,b:number)=>Math.abs(((a-b+540)%360)-180);
/** Where the knob is on screen for a crank angle, from the exhibit's camera arithmetic (engineView.ts) and this station's pose (station.ts). */
const knobAt=async(page:Page,deg:number)=>{
 const box=(await stage(page).boundingBox())!,pose=poseMm(((deg%360)+360)%360),p=project(toScene(pose.a[0],pose.a[1],KNOB_Z),box.width/box.height);
 return {x:box.x+p.x*box.width,y:box.y+p.y*box.height};
};
const settle=(page:Page)=>page.evaluate(()=>new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
/** Take hold of the knob where it is now and carry it round by `turn` degrees. */
const dragBy=async(page:Page,turn:number,steps=12)=>{
 await settle(page);
 const from=await angle(page),start=await knobAt(page,from);
 await page.mouse.move(start.x,start.y);await page.mouse.down();
 await expect(page.locator('canvas')).toHaveAttribute('data-grab','on');
 for(let i=1;i<=steps;i++){const p=await knobAt(page,from+turn*i/steps);await page.mouse.move(p.x,p.y);}
 await page.mouse.up();
 await expect(page.locator('canvas')).not.toHaveAttribute('data-grab','on');
};

test('M01 Plant station: dragging the knob on the crank pin turns the crank, and a full turn by hand completes the joint test',async({page})=>{
 test.setTimeout(90000); // several drags in a row: every pointer move draws a frame, and on the shared runner's software WebGL the whole test takes past the 30 s default
 await page.goto(url);
 await expect(stage(page)).toHaveAttribute('data-ready','true');
 await expect(page.locator('canvas')).toHaveAttribute('data-grab-px',/\d+/);
 await expect(page.getByTestId('plant-hand-hint')).toHaveText('Drag the yellow knob to turn the crank');
 await expect(page.getByTestId('plant-outcome')).toHaveText('');
 const before=await angle(page);
 await dragBy(page,90);
 await expect.poll(async()=>apart(await angle(page),before+90)).toBeLessThan(4);
 await expect(page.getByTestId('plant-hand-hint')).toHaveCount(0);
 for(let i=0;i<4;i++)await dragBy(page,90);
 await expect(page.getByTestId('plant-outcome')).not.toHaveText('');
 await dragBy(page,-45,6); // away from the 0/360 end of the slider before the key press below
 // The slider is still the equal route.
 await slider(page).focus();
 const at=await angle(page);
 await page.keyboard.press('ArrowRight');
 expect(await angle(page)).toBe(at+1);
});
