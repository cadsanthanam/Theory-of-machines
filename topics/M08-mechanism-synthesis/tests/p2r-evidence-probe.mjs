// P2-R isolated evidence replay; uses actual source and explicit test-only shims, not qualification.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const paths=["topics/M08-mechanism-synthesis/geometry.ts","topics/M08-mechanism-synthesis/construction.ts","topics/M08-mechanism-synthesis/model.ts","topics/M08-mechanism-synthesis/evidence.ts","topics/M08-mechanism-synthesis/presets.ts","src/shared/scientific-run.ts","src/shared/notebook-codec.ts"];
const hashes=["5aec3ca12e8c2d1b7324565200ec6bba99b563ed","0fb630d1e5c492b31bb7c52596c2241463bac472","a80aa82b782d0ff331460aec9bdfbcbf00b16e81","a329321cf9c7d376ed375fa496eb8dace75b9bbd","36507faf67c21c9bd4c96dd661c349699c0c0bea","3c860786b9eb09d4a14ef58506115b615a274326","3c795adde95cac71dcfe9c1fb1287c2a50ced7f1"];
const sources=paths.map((p,i)=>{const b=readFileSync(p);const sha=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(sha!==hashes[i])throw Error('Unexpected source blob '+p);return b.toString('utf8');});
async function probe(sources){
const [g,c,m,e,pr,s,n]=sources;
const strip=source=>source.replace(/^import .*;\n/gm,"").replace(/^export type .*;\n/gm,"").replace(/^type .*;\n/gm,"").replace(/export /g,"");
const inequalities=(a,b)=>{if((a.match(/!==/g)||[]).length!==(b.match(/!==/g)||[]).length)throw Error("Changed strict inequality during type erasure");};
const geom=strip(g.slice(g.indexOf("const bits ="))).replace(/: (?:Partial<DyadResult>|Outcome<DyadResult>|DyadResult|0\|1\|2|number\|undefined|number|bigint|string|Point|BigPoint|Failure|DyadParameters)\s*(?=[,)=;{\[])/g,"").replace(/(\w+)\s*:\s*(?:Point|BigPoint|bigint|number)\s*(?==)/g,"$1").replace(/\sas const\s*/g,"").replace(/\]!(?!=)/g,"]");
inequalities(g,geom);
const solve=Function(geom+"\nreturn solveDyad;")();
const shared=s.slice(s.indexOf("export function canonicalJson"),s.indexOf("export async function snapshotIdentity")).replace(/export /g,"").replace(/<object>|<T>/g,"").replace(/:unknown|:string\[\]|:string|:void|:T/g,"").replace(/(\w+)!;/g,"$1;").replace(/\)!;/g,");").replace(/ as T;/g,";");
inequalities(s.slice(s.indexOf("export function canonicalJson"),s.indexOf("export async function snapshotIdentity")),shared);
const {canonicalJson,immutableJson}=Function(shared+"\nreturn {canonicalJson,immutableJson};")();
const wrapper=m.slice(m.indexOf("export const MODEL_VERSION"),m.indexOf("function makeModel")).replace(/^export type .*;\n/gm,"").replace(/export /g,"").replace(/:unknown|:readonly string\[\]|:ModelId|:DyadSnapshot|:DyadParameters/g,"").replace(/:v is Record<string,unknown>|:x is number|:x is Point/g,"").replace(/ as unknown as DyadParameters/g,"");
const model=Function("immutableJson",wrapper+"\nreturn {checkedParameters,dyadSnapshot,validateDyadSnapshot,MODEL_VERSION};")(immutableJson);
const cj=strip(c).replace(/: a is (?:Point|Record<string,unknown>)\s*/g,"").replace(/\b(at|radiusM)\?:/g,"$1:").replace(/:\s*(?:readonly number\[\]|readonly string\[\]|ConstructionCheck|Construction|Measurements|DyadParameters|DyadRun|Point|Chord|Line|unknown|number|string)\s*(?=[,)=;{])/g,"").replace(/new Set<string>/g,"new Set").replace(/ as unknown as Construction\s*/g,"").replace(/ as number\s*/g,"").replace(/\]!(?!=)/g,"]").replace(/\.line!(?!=)/g,".line").replace(/\.center!(?!=)/g,".center").replace(/\.circle!(?!=)/g,".circle");
inequalities(c,cj);
const G=Function("canonicalJson","immutableJson",cj+"\nreturn {beginConstruction,addChord,setMidpoint,setPerpendicular,setLineEquation,selectOffsetCenter,intersectLines,placeCenter,drawCircle,checkConstruction,measureConstruction,validateMeasurements,checkMeasuredConstruction,validateConstruction};")(canonicalJson,immutableJson);
const ps=pr.slice(pr.indexOf("export const presets:"),pr.indexOf("export const practicePresets"));
const presets=JSON.parse(ps.slice(ps.indexOf("={")+1).trim().replace(/;$/,""));
const codec0=n.slice(n.indexOf("export const NOTEBOOK_CAP"),n.indexOf("export function mergeRecords"));
const codec=strip(codec0).replace(/new Set<string>/g,"new Set").replace(/:v is Record<string,unknown>/g,"").replace(/:\s*(?:readonly ReviewRecord\[\]|ReviewRecord\[\]|ReviewRecord|readonly string\[\]|string\[\]|unknown|number|string|void)\s*(?=[,)=;{])/g,"").replace(/ as unknown as ReviewRecord/g,"");
const csv0=n.slice(n.indexOf("export function csv"),n.indexOf("export interface SpatialEvidenceDiagram"));
const csvjs=strip(csv0).replace(/:readonly \(readonly \(string\|number\)\[\]\)\[\]/g,"").replace(/\):string/g,")");
inequalities(codec0,codec);
const utf8shim=class{encode(v){return new Uint8Array(unescape(encodeURIComponent(v)).length);}};
let C;try{C=Function("canonicalJson","immutableJson","TextEncoder",codec+"\n"+csvjs+"\nreturn {plain,exact,csv,backupParts,parseBackup};")(canonicalJson,immutableJson,utf8shim);}catch(err){throw Error("Codec erasure: "+err.message);}
let ej=strip(e)
.replace(/preset\?:string/g,"preset")
.replace(/:readonly \{run:DyadRun;result:DyadResult;measurements:Measurements\|null\}\[\]/g,"")
.replace(/:readonly Awaited<ReturnType<typeof diagnoseCase>>\[\]/g,"")
.replace(/:Awaited<ReturnType<typeof validateCapture>>\[\]/g,"")
.replace(/:\[string,string\]\[\]/g,"")
.replace(/:\(string\|number\)\[\]\[\]/g,"")
.replace(/:Record<string,string>/g,"")
.replace(/:Record<string,unknown>/g,"")
.replace(/:Measurements\|null/g,"")
.replace(/:\s*(?:unknown|string\[\]|string|number|boolean|DyadRun|Construction|Measurements|Capture|VariantId|StaticActivity|Assistance|ReviewRecord|Promise<NotebookPresentation>)\s*(?=[,)=;{])/g,"")
.replace(/ as typeof [A-Za-z]+Options\[number\]/g,"")
.replace(/ as unknown\[\]| as string\[\]| as VariantId| as StaticActivity/g,"")
.replace(/ as const/g,"")
.replace(/\]!(?!=)/g,"]").replace(/\)!(?!=)/g,")");
inequalities(e,ej);
// Identity shim is intentionally not SHA-256 or real run admission. All input and output
// validation uses the fetched source; the shim isolates assessment/evidence semantics.
const buildDyadRun=async input=>{input=model.validateDyadSnapshot(input);return immutableJson({input,runId:canonicalJson(input),result:solve(input.parametersSI)});};
const names=['canonicalJson','immutableJson','csv','exact','plain','buildDyadRun','dyadSnapshot','MODEL_VERSION','validateDyadSnapshot','checkConstruction','checkMeasuredConstruction','validateConstruction','validateMeasurements','presets'];
let E;try{E=Function(...names,ej+"\nreturn {captureConstruction,validateCapture,checkClassification,checkPivotAssessment,checkPractice,diagnoseCase,validateActivity,inspectNotebookRecord,staticCsv,activityCases,assessmentCases,classificationOptions,familyOptions,diagnosisOptions,CONTENT_VERSION,TOPIC_TITLE};")(canonicalJson,immutableJson,C.csv,C.exact,C.plain,buildDyadRun,model.dyadSnapshot,model.MODEL_VERSION,model.validateDyadSnapshot,G.checkConstruction,G.checkMeasuredConstruction,G.validateConstruction,G.validateMeasurements,presets);}catch(err){throw Error("Evidence erasure: "+err.message+"\n"+ej.slice(0,1000));}
let checks=0,failures=[],results=[];const test=(name,ok)=>{checks++;results.push({name,pass:!!ok});if(!ok)failures.push(name);};
const rejects=async fn=>{try{await fn();return false}catch{return true}};
const cap=async id=>{let p=presets[id].parametersSI,run=await buildDyadRun(model.dyadSnapshot(p,presets[id].modelId));let c=G.beginConstruction(p);for(let i=1;i<p.pointsSI.length;i++){c=G.addChord(c,p,0,i);c=G.setMidpoint(c,p,i-1);c=G.setPerpendicular(c,p,i-1)}c='offsetSI'in p?G.selectOffsetCenter(c,p,p.offsetSI):G.intersectLines(c,p);c=G.drawCircle(c,p,0);return E.captureConstruction(run,c,G.measureConstruction(c,p));};
const base={schemaVersion:2,topicId:'M08',modelVersion:model.MODEL_VERSION,contentVersion:E.CONTENT_VERSION,appCommit:'a'.repeat(40),assistance:{hints:0,revealed:false}};
const record=(kind,data)=>({id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',topic:E.TOPIC_TITLE,kind,created:'2026-12-05T00:00:00.000Z',note:'Learner observation',data});
const roundtrip=async (r)=>{let restored=C.parseBackup(C.backupParts([r])[0])[0];test("backup bytes preserved "+(r.data.problemId||r.data.activityId||r.data.observationKind),canonicalJson(restored)===canonicalJson(r));return E.inspectNotebookRecord(restored);};
for(const variant of ['primary','reserve']){
 let ans=variant==='primary'?['Motion','Function','Path']:['Function','Path','Motion'];let resp=[...ans,E.familyOptions[0]];
 test('P009 '+variant,E.checkClassification(variant,resp));test('P009 '+variant+' wrong reason',!E.checkClassification(variant,[...ans,E.familyOptions[1]]));
 let p9=await roundtrip(record('attempt',{...base,problemId:'M08-P009',activityId:'M08-A005',variant,response:resp,captures:[]}));
 test('P009 '+variant+' no mastery',p9.correctQuestion===undefined);
 let caps=await Promise.all(E.assessmentCases[variant].slice(0,2).map(cap)),a=variant==='primary'?['60','-20','50','60','-30','56.56854','2']:['-55','35','50','15','35','42.42641','2'];resp=[...a,...E.diagnosisOptions.slice(0,3)];
 test('P010 '+variant,await E.checkPivotAssessment(variant,resp,caps));test('P010 '+variant+' wrong reason',!(await E.checkPivotAssessment(variant,[...resp.slice(0,7),E.diagnosisOptions[1],...resp.slice(8)],caps)));
 test('P010 '+variant+' missing capture',await rejects(()=>E.checkPivotAssessment(variant,resp,[caps[0]])));
 test('P010 '+variant+' swapped',await rejects(()=>E.checkPivotAssessment(variant,resp,[caps[1],caps[0]])));
 const data={...base,problemId:'M08-P010',activityId:'M08-A006',variant,response:resp,captures:caps};
 test('P010 '+variant+' unrevealed result export blocked',await rejects(()=>E.inspectNotebookRecord(record('attempt',data))));
 let checked=await roundtrip(record('attempt',{...data,assistance:{hints:0,revealed:true}}));test('P010 '+variant+' formative no mastery',checked.correctQuestion===undefined&&checked.rows.some(x=>x[0]==='Rechecked response'&&x[1]==='Correct'));
 const old=caps.map(c=>({input:c.input,runId:c.runId,construction:c.construction}));let historic=await E.inspectNotebookRecord(record('attempt',{...data,schemaVersion:1,captures:old}));test('P010 '+variant+' legacy read-only',historic.historical===true&&historic.correctQuestion===undefined&&historic.csvText===undefined);
}
for(const [id,preset,answer] of [['M08-P001','V002',['30','40','50']],['M08-P002','V005',['30','40','50','Right']],['M08-P003','V004',['30','40','50']],['M08-P004','V009-three',['40','60','50','2']]]){
 let c=await cap(preset);test(id,await E.checkPractice(id,answer,c));test(id+' wrong numeric',!(await E.checkPractice(id,['0',...answer.slice(1)],c)));
}
let c0=await cap('V002');test('changed result rejected',await rejects(()=>E.validateCapture({...c0,result:{...c0.result,data:{...c0.result.data,radiusSI:.051}}})));test('changed measurements rejected',await rejects(()=>E.validateCapture({...c0,measurements:{...c0.measurements,distancesSI:[.05,.06]}})));test('changed identity rejected',await rejects(()=>E.validateCapture({...c0,runId:'tampered'})));test('different case rejected',await rejects(()=>E.validateCapture(c0,'V005')));
let caps=await Promise.all(E.activityCases['M08-A001'].map(cap)),predictions=caps.map(()=> 'Both positions remain on the circle; radius may change'),diagnoses=['Path','Function','Motion','No'];
test('A001', (await E.validateActivity('M08-A001',caps,predictions,diagnoses,'Radius changes.',[])).correct);let a1=await roundtrip(record('observation',{...base,activityId:'M08-A001',captures:caps,predictions,diagnoses,explanation:'Radius changes.',observed:[]}));test('A001 exact CSV and no mastery',a1.csvText.includes('"distance_m","residual_m","status","reason"')&&a1.correctQuestion===undefined);
let cases=E.activityCases['M08-A002'];caps=[await cap(cases[0])];let observed=await Promise.all(cases.slice(1).map(E.diagnoseCase));predictions=[E.diagnosisOptions[3],...E.diagnosisOptions.slice(0,3)];diagnoses=E.diagnosisOptions.slice(0,3);
test('A002',(await E.validateActivity('M08-A002',caps,predictions,diagnoses,'Spread points.',observed)).correct);test('A002 diagnostic status',canonicalJson(observed.map(x=>x.status))===canonicalJson(['infeasible','underdetermined','singular']));test('A002 altered diagnostic rejected',await rejects(()=>E.validateActivity('M08-A002',caps,predictions,diagnoses,'Spread points.',[{...observed[0],status:'valid'},...observed.slice(1)])));
let a2=await roundtrip(record('observation',{...base,activityId:'M08-A002',captures:caps,predictions,diagnoses,explanation:'Spread points.',observed}));test('A002 missing output fields and reasons',a2.csvText.includes('"","","infeasible","M08_COLLINEAR:')&&a2.csvText.includes('"","","underdetermined","M08_RANK:')&&a2.csvText.includes('"","","singular","M08_CONDITION:'));
let ex=await roundtrip(record('observation',{...base,assistance:{hints:0,revealed:true},observationKind:'explore',capture:c0,explanation:'Measured two distances.'}));test('exploration CSV full per-target rows',ex.csvText.split('\r\n').filter(Boolean).length===3&&ex.correctQuestion===undefined);
return {checks,failures,results};
}
const result=await probe(sources);console.log(JSON.stringify(result,null,2));if(result.failures.length)process.exitCode=1;
