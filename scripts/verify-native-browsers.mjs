import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {chromium,firefox,webkit} from 'playwright';

const {browsers}=JSON.parse(readFileSync('node_modules/playwright-core/browsers.json','utf8'));
const result={};
for(const [name,type] of Object.entries({chromium,firefox,webkit})){
  const expected=browsers.find(b=>b.name===name);
  const executable=type.executablePath();
  assert.ok(existsSync(executable)&&executable.includes('/'+name+'-'+expected.revision+'/'),'Missing pinned '+name+' binary');
  const browser=await type.launch();
  try{
    const version=browser.version();
    assert.equal(version,expected.browserVersion,'Wrong browser version for '+name);
    result[name]={revision:expected.revision,version,executable};
  }finally{await browser.close();}
}
console.log(JSON.stringify(result,null,2));
