import {test,expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
const open=async(page:Page)=>{
 await page.goto('/Theory-of-machines/#/lab/M01/experiment');
 if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();return false;}
 await expect(page.getByTestId('try-joint')).toBeVisible();
 return true;
};
// Chapter SSOT X1 and X8, tested on the entry state of the one Experiment activity.
test('M01 Experiment entry state meets the clutter budget',async({page})=>{
 if(!await open(page))return;
 const lab=page.getByTestId('try-joint');
 await expect(lab.locator('.try-instruction')).toHaveCount(1);
 await expect(lab.locator('.try-instruction')).toHaveText(/^Drag the handle to turn the link\.$/);
 await expect(lab.locator('svg.joint-stage')).toHaveCount(1);
 await expect(lab.locator('input[type=range]:visible')).toHaveCount(1);
 await expect(page.getByText('Drag me',{exact:true})).toBeVisible();
 // Persistent controls besides the handle: joint choice, Play, Reset, More, Next.
 const controls=lab.locator('button,select,a[href],summary,input:not([type=range]),textarea');
 const visible=await controls.evaluateAll(nodes=>nodes.filter(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&!n.closest('details:not([open]) > :not(summary)');}).map(n=>(n.textContent||n.getAttribute('aria-label')||n.tagName).trim()));
 expect(visible.length,visible.join(' | ')).toBeLessThanOrEqual(5);
 await expect(page.getByRole('button',{name:'Play',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Reset',exact:true})).toBeVisible();
 await expect(page.getByRole('link',{name:/^Next: Solved problems/})).toBeVisible();
 // No outcome text before an action, no numbers, tables or dialogs, nothing moving.
 await expect(page.getByTestId('observation')).toHaveText('');
 await expect(lab.locator('table:visible,dl:visible,[role=dialog]:visible')).toHaveCount(0);
 await expect(page.locator('dialog[open]')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Pause',exact:true})).toHaveCount(0);
});
test('M01 handle moves the admitted pose live and one sentence follows the action',async({page})=>{
 if(!await open(page))return;
 const handle=page.getByRole('slider',{name:/^Handle:/});
 await handle.focus();
 for(let i=0;i<30;i++)await handle.press('ArrowRight');
 await expect(page.getByTestId('observation')).toHaveText('One motion is free here, turning about the pin.');
 await expect(page.getByText('Drag me',{exact:true})).toHaveCount(0);
 await page.getByText('More',{exact:true}).click();
 await expect(page.getByTestId('axial-travel')).toHaveText('0.00 mm');
 await page.getByLabel('Joint type').selectOption('H');
 await expect(page.getByTestId('observation')).toHaveText('');
 await expect(page.getByText('Drag me',{exact:true})).toBeVisible();
 await handle.focus();for(let i=0;i<90;i++)await handle.press('ArrowRight');
 await expect(page.getByTestId('observation')).toHaveText('One motion is free here, turning and advancing together, as one motion.');
 await expect(page.getByTestId('axial-travel')).not.toHaveText('0.00 mm');
 await page.getByRole('button',{name:'Reset',exact:true}).click();
 await expect(page.getByTestId('observation')).toHaveText('');
 await expect(page.getByTestId('axial-travel')).toHaveText('0.00 mm');
});
test('M01 Space plays and pauses from the handle, and Next goes to Solved problems',async({page})=>{
 if(!await open(page))return;
 await page.getByRole('slider',{name:/^Handle:/}).focus();
 await page.keyboard.press('Space');
 await expect(page.getByRole('button',{name:'Pause',exact:true})).toBeVisible();
 await page.keyboard.press('Space');
 await expect(page.getByRole('button',{name:'Play',exact:true})).toBeVisible();
 await page.getByRole('link',{name:/^Next: Solved problems/}).click();
 await expect(page).toHaveURL(/#\/lab\/M01\/solve/);
});
test('M01 Expand in More enlarges the stage and restores it',async({page})=>{
 if(!await open(page))return;
 const stage=page.locator('svg.joint-stage'),height=async()=>(await stage.boundingBox())!.height;
 const before=await height();
 await page.getByText('More',{exact:true}).click();
 await page.getByRole('button',{name:'Expand',exact:true}).click();
 await expect.poll(height).toBeGreaterThan(before+20);
 await page.getByRole('button',{name:'Exit expanded view',exact:true}).click();
 await expect.poll(height).toBeCloseTo(before,0);
});
