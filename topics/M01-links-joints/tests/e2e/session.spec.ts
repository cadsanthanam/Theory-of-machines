import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
test('M01 admitted session hides stale results and retains camera and valid cursor',async({page})=>{
  await page.goto('/Theory-of-machines/#/lab/M01/experiment');
  if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();return;}
  await page.getByLabel('Joint type').selectOption('H');
  const input=page.getByLabel('Exact rotation about z');
  await input.fill('240');await input.press('Enter');
  await expect(page.getByTestId('axial-travel')).toHaveText('8.00 mm');
  await page.getByLabel('View',{exact:true}).selectOption('Top');
  await input.fill('361');
  await expect(page.getByTestId('axial-travel')).toHaveText('—');
  await expect(page.getByRole('button',{name:'Play',exact:true})).toBeDisabled();
  await expect(page.locator('.joint-stage')).toHaveAccessibleName('Finish editing the value to view the current pose.');
  await expect(page.getByTestId('position')).toContainText('Finish editing');
  await input.press('Escape');
  await expect(page.getByTestId('axial-travel')).toHaveText('8.00 mm');
  await expect(page.getByLabel('View',{exact:true})).toHaveValue('Top');
  await page.getByLabel('Joint type').selectOption('C');
  await page.getByLabel('Exact axial travel').fill('13');await page.getByLabel('Exact axial travel').press('Enter');
  await page.getByLabel('Exact rotation about z').fill('60');await page.getByLabel('Exact rotation about z').press('Enter');
  await expect(page.getByTestId('axial-travel')).toHaveText('13.00 mm');
  await page.getByLabel('Animated motion').selectOption('sM');
  await expect(page.getByTestId('axial-travel')).toHaveText('13.00 mm');
  await page.getByRole('button',{name:'Play',exact:true}).click();
  await expect(page.getByRole('button',{name:'Pause',exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Concepts',exact:true}).click();
  await page.getByRole('link',{name:'Experiment',exact:true}).click();
  await expect(page.getByRole('button',{name:'Play',exact:true})).toBeEnabled();
  await expect(page.getByTestId('axial-travel')).not.toHaveText('—');
});

test('M01 elapsed playback changes visible geometry and pauses without catch-up',async({page})=>{
  await page.goto('/Theory-of-machines/#/lab/M01/experiment');
  if(mode!=='preview'){await expect(page.getByTestId('topic-placeholder')).toBeVisible();return;}
  await page.getByLabel('Joint type').selectOption('H');
  const play=page.getByRole('button',{name:'Play',exact:true}),pause=page.getByRole('button',{name:'Pause',exact:true});
  await expect(play).toBeEnabled();
  const stage=page.locator('.joint-stage');
  const thread=stage.locator('path[stroke="var(--on-accent)"]');
  await expect(thread).toHaveCount(1);
  const geometry=()=>thread.getAttribute('d');
  const initial=await geometry();await play.click();
  await expect.poll(geometry).not.toBe(initial);
  await pause.click();await expect(play).toBeVisible();const stopped=await geometry();
  // Let several real frames pass without imposing a machine-dependent FPS claim.
  await page.evaluate(()=>new Promise<void>(resolve=>{let frames=0;const frame=()=>{if(++frames===5)resolve();else requestAnimationFrame(frame);};requestAnimationFrame(frame);}));
  expect(await geometry()).toBe(stopped);
  await play.click();await expect.poll(geometry).not.toBe(stopped);
  await page.getByRole('link',{name:'Concepts',exact:true}).click();
  await page.getByRole('link',{name:'Experiment',exact:true}).click();
  await expect(play).toBeEnabled();
  await page.getByRole('button',{name:'Reset',exact:true}).click();
  await expect(page.getByTestId('axial-travel')).toHaveText('0.00 mm');
});
