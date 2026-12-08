// Topic-owned re-solve/regrade adapter, shared notebook format and storage only.
import {canonicalJson,immutableJson} from '../../src/shared/scientific-run';
import {csv,exact,plain,validateRecord,utf8Size} from '../../src/shared/notebook-codec';
import type {NotebookPresentation,PlanarEvidenceDiagram,ReviewRecord} from '../../src/shared/notebook-codec';
import {query,readSnapshot} from './model';
import type {MechanismRun,Mode,Pose} from './model';
import {buildRun} from './run';
import {checkProblem,checkActivity,problemFields,activityFields} from './learning';
import type {Answers,Assistance,Capture,Captures} from './learning';
import {contentVersion,problems,activities} from './lesson';
import {modeName} from './cases';
export const topicTitle='Quick-return mechanisms';
const common={schemaVersion:1,topicId:'M05',modelVersion:'0.1.0',contentVersion};
// Run interchange stays schema 1. New notebook records carry build provenance and formative-only status.
function recordProvenance(appCommit:string,buildId:string){
 assert(/^[0-9a-f]{40}$/.test(appCommit)&&/^[0-9a-f]{64}$/.test(buildId),'Invalid build identity.');
 return {...common,schemaVersion:2,appCommit,buildId};
}
const same=(a:unknown,b:unknown)=>canonicalJson(a)===canonicalJson(b);
function assert(ok:unknown,message:string):asserts ok{if(!ok)throw Error(message);}
function near(a:unknown,b:unknown,path=''):boolean{
 if(typeof a==='number'){
  if(typeof b!=='number'||!Number.isFinite(b))return false;
  if(/(?:schemaVersion|direction|coordinateSI|sampleAngles\.\d+|theta(?:Min|Max)?\.valueSI)$/.test(path))return a===b;
  if(path.endsWith('slotAngle.valueSI')&&(b< -Math.PI||b>=Math.PI))return false;
  if(path.endsWith('normalizedClosure.valueSI')&&(b<0||b>1e-9))return false;
  const e=path.includes('slotAngle')?Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b))):Math.abs(a-b);
  const atol=/Angle|theta|Velocity|normalizedClosure/.test(path)?1e-9:1e-10;
  return e<=atol+1e-8*Math.abs(a);
 }
 if(Array.isArray(a))return Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>near(v,b[i],path+'.'+i));
 if(plain(a))return plain(b)&&exact(b,Object.keys(a))&&Object.entries(a).every(([k,v])=>near(v,b[k],path+'.'+k));
 return a===b;
}
export async function revalidateCapture(raw:unknown):Promise<Capture>{
 assert(exact(raw,['run','cursorSI','pose'])&&typeof raw.cursorSI==='number'&&Number.isFinite(raw.cursorSI)&&exact(raw.run,['runId','input','result'])&&plain(raw.run.input),'Invalid capture.');
 const mode=raw.run.input.modelId;assert(mode==='M05-CSL'||mode==='M05-WH','Unsupported mechanism.');
 const input=readSnapshot(mode,raw.run.input);
 const run=await buildRun(input);
 assert(run.result.status==='valid'&&run.runId===raw.run.runId&&same(run.input,raw.run.input)&&near(run.result,raw.run.result),'Saved cycle does not match the re-solved mechanism.');
 const q=query(mode,run,raw.cursorSI);
 assert(q.status==='valid'&&near(q.data,raw.pose),'Saved pose does not match the exact query.');
 return immutableJson({run,cursorSI:raw.cursorSI,pose:q.data});
}
function strings(raw:unknown):Answers{
 assert(plain(raw)&&Object.keys(raw).length<=100&&Object.entries(raw).every(([k,v])=>/^[a-zA-Z0-9-]+$/.test(k)&&typeof v==='string'&&v.length<=2000),'Invalid response fields.');
 return immutableJson(raw) as Answers;
}
function assistance(raw:unknown):Assistance{
 assert(exact(raw,['hints','revealed','fixedCaseExposed'])&&typeof raw.hints==='number'&&Number.isInteger(raw.hints)&&raw.hints>=0&&raw.hints<=50&&typeof raw.revealed==='boolean'&&typeof raw.fixedCaseExposed==='boolean','Invalid assistance metadata.');
 return immutableJson(raw) as Assistance;
}
async function captureGroups(raw:unknown):Promise<Captures>{
 assert(plain(raw)&&Object.keys(raw).length<=4,'Invalid observation groups.');
 const out:Record<string,Capture[]>={};
 for(const [key,value] of Object.entries(raw)){
  assert(/^[a-z]+$/.test(key)&&Array.isArray(value)&&value.length<=5,'Invalid observation group.');
  out[key]=await Promise.all(value.map(revalidateCapture));
 }
 return immutableJson(out);
}
export function sampleCsv(run:MechanismRun):string{
 if(run.result.status!=='valid')throw Error('A valid run is required.');
 const rows:(string|number)[][]=[['theta_rad','elapsed_s','ram_x_m','displacement_m','slot_distance_m','O_x_m','O_y_m','C_x_m','C_y_m','B_x_m','B_y_m','P_x_m','P_y_m','R_x_m','R_y_m','phase','direction','status','reason']];
 const mode=run.input.modelId as Mode;
 for(const t of run.result.data.sampleAngles){
  const q=query(mode,run,t);if(q.status!=='valid')throw Error('Cannot export an invalid query.');
  const p=q.data;
  rows.push([t,p.elapsed.valueSI,p.ramX.valueSI,p.displacement.valueSI,p.slotDistance.valueSI,...p.O,...p.C,...p.B,...p.P,...p.R,p.phase,p.direction,'valid',q.diagnostics.map(d=>d.message).join('; ')]);
 }
 return csv(rows);
}
export function scientificExport(c:Capture,appCommit:string,buildId:string){
 assert(/^[0-9a-f]{40}$/.test(appCommit)&&/^[0-9a-f]{64}$/.test(buildId),'Invalid build identity.');
 return immutableJson({...common,appCommit,buildId,savedUTC:new Date().toISOString(),assumptions:'Ideal rigid planar mechanism, positive uniform driver speed, right-hand rod assembly; no force or clearance analysis.',capture:c});
}
export async function parseRunExport(text:string):Promise<Capture>{
 assert(utf8Size(text)<=262144,'Run file exceeds 256 KiB.');
 const raw:unknown=JSON.parse(text);
 assert(exact(raw,['schemaVersion','topicId','modelVersion','contentVersion','appCommit','buildId','savedUTC','assumptions','capture'])&&raw.schemaVersion===1&&raw.topicId==='M05'&&raw.modelVersion==='0.1.0'&&raw.contentVersion===contentVersion&&typeof raw.appCommit==='string'&&/^[0-9a-f]{40}$/.test(raw.appCommit)&&typeof raw.buildId==='string'&&/^[0-9a-f]{64}$/.test(raw.buildId)&&typeof raw.savedUTC==='string'&&Number.isFinite(Date.parse(raw.savedUTC))&&typeof raw.assumptions==='string','Unsupported saved run.');
 return revalidateCapture(raw.capture);
}
export function attemptData(id:string,answers:Answers,captures:Captures,help:Assistance,appCommit:string,buildId:string){
 const grade=checkProblem(id,answers,captures,help);
 if(!grade.complete)throw Error(grade.message);
 return immutableJson({...recordProvenance(appCommit,buildId),problemId:id,answers,captures,assistance:help,correct:grade.correct,independent:false});
}
export function observationData(id:string,answers:Answers,captures:Captures,predictions:Answers,observation:string,help:Assistance,appCommit:string,buildId:string){
 const grade=checkActivity(id,answers,captures,predictions,observation,help);
 if(!grade.complete)throw Error(grade.message);
 return immutableJson({...recordProvenance(appCommit,buildId),activityId:id,answers,captures,predictions,observation,assistance:help,correct:grade.correct,independent:false});
}
const baseKeys=['schemaVersion','topicId','modelVersion','contentVersion','appCommit','buildId'];
function poseRows(p:Pose):[string,string][]{return [['Driver angle (rad)',String(p.theta.valueSI)],['Elapsed (s)',String(p.elapsed.valueSI)],['Ram x (m)',String(p.ramX.valueSI)],['Ram displacement (m)',String(p.displacement.valueSI)],['Phase',p.phase],['Direction',String(p.direction)],['Slot distance (m)',String(p.slotDistance.valueSI)],['Slot bearing (rad)',String(p.slotAngle.valueSI)],...(['O','C','B','P','R'] as const).map(k=>[k+' (x, y) (m)',p[k].join(', ')] as [string,string])];}
function cycleRows(c:Capture):[string,string][]{const r=c.run;if(r.result.status!=='valid')throw Error('Invalid saved cycle.');const d=r.result.data,p=r.input.parametersSI;return [['Mechanism',modeName(r.input.modelId as Mode)],['Run identity',r.runId],['Pivot separation (m)',String(p.d)],['Crank radius (m)',String(p.r)],['Output arm (m)',String(p.L)],['Connecting rod (m)',String(p.rodLength)],['Driver angular speed (rad/s)',String(p.omega)],['Guide height (m)',String(d.h.valueSI)],['Stroke (m)',String(d.stroke.valueSI)],['Cutting time (s)',d.cutTime.status==='valid'?String(d.cutTime.valueSI):d.cutTime.reason],['Return time (s)',d.returnTime.status==='valid'?String(d.returnTime.valueSI):d.returnTime.reason],['Time ratio',d.ratio.status==='valid'?String(d.ratio.valueSI):d.ratio.reason],...poseRows(c.pose)];}
function poseDiagram(c:Capture,label:string):PlanarEvidenceDiagram|null{
 if(c.run.result.status!=='valid')return null;
 const p=c.pose;
 return {frame:'xy',unit:'m',label,origin:p.O,originLabel:'O',anchors:[p.C,p.B,p.P,p.R],anchorLabels:['C','B','P','R'],edges:[[0,1],[1,2],[0,3],[3,4]]};
}
export async function inspectNotebookRecord(raw:ReviewRecord):Promise<NotebookPresentation>{
 const record=validateRecord(raw),d=record.data;
 assert(record.topic===topicTitle&&plain(d)&&d.topicId==='M05'&&d.modelVersion==='0.1.0'&&typeof d.appCommit==='string'&&/^[a-f0-9]{40}$/.test(d.appCommit),'Unsupported M05 notebook version. Earlier candidate records are retained but cannot establish current assessment credit.');
 const historicalContent=new Set([contentVersion,'0.1.0-draft','0.1.0']);
 const validBuild=typeof d.buildId==='string'&&/^[a-f0-9]{64}$/.test(d.buildId);
 const historical=d.schemaVersion===1&&typeof d.contentVersion==='string'&&historicalContent.has(d.contentVersion)&&(d.buildId===undefined||validBuild);
 assert(historical||d.schemaVersion===2&&d.contentVersion===contentVersion&&validBuild,'Unsupported M05 notebook version. Retain original historical backup for review.');
 const recordKeys=historical&&d.buildId===undefined?baseKeys.filter(k=>k!=='buildId'):baseKeys;
 const retained:NotebookPresentation={historical:true,summary:'Earlier M05 record — retained without assessment credit.',rows:[]};
 const rows:[string,string][]=[];
 if(record.kind==='observation'&&exact(d,[...recordKeys,'scientific'])){
  const c=await revalidateCapture(d.scientific),cycle=c.run.result;
  assert(cycle.status==='valid','Invalid saved run.');
  if(historical)return retained;
  const diag=poseDiagram(c,modeName(c.run.input.modelId as Mode)+' paused pose');
  return {historical:false,summary:modeName(c.run.input.modelId as Mode)+' — saved paused observation',rows:[...cycleRows(c),['Build commit',String(d.appCommit)],['Build identity',String(d.buildId)],['Observation',record.note]],csvText:sampleCsv(c.run),...(diag?{diagrams:[diag]}:{})};
 }
 assert(record.kind==='attempt'||record.kind==='observation','Unsupported M05 record type.');
 const attempt=record.kind==='attempt';
 assert(exact(d,[...recordKeys,attempt?'problemId':'activityId','answers','captures','assistance','correct','independent',...(attempt?[]:['predictions','observation'])]),'Unexpected evidence fields.');
 const help=assistance(d.assistance),answers=strings(d.answers),groups=await captureGroups(d.captures);
 const id=attempt?d.problemId:d.activityId;
 assert(typeof id==='string'&&typeof d.correct==='boolean'&&typeof d.independent==='boolean','Invalid saved answer.');
 const item=attempt?problems.find(p=>p.id===id&&p.kind!=='worked'):activities.find(p=>p.id===id);
 assert(item,'Unknown learning item.');
 assert(attempt||typeof d.observation==='string'&&d.observation.length<=2000,'Invalid observation text.');
 if(historical){
  assert(d.independent===false,'Historical records cannot claim independent credit.');
  if(!attempt)strings(d.predictions);
  const fields=attempt?problemFields(id,groups):activityFields(id,groups);
  assert(exact(answers,fields.map(f=>f.key)),'Historical answer fields do not match a supported item.');
  return retained;
 }
 const grade=attempt?checkProblem(id,answers,groups,help):checkActivity(id,answers,groups,strings(d.predictions),String(d.observation),help);
 assert(grade.complete&&grade.correct===d.correct&&d.independent===false,'Saved assessment does not match its recomputed result.');
 rows.push(['Result',grade.correct?'Correct':'Try again'],['Assistance',help.revealed?'Solution revealed':help.hints?'Hints used':help.fixedCaseExposed?'Case previously opened':'No assistance reported (history unverified)']);
 for(const group of Object.values(groups))for(const c of group)rows.push(...cycleRows(c));
 const diagrams=Object.values(groups).flatMap((gs,gi)=>gs.map((c,ci)=>poseDiagram(c,`${modeName(c.run.input.modelId as Mode)} capture ${gi+1}.${ci+1}`))).filter((x):x is PlanarEvidenceDiagram=>x!==null);
 rows.push(['Credit','Formative only — independent history not established']);
 const answerFields=attempt?problemFields(id,groups):activityFields(id,groups);
 for(const field of answerFields)rows.push(['Response: '+field.label+(field.unit?' ('+field.unit+')':''),answers[field.key]??'']);
 rows.push(['Build commit',String(d.appCommit)],['Build identity',String(d.buildId)]);
 if(!attempt){for(const [key,value] of Object.entries(strings(d.predictions)))rows.push(['Prediction: '+key,value]);rows.push(['Observation',String(d.observation)]);}
 return {historical:false,summary:grade.correct?'Correct formative response':'Formative response to review',objective:item.objective,rows,...(diagrams.length?{diagrams}:{})};
}
export function freeObservationData(c:Capture,appCommit:string,buildId:string){
 return immutableJson({...recordProvenance(appCommit,buildId),scientific:c});
}
