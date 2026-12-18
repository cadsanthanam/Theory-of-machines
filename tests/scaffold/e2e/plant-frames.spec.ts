import {test,expect as baseExpect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
// Software WebGL on a shared runner is slow: allow time for the 3D code, the assets and enough frames.
const expect=baseExpect.configure({timeout:30000});
test.skip(({browserName})=>browserName!=='chromium','WebGL runs on Chromium only');
test.skip(mode!=='preview','The Plant stations exist only in the preview build');
// Frame-time readout under More (plan item P1-3): measured on the device while the machine runs on Play; median, slowest 5 percent and the view.
const url='/Theory-of-machines/#/lab/M04/experiment?sub=plant';
test('M04 Plant station: More shows no frame time until Play has run, then the median, the slowest 5 percent and the view; still images show no readout',async({page})=>{
 test.setTimeout(120000);
 await page.goto(url);
 await expect(page.getByTestId('plant-stage')).toHaveAttribute('data-ready','true');
 await expect.poll(async()=>(await page.locator('canvas').boundingBox())?.width??0).toBeGreaterThan(100);
 const readout=page.getByTestId('plant-frames');
 await page.getByText('More',{exact:true}).click();
 await expect(readout).toHaveText('Frame time: not measured yet. It is measured while the machine runs on Play.');
 // not a live region: a screen reader is not interrupted as the figures change
 expect(await readout.getAttribute('role')).toBeNull();
 expect(await readout.getAttribute('aria-live')).toBeNull();
 await page.getByRole('button',{name:'Play',exact:true}).click();
 // a slow runner may be moved to the lighter view meanwhile; the line names whichever view the figures belong to
 await expect(readout).toHaveText(/^Frame time on Play: median \d+\.\d ms \(about \d+ frames a second\)\. The slowest 5 percent of frames took \d+\.\d ms or longer\. View: (Full 3D|Lighter 3D)\. Frames measured: \d+\.$/,{timeout:90000});
 const text=(await readout.textContent())!, [medianMs,slowMs]=[...text.matchAll(/(\d+\.\d) ms/g)].map(m=>Number(m[1])) as [number,number];
 expect(medianMs).toBeGreaterThan(0);
 expect(slowMs).toBeGreaterThanOrEqual(medianMs);
 expect(Number(/Frames measured: (\d+)/.exec(text)![1])).toBeGreaterThanOrEqual(60);
 const rung=await page.getByTestId('plant-stage').getAttribute('data-rung');
 expect(text).toContain(rung==='full'?'View: Full 3D.':'View: Lighter 3D.');
 await page.getByRole('button',{name:'Pause',exact:true}).click();
 // the still-image view draws no frames: no readout there
 await page.getByLabel('View quality').selectOption('poster');
 await expect(page.getByTestId('plant-poster')).toBeVisible();
 await expect(readout).toHaveCount(0);
});
