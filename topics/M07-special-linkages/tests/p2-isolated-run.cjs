// Run in a composed checkout with the exact M03 owner sources.
// No production build or test qualification is implied by this supplement.
const {readFileSync}=require('node:fs'),{resolve}=require('node:path'),{createHash}=require('node:crypto');
const root=resolve(__dirname,'../../..'),read=p=>readFileSync(resolve(root,p),'utf8'),hash=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const prefix='topics/M07-special-linkages/',owner='topics/M03-four-bar/';
const source={scientific:read('src/shared/scientific-run.ts'),domain:read(owner+'domain.ts'),model:read(owner+'model.ts')};
const required={scientific:'3c860786b9eb09d4a14ef58506115b615a274326',domain:'0a24cdbd10031ffc6ac44de5081aa5d98fc5430b',model:'f9fdd81fa8ad122f8f1da9c8f91553ed432b587f'};
for(const [k,v] of Object.entries(required))if(hash(source[k])!==v)throw Error('Pinned owner/shared source mismatch: '+k);
const orig=read(owner+'tests/p2-isolated-transform.cjs');
if(hash(orig)!=='9b412e4b425acf7f17993fc8a458cbe0d33d8553')throw Error('Pinned test transformer mismatch');
const transform=orig.slice(0,orig.indexOf(' let a=src.admission'))+'\n return {...scientific,...model};\n}\n'+orig.slice(orig.indexOf('// Test-only SHA-256'));
const shim={exports:{}};Function('module',transform)(shim);
const host=shim.exports.isolatedHost(),api=shim.exports.loadIsolated(source,host),env={...api,ownerModelId:api.modelId,ownerVersion:api.modelVersion};
const erase=require('./p2-type-erase.cjs'),AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
const load=()=>AsyncFunction(...Object.keys(env),erase(read(prefix+'model.ts'))+'\nreturn {createSpecialRun,snapshot,query,sampleRun,displayPolyline,DEG,VERSION,validateSnapshot,contains,modeOf,solve,WATT_OWNER,wattResults,specialModel};')(...Object.values(env));
(async()=>{
 const m=await load();
 const fixtures=read(prefix+'draft/fixtures.json'),j=JSON.parse(fixtures),src={admission:read('src/shared/run-admission.ts'),codec:read('src/shared/notebook-codec.ts'),...Object.fromEntries(['session','learning','lesson','evidence'].map(k=>[k,read(prefix+k+'.ts')]))};
 const w=require('./p2-workflow-transform.cjs')(src,{...api,...m},host),{replay}=await import('./p2-reference.mjs'),{workflows}=await import('./p2-workflows.mjs');
 const science=await replay(m,j),learning=await workflows(m,w,j);
 const {determinism}=await import('./r2-determinism.mjs'),{comparisonChecks}=await import('./r2-comparisons.mjs');
 const baseline='6ca6252a253b045751b9d7b77b43f1bbd08708c6',old=require('node:child_process').execFileSync('git',['show',baseline+':'+prefix+'model.ts'],{cwd:root,encoding:'utf8'});
 if(hash(old)!=='639ee87e2646225bce332fe4fd15976252b4105d')throw Error('Baseline source mismatch');
 const oldLoad=()=>Function(...Object.keys(env),erase(old)+'\nreturn {solve,snapshot,createSpecialRun,query,sampleRun,DEG,owners};')(...Object.values(env));
 const previous=oldLoad(),input=previous.snapshot({rockerSI:.1,shape:'W1',halfWindowRad:10*previous.DEG}),cold=previous.solve(input),oldRun=await previous.createSpecialRun(input),warm=previous.solve(input);previous.owners.clear();
 const baselineProbe={cold:cold.status,warm:warm.status,cleared:previous.solve(input).status,previousRunQueryAfterClear:previous.query(oldRun,0).status,validSampleRowsAfterClear:previous.sampleRun(oldRun).filter(r=>r.result.status==='valid').length};
 // Run the determinant suite in a second, fresh module so the cold path is tested.
 const fresh=await load(),freshWorkflows=require('./p2-workflow-transform.cjs')(src,{...api,...fresh},host);
 const ownerContract=await determinism(fresh,freshWorkflows,api,{fresh:load,prior:oldLoad(),clearMemo:()=>fresh.wattResults.clear()});
 const comparison=await comparisonChecks(m,w);
 console.log(JSON.stringify({method:'explicit type erasure and test-only host shims; not native toolchain',sourceBlobs:{...required,m07:hash(read(prefix+'model.ts')),fixtures:hash(fixtures),...Object.fromEntries(Object.entries(src).map(([k,v])=>[k,hash(v)])),...Object.fromEntries(['p2-reference.mjs','p2-workflows.mjs','p2-type-erase.cjs','p2-workflow-transform.cjs','r2-determinism.mjs','r2-comparisons.mjs'].map(k=>[k,hash(read(prefix+'tests/'+k))]))},baselineProbe,science,learning,ownerContract,comparison},null,2));if(science.failures.length||learning.failures.length||ownerContract.failures.length||comparison.failures.length||baselineProbe.cold!=='unsupported'||baselineProbe.warm!=='valid'||baselineProbe.cleared!=='unsupported'||baselineProbe.previousRunQueryAfterClear!=='unsupported'||baselineProbe.validSampleRowsAfterClear!==0)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
