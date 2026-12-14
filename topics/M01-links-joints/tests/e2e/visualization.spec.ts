import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {pose,makeCase,jointKeys,joints,bound,display} from '../../model';
import {poseMatrix} from '../../poseMatrix';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
test('M01 lazy genuine 3D retains the admitted pose, handles context loss and retries',async({page},info)=>{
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
});
