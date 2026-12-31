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
for(const base of ['/','/Theory-of-machines/']){
  test('actual build loads with relative assets and identity at '+base,async({page,browser,baseURL})=>{
    const errors:string[]=[],failed:string[]=[],external:string[]=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('requestfailed',r=>failed.push(r.url()));
    page.on('request',r=>{if(new URL(r.url()).origin!==new URL(baseURL!).origin)external.push(r.url());});
    const response=await page.goto(base+'#/');
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading',{name:'Theory of Machines Virtual Laboratory'})).toBeVisible();
    await expect(page.getByTestId('catalogue-count')).toHaveText('52');
    // Master A3: only release-enabled entries build into production.
    if(build.mode==='production')expect(registry.filter(e=>e.status!=='release-enabled')).toEqual([]);
    await expect(page.getByTestId('registry-count')).toHaveText(String(registry.length));
    await expect(page.getByTestId('build-id')).toHaveText(build.buildId);
    const info=await page.request.get(base+'build-info.json');
    expect(await info.json()).toEqual(build);
    expect(errors).toEqual([]);expect(failed).toEqual([]);expect(external).toEqual([]);
    const axe=await new AxeBuilder({page}).analyze();
    expect(axe.violations).toEqual([]);
    test.info().annotations.push({type:'browser-version',description:browser.version()});
  });
}
test('unknown route recovers and reload retains route',async({page})=>{
  await page.goto('/Theory-of-machines/#/unknown');
  await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();
  await page.reload();await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();
  await page.getByRole('link',{name:'Return to platform home'}).click();
  await expect(page.getByRole('heading',{name:'Theory of Machines Virtual Laboratory'})).toBeVisible();
});
