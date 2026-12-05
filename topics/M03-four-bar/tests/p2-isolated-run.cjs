// Supplemental reproduction: node topics/M03-four-bar/tests/p2-isolated-run.cjs
// Run only against the identified P2-R tree; native qualification remains separate.
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const {createHash}=require('node:crypto');
const {loadIsolated,isolatedHost}=require('./p2-isolated-transform.cjs');
const topic=resolve(__dirname,'..'),root=resolve(topic,'../..');
const paths={scientific:'src/shared/scientific-run.ts',admission:'src/shared/run-admission.ts',codec:'src/shared/notebook-codec.ts',...Object.fromEntries(['domain','model','session','sampling','lesson','assessment','evidence'].map(x=>[x,'topics/M03-four-bar/'+x+'.ts'])),fixtures:'topics/M03-four-bar/draft/fixtures.json',checks:'topics/M03-four-bar/tests/p2-checks.mjs',transform:'topics/M03-four-bar/tests/p2-isolated-transform.cjs'};
const src={},blobs={};
for(const [key,file] of Object.entries(paths)){const b=readFileSync(resolve(root,file));src[key]=b.toString('utf8');blobs[key]=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');}
(async()=>{
 const api=loadIsolated(src,isolatedHost()),fixtures=JSON.parse(src.fixtures),checks=await import('./p2-checks.mjs');
 const result={method:'explicit type erasure; test-only SHA-256, UTF-8, AbortController, UUID shim',sourceBlobs:blobs,results:{}};
 for(const name of ['fixtureChecks','wattChecks','sessionChecks','learningChecks']){try{result.results[name]={status:'PASS',result:await checks[name](api,fixtures)};}catch(e){result.results[name]={status:'FAIL',message:String(e)};process.exitCode=1;}}
 console.log(JSON.stringify(result,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
