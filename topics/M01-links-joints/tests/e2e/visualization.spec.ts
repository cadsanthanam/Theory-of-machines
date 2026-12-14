import {test,expect} from '@playwright/test';
import {readFileSync,writeFileSync} from 'node:fs';
import {pose,makeCase,jointKeys,joints,bound,display} from '../../model';
import {poseMatrix} from '../../poseMatrix';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
test('M01 lazy genuine 3D retains the admitted pose, handles context loss and retries',async({page},info)=>{
 test.setTimeout(120000);
 const requests:string[]=[];page.on('request',r=>requests.push(r.url()));
 await page.goto('/Theory-of-machines/#/lab/M01/experiment');
 if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();expect(requests.some(u=>/Joint3D-.*\.js/.test(u))).toBe(false);return;}
 await expect(page.locator('svg.joint-stage')).toBeVisible();
 expect(requests.some(u=>/Joint3D-.*\.js/.test(u))).toBe(false);
 await page.getByLabel('Joint type').selectOption('H');
 const rotation=page.getByLabel('Exact rotation about z');
 await rotation.fill('135');await rotation.press('Enter');
 await expect(page.getByTestId('axial-travel')).toHaveText('4.50 mm');
 const canWebGL=await page.evaluate(()=>{const c=document.createElement('canvas'),gl=c.getContext('webgl2');if(!gl)return false;gl.getExtension('WEBGL_lose_context')?.loseContext();return true;});
 await page.getByRole('button',{name:'3D',exact:true}).click();
 const canvas=page.getByTestId('joint-3d-stage').locator('canvas');
 if(!canWebGL){await expect(page.getByText('3D could not start or its graphics context was lost.',{exact:false})).toBeVisible();await expect(page.locator('svg.joint-stage')).toBeVisible();await expect(page.getByTestId('axial-travel')).toHaveText('4.50 mm');return;}
 await expect(canvas).toHaveAttribute('data-pose-matrix',/\[/,{timeout:20000});
 expect(requests.some(u=>/Joint3D-.*\.js/.test(u))).toBe(true);
 const checkMatrix=async(j:typeof jointKeys[number],c:Parameters<typeof makeCase>[1])=>{
  const expected=poseMatrix(pose(makeCase(j,c))).elements;
  await expect.poll(async()=>{const values=JSON.parse((await canvas.getAttribute('data-pose-matrix'))??'[]') as number[];return values.length===16?Math.max(...values.map((v,i)=>Math.abs(v-expected[i]!))):Infinity;}).toBeLessThan(1e-12);
 };
 await checkMatrix('H',{gRad:135*Math.PI/180});
 for(const j of jointKeys){
  await page.getByLabel('Joint type').selectOption(j);
  const c:Parameters<typeof makeCase>[1]={};
  for(const k of joints[j].coords){const n=bound(j,k)/2;c[k]=n;const label={gRad:'rotation about z',aRad:'rotation about x',bRad:'rotation about y',sM:'axial travel',xM:'travel along x',yM:'travel along y'}[k];const input=page.getByLabel('Exact '+label);await input.fill(String(display(k,n)));await input.press('Enter');}
  await checkMatrix(j,c);
  expect(Number(await canvas.getAttribute('data-triangles'))).toBeLessThanOrEqual(50000);
  expect(Number(await canvas.getAttribute('data-draw-calls'))).toBeLessThanOrEqual(40);
  await page.screenshot({path:info.outputPath('joint-3d-'+j+'.png')});
 }
 const before=await canvas.getAttribute('data-pose-matrix');
 const bad=page.getByLabel('Exact rotation about z');
 await bad.fill('181');await expect(canvas).toHaveCount(0);await expect(page.getByTestId('position')).toContainText('Finish editing');
 await bad.press('Escape');await expect(canvas).toHaveAttribute('data-pose-matrix',before!);
 await page.getByRole('button',{name:'Top',exact:true}).click();
 await expect(canvas).toHaveAttribute('data-pose-matrix',before!);
 await page.getByRole('button',{name:'2D',exact:true}).click();
 await expect(page.locator('svg.joint-stage')).toBeVisible();await expect(canvas).toHaveCount(0);
 await page.getByRole('button',{name:'3D',exact:true}).click();
 await expect(canvas).toHaveAttribute('data-pose-matrix',before!);
 const lost=await canvas.evaluate(c=>{const g=(c as HTMLCanvasElement).getContext('webgl2');const ext=g?.getExtension('WEBGL_lose_context');if(!ext)return false;ext.loseContext();return true;});
 if(!lost)throw Error('WebGL context loss extension unavailable; recovery not qualified');
 await expect(page.getByText('3D could not start or its graphics context was lost.',{exact:false})).toBeVisible();
 await expect(page.locator('svg.joint-stage')).toBeVisible();
 await page.getByRole('button',{name:'Retry 3D'}).click();
 await expect(canvas).toHaveAttribute('data-pose-matrix',before!,{timeout:20000});
 const cleanup=[];
 for(let i=0;i<3;i++){
  const old=await canvas.elementHandle();if(!old)throw Error('Missing genuine canvas');
  const stats=await old.evaluate(c=>({...((c as HTMLCanvasElement).dataset)}));
  await page.getByRole('button',{name:'2D',exact:true}).click();await expect(canvas).toHaveCount(0);
  const count=await old.evaluate(c=>(c as HTMLCanvasElement).dataset.renderCount);
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  expect(await old.evaluate(c=>(c as HTMLCanvasElement).dataset.renderCount)).toBe(count);
  await old.dispose();cleanup.push(stats);
  await page.getByRole('button',{name:'3D',exact:true}).click();await expect(canvas).toHaveAttribute('data-pose-matrix',before!);
 }
 writeFileSync(info.outputPath('3d-cleanup.json'),JSON.stringify(cleanup,null,2));
});
test('M01 unsupported WebGL returns to the accessible experiment without losing its pose',async({page})=>{
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;Object.defineProperty(HTMLCanvasElement.prototype,'getContext',{value:function(this:HTMLCanvasElement,type:string,...args:unknown[]){if(type==='webgl2'||type==='webgl'||type==='experimental-webgl')return null;return Reflect.apply(original,this,[type,...args]);}});});
 await page.goto('/Theory-of-machines/#/lab/M01/experiment');
 if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();return;}
 await page.getByLabel('Joint type').selectOption('H');
 const input=page.getByLabel('Exact rotation about z');await input.fill('135');await input.press('Enter');
 await page.getByRole('button',{name:'3D',exact:true}).click();
 await expect(page.getByText('3D could not start or its graphics context was lost.',{exact:false})).toBeVisible();
 await expect(page.locator('svg.joint-stage')).toBeVisible();
 await expect(page.getByTestId('axial-travel')).toHaveText('4.50 mm');
 await expect(page.getByRole('button',{name:'Retry 3D'})).toBeVisible();
});
test('M01 records actual 2D and available 3D visible pose rate and activation transfer',async({page},info)=>{
 test.setTimeout(120000);
 const requests=new Map<string,number>();const pending:Promise<void>[]=[];
 page.on('response',r=>{if(r.url().includes('/assets/'))pending.push(r.body().then(b=>{requests.set(r.url(),b.length);}).catch(()=>{}));});
 await page.goto('/Theory-of-machines/#/lab/M01/experiment');
 if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();return;}
 await page.getByLabel('Joint type').selectOption('H');
 await expect(page.getByRole('button',{name:'Play',exact:true})).toBeEnabled();
 const sample=async(view:'2d'|'3d')=>{
  await page.getByRole('button',{name:'Play',exact:true}).click();
  const result=await page.evaluate(view=>new Promise<{durationMs:number;callbackHz:number;visiblePoseHz:number;visiblePoseCount:number;callbacks:number;axialStartMm:number;axialEndMm:number;maxDrawCalls:number;maxTriangles:number;renderer:string|null}>(resolve=>{
   const start=performance.now();let last='',first=0,end=0,callbacks=0,count=0,draw=0,triangles=0;
   const canvas=document.querySelector<HTMLCanvasElement>('[data-testid="joint-3d-stage"] canvas');
   const gl=canvas?.getContext('webgl2'),debug=gl?.getExtension('WEBGL_debug_renderer_info');
   const renderer=gl?(debug?String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)):String(gl.getParameter(gl.RENDERER))):null;
   const frame=(now:number)=>{
    callbacks++;
    const value=view==='2d'?document.querySelector('svg.joint-stage path[stroke="var(--on-accent)"]')?.getAttribute('d'):canvas?.dataset.poseMatrix;
    if(value&&value!==last){if(last)count++;last=value;}
    const axial=Number.parseFloat(document.querySelector('[data-testid="axial-travel"]')?.textContent??'');
    if(callbacks===1)first=axial;end=axial;
    draw=Math.max(draw,Number(canvas?.dataset.drawCalls??0));triangles=Math.max(triangles,Number(canvas?.dataset.triangles??0));
    if(now-start>=10000){const seconds=(now-start)/1000;resolve({durationMs:now-start,callbackHz:callbacks/seconds,visiblePoseHz:count/seconds,visiblePoseCount:count,callbacks,axialStartMm:first,axialEndMm:end,maxDrawCalls:draw,maxTriangles:triangles,renderer});}
    else requestAnimationFrame(frame);
   };requestAnimationFrame(frame);
  }),view);
  await page.getByRole('button',{name:'Pause',exact:true}).click();expect(result.visiblePoseCount).toBeGreaterThan(0);return result;
 };
 const baseline=await sample('2d');
 await Promise.all(pending);const prior=new Set(requests.keys());
 const supported=await page.evaluate(()=>{const c=document.createElement('canvas'),g=c.getContext('webgl2');if(!g)return false;g.getExtension('WEBGL_lose_context')?.loseContext();return true;});
 const begin=Date.now();await page.getByRole('button',{name:'3D',exact:true}).click();
 if(!supported){await expect(page.getByText('3D could not start or its graphics context was lost.',{exact:false})).toBeVisible();writeFileSync(info.outputPath('visible-pose-performance.json'),JSON.stringify({browser:info.project.name,baseline,three:null,disposition:'HOST_WEBGL_UNSUPPORTED'},null,2));return;}
 await expect(page.getByTestId('joint-3d-stage').locator('canvas')).toHaveAttribute('data-pose-matrix',/\[/,{timeout:20000});
 const activationMs=Date.now()-begin;const three=await sample('3d');await Promise.all(pending);
 const extraRequests=[...requests].filter(([url])=>!prior.has(url));expect(extraRequests.some(([url])=>/Joint3D-.*\.js/.test(url))).toBe(true);
 writeFileSync(info.outputPath('visible-pose-performance.json'),JSON.stringify({browser:info.project.name,baseline,three,activationMs,extraRequests,extraResponseBytes:extraRequests.reduce((n,[,b])=>n+b,0),targetHz:30,hostOnly:true},null,2));
});

