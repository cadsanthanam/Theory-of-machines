import {readFileSync} from 'node:fs';
import {qualify} from './rational-sqrt-qualification.mjs';
const result=qualify(),stored=JSON.parse(readFileSync(new URL('./rational-sqrt-results.json',import.meta.url),'utf8'));
if(JSON.stringify(result)!==JSON.stringify(stored))throw Error('reproduction mismatch');
console.log(JSON.stringify(result,null,2));
