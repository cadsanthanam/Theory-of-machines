import { test,expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import type { BuildInfo } from '../../../src/app/build-info';
const build=JSON.parse(readFileSync('dist/build-info.json','utf8')) as BuildInfo;
for(const base of ['/','/Theory-of-machines/']){
  test('actual build loads with relative assets and identity at '+base,async({page,browser})=>{
    const errors:string[]=[],failed:string[]=[],external:string[]=[];
    await page.addInitScript(()=>document.addEventListener('securitypolicyviolation',event=>console.error('CSP violation',event.effectiveDirective,event.blockedURI)));
    page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('requestfailed',r=>failed.push(r.url()));
    page.on('request',r=>{if(new URL(r.url()).origin!=='http://127.0.0.1:4173')external.push(r.url());});
    const response=await page.goto(base+'#/');
    expect(response?.status()).toBe(200);
    const headers=response!.headers(),policy=headers['content-security-policy']!.split(';').map(value=>value.trim());
    expect(policy).toEqual(expect.arrayContaining(["script-src 'self'","connect-src 'self'","worker-src 'self'","object-src 'none'","base-uri 'self'","frame-ancestors 'none'"]));
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('no-referrer');
    expect(headers['permissions-policy']).toBe('camera=(), microphone=(), geolocation=()');
    await expect(page.getByRole('heading',{name:'Theory of Machines Virtual Laboratory'})).toBeVisible();
    await expect(page.getByTestId('catalogue-count')).toHaveText('52');
    await expect(page.getByTestId('registry-count')).toHaveText(build.mode==='preview'?'1':'0');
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
