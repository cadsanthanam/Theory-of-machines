import {canonicalJson,immutableJson} from '../../src/shared/scientific-run';
import {csv,exact,plain} from '../../src/shared/notebook-codec';
import type {NotebookPresentation,PlanarEvidenceDiagram,ReviewRecord} from '../../src/shared/notebook-codec';
import {buildDyadRun,dyadSnapshot,MODEL_VERSION,validateDyadSnapshot} from './model';
import type {DyadRun,DyadSnapshot,DyadResult} from './model';
import {checkConstruction,checkMeasuredConstruction,validateConstruction,validateMeasurements} from './construction';
import type {Construction,Measurements} from './construction';
import {presets} from './presets';
export const CONTENT_VERSION='0.4-b04-revised-draft';
export const TOPIC_TITLE='Mechanism synthesis';
export const ASSUMPTIONS_ID='ideal-planar-rigid-pin-dyad-v1';
export type Capture=Readonly<{input:DyadSnapshot;runId:string;construction:Construction;measurements:Measurements;result:DyadRun['result'];assumptionsId:typeof ASSUMPTIONS_ID}>;
export type Assistance=Readonly<{hints:number;revealed:boolean}>;
const same=(a:unknown,b:unknown)=>canonicalJson(a)===canonicalJson(b);
const assert=(ok:unknown,message:string)=>{if(!ok)throw Error(message);};
const strings=(raw:unknown,n:number):string[]=>{if(!Array.isArray(raw)||raw.length!==n||raw.some(x=>typeof x!=='string'||x.length>200||!x.trim()))throw Error('Complete every response.');return raw as string[];};
const finite=(v:string)=>/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(v.trim())&&Number.isFinite(Number(v));
const close=(v:string,n:number)=>finite(v)&&Math.abs(Number(v)-n)<=.1;
// Compare scientific data only after re-solving. Discrete fields and input identity stay exact.
function sameScientific(expected:unknown,actual:unknown,key=''):boolean{
 if(typeof expected==='number'){
  if(['rank','augmentedRank','distinctCount'].includes(key))return actual===expected;
  return typeof actual==='number'&&Number.isFinite(actual)&&Math.abs(actual-expected)<=1e-10+1e-8*Math.abs(expected);
 }
 if(Array.isArray(expected))return Array.isArray(actual)&&actual.length===expected.length&&expected.every((x,i)=>sameScientific(x,actual[i],key));
 if(plain(expected))return plain(actual)&&exact(actual,Object.keys(expected))&&Object.keys(expected).every(k=>sameScientific(expected[k],actual[k],k));
 return expected===actual;
}
export function captureConstruction(run:DyadRun,construction:Construction,measurements:Measurements):Capture{
 if(run.result.status!=='valid'||!checkMeasuredConstruction(construction,measurements,run).ok)throw Error('Complete and measure a checked construction first.');
 return immutableJson({input:run.input,runId:run.runId,construction,measurements:validateMeasurements(measurements,construction,run.input.parametersSI),result:run.result,assumptionsId:ASSUMPTIONS_ID});
}
export async function validateCapture(raw:unknown,preset?:string,guided=false,legacy=false){
 const keys=['input','runId','construction'];
 if(!exact(raw,legacy?keys:[...keys,'measurements','result','assumptionsId']))throw Error('Invalid saved construction.');
 const input=validateDyadSnapshot(raw.input);
 if(preset!==undefined){
  const g=presets[preset];if(!g)throw Error('Unknown construction case.');
  assert(same(input,dyadSnapshot(g.parametersSI,g.modelId)),'Construction belongs to a different case.');
 }
 const run=await buildDyadRun(input),construction=validateConstruction(raw.construction,input.parametersSI);
 assert(run.runId===raw.runId&&run.result.status==='valid'&&checkConstruction(construction,run,guided).ok,'Saved construction does not match its re-solved case.');
 if(run.result.status!=='valid')throw Error('No admitted scientific result.');
 let measurements:Measurements|null=null;
 if(!legacy){
  assert(raw.assumptionsId===ASSUMPTIONS_ID&&sameScientific(run.result,raw.result),'Saved scientific result differs from the re-solved construction.');
  measurements=validateMeasurements(raw.measurements,construction,input.parametersSI);
 }
 return {run,result:run.result.data,construction,measurements};
}
export const classificationOptions=['Function','Path','Motion'] as const;
export const familyOptions=['No — all points on the perpendicular bisector are possible centres','Yes — the chord midpoint is the only centre','Yes — either required point is the centre'] as const;
export const diagnosisOptions=['No finite circle: three distinct collinear points give parallel distinct bisectors','Insufficient distinct points: one independent constraint is missing','Unreliable: nearly collinear points make the centre sensitive','One reliable centre'] as const;
export const statusKeys=['infeasible','underdetermined','singular','valid'] as const;
export const assessmentCases={primary:['V033-two','V038-primary','V033-collinear','V044-P010-primary-duplicate','V044-P010-primary-near'],reserve:['V048-two','V048-three','V048-collinear','V048-duplicate','V048-near']} as const;
export type VariantId=keyof typeof assessmentCases;
export function checkClassification(variant:VariantId,raw:unknown){
 const v=strings(raw,4),expected=variant==='primary'?['Motion','Function','Path']:['Function','Path','Motion'];
 assert(v.slice(0,3).every(x=>classificationOptions.includes(x as typeof classificationOptions[number]))&&familyOptions.includes(v[3] as typeof familyOptions[number]),'Invalid classification response.');
 return expected.every((x,i)=>x===v[i])&&v[3]===familyOptions[0];
}
export async function checkPivotAssessment(variant:VariantId,raw:unknown,captures:unknown,legacy=false){
 const v=strings(raw,10),cases=assessmentCases[variant];
 assert(Array.isArray(captures)&&captures.length===2,'Both constructions must be checked.');
 const a=await validateCapture((captures as unknown[])[0],cases[0],false,legacy),b=await validateCapture((captures as unknown[])[1],cases[1],false,legacy);
 assert(v.slice(0,7).every(finite),'Enter numerical values.');
 const nums=[...a.result.centerSI.map(x=>x*1000),a.result.radiusSI*1000,...b.result.centerSI.map(x=>x*1000),b.result.radiusSI*1000];
 let ok=nums.every((x,i)=>close(v[i]!,x))&&Number(v[6])===b.result.rank;
 for(let i=0;i<3;i++){const answer=diagnosisOptions.indexOf(v[7+i] as typeof diagnosisOptions[number]);assert(answer>=0,'Select a diagnosis with its reason.');const g=presets[cases[i+2]!]!;const run=await buildDyadRun(dyadSnapshot(g.parametersSI,g.modelId));ok=ok&&run.result.status===statusKeys[answer];}
 return ok;
}
export async function checkPractice(id:string,raw:unknown,cap:unknown){
 const cases:Record<string,string>={'M08-P001':'V002','M08-P002':'V005','M08-P003':'V004','M08-P004':'V009-three'};
 const c=cases[id];if(!c)throw Error('No static practice case.');
 const v=strings(raw,id==='M08-P002'||id==='M08-P004'?4:3),a=await validateCapture(cap,c);
 let ok=[...a.result.centerSI.map(x=>x*1000),a.result.radiusSI*1000].every((x,i)=>close(v[i]!,x));
 if(id==='M08-P002'){const p=a.run.input.parametersSI;if(!('offsetSI'in p))throw Error('Wrong practice model.');ok=ok&&v[3]===(p.offsetSI<0?'Right':p.offsetSI>0?'Left':'On chord');}if(id==='M08-P004')ok=ok&&Number(v[3])===a.result.rank;
 return ok;
}
export const activityCases={ 'M08-A001':['V002','V003-zero','V003-negative'],'M08-A002':['V004','V006','V007','V008']} as const;
export type StaticActivity=keyof typeof activityCases;
export async function diagnoseCase(id:string){const g=presets[id];if(!g)throw Error('Unknown static case.');const run=await buildDyadRun(dyadSnapshot(g.parametersSI,g.modelId));if(run.result.status==='valid'||run.result.status==='event-limited')throw Error('This comparison is not a rejected static case.');return immutableJson({input:run.input,runId:run.runId,status:run.result.status,diagnostics:run.result.diagnostics,rank:run.result.data?.rank??null,augmentedRank:run.result.data?.augmentedRank??null});}
export async function validateActivity(id:StaticActivity,raw:unknown,predictions:unknown,diagnoses:unknown,explanation:unknown,observed:unknown,legacy=false){
 const cases=activityCases[id],count=id==='M08-A001'?3:1;
 assert(typeof explanation==='string'&&explanation.trim().length>0&&explanation.length<=2000,'Write your own observation and explanation.');
 assert(Array.isArray(raw)&&raw.length===count,'Complete the required constructions.');
 const entries=await Promise.all((raw as unknown[]).map((c,i)=>validateCapture(c,cases[i]!,true,legacy)));
 assert(Array.isArray(observed)&&observed.length===(id==='M08-A001'?0:3),'Inspect every required replacement position.');
 const pred=strings(predictions,cases.length);
 if(id==='M08-A001'){
  const choices=['Both positions remain on the circle; radius may change','One or both positions leave the circle','The radius is always unchanged'];assert(pred.every(v=>choices.includes(v)),'Choose a prediction before each construction.');
  const d=strings(diagnoses,4);assert(d.slice(0,3).every(x=>classificationOptions.includes(x as typeof classificationOptions[number]))&&['No','Yes'].includes(d[3]!),'Complete the classification and orientation responses.');
  return {entries,correct:d[0]==='Path'&&d[1]==='Function'&&d[2]==='Motion'&&d[3]==='No',diagnostics:[]};
 }
 assert(pred.every(v=>diagnosisOptions.includes(v as typeof diagnosisOptions[number])),'Choose a prediction before each comparison.');
 const d=strings(diagnoses,3),diagnostics=await Promise.all(cases.slice(1).map(diagnoseCase));
 for(const [i,diagnostic] of diagnostics.entries()){const saved=(observed as unknown[])[i];const expected=legacy?{input:diagnostic.input,runId:diagnostic.runId,status:diagnostic.status}:diagnostic;assert(exact(saved,Object.keys(expected))&&same(saved,expected),'Saved diagnostic does not match its re-solved comparison.');}
 assert(d.every(v=>diagnosisOptions.includes(v as typeof diagnosisOptions[number])),'Select a diagnosis and reason.');
 const correct=d.every((v,i)=>diagnosisOptions.indexOf(v as typeof diagnosisOptions[number])>=0&&statusKeys[diagnosisOptions.indexOf(v as typeof diagnosisOptions[number])]===diagnostics[i]!.status);
 return {entries,correct,diagnostics};
}
const common=['schemaVersion','topicId','modelVersion','contentVersion','appCommit','assistance'];
export function recordBase(assistance:Assistance){return {schemaVersion:2,topicId:'M08',modelVersion:MODEL_VERSION,contentVersion:CONTENT_VERSION,appCommit:__TOMM_BUILD_INFO__.commit,assistance};}
function checkBase(d:Record<string,unknown>){
 const historicalContent=new Set(['0.2-draft','0.3-draft','0.4-draft','0.4-b04-draft',CONTENT_VERSION]);
 assert((d.schemaVersion===1||d.schemaVersion===2)&&d.topicId==='M08'&&d.modelVersion===MODEL_VERSION&&typeof d.contentVersion==='string'&&historicalContent.has(d.contentVersion)&&typeof d.appCommit==='string'&&/^[a-f0-9]{40}$/.test(d.appCommit)&&d.correctQuestion===undefined,'Unsupported record version.');
 assert(exact(d.assistance,['hints','revealed'])&&typeof d.assistance.hints==='number'&&Number.isInteger(d.assistance.hints)&&d.assistance.hints>=0&&d.assistance.hints<=3&&typeof d.assistance.revealed==='boolean','Invalid assistance history.');
}
function dyadDiagram(v:{run:DyadRun;result:{centerSI:readonly [number,number]}},label:string):PlanarEvidenceDiagram{
 return {frame:'xy',unit:'m',label,origin:v.result.centerSI,originLabel:'Pivot',anchors:v.run.input.parametersSI.pointsSI,anchorLabels:v.run.input.parametersSI.pointsSI.map((_,i)=>'P'+(i+1))};
}
export async function inspectNotebookRecord(record:ReviewRecord):Promise<NotebookPresentation>{
 if(record.topic!==TOPIC_TITLE||!plain(record.data))throw Error('Not a mechanism synthesis record.');
 const d=record.data;checkBase(d);const legacy=d.schemaVersion===1||d.contentVersion!==CONTENT_VERSION;const legacyCapture=d.schemaVersion===1;
 const rows:[string,string][]=[['Version',CONTENT_VERSION],['Assessment status','Practice only — independent exposure history is not available.']];
 if(record.kind==='attempt'){
  assert(exact(d,[...common,'problemId','activityId','variant','response','captures']),'Invalid attempt record.');
  assert(d.variant==='primary'||d.variant==='reserve','Invalid variant.');const variant=d.variant as VariantId;
  let correct:boolean;let entries:Awaited<ReturnType<typeof validateCapture>>[]=[];
  if(d.problemId==='M08-P009'&&d.activityId==='M08-A005'){assert(Array.isArray(d.captures)&&d.captures.length===0,'Concept response cannot contain geometry.');correct=checkClassification(variant,d.response);}
  else if(d.problemId==='M08-P010'&&d.activityId==='M08-A006'){if(!legacy)assert(plain(d.assistance)&&d.assistance.revealed===true,'Solution-bearing evidence may be saved only after explicit reveal.');correct=await checkPivotAssessment(variant,d.response,d.captures,legacyCapture);entries=await Promise.all(assessmentCases[variant].slice(0,2).map((id,i)=>validateCapture((d.captures as unknown[])[i],id,false,legacyCapture)));}
  else throw Error('Unsupported attempt identity.');
  if(legacy)return {historical:true,summary:'Earlier static draft attempt — retained without credit.',rows:[]};
  rows.push(['Question',d.problemId==='M08-P009'?'Classify design requirements':'Construct the pivot'],['Version of question',variant],['Rechecked response',correct?'Correct':'Try again'],['Assistance',JSON.stringify(d.assistance)],['Response',(d.response as string[]).join('; ')]);
  // No correctQuestion: no durable independent-exposure ledger at P0.
  return {historical:false,summary:'Saved formative attempt',rows,...(entries.length?{csvText:staticCsv(entries,[]),diagrams:entries.map((e,i)=>dyadDiagram(e,'Pivot construction '+(i+1)))}:{})};
 }
 if(record.kind==='observation'){
  if(d.observationKind==='explore'){
   assert(exact(d,[...common,'observationKind','capture','explanation'])&&typeof d.explanation==='string'&&d.explanation.trim().length>0&&d.explanation.length<=2000,'Invalid exploration observation.');
   const v=await validateCapture(d.capture,undefined,false,d.schemaVersion===1);
   if(legacy)return {historical:true,summary:'Earlier static draft observation — retained without credit.',rows:[]};
   rows.push(['Objective','Construct and measure a static pivot'],['Centre (m)',v.result.centerSI.join(', ')],['Radius (m)',String(v.result.radiusSI)],['Run identity',v.run.runId],['Observation',String(d.explanation)],['Assumptions','Ideal planar rigid pin; positional fit only.']);
   return {historical:false,summary:'Static exploration observation',rows,csvText:staticCsv([v],[]),diagrams:[dyadDiagram(v,'Re-solved static pivot and target positions')]};
  }
  assert(exact(d,[...common,'activityId','captures','predictions','diagnoses','explanation','observed']),'Invalid observation record.');
  assert(d.activityId==='M08-A001'||d.activityId==='M08-A002','Unsupported activity identity.');
  const v=await validateActivity(d.activityId as StaticActivity,d.captures,d.predictions,d.diagnoses,d.explanation,d.observed,legacyCapture);
  if(legacy)return {historical:true,summary:'Earlier static draft observation — retained without credit.',rows:[]};
  for(const [i,e] of v.entries.entries()){const label='Construction '+(i+1);rows.push([label,e.result.centerSI.join(', ')+' m; radius '+e.result.radiusSI+' m'],['Run identity',e.run.runId]);}
  for(const [i,x] of v.diagnostics.entries()){rows.push(['Comparison '+(i+1),x.status]);}
  rows.push(['Reasoning choices',v.correct?'Correct':'Review the reasoning'],['Observation',String(d.explanation)]);
  return {historical:false,summary:'Static construction investigation',rows,csvText:staticCsv(v.entries,v.diagnostics),diagrams:v.entries.map((e,i)=>dyadDiagram(e,'Construction '+(i+1)))};
 }
 throw Error('Unsupported notebook record type.');
}

/** Exact per-target SI scientific quantities; rejected cases have no invented distances. */
export function staticCsv(entries:readonly {run:DyadRun;result:DyadResult;measurements:Measurements|null}[],diagnostics:readonly Awaited<ReturnType<typeof diagnoseCase>>[]):string{
 const rows:(string|number)[][]=[['case','run_id','point_index','x_m','y_m','distance_m','residual_m','status','reason','learner_distance_m']];
 for(const [i,e] of entries.entries()){
  for(const [j,p] of e.run.input.parametersSI.pointsSI.entries()){
   const d=Math.hypot(p[0]-e.result.centerSI[0],p[1]-e.result.centerSI[1]);
   rows.push(['Construction '+(i+1),e.run.runId,j+1,p[0],p[1],d,Math.abs(d-e.result.radiusSI),'valid','',e.measurements?.distancesSI[j]??'']);
  }
 }
 for(const [i,d] of diagnostics.entries())for(const [j,p] of d.input.parametersSI.pointsSI.entries()){
  rows.push(['Comparison '+(i+1),d.runId,j+1,p[0],p[1],'','',d.status,d.diagnostics.map(x=>x.code+': '+x.message).join('; '),'']);
 }
 return csv(rows);
}
