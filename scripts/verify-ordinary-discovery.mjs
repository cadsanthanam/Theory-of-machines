import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {relative} from 'node:path';
import {verifyBrowserInventory} from './ordinary-report-inventory.mjs';

const read=path=>JSON.parse(readFileSync(path,'utf8'));
const inventory=read('config/m01-ordinary-test-inventory.json');
const unit=read(process.argv[2]);
const entries=unit.map(test=>JSON.stringify([relative(process.cwd(),test.file).replaceAll('\\','/'),test.name.replaceAll(' > ',' ')]));
const expected=inventory.unitSpecs.flatMap(s=>s.titles.map(title=>JSON.stringify([s.path,title])));
assert.deepEqual(entries.sort(),expected.sort(),'Ordinary unit file and title discovery differs');
const browser=verifyBrowserInventory(inventory.browserSpecs,read(process.argv[3]),true);
console.log(JSON.stringify({unitTitles:entries.length,browserExecutionsCollected:browser,browserExecutionsRun:0},null,2));
