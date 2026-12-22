import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The Plant stations exist only in the preview build');
// Tap a part to name it (chapter SSOT PV6; plan item P2-4). A tap on a part of the 3D machine names it in one line under the stage; the list in More is the keyboard route.
// Station 5 has its own selection (the pilot) and is not covered here. Station 1 is about joints: there a tap chooses the joint, as its button does.
const url=(id:string)=>`/Theory-of-machines/#/lab/${id}/experiment?sub=plant`;
const line=(page:Page)=>page.getByTestId('plant-part-line');
/** Open a station and wait until the machine is drawn (the canvas has its size), with the floating panel out of the way so every part can be reached. */
async function open(page:Page,id:string){
 await page.goto(url(id));
 await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-ready','true');
 await expect.poll(async()=>(await page.locator('canvas').boundingBox())?.width??0).toBeGreaterThan(100);
 await page.getByTestId('plant-hide').click();
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(null)))));
 await page.evaluate(()=>window.scrollTo(0,0));
}
/** The middle of a part's anchor dot (the end of its leader line), in page pixels. */
async function anchor(page:Page,id:string){const b=(await page.locator(`g[data-anchor="${id}"] circle`).boundingBox())!;return {x:b.x+b.width/2,y:b.y+b.height/2};}
const NAMED=['M02','M03','M04','M06','M07','M08'];
for(const id of NAMED) test(`${id} Plant station: a tap on each labelled part names it under the stage, a tap on nothing lets go, and the list in More does the same`,async({page})=>{
 test.setTimeout(90000);
 await open(page,id);
 await expect(line(page)).toHaveText(''); // nothing is named on entry (X1)
 const ids=await page.locator('g[data-anchor]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-anchor')!));
 expect(ids.length).toBeGreaterThanOrEqual(4);
 for(const part of ids){
  const name=(await page.locator(`[data-label="${part}"]`).textContent())!, at=await anchor(page,part);
  await page.mouse.click(at.x,at.y);
  await expect(line(page)).toContainText(`${name}.`);
  await expect(page.locator(`[data-label="${part}"]`)).toHaveClass(/is-selected/);
  await expect(page.getByTestId('plant-pick-ring')).toHaveCount(1);
  // the sentence after the name is a real one: at least four words and a full stop
  expect(((await line(page).textContent())!.slice(name.length+1).trim().match(/\S+/g)??[]).length).toBeGreaterThanOrEqual(4);
 }
 // a tap well away from every part lets go of the name
 const stage=(await page.getByTestId('plant-stage').boundingBox())!;
 await page.mouse.click(stage.x+stage.width-12,stage.y+12);
 await expect(line(page)).toHaveText('');
 await expect(page.getByTestId('plant-pick-ring')).toHaveCount(0);
 // a drag is not a tap: pressing on a part and moving away names nothing
 const first=await anchor(page,ids[ids.length-1]!);
 await page.mouse.move(first.x,first.y);await page.mouse.down();await page.mouse.move(first.x+40,first.y+30,{steps:4});await page.mouse.up();
 await expect(line(page)).toHaveText('');
 // the keyboard and screen reader route: the list in More gives the same line, and None lets go
 await page.getByText('More',{exact:true}).click();
 const select=page.getByLabel('Name a part',{exact:true});
 const options=await select.locator('option').evaluateAll(nodes=>nodes.map(n=>({value:(n as HTMLOptionElement).value,text:n.textContent??''})));
 expect(options.map(o=>o.value)).toEqual(['',...ids]);
 const last=options[options.length-1]!;
 await select.focus();
 await select.selectOption(last.value);
 await expect(line(page)).toContainText(`${last.text}.`);
 await expect(page.locator(`[data-label="${last.value}"]`)).toHaveClass(/is-selected/);
 await select.selectOption('');
 await expect(line(page)).toHaveText('');
});

