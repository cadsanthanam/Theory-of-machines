import {test,expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {EXCLUDED_TOPICS,internalIds} from '../internal-ids';

// No page of the preview build may show a learner an internal identifier (master P3, U2, U8; patterns in ../internal-ids.ts).
// Each page is read as it opens, and again after every disclosure, hint, solution, choice and part name on it has been opened,
// because some sentences are put together only then. Read: the rendered text and the accessible names, titles and options.
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
const base='/Theory-of-machines/#/';
const sections=['intro','concepts','experiment','solve','assessment','summary'];
const included=(ids:string[])=>ids.filter(id=>!EXCLUDED_TOPICS.includes(id));
const mechanisms=included(['M01','M02','M03','M04','M05','M06','M07','M08']),kinematics=included(['K01','K02','K03','K04','K05','K06','K07']),gears=included(['G01','G02','G03','G04','G05','G06','G07']),later=included(['C01','C02','C03','C04','C05','F01','F02','F03','F04','F05','F06','F07','F08','D01','D02','D03','D04','D05','D06','D07','D08','D09','D10','D11','D12','V01','V02','V03','V04','V05']);

// Runs in the page: opens everything the page offers and returns every distinct line of text and accessible name seen on the way.
async function openAndRead():Promise<{lines:string[]}>{
 const lines=new Set<string>(),main=document.querySelector('#main') as HTMLElement;
 // Buttons that leave the page, save or delete something, or cover the page (the 360° inspection is opened by the station test).
 const leave=/^(Download notebook|Download record|Download quantities|Print|Inspect 360|Look around|Clear notebook|Delete|Import|Previous section|Next section|Enter focus mode)/;
 const settle=()=>new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())));
 const label=(e:Element)=>(e.getAttribute('aria-label')??e.textContent??'').trim();
 const owner=(e:Element)=>e.closest('article,fieldset,[data-concept]')?.textContent?.slice(0,60)??'';
 const read=()=>{
  const add=(t:string|null|undefined)=>{for(const l of (t??'').split('\n'))if(l.trim())lines.add(l.trim());};
  for(const root of [main,...document.querySelectorAll<HTMLElement>('dialog[open]')]){
   // Drawings are read text by text below. Firefox runs the texts of one drawing together in innerText ("P" and "126.00 mm" read as "P126.00 mm"), so they are hidden for this one reading.
   const drawings=[...root.querySelectorAll<SVGSVGElement>('svg')],was=drawings.map(d=>d.style.visibility);
   for(const d of drawings)d.style.visibility='hidden';
   add(root.innerText);
   drawings.forEach((d,i)=>{d.style.visibility=was[i]??'';});
   for(const e of root.querySelectorAll('*')){
    for(const a of ['aria-label','title','alt','placeholder','aria-description','aria-valuetext','aria-roledescription'])add(e.getAttribute(a));
    if(e.matches('option,optgroup,svg title,svg desc,svg text'))add(e.textContent);
   }
  }
  add(document.title);
 };
 const open=()=>{for(const d of main.querySelectorAll('details'))d.open=true;};
 const act=async(f:()=>void)=>{f();await settle();open();read();};
 open();await settle();read();
 const pressed=new Set<string>();
 for(let pass=0,before=-1;pass<4&&pressed.size!==before;pass++){
  before=pressed.size;
  for(;;){
   const b=[...main.querySelectorAll('button')].find(x=>x.checkVisibility()&&!x.disabled&&!leave.test(label(x))&&!pressed.has(owner(x)+'~'+label(x)));
   if(!b||pressed.size>=400)break;
   pressed.add(owner(b)+'~'+label(b));
   await act(()=>b.click());
  }
  if(pass>0)continue;
  // Every option of every list (this names each part of a machine in turn), then every radio button.
  for(const s of [...main.querySelectorAll('select')]){
   if(label(s)==='Learning section'||/View quality/.test(s.closest('label')?.textContent??''))continue;
   for(const o of [...s.options])if(!o.disabled&&s.isConnected)await act(()=>{
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value')!.set!.call(s,o.value);s.dispatchEvent(new Event('change',{bubbles:true}));
   });
  }
  for(const r of [...main.querySelectorAll<HTMLInputElement>('input[type=radio]')])if(r.isConnected&&!r.disabled)await act(()=>r.click());
 }
 return {lines:[...lines]};
}
function collect(where:string,lines:string[],problems:Set<string>){
 for(const line of lines)for(const id of internalIds(line,/^lab\/([A-Z]\d{2})/.exec(where)?.[1]))problems.add(`${where} | ${id} | ${line.slice(0,200)}`);
}
async function visit(page:Page,hash:string,wait:string,problems:Set<string>){
 await page.goto(base+hash);
 await page.waitForSelector(wait);
 const {lines}=await page.evaluate(openAndRead);
 expect(lines.length,`${hash||'home'}: the page was read`).toBeGreaterThan(5);
 collect(hash||'home',lines,problems);
 return lines;
}
const context={viewport:{width:1366,height:900},reducedMotion:'reduce'} as const;

