import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {relative} from 'node:path';
import {readTechnicalProposal} from './p4a-r2-technical-policy.mjs';
import {candidateBrowserSpecs,verifyBrowserInventory} from './browser-inventory.mjs';

const read=path=>JSON.parse(readFileSync(path,'utf8'));
const proposal=readTechnicalProposal();
const unit=read(process.argv[2]);
const entries=unit.map(test=>JSON.stringify([relative(process.cwd(),test.file).replaceAll('\\','/'),test.name.replaceAll(' > ',' ')]));
const expected=proposal.topics.flatMap(t=>t.unitSpecs.flatMap(s=>s.titles.map(title=>JSON.stringify([s.path,title]))));
assert.deepEqual(entries.sort(),expected.sort(),'Draft unit file and title discovery differs');
const browser=verifyBrowserInventory(candidateBrowserSpecs(proposal),read(process.argv[3]),true);
console.log(JSON.stringify({unitTitles:entries.length,browserExecutionsCollected:browser,browserExecutionsRun:0}));
