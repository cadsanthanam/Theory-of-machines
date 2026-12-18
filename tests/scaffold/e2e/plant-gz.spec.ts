import {test,expect as baseExpect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code and the assets.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The Plant stations exist only in the preview build');
// Castings and light maps are shipped gzipped and inflated in the browser (plan item P1-1). The server in this test sends them as they are on disk,
// with no Content-Encoding, as the review hosts do: what arrives is gzip data and the page must inflate it.
const url='/Theory-of-machines/#/lab/M04/experiment?sub=plant';
interface Seen {readonly path:string;readonly status:number;readonly encoding:string|null;readonly bytes:number}
function watch(page:Page){
 const seen:Seen[]=[],errors:string[]=[];
 page.on('response',async r=>{const path=new URL(r.url()).pathname;if(!path.includes('/assets/'))return;const body=await r.body().catch(()=>null);seen.push({path,status:r.status(),encoding:r.headers()['content-encoding']??null,bytes:body?.length??-1});});
 page.on('pageerror',e=>errors.push(e.message));
 return {seen,errors};
}
/** The station is drawn: the canvas has its size only once the scene's files (the casting among them) are loaded, and the light map is the station's own. */
async function drawn(page:Page){
 await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-ready','true');
 await expect.poll(async()=>(await page.locator('canvas').boundingBox())?.width??0).toBeGreaterThan(100);
 await expect(page.locator('canvas')).toHaveAttribute('data-environment','workshop');
 await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-rung','full');
 await expect(page.getByTestId('plant-notice')).toHaveText('');
}
const gz=(seen:Seen[],kind:'glb'|'hdr')=>seen.filter(s=>new RegExp(`\\.${kind}-[A-Za-z0-9_-]{8}\\.gz$`).test(s.path));
test('M04 Plant station: the casting and the light map arrive gzipped and the station is drawn from them',async({page})=>{
 const {seen,errors}=watch(page);
 await page.goto(url);
 await drawn(page);
 const casting=gz(seen,'glb'),light=gz(seen,'hdr');
 expect(casting).toHaveLength(1);expect(light).toHaveLength(1);
 for(const file of [...casting,...light]){expect(file.status).toBe(200);expect(file.encoding).toBeNull();}
 // the casting is 636,100 bytes as a plain .glb; what travels is well under a third of that
 expect(casting[0]!.bytes).toBeGreaterThan(50_000);expect(casting[0]!.bytes).toBeLessThan(200_000);
 // no plain casting or light map is asked for, and the fallback inflate code is not downloaded where the browser can inflate
 expect(seen.filter(s=>/\.(?:glb|hdr)$/.test(s.path))).toEqual([]);
 expect(seen.filter(s=>/fflate/i.test(s.path))).toEqual([]);
 expect(errors).toEqual([]);
});
test('M04 Plant station: a browser without DecompressionStream draws the same station through the fallback inflate code',async({page})=>{
 await page.addInitScript(()=>{delete (globalThis as {DecompressionStream?:unknown}).DecompressionStream;});
 const {seen,errors}=watch(page);
 await page.goto(url);
 expect(await page.evaluate(()=>typeof (globalThis as {DecompressionStream?:unknown}).DecompressionStream)).toBe('undefined');
 await drawn(page);
 expect(gz(seen,'glb')).toHaveLength(1);expect(gz(seen,'hdr')).toHaveLength(1);
 expect(seen.filter(s=>/fflate/i.test(s.path)&&s.status===200)).toHaveLength(1);
 expect(errors).toEqual([]);
});
// A host can answer for a missing file with a web page and status 200. That is not a casting: the station must give up on 3D and show its still images,
// not wait for ever on "Loading 3D view".
test('M04 Plant station: a web page sent in place of the casting ends in the still-image view',async({page})=>{
 let sent=0;
 await page.route(/\.glb-[\w-]{8}\.gz$/,route=>{sent+=1;return route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Not found</title>'});});
 await page.goto(url);
 await expect.poll(()=>sent).toBeGreaterThanOrEqual(1);
 await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-rung','poster');
 await expect(page.getByTestId('plant-poster')).toBeVisible();
 await expect(page.getByTestId('plant-notice')).not.toHaveText('');
});
