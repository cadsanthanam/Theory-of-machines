import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:30000});
// The engine exhibit shared by stations 1 (M01) and 4 (M04): src/shared/plant/engine.
const lab=(id:string)=>`/Theory-of-machines/#/lab/${id}/experiment`;
const picture=(page:Page)=>page.locator('svg.sc-stage');
const spoken=(page:Page)=>page.getByTestId('schematic-stroke');

/** The lowest text contrast inside an element; 0 when a text has no opaque background inside it. */
const contrast=(page:Page,id:string)=>page.getByTestId(id).evaluate(root=>{
 const pen=document.createElement('canvas').getContext('2d',{willReadFrequently:true})!;
 const rgba=(c:string)=>{pen.clearRect(0,0,1,1);pen.fillStyle=c;pen.fillRect(0,0,1,1);return [...pen.getImageData(0,0,1,1).data];};
 const lum=(c:number[])=>{const [r,g,b]=c.slice(0,3).map(v=>{const u=v/255;return u<=0.04045?u/12.92:((u+0.055)/1.055)**2.4;}) as [number,number,number];return 0.2126*r+0.7152*g+0.0722*b;};
 let lowest=21,texts=0;
 for(const el of [root,...root.querySelectorAll('*')]){
  if(!el.getClientRects().length||el.closest('.sr-only')||![...el.childNodes].some(n=>n.nodeType===3&&n.textContent!.trim()))continue;
  texts++;
  let back:number[]|null=null;
  for(let n:Element|null=el;n&&root.contains(n)&&!back;n=n.parentElement){const c=rgba(getComputedStyle(n).backgroundColor);if(c[3]===255)back=c;}
  if(!back)return 0;
  const a=lum(rgba(getComputedStyle(el).color)),b=lum(back);
  lowest=Math.min(lowest,(Math.max(a,b)+0.05)/(Math.min(a,b)+0.05));
 }
 return texts?lowest:0;
});

for(const id of ['M01','M04'])test(`${id} engine station: the floating panel is filled and its text is readable in light and dark`,async({page,browserName},info)=>{
 test.skip(browserName!=='chromium','WebGL runs on Chromium only');
 test.skip(mode!=='preview','The Plant stations exist only in the preview build');
 test.setTimeout(90000);
 await page.setViewportSize({width:1280,height:900});
 await page.goto(lab(id)+'?sub=plant');
 await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-ready','true');
 const fill=(part:string)=>page.getByTestId(part).evaluate(el=>{const probe=document.createElement('i');probe.style.cssText='background:var(--surface);color:var(--text)';el.append(probe);const a=getComputedStyle(el),b=getComputedStyle(probe),same=a.backgroundColor===b.backgroundColor&&a.color===b.color;probe.remove();return same;});
 for(const theme of ['light','dark']){
  const control=page.locator('.app-header').getByRole('button',{name:theme==='dark'?'Switch to dark theme':'Switch to light theme'});
  if(await control.count())await control.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  for(const part of ['plant-panel','plant-reopen']){
   if(part==='plant-reopen')await page.getByTestId('plant-hide').click();
   await expect(page.getByTestId(part)).toBeVisible();
   await expect.poll(()=>fill(part),{message:`${part} ${theme}`}).toBe(true);
   await expect.poll(()=>contrast(page,part),{message:`${part} ${theme}`}).toBeGreaterThanOrEqual(4.5);
   info.annotations.push({type:'contrast',description:`${id} ${part} ${theme} ${(await contrast(page,part)).toFixed(2)}`});
  }
  await page.getByTestId('plant-reopen').getByRole('button').click();
 }
});

test('M04 Experiment: the drawing gives the stroke only after the keys have turned the crank through both ends, on screen and in words',async({page})=>{
 if(mode!=='preview')return;
 await page.goto(lab('M04'));
 const before='Slider-crank: crank 40 mm turns about a fixed pivot, rod 140 mm, piston in a fixed cylinder.',handle=page.getByLabel('Handle: crank angle');
 await expect(picture(page)).toHaveAccessibleName(before);
 await expect(picture(page)).not.toContainText('80');
 await expect(spoken(page)).toHaveText('');
 await handle.focus();
 await page.keyboard.press('Home'); // the outer end
 await expect(handle).toHaveValue('0');
 await expect(picture(page)).toHaveAccessibleName(before);
 for(let i=0;i<179;i++)await page.keyboard.press('ArrowRight');
 // 179 degrees is within the 1.5 degrees that count as reaching the inner end.
 await expect(picture(page)).toContainText('Stroke 80 mm');
 await expect(picture(page)).toHaveAccessibleName(before+' Stroke 80 mm.');
 await expect(spoken(page)).toHaveText('Both ends seen. Stroke 80 mm.');
 // another crank is another question
 await page.getByLabel('Crank length',{exact:true}).selectOption('30');
 await expect(picture(page)).not.toContainText('60 mm');
 await expect(spoken(page)).toHaveText('');
 await page.getByLabel('Crank length',{exact:true}).selectOption('40');
 await expect(picture(page)).toContainText('Stroke 80 mm');
});

test('M04 Experiment: Play turns the crank through both ends and the drawing then gives the stroke',async({page})=>{
 if(mode!=='preview')return;
 await page.goto(lab('M04'));
 await page.getByLabel('Handle: crank angle').fill('150');
 await page.getByRole('button',{name:'Play',exact:true}).click();
 await expect.poll(async()=>+(await page.getByLabel('Handle: crank angle').inputValue())).toBeGreaterThan(200);
 await expect(picture(page)).not.toContainText('80'); // one end only
 await expect(spoken(page)).toHaveText('Both ends seen. Stroke 80 mm.');
});

test('M01 name the parts: the still drawing gives no stroke',async({page})=>{
 if(mode!=='preview')return;
 await page.goto(lab('M01'));
 await page.getByRole('group',{name:'Activity'}).getByRole('button',{name:'Name the parts'}).click();
 await expect(picture(page)).toHaveAccessibleName('Slider-crank: crank 40 mm turns about a fixed pivot, rod 140 mm, piston in a fixed cylinder.');
 await expect(picture(page)).not.toContainText('80');
});