test('no internal identifier on the entry and information pages',async({browser})=>{
 test.setTimeout(120000);
 const problems=new Set<string>(),page=await (await browser.newContext(context)).newPage();
 for(const hash of ['','topics','notebook','help','about','privacy','licenses','lab/G04/intro','no/such/page',...(mode==='preview'?['plant','chapter/K']:[])])await visit(page,hash,'main h1',problems);
 expect([...problems]).toEqual([]);
});
test('no internal identifier in saved notebook records',async({browser})=>{
 test.skip(mode!=='preview','The notebook holds records only in the preview build');
 const problems=new Set<string>(),page=await (await browser.newContext(context)).newPage();
 await page.goto(base+'notebook');
 const records=JSON.parse(readFileSync('topics/M01-links-joints/tests/fixtures/records-0.2.0.json','utf8')) as unknown[];
 await page.getByLabel('Notebook backup file').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({schema:'tomm-review-notebook',version:2,records}))});
 await expect(page.locator('article.notebook-record')).toHaveCount(records.length);
 const {lines}=await page.evaluate(openAndRead);
 expect(lines.some(l=>l.includes('Orientation matrix')),'the record details were opened').toBe(true);
 collect('notebook with records',lines,problems);
 expect([...problems]).toEqual([]);
});
for(const topic of [...mechanisms,...kinematics,...gears,...later])test(`no internal identifier in the sections of ${topic}`,async({browser,browserName})=>{
 test.skip(mode!=='preview','Lessons exist only in the preview build');
 // The words on a lesson page do not depend on the browser. Chromium and Firefox read every lesson; WebKit needed six to ten minutes for one Chapter 2 topic
 // (K07 passed the ten-minute limit in the run of 22 December 2026), so its turn is left out. WebKit still reads the entry pages, the notebook and the benches.
 test.skip(browserName==='webkit','The lesson text is read on Chromium and Firefox');
 test.setTimeout(600000); // every disclosure, option and answer of six sections is opened; WebKit on a loaded machine needed more than five minutes for K01
 const problems=new Set<string>(),page=await (await browser.newContext(context)).newPage();
 for(const s of sections)await visit(page,`lab/${topic}/${s}`,'[data-testid=lesson-content]',problems);
 expect([...problems]).toEqual([]);
});
for(const topic of [...mechanisms,...kinematics])test(`no internal identifier in the station of ${topic}`,async({browser,browserName})=>{
 test.skip(mode!=='preview','Stations exist only in the preview build');
 // The 3D stations of M01 to M08 are opened on Chromium only, as in every other Plant spec; the Chapter 2 benches are flat drawings and run everywhere.
 test.skip(topic.startsWith('M')&&browserName!=='chromium','WebGL runs on Chromium only');
 test.setTimeout(600000);
 const problems=new Set<string>(),page=await (await browser.newContext(context)).newPage(),hash=`lab/${topic}/experiment?sub=plant`,bench=topic.startsWith('K');
 const seen=await visit(page,hash,bench?'[data-testid=bench-stage]':'[data-testid=plant-stage][data-ready=true]',problems);
 if(!bench){
  expect(seen,'the More panel was opened').toContain(topic==='M05'?'Numbers':'What is checked and what is not');
  await page.goto('about:blank');await page.goto(base+hash);
  await page.getByRole('button',{name:'Inspect 360°'}).click({timeout:60000});
  await expect(page.getByLabel('Plant station',{exact:true})).toBeVisible();
  const {lines}=await page.evaluate(()=>({lines:[...document.querySelectorAll('.inspect-head,.inspect-foot')].flatMap(e=>[(e as HTMLElement).innerText,...[...e.querySelectorAll('option')].map(o=>o.textContent??''),
   ...[...e.querySelectorAll('[aria-label],[title]')].flatMap(x=>[x.getAttribute('aria-label')??'',x.getAttribute('title')??''])]).filter(Boolean)}));
  expect(lines.length).toBeGreaterThan(8);
  collect(hash+' 360°',lines,problems);
 }
 expect([...problems]).toEqual([]);
});
