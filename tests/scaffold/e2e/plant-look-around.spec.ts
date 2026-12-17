import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The Plant stations exist only in the preview build');
// Owner request, 17 December 2026 (chapter SSOT PV4): the learner can turn, zoom and move the camera like a 3D viewer, within limits, with Reset view.
const stations=[{id:'M01',name:'assembly line'},{id:'M02',name:'fixture bay'},{id:'M03',name:'beam engine'},{id:'M04',name:'engine'},{id:'M05',name:'shaper'},{id:'M06',name:'drive line'},{id:'M07',name:'toggle clamp'},{id:'M08',name:'wiper design'}];
const canvas=(page:Page)=>page.locator('canvas');
const tools=(page:Page)=>page.getByTestId('view-tools');
const look=(page:Page)=>page.getByRole('button',{name:'Look around'});
// Chip positions are measured from the stage's own corner, so a page that scrolled a few pixels while a button was clicked does not look like a moved label.
const chips=(page:Page)=>page.locator('[data-label]').evaluateAll(n=>{const s=document.querySelector('[data-testid="plant-stage"]')!.getBoundingClientRect();return n.map(e=>{const r=e.getBoundingClientRect();return Math.round(r.x-s.x)+','+Math.round(r.y-s.y);}).join(' ');});
const open=async(page:Page,id:string)=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto('/Theory-of-machines/#/lab/'+id+'/experiment?sub=plant');
 await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-ready','true');
 await expect(canvas(page)).toHaveCount(1);
};
for(const st of stations){
 test(st.id+' '+st.name+': look around is off by default, then turns, zooms and resets, and the labels follow',async({page})=>{
  test.setTimeout(90000);
  await open(page,st.id);
  await expect(tools(page)).toHaveCount(0);
  await expect(canvas(page)).not.toHaveAttribute('data-view',/.*/);
  const labelsAtHome=await chips(page);
  await expect(look(page)).toHaveAttribute('aria-pressed','false');
  await look(page).click();
  await expect(look(page)).toHaveAttribute('aria-pressed','true');
  await expect(tools(page)).toBeVisible();
  await expect(canvas(page)).toHaveAttribute('data-view','home');
  // the buttons give the keyboard and touch route
  await page.getByRole('button',{name:'Turn left',exact:true}).click();
  await expect(canvas(page)).toHaveAttribute('data-view','moved');
  await expect.poll(()=>chips(page)).not.toBe(labelsAtHome); // the labels follow the camera
  await page.getByRole('button',{name:'Zoom in'}).click();
  await page.getByRole('button',{name:'Tilt up'}).click();
  // limits: a long run of steps never loses the machine (the stage still draws one canvas and the controls still answer)
  // (key presses, not clicks: each click waits for a software-rendered frame; the limits themselves are proved in tests/scaffold/camera.test.ts)
  await page.getByRole('button',{name:'Zoom in'}).focus();
  for(let i=0;i<14;i++)await page.keyboard.press('ArrowRight');
  for(let i=0;i<14;i++)await page.keyboard.press('+');
  await expect(canvas(page)).toHaveAttribute('data-view','moved');
  await page.getByRole('button',{name:'Reset view'}).click();
  await expect(canvas(page)).toHaveAttribute('data-view','home');
  await expect.poll(()=>chips(page)).toBe(labelsAtHome);
  // turning the switch off returns to the home view and removes the controls
  await page.getByRole('button',{name:'Turn left',exact:true}).click();
  await look(page).click();
  await expect(tools(page)).toHaveCount(0);
  await expect(canvas(page)).not.toHaveAttribute('data-view',/.*/);
  await expect.poll(()=>chips(page)).toBe(labelsAtHome);
 });
 test(st.id+' '+st.name+': the mouse drags to turn, the wheel zooms and the keys work from the buttons',async({page})=>{
  test.setTimeout(90000);
  await open(page,st.id);
  await look(page).click();
  await expect(canvas(page)).toHaveAttribute('data-view','home'); // the controls are connected
  const box=(await page.getByTestId('plant-stage').boundingBox())!;
  const cx=box.x+box.width*0.3,cy=box.y+box.height*0.5;
  await page.mouse.move(cx,cy);await page.mouse.down();await page.mouse.move(cx+90,cy+20,{steps:6});await page.mouse.up();
  await expect(canvas(page)).toHaveAttribute('data-view','moved');
  await page.getByRole('button',{name:'Reset view'}).click();
  await expect(canvas(page)).toHaveAttribute('data-view','home');
  await page.mouse.move(cx,cy);await page.mouse.wheel(0,-400);
  await expect(canvas(page)).toHaveAttribute('data-view','moved');
  await page.getByRole('button',{name:'Reset view'}).click();
  // keyboard: with a button focused, the arrow keys turn, shift with arrows moves, plus zooms and 0 resets
  await page.getByRole('button',{name:'Zoom out'}).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(canvas(page)).toHaveAttribute('data-view','moved');
  await page.keyboard.press('0');
  await expect(canvas(page)).toHaveAttribute('data-view','home');
  await page.keyboard.press('Shift+ArrowUp');
  await expect(canvas(page)).toHaveAttribute('data-view','moved');
  await page.keyboard.press('Home');
  await expect(canvas(page)).toHaveAttribute('data-view','home');
 });
 test(st.id+' '+st.name+': looking around leaves the station state alone, and the page still scrolls with it off',async({page})=>{
  await open(page,st.id);
  const outcomeBefore=await page.getByTestId('plant-outcome').innerText();
  const handle=async()=>await page.getByRole('slider').count()?page.getByRole('slider').first().inputValue():null; // M05 has no slider
  const before=await handle();
  await look(page).click();
  await page.getByRole('button',{name:'Turn left',exact:true}).click();
  await page.getByRole('button',{name:'Zoom in'}).click();
  expect(await page.getByTestId('plant-outcome').innerText()).toBe(outcomeBefore);
  expect(await handle()).toBe(before);
  await look(page).click();
  // with it off the stage does not capture touch scrolling
  expect(await canvas(page).evaluate(e=>getComputedStyle(e).touchAction)).not.toBe('none');
 });
}
