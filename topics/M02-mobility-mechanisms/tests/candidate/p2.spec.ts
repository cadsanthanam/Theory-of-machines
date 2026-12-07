// Candidate-only; requires authorized M02 registry and actual local build.
// Deliberately outside baseline testMatch. Never add to ordinary preview/production.
import {test,expect} from '@playwright/test';
import type {Locator,Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {reasonToChoice} from '../p2-oracle';
const f=JSON.parse(readFileSync(new URL('../../draft/fixtures.json',import.meta.url),'utf8')) as {
 problemKeys:{id:string;case:string;expected:Record<string,unknown>;scored:boolean}[];
 activityCases:{id:string;case:string;expected:Record<string,unknown>}[];
};
async function fill(root:Locator,fields:Record<string,unknown>){
 for(const [key,value] of Object.entries(fields)){
  const el=root.locator('[data-response-field="'+key+'"]');
  await expect(el).toHaveCount(1);
  if(Array.isArray(value)){for(const v of value)await el.locator('input[value="'+String(v)+'"]').check();}
  else if(await el.evaluate(n=>n.tagName==='SELECT'))await el.selectOption(reasonToChoice[String(value)]??String(value));
  else await el.fill(String(value));
 }
}
async function star(root:Locator,anchor:string,edges:string[]){await root.locator('[data-star-anchor]').selectOption(anchor);for(const edge of edges)await root.locator('[data-star-edge][value="'+edge+'"]').check();}
const reasons:Record<string,Record<string,string>>={
 'M02-F03':{reason:'common-pin-star'},'M02-F10':{reason:'common-pin-star'},
 'M02-F04':{interpretation:'feasible-regular-independent'},'M02-F06':{interpretation:'feasible-regular-independent',contactReason:'maintained-normal-only'},
 'M02-F07':{reason:'repeated-constraints'},'M02-F14':{reason:'singular-tangent-not-finite'}
};
async function gotoExperiment(page:Page){await page.goto('/#/lab/M02/experiment');await expect(page.locator('.m02-lab')).toBeVisible();await expect(page.getByRole('region',{name:'Mechanism drawing'})).toBeVisible();}
for(const activityId of ['M02-A001','M02-A002','M02-A003','M02-A004'])test(activityId+' full prediction, correction, saved record and completion',async({page})=>{
 await gotoExperiment(page);await page.getByLabel('Investigation',{exact:true}).selectOption(activityId);
 const root=page.locator('.m02-lab'),inspector=page.getByRole('complementary',{name:'Parameters and results'});
 for(const item of f.activityCases.filter(x=>x.id===activityId)){
  await page.getByLabel('Arrangement',{exact:true}).selectOption(item.case);
  await expect(page.getByRole('region',{name:'Mechanism drawing'})).toBeVisible();
  await expect(root.getByRole('heading',{name:'Mobility ledger'})).toHaveCount(0);
  await expect(root.getByRole('button',{name:'Equivalent connections',exact:true})).toHaveCount(0);
  if(item.case==='M02-F15'){
   await expect(root.getByText('No assembly: the specified guides require incompatible offsets.',{exact:true})).toHaveCount(0);
   await fill(inspector,{feasibility:'can-assemble'});
   await root.getByRole('button',{name:'Submit prediction'}).click();await expect(root.getByText('Diagnostic inventory — not a valid assembly result')).toBeVisible();
   await fill(inspector,{reason:'incompatible-offsets'});
  }else{
   const pred=activityId==='M02-A004'?{Mnom:4,finiteMotion:'yes'}:activityId==='M02-A001'?{...item.expected,n:1}:activityId==='M02-A002'?{...item.expected,commonEquivalent:1}:item.expected;
   await fill(inspector,pred);
   if(activityId==='M02-A002')await star(inspector,item.case==='M02-F03'?'3':'3',item.case==='M02-F03'?['1:3']:['0:3']);
   await root.getByRole('button',{name:'Submit prediction'}).click();await expect(root.getByRole('heading',{name:'Mobility ledger'})).toBeVisible();
   await fill(inspector,{...item.expected,...(reasons[item.case]??{})});
   if(activityId==='M02-A002'){
    await star(inspector,'3',item.case==='M02-F03'?['1:3','2:3']:['0:3','1:3','2:3']);
    await root.getByRole('button',{name:'Equivalent connections',exact:true}).click();
    await expect(root.getByRole('img',{name:'Schematic of the admitted equivalent revolute connections'})).toBeVisible();
   }
  }
  await root.getByRole('button',{name:'Save observation',exact:true}).click();
  await expect(root.getByRole('region',{name:'Saved formative observation'})).toBeVisible();
  if(item.case==='M02-F15')await expect(root.getByRole('button',{name:'Export count CSV'})).toHaveCount(0);
  else await expect(root.getByRole('button',{name:'Export count CSV'})).toBeVisible();
 }
 if(activityId==='M02-A001')await fill(root,{comparisonReason:'one-added'});
 await root.getByRole('button',{name:'Complete investigation'}).click();await expect(root.getByText('Investigation completed and saved.')).toBeVisible();
 const d=page.waitForEvent('download');await root.getByRole('button',{name:'Export observation backup'}).click();const download=await d;const path=await download.path();expect(path).toBeTruthy();
 const backup=JSON.parse(readFileSync(path!,'utf8'));expect(backup.schema).toBe('tomm-review-notebook');expect(backup.records[0].data.formative).toBe(true);expect(backup.records[0].data.records).toHaveLength(f.activityCases.filter(x=>x.id===activityId).length);
 await page.emulateMedia({media:'print'});await expect(root.getByRole('region',{name:'Saved formative observation'})).toBeVisible();
});
for(const p of f.problemKeys)test(p.id+' permissible worked or formative response workflow',async({page})=>{
 const number=Number(p.id.slice(-3));
 await page.goto('/#/lab/M02/'+(number<=8?'solve':'assessment'));
 if(number>=9&&number<=12)await page.getByRole('button',{name:'Question '+(number-8),exact:true}).click();
 if(number>=13){await page.getByRole('button',{name:'Question '+(number-12),exact:true}).click();page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Reveal solution'}).click();await page.getByRole('button',{name:'Reserve '+(number-12),exact:true}).click();}
 const article=page.locator('[data-problem-id="'+p.id+'"]');await expect(article).toBeVisible();await expect(article.getByRole('heading',{name:'Solution',exact:true})).toHaveCount(0);
 await expect(article.getByRole('button',{name:'Equivalent connections',exact:true})).toHaveCount(0);
 if(!p.scored){const next=article.getByRole('button',{name:'Show next worked step'});await next.click();await expect(article.getByRole('heading',{name:'Solution',exact:true})).toBeVisible();for(let i=0;i<30&&await next.isEnabled();i++)await next.click();await expect(next).toBeDisabled();return;}
 await article.getByRole('button',{name:'Hint',exact:true}).click();await article.getByRole('button',{name:'Hint',exact:true}).click();await expect(article.getByRole('button',{name:'Hint',exact:true})).toBeDisabled();await expect(article.getByRole('heading',{name:'Solution',exact:true})).toHaveCount(0);
 await article.getByRole('button',{name:'Check response'}).click();await expect(article.getByText('Complete each requested response first.')).toBeVisible();
 await fill(article,p.expected);await article.getByRole('button',{name:'Check response'}).click();await expect(article.getByRole('heading',{name:'Solution',exact:true})).toBeVisible();await expect(article.getByText('Study check only; independent completion is not recorded.',{exact:false})).toBeVisible();
 await article.getByRole('button',{name:'Retry'}).click();await expect(article.getByRole('heading',{name:'Solution',exact:true})).toHaveCount(0);await expect(article.getByText('Answer studied in this visit.',{exact:false})).toBeVisible();
 if(number===12||number===16){await article.getByRole('button',{name:'Open exact arrangement in Experiment'}).click();await expect(page.getByText('Diagnostic inventory — not a valid assembly result')).toBeVisible();await expect(page.getByRole('button',{name:'Save observation',exact:true})).toHaveCount(0);}
});
test('keyboard diagram/list/response synchronization and zoom focus at narrow viewport',async({page})=>{
 await page.setViewportSize({width:320,height:640});await gotoExperiment(page);
 const diagram=page.getByRole('region',{name:'Mechanism drawing'}),list=diagram.locator('.m02-marker-list');
 await diagram.getByLabel('Diagram selection mode').selectOption('ground');
 const k=list.getByRole('button',{name:'Select body K'});await k.focus();await page.keyboard.press('Space');await expect(k).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('[data-response-field="ground"]')).toHaveValue('0');
 await diagram.getByRole('button',{name:'Connection view'}).click();await expect(diagram.locator('.m02-stage').getByRole('button',{name:'Select body K'})).toHaveAttribute('aria-pressed','true');
 await diagram.getByRole('button',{name:'Enlarge diagram'}).click();await expect(diagram.getByRole('button',{name:'Fit diagram'})).toBeFocused();
 await diagram.getByRole('button',{name:'Fit diagram'}).click();await expect(diagram.getByRole('button',{name:'Enlarge diagram'})).toBeFocused();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await test.info().attach('M02 narrow keyboard stage',{body:await page.screenshot(),contentType:'image/png'});
});
test('Explore case link invalid recovery, reset and undo, no stale result',async({page})=>{
 await gotoExperiment(page);await page.getByRole('button',{name:'Explore',exact:true}).click();await page.getByLabel('Arrangement',{exact:true}).selectOption('M02-F07');await expect(page.getByText('Nominal count is negative',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Share case link'}).click();const link=await page.getByLabel('Case link').inputValue();
 await page.getByLabel('Arrangement',{exact:true}).selectOption('M02-F15');await expect(page.getByText('Diagnostic inventory — not a valid assembly result')).toBeVisible();
 await page.getByRole('button',{name:'Undo',exact:true}).click();await expect(page.getByLabel('Arrangement',{exact:true})).toHaveValue('M02-F07');
 await page.getByRole('button',{name:'Reset',exact:true}).click();await expect(page.getByLabel('Arrangement',{exact:true})).toHaveValue('M02-F01');
 await page.goto(link);await expect(page.getByLabel('Arrangement',{exact:true})).toHaveValue('M02-F07');
 await page.goto('/#/lab/M02/experiment?case=');await expect(page.getByText('This case link is not supported. Choose a listed arrangement.',{exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'Mobility ledger'})).toHaveCount(0);
 await page.getByRole('button',{name:'Return to the starting arrangement'}).click();await expect(page.getByLabel('Arrangement',{exact:true})).toHaveValue('M02-F01');
});
test('actual browser storage failure reports unsaved and does not award completion',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(indexedDB,'open',{value:()=>{throw new DOMException('Notebook storage unavailable.','SecurityError');}});});
 await gotoExperiment(page);await page.getByRole('button',{name:'Explore',exact:true}).click();
 await page.getByLabel('Observation',{exact:true}).fill('I examined the linkage.');await page.getByLabel('Physical explanation').fill('The count assumes independent restrictions.');
 await page.getByRole('button',{name:'Save observation',exact:true}).click();await expect(page.getByText('Notebook storage unavailable.',{exact:true})).toBeVisible();await expect(page.getByRole('region',{name:'Saved formative observation'})).toHaveCount(0);
});

