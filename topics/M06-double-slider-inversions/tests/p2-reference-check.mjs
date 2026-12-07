// Reproduce the exact fixture replay locally from tsc CommonJS output; no registry edits.
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {checkReference} from './p2-reference-core.mjs';
const require=createRequire(import.meta.url), root=resolve(process.argv[2]), dir=root+'/topics/M06-double-slider-inversions/';
const fixture=JSON.parse(readFileSync(new URL('../draft/fixtures.json',import.meta.url),'utf8'));
const result=checkReference(require(dir+'model.js'),require(dir+'tests/oracle.js'),fixture);
writeFileSync(process.argv[3],JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({counts:result.counts,failures:result.failures}));
if(result.failures.length)process.exitCode=1;
