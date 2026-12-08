import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import type {BuildInfo} from '../../../src/app/build-info';
let build:BuildInfo;
let manifest:{files:{path:string;sha256:string}[]};
let selected:Set<string>;
test.beforeAll(()=>{
 build=JSON.parse(readFileSync('dist-candidate/build-info.json','utf8')) as BuildInfo;
 manifest=JSON.parse(readFileSync('candidate-evidence/dist-manifest.json','utf8'));
 selected=new Set(build.candidateTopics?.map(t=>t.id)??[]);
});
const topics=[...readFileSync('TOPICS.md','utf8').matchAll(/^\| ([MKGCFDV][0-9]{2}) ([^|]+?) \|/gm)].map(m=>({id:m[1]!,title:m[2]!}));
const sections=['intro','concepts','experiment','solve','assessment','summary'];
const origin='http://127.0.0.1:4174';
for(const base of ['/','/Theory-of-machines/']){
 test('local candidate all 312 routes '+base,async({page},info)=>{
  test.setTimeout(300000);expect(build.mode).toBe('candidate');expect(selected.size).toBeGreaterThan(0);
  const errors:string[]=[],external:string[]=[],failed:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push(r.url()));
  page.on('request',r=>{if(new URL(r.url()).origin!==origin)external.push(r.url());});
  let checked=0;
  for(const topic of topics)for(const section of sections){
   await page.goto(base+'#/lab/'+topic.id+'/'+section);
   await expect(page.getByRole('heading',{level:1,name:topic.title,exact:true})).toBeVisible();
   await expect(page.getByTestId('local-candidate-notice')).toBeVisible();
   if(selected.has(topic.id)){
    await expect(page.getByTestId('candidate-scope')).toBeVisible();
    await expect(page.getByTestId('topic-status')).toHaveText('Local review');
    await expect(page.getByTestId('lesson-content')).toBeVisible();
    await expect(page.getByTestId('topic-placeholder')).toHaveCount(0);
   }else{
    await expect(page.getByTestId('topic-status')).toHaveText('Coming soon');
    await expect(page.getByTestId('topic-placeholder')).toBeVisible();
    await expect(page.getByTestId('lesson-content')).toHaveCount(0);
    await expect(page.getByTestId('legacy-review-link')).toHaveCount(0);
   }
   checked++;
  }
  expect(checked).toBe(312);expect(errors).toEqual([]);expect(external).toEqual([]);expect(failed).toEqual([]);
  await info.attach('route-coverage',{body:JSON.stringify({base,buildId:build.buildId,checked,selected:[...selected]}),contentType:'application/json'});
 });
}
test('candidate artifact identity, exact SVG bytes and isolation',async({request})=>{
 const actual=await request.get('/build-info.json');expect(actual.ok()).toBe(true);expect(await actual.json()).toEqual(build);
 for(const base of ['/','/Theory-of-machines/']){
  expect((await request.get(base+'review/m03/index.html')).status()).toBe(404);
  expect((await request.get(base+'.vite/manifest.json')).status()).toBe(404);
  expect((await request.get(base+'src/topic-registry.ts')).status()).toBe(404);
  for(const f of manifest.files.filter(f=>f.path.endsWith('.svg'))){
   const response=await request.get(base+f.path);expect(response.ok(),f.path).toBe(true);
   expect(response.headers()['content-type']).toBe('image/svg+xml');expect(response.headers()['x-content-type-options']).toBe('nosniff');
   expect(createHash('sha256').update(await response.body()).digest('hex')).toBe(f.sha256);
  }
 }
});
test('candidate cold direct lesson route byte budgets',async({browser},info)=>{
 test.setTimeout(300000);const evidence:unknown[]=[];
 for(const id of selected)for(const section of sections){
  const context=await browser.newContext(),page=await context.newPage();
  try{
   const transfers=new Map<string,Promise<number>>(),errors:string[]=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('response',r=>{if(r.ok()&&new URL(r.url()).origin===origin)transfers.set(r.url(),r.body().then(b=>gzipSync(b).length));});
   await page.goto(origin+'/#/lab/'+id+'/'+section);await expect(page.getByTestId('lesson-content')).toBeVisible();
   await page.waitForLoadState('networkidle');
   const bytes=(await Promise.all(transfers.values())).reduce((a,b)=>a+b,0);
   expect(bytes,id+'/'+section).toBeGreaterThan(0);expect(bytes,id+'/'+section).toBeLessThanOrEqual(1.5*1024*1024);expect(errors).toEqual([]);
   evidence.push({id,section,bytes,resources:[...transfers.keys()]});
  }finally{await context.close();}
 }
 await info.attach('direct-route-budgets',{body:JSON.stringify(evidence),contentType:'application/json'});
});
