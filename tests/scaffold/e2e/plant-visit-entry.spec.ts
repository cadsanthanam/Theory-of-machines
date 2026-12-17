import {test,expect as baseExpect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const mode=(JSON.parse(readFileSync('dist/build-info.json','utf8')) as {mode:string}).mode;
const expect=baseExpect.configure({timeout:30000});
const base='/Theory-of-machines/#/';
// The owner could not find the virtual tour: it must be reachable from the home page, the catalogue, the sidebar and the station map.
test('the plant visit is easy to find and reach',async({page})=>{
 test.skip(mode!=='preview','Stations exist only in the preview build');
 await page.goto(base);
 await expect(page.getByRole('heading',{name:'Virtual plant visit'})).toBeVisible();
 await page.getByRole('link',{name:'Start the plant visit'}).click();
 await expect(page.getByTestId('plant-station')).toBeVisible();
 await expect(page.getByTestId('current-section')).toHaveText('Plant visit');
 await page.goto(base+'topics');
 await page.getByRole('link',{name:/Virtual plant visit: see the stations/}).click();
 await expect(page.getByRole('heading',{name:'Visit the plant'})).toBeVisible();
 const items=page.getByRole('list',{name:'Plant stations'}).getByRole('listitem');
 await expect(items).toHaveCount(8);
 await expect(page.getByRole('link',{name:'Enter the station'})).toHaveCount(3);
 await expect(page.getByRole('list',{name:'Plant stations'}).getByText('Coming soon',{exact:true})).toHaveCount(5);
 await page.getByRole('link',{name:'Enter the station'}).first().click();
 await expect(page.getByTestId('plant-station')).toBeVisible();
});
test('the sidebar and the station link back to the map',async({page})=>{
 test.skip(mode!=='preview','Stations exist only in the preview build');
 await page.setViewportSize({width:1366,height:800});
 await page.goto(base+'lab/M05/experiment?sub=plant');
 await page.getByRole('complementary',{name:'Course sidebar'}).getByRole('link',{name:'Virtual plant visit'}).click();
 await expect(page.getByRole('heading',{name:'Visit the plant'})).toBeVisible();
});
test('production offers no plant visit anywhere',async({page})=>{
 test.skip(mode!=='production','Production build only');
 await page.goto(base);
 await expect(page.getByRole('link',{name:/plant visit/i})).toHaveCount(0);
 await page.goto(base+'plant');
 await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();
});