test('M04 Plant station: the name follows the part as it moves, and a tap on a label chip names and lets go',async({page})=>{
 await open(page,'M04');
 // the rod is named by a tap anywhere along it, not only at its dot: a quarter of the way from pin A to pin B
 const pin=async(letter:string)=>{const b=(await page.locator(`[data-pin="${letter}"]`).boundingBox())!;return {x:b.x+b.width/2,y:b.y+b.height/2};};
 const A=await pin('A'),B=await pin('B');
 await page.mouse.click(A.x+(B.x-A.x)*0.3,A.y+(B.y-A.y)*0.3);
 await expect(line(page)).toHaveText('Rod AB. The rod AB is pinned to the crank at A and to the piston at B. It carries the crank’s motion to the piston.');
 // turn the crank with the slider: the ring stays on the rod
 const before=(await page.getByTestId('plant-pick-ring').boundingBox())!;
 await page.getByTestId('plant-reopen').getByRole('button').click();
 await page.getByRole('slider',{name:'Handle: crank angle',exact:true}).evaluate(el=>{const input=el as HTMLInputElement;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(input,'200');input.dispatchEvent(new Event('input',{bubbles:true}));});
 await expect.poll(async()=>Math.abs((await page.getByTestId('plant-pick-ring').boundingBox())!.y-before.y)).toBeGreaterThan(5);
 await expect(line(page)).toContainText('Rod AB.');
 // chips: a press names the part, a second press lets go
 await page.locator('[data-label="piston"]').click();
 await expect(line(page)).toContainText('Piston B.');
 await page.locator('[data-label="piston"]').click();
 await expect(line(page)).toHaveText('');
});

test('M01 Plant station: a tap on a joint of the engine chooses it, as its button does',async({page})=>{
 await open(page,'M01');
 await page.getByTestId('plant-reopen').getByRole('button').click(); // the panel shows which joint is chosen
 const pressed=(name:string)=>page.getByRole('group',{name:'Change the joint'}).getByRole('button',{name:new RegExp('^'+name)});
 const names=await page.locator('g[data-anchor]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-anchor')!));
 expect(names).toEqual(['crankpin','pistonpin','cylinder']);
 await page.getByTestId('plant-hide').click();
 await page.evaluate(()=>window.scrollTo(0,0));
 for(const id of ['pistonpin','crankpin']){
  const at=await anchor(page,id);
  await page.mouse.click(at.x,at.y);
  await expect(page.locator(`[data-label="${id}"]`)).toHaveClass(/is-selected/);
 }
 // the sliding joint is tapped on the cylinder wall, above the piston's path
 const piston=await anchor(page,'pistonpin'), cyl=await anchor(page,'cylinder');
 expect(Math.abs(piston.y-cyl.y)).toBeLessThan(12); // its own dot lies on the piston's path, which is why the wall is the target
 await page.locator('[data-label="cylinder"]').click();
 await expect(page.locator('[data-label="cylinder"]')).toHaveClass(/is-selected/);
 await expect(line(page)).toHaveText(''); // station 1 names nothing under the stage: the panel and the outcome carry the joint
 await page.getByTestId('plant-reopen').getByRole('button').click();
 await expect(pressed('Piston in its cylinder')).toHaveAttribute('aria-pressed','true');
});

test('M04 Plant station: a press that wanders off and comes back to where it began is a drag, not a tap',async({page})=>{
 await open(page,'M04');
 // the frame's dot: nothing there can be dragged, so without the rule this press and release would name the frame
 const at=await anchor(page,'frame');
 await page.mouse.move(at.x,at.y);await page.mouse.down();
 await page.mouse.move(at.x+80,at.y+60,{steps:5});await page.mouse.move(at.x+2,at.y+1,{steps:5});
 await page.mouse.up();
 await expect(page.getByTestId('plant-pick-ring')).toHaveCount(0);
 await expect(line(page)).toHaveText('');
 // a plain tap at the same place still names it
 await page.mouse.click(at.x,at.y);
 await expect(line(page)).toContainText('Frame');
});

test('M02 still-image view: a named part is named again from the new frame when the frame changes, and let go of when the new frame has no such bar',async({page})=>{
 await page.goto(url('M02'));
 await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-ready','true');
 await page.getByText('More',{exact:true}).click();
 await page.getByLabel('View quality').selectOption('poster');
 await expect(page.getByTestId('plant-poster')).toBeVisible();
 const select=page.getByTestId('plant-part-select');
 await select.selectOption('frame');
 await expect(line(page)).toContainText('fixed pins A and D');
 await page.getByRole('button',{name:'Swap for a five-bar'}).click();
 await expect(line(page)).toContainText('fixed pins A and E'); // the five-bar's plate carries A and E
 await expect(select).toHaveValue('frame');
 // the brace BD exists only on the braced frame
 await page.getByRole('button',{name:'Add a brace'}).click();
 await select.selectOption('BD');
 await expect(line(page)).toContainText('BD');
 await page.getByRole('button',{name:'Swap for a five-bar'}).click();
 await expect(line(page)).toHaveText('');
 await expect(select).toHaveValue('');
});
