import { test,expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import type { BuildInfo } from '../../../src/app/build-info';
const build=JSON.parse(readFileSync('dist/build-info.json','utf8')) as BuildInfo;
// The registry the build in dist was made from: its hash is part of the build ID, so a registry regenerated in another mode is refused here.
const registrySource=readFileSync('src/topic-registry.ts','utf8');
const sha256=(text:string)=>createHash('sha256').update(text).digest('hex');
if(sha256(JSON.stringify({commit:build.commit,lockSha256:build.lockSha256,catalogueSha256:build.catalogueSha256,registrySha256:sha256(registrySource),mode:build.mode}))!==build.buildId)throw new Error('src/topic-registry.ts is not the registry of the build in dist: generate and build in the same TOMM_BUILD_MODE before the browser tests');
const registry=[...registrySource.matchAll(/^\{ metadata: (.*), load: \(\) => import\(/gm)].map(m=>JSON.parse(m[1]!) as {id:string;status:string});
// Preview build: every registry entry is a preview lesson, and the M03 review is linked even without one (master Q4).
// Independent tripwire, typed by hand: the preview allowlist as it stands on 30 December 2026 (REVIEW_AUTHORIZED in scripts/generate-catalogue.mjs).
// The counts above come from the build, so a topic added to the allowlist would otherwise pass every test. Change this list only with the owner's authorisation.
const AUTHORISED_PREVIEW_IDS=['M01','M02','M03','M04','M05','M06','M07','M08','K01','K02','K03','K04','K05','K06','K07','G01','G02','G03','G04','G05','G06','G07','C01','C02','C03','C04','C05','F01','F02','F03','F04','F05','F06','F07','F08','D01','D02','D03','D04','D05','D06','D07','D08','D09','D10','D11','D12','V01','V02','V03','V04','V05'];
const lessonIds=new Set(build.mode==='preview'?registry.map(e=>e.id):[]);
const previewIds=new Set(build.mode==='preview'?[...lessonIds,'M03']:[]);
const topics=[...readFileSync('TOPICS.md','utf8').matchAll(/^\| ([MKGCFDV][0-9]{2}) ([^|]+?) \|/gm)].map(m=>({id:m[1]!,title:m[2]!}));
const sectionList=[['intro','Overview'],['concepts','Concepts'],['experiment','Experiment'],['solve','Solved problems'],['assessment','Assessment'],['summary','Recap']] as const;
for(const base of ['/','/Theory-of-machines/']){
  test('all 312 canonical section routes at '+base,async({page,baseURL},testInfo)=>{
    test.setTimeout(180000);
    expect(topics.length).toBe(52);
    if(build.mode==='preview')expect(registry.map(e=>e.id),'preview registry against the hand-typed authorised list').toEqual(AUTHORISED_PREVIEW_IDS);
    const errors:string[]=[],failed:string[]=[],external:string[]=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('requestfailed',r=>failed.push(r.url()));
    page.on('request',r=>{if(new URL(r.url()).origin!==new URL(baseURL!).origin)external.push(r.url());});
    let checked=0;
    for(const topic of topics){
      for(const [section,label] of sectionList){
        await page.goto(base+'#/lab/'+topic.id+'/'+section);
        await expect(page.getByRole('heading',{level:1,name:topic.title,exact:true})).toBeVisible();
        await expect(page.getByTestId('current-section')).toHaveText(label);
        await expect(page.locator('.topic-head')).not.toContainText(new RegExp('\\b'+topic.id+'\\b'));
        await expect(page.locator('.topic-id')).toHaveCount(0);
        await expect(page.getByTestId('topic-status')).toHaveText(previewIds.has(topic.id)?'Preview':'Coming soon');
        if(lessonIds.has(topic.id)){await expect(page.getByTestId('lesson-content')).toBeVisible();await expect(page.getByTestId('topic-placeholder')).toHaveCount(0);}else await expect(page.getByTestId('topic-placeholder').locator('input,button,select,textarea,canvas')).toHaveCount(0);
        await expect(page.getByRole('navigation',{name:'Learning sections'}).locator('a[aria-current="page"]')).toHaveText(label);
        checked++;
      }
    }
    await page.reload();
    await expect(page.getByTestId('current-section')).toHaveText('Recap');
    expect(checked).toBe(312);
    expect(errors).toEqual([]);expect(failed).toEqual([]);expect(external).toEqual([]);
    expect(await page.evaluate(()=>localStorage.length)).toBe(0);
    await testInfo.attach('route-coverage',{body:JSON.stringify({base,mode:build.mode,buildId:build.buildId,checked,errors,failed,external}),contentType:'application/json'});
    console.log('Canonical routes checked',JSON.stringify({project:testInfo.project.name,mode:build.mode,base,checked}));
  });
}
test('catalogue search, history, legacy links, recovery and information pages',async({page})=>{
  await page.goto('/Theory-of-machines/#/topics');
  const main=page.getByRole('main');
  await expect(main.locator('[data-topic-id]')).toHaveCount(52);
  await main.getByLabel('Search topics').fill('G06');
  await expect(main.locator('[data-topic-id]')).toHaveCount(1);
  await main.locator('[data-topic-id=G06]').click();
  await expect(page.getByRole('heading',{level:1,name:'Epicyclic trains'})).toBeVisible();
  await expect(page).toHaveURL(/#\/lab\/G06\/intro$/);
  await page.getByRole('navigation',{name:'Learning sections'}).getByRole('link',{name:'Experiment',exact:true}).click();
  await expect(page.getByTestId('current-section')).toHaveText('Experiment');
  await page.getByRole('button',{name:'Next section'}).click();
  await expect(page.getByTestId('current-section')).toHaveText('Solved problems');
  await page.goBack();await expect(page.getByTestId('current-section')).toHaveText('Experiment');
  await page.goForward();await expect(page.getByTestId('current-section')).toHaveText('Solved problems');
  await page.goto('/Theory-of-machines/#assessment');
  await expect(page).toHaveURL(/#\/lab\/M03\/assessment$/);
  await page.goto('/Theory-of-machines/#/lab/M99/intro');await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();
  await page.goto('/Theory-of-machines/#/lab/M01/invalid');await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();
  for(const [route,title] of [['notebook','Notebook'],['help','Help'],['about','About the laboratory'],['privacy','Privacy'],['licenses','Licenses']] as const){
    await page.goto('/Theory-of-machines/#/'+route);
    await expect(page.getByRole('heading',{level:1,name:title,exact:true})).toBeVisible();
  }
  const notice=await page.request.get('/Theory-of-machines/third-party-notices.txt');
  expect(notice.status()).toBe(200);expect(await notice.text()).toContain('react 19.1.10 (MIT)');
  await expect(page.getByRole('link',{name:'Read third-party software notices'})).toHaveAttribute('href','./third-party-notices.txt');
});
test('responsive shell, accessible drawer and theme preference',async({page},testInfo)=>{
  test.setTimeout(120000);
  const sizes=[[320,640],[360,800],[390,844],[768,1024],[1024,768],[1280,720],[1366,768],[1440,900],[1536,864],[1920,1080]];
  let reflowChecks=0;
  for(const [width,height] of sizes){
    await page.setViewportSize({width:width!,height:height!});
    for(const [section,label] of sectionList){
      await page.goto('/Theory-of-machines/#/lab/M01/'+section);
      await expect(page.getByTestId('current-section')).toHaveText(label);
      if(build.mode==='preview')await expect(page.getByTestId('lesson-content')).toBeVisible();
      const dims=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
      expect(dims.scroll).toBeLessThanOrEqual(dims.width);expect(dims.body).toBeLessThanOrEqual(dims.width);
      reflowChecks++;
    }
    if(width===390||width===1366)await page.screenshot({path:testInfo.outputPath('scaffold-'+width+'.png'),fullPage:true});
  }
  expect(reflowChecks).toBe(60);
  await page.setViewportSize({width:1366,height:768});
  await page.getByRole('button',{name:'Collapse course sidebar'}).click();
  await expect(page.getByRole('navigation',{name:'Compact course navigation'})).toBeVisible();
  await page.getByRole('button',{name:'Expand course sidebar'}).click();
  await expect(page.getByRole('complementary',{name:'Course sidebar'})).toBeVisible();
  await page.setViewportSize({width:390,height:844});
  const menu=page.getByRole('button',{name:'Open course navigation'});
  await menu.click();
  const drawer=page.getByRole('dialog',{name:'Course navigation'});
  await expect(drawer).toBeVisible();
  await expect(drawer.getByLabel('Search topics')).toHaveCount(0);
  await expect(drawer.getByText('Coming soon',{exact:true})).toHaveCount(0);
  expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
  await page.keyboard.press('Escape');await expect(drawer).not.toBeVisible();await expect(menu).toBeFocused();
  await menu.click();await drawer.locator('[data-topic-id=M02]').click();
  await expect(drawer).not.toBeVisible();await expect(page.getByRole('heading',{level:1,name:'Mobility and mechanisms'})).toBeVisible();
  await page.getByRole('combobox',{name:'Learning section'}).selectOption('solve');
  await expect(page.getByTestId('current-section')).toHaveText('Solved problems');
  await page.getByRole('button',{name:'Switch to dark theme'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
  await page.screenshot({path:testInfo.outputPath('mobile-dark.png'),fullPage:true});
  await page.getByRole('button',{name:'Switch to light theme'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
  await testInfo.attach('reflow-coverage',{body:JSON.stringify({mode:build.mode,buildId:build.buildId,checked:reflowChecks,sizes}),contentType:'application/json'});
  console.log('Reflow checks',JSON.stringify({project:testInfo.project.name,mode:build.mode,checked:reflowChecks}));
});
test('preview-only exact M03 bytes and real legacy section navigation',async({page},testInfo)=>{
  const base='/Theory-of-machines/';
  await page.goto(base+'#/lab/M03/experiment');
  const expected={'index.html':'fbc65bfb84c42061442aae4863b4b85ed31910f4','style.css':'d82192e5dab4f6fc1549a4c42aeac1f225e81c89','app.js':'a1cb4a76d46499ca4d487d258ef6a71c038772f9'};
  if(build.mode==='production'){
    await expect(page.getByTestId('legacy-review-link')).toHaveCount(0);
    for(const name of Object.keys(expected))expect((await page.request.get(base+'review/m03/'+name)).status()).toBe(404);
    return;
  }
  for(const [name,blob] of Object.entries(expected)){
    const response=await page.request.get(base+'review/m03/'+name);
    expect(response.status()).toBe(200);
    const bytes=await response.body();
    expect(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')).toBe(blob);
  }
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.getByText('More',{exact:true}).click();
  await page.getByTestId('legacy-review-link').click();
  await expect(page).toHaveURL(/\/review\/m03\/#experiment$/);
  await expect(page.locator('section[data-section=experiment]:not([hidden])')).toBeVisible();
  await expect(page.locator('#class')).toHaveText('Crank-rocker');
  await expect(page.locator('#coords')).toContainText('A = (');
  const old=(await page.locator('#coords').textContent())!;
  await page.locator('#branch').selectOption('-1');await expect(page.locator('#coords')).not.toHaveText(old);
  await page.locator('#branch').selectOption('1');await expect(page.locator('#coords')).toHaveText(old);
  for(const [section] of sectionList){
    await page.goto(base+'review/m03/#'+section);
    await expect(page.locator('section[data-section="'+section+'"]:not([hidden])')).toBeVisible();
  }
  await page.goto(base+'review/m03/#experiment');
  await page.screenshot({path:testInfo.outputPath('m03-preserved.png'),fullPage:true});
  expect(errors).toEqual([]);
});
