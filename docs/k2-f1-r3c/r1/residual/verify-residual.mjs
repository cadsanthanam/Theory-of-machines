import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {qualify} from './qualify-residual.mjs';
const pinned=(c,p,s)=>{const b=execFileSync('git',['show',c+':'+p],{maxBuffer:8*1024*1024});if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==s)throw Error('blob mismatch '+p);return b.toString('utf8')};
const source=pinned('accb3955e91e4459550c7617f7d2a3157b7712e9','topics/K04-instantaneous-centres/SSOT.md','c867729321f11b188468891e5747bce319fe1ec0'),ref=JSON.parse(pinned('77300caf412b451be0f61d5375c7d477cd11e598','docs/k2-f1-r3c/r1/continuation/static-reference-results.json','53de46900dee218ffc1aac1e59441a21a0516911')),rem=JSON.parse(pinned('77300caf412b451be0f61d5375c7d477cd11e598','docs/k2-f1-r3c/r1/closure/selected-contract-results.json','942e88ed285403ab72da2a78343374b76945a90e'));
const actual=qualify(source.split('\n'),ref,rem.outstanding),stored=JSON.parse(readFileSync(new URL('./residual-results.json',import.meta.url),'utf8'));if(JSON.stringify(actual)!==JSON.stringify(stored))throw Error('reproduction mismatch');console.log(JSON.stringify({summary:actual.summary,tests:actual.tests.length},null,2));
