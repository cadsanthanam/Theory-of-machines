import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {calculate,reconcile} from './exact-static-reference.mjs';
import {verifyFrozen,adversarialFrozen} from './frozen-integrity-validator.mjs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const lock=read('./provisional-lock.json');
if(lock.commit!=='b2ed8d3289ee8c5739f3f5323b2304eb4f80f611'||lock.pin.blob!=='c867729321f11b188468891e5747bce319fe1ec0')throw Error('baseline identity mismatch');
function pinned(commit,path,blob){const bytes=execFileSync('git',['show',commit+':'+path],{maxBuffer:8*1024*1024});const actual=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');if(actual!==blob)throw Error('blob mismatch '+path);return bytes.toString('utf8')}
const base=Object.fromEntries(lock.files.map(f=>[f.path.split('/').at(-1),JSON.parse(pinned(lock.commit,f.path,f.blob))]));
const idx=base['k04-register-index.json'],rows=idx.partitions.flatMap(n=>base[n]),cases=base['k04-cases.json'],coverage=base['k04-secondary-required-ids.json'],pilot=base['reference-pilot-results.json'];
const current=idx.partitions.flatMap(n=>read('../'+n)),currentCases=read('../k04-cases.json');
const lines=pinned(lock.pin.commit,lock.pin.path,lock.pin.blob).split('\n');
const integrity=verifyFrozen(current,currentCases,rows,cases,coverage,lock.pin,lines.length,pilot),tests=adversarialFrozen(rows,cases,coverage,lock.pin,lines.length,pilot);
const result=calculate(lines),rec=reconcile(rows,result);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
if(!same(result,read('./static-reference-results.json'))||!same(rec,read('./static-reconciliation.json'))||!same(tests,read('./qualification-summary.json').tests))throw Error('readback evidence differs');
console.log(JSON.stringify({fields:Object.keys(result.output).length,checks:result.checks.length,comparisons:rec.comparisons.length,proposals:rec.proposals.length,integrity,tests},null,2));
if(rec.conflicts.length||tests.some(t=>!t.pass))process.exitCode=1;