test('marker contrast, keyboard target sizes and responsive stage in both actual shell themes',async({page})=>{
 await page.setViewportSize({width:320,height:640});await gotoExperiment(page);
 const diagram=page.getByRole('region',{name:'Mechanism drawing'});
 await diagram.getByLabel('Diagram selection mode').selectOption('ground');
 const marker=diagram.locator('.m02-stage').getByRole('button',{name:'Select body K'}),list=diagram.locator('.m02-marker-list').getByRole('button',{name:'Select body K'});
 for(const theme of ['light','dark']){
  const current=await page.locator('html').getAttribute('data-theme');if(current!==theme)await page.getByRole('button',{name:'Switch to '+theme+' theme'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  for(const state of [false,true]){
   if((await marker.getAttribute('aria-pressed'))!==String(state))await list.click();
   await expect(marker).toHaveAttribute('aria-pressed',String(state));
   const metrics=await marker.evaluate(n=>{const s=getComputedStyle(n),r=n.getBoundingClientRect();const lum=(c:string)=>{const values=c.match(/[\\d.]+/g)!.slice(0,3).map(Number).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*values[0]!+.7152*values[1]!+.0722*values[2]!;};const a=lum(s.color),b=lum(s.backgroundColor);return {ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),width:r.width,height:r.height,font:parseFloat(s.fontSize)};});
   expect(metrics.ratio).toBeGreaterThanOrEqual(4.5);expect(metrics.width).toBeGreaterThanOrEqual(24);expect(metrics.height).toBeGreaterThanOrEqual(24);expect(metrics.font).toBeGreaterThanOrEqual(12);
   expect((await list.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await test.info().attach('M02 '+theme+' narrow marker state',{body:await page.screenshot(),contentType:'image/png'});
 }
});
