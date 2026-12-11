// E1/E2 candidate adapter. Compact notebook records, re-solve and regrade on import.
import {canonicalJson,immutableJson} from '../../src/shared/scientific-run';
import {csv,exact,validateRecord} from '../../src/shared/notebook-codec';
import type {NotebookPresentation,PlanarEvidenceDiagram,ReviewRecord} from '../../src/shared/notebook-codec';
import {entries} from './lesson';
import {metadata} from './topic';
import {activityCases,activityFields,problemFields,completeFields,objectiveOf} from './tasks';
import {domainOf,matchesCase,resolveObservation,observed} from './session';
import type {Observation} from './session';
import type {PositionRun} from './model';

const schemaVersion=1;
const evidenceVersion='m04-formative-v1';
const assumptionsId='ideal-rigid-bilateral-rrrp-v1';
const commitPattern=/^[a-f0-9]{40}$/;
const baseKeys=['schemaVersion','evidenceVersion','topicId','modelVersion','contentVersion','appCommit','assumptionsId','independence'];
const common=(appCommit:string)=>{
 if(!commitPattern.test(appCommit))throw Error('Build identity is unavailable; record not saved.');
 return {schemaVersion,evidenceVersion,topicId:metadata.id,modelVersion:metadata.modelApiVersion,contentVersion:metadata.contentVersion,appCommit,assumptionsId,independence:'unverified-formative-only'} as const;
};
const known=(id:string,activity:boolean)=>entries.find(e=>e.id===id&&(e.kind==='activity')===activity);
const rowsFor=(o:Observation):[string,string][]=>{
 const p=o.input.parametersSI,pose=o.pose;
 return [['Frame',p.mode],['Crank (m)',String(p.r)],['Rod (m)',String(p.l)],['Offset (m)',String(p.e)],['Root',String(p.branch)],['Run identity',o.runId],['Input angle (rad)',String(o.qRad)],['Event',o.eventId??'None'],['Status',o.status],...(pose?[['Signed travel (m)',String(pose.s)],['O (m)',String(pose.O)],['A (m)',String(pose.A)],['B (m)',String(pose.B)],['Guide angle (rad)',String(pose.theta[0])]] as [string,string][]:[]),...o.diagnostics.map(d=>['Diagnostic',d.message] as [string,string])];
};
function checkedResponses(id:string,raw:unknown,activity:boolean):string[]{
 const fields=(activity?activityFields:problemFields)[id];
 if(!fields||!Array.isArray(raw)||raw.length!==fields.length||raw.some((v,i)=>typeof v!=='string'||!v.trim()||v.length>100||fields[i]?.options&&!fields[i]?.options?.includes(v)))throw Error('Invalid response fields.');
 return raw as string[];
}
const flags=(raw:unknown):raw is {hint:boolean;solution:boolean;caseOpened:boolean}=>exact(raw,['hint','solution','caseOpened'])&&typeof raw.hint==='boolean'&&typeof raw.solution==='boolean'&&typeof raw.caseOpened==='boolean';
export type Assistance={hint:boolean;solution:boolean;caseOpened:boolean};
export function attemptData(id:string,responses:readonly string[],assistance:Assistance,appCommit:string){
 const values=checkedResponses(id,responses,false);if(!known(id,false)||!flags(assistance))throw Error('Unknown problem or assistance state.');
 return immutableJson({...common(appCommit),problemId:id,objectiveId:objectiveOf[id]!,responses:values,assistance,correct:completeFields(problemFields[id]!,values)});
}
export function guidedData(id:string,predictions:readonly string[],captures:readonly Observation[],responses:readonly string[],appCommit:string,assistance:Assistance){
 const cases=activityCases[id],fields=activityFields[id];if(!known(id,true)||!flags(assistance)||!cases||!fields||captures.length!==cases.length||predictions.length!==(id==='M04-A002'?2:1)||predictions.some(p=>!p.trim()||p.length>1000))throw Error('Complete the required investigation first.');
 const values=checkedResponses(id,responses,true);
 return immutableJson({...common(appCommit),activityId:id,objectiveId:known(id,true)!.objective,assistance,predictions,captures,responses:values,correct:completeFields(fields,values)});
}
export function poseData(observation:Observation,appCommit:string){
 if(observation.status!=='valid'||!observation.pose)throw Error('Only a valid paused position can be saved as a pose.');
 return immutableJson({...common(appCommit),observation});
}
const poseDiagram=(o:Observation,label:string):PlanarEvidenceDiagram|null=>{
 if(o.status!=='valid'||!o.pose||!o.pose.O||!o.pose.A||!o.pose.B)return null;
 return {frame:'xy',unit:'m',label,origin:o.pose.O,originLabel:'O',anchors:[o.pose.A,o.pose.B],anchorLabels:['A','B'],edges:[[0,1],[1,2]]};
};
export async function inspectNotebookRecord(raw:ReviewRecord):Promise<NotebookPresentation>{
 const record=validateRecord(raw),d=record.data as Record<string,unknown>;
 if(record.topic!==metadata.title||d.topicId!==metadata.id||typeof d.appCommit!=='string'||!commitPattern.test(d.appCommit)||d.assumptionsId!==assumptionsId||d.independence!=='unverified-formative-only'||d.correctQuestion!==undefined)throw Error('Unsupported M04 evidence version. Original historical records are not migrated or graded.');
 const historicalContent=new Set(['0.1.0-draft','0.1.0','0.1.0-editorial-draft']);
 if(d.schemaVersion!==schemaVersion||d.evidenceVersion!==evidenceVersion||d.modelVersion!==metadata.modelApiVersion||typeof d.contentVersion!=='string'||(d.contentVersion!==metadata.contentVersion&&!historicalContent.has(d.contentVersion)))throw Error('Unsupported M04 evidence version. Retain original historical backup for review.');
 // This producer predates objective IDs and guided assistance fields. Its successor kept the same version tuple.
 const originalProducer=d.appCommit==='fd1ad16c239f844d8ed28b8890dd32fbe32a012a'&&d.contentVersion==='0.1.0-editorial-draft';
 const historical=originalProducer||d.contentVersion!==metadata.contentVersion;
 const retained={historical:true,summary:'Earlier M04 record — retained without assessment credit.',rows:[]};
 const rows:[string,string][]=[['Model',metadata.modelApiVersion],['Content',metadata.contentVersion],['Application commit',d.appCommit],['Assessment credit','Formative only; independence is not established'],['Assumptions','Ideal rigid planar links and bilateral joints; no collision, velocity or forces.']];
 if(record.kind==='attempt'){
  const keys=[...baseKeys,'problemId','responses','assistance','correct'];
  if(!originalProducer)keys.push('objectiveId');
  if(!exact(d,keys)||typeof d.problemId!=='string'||!known(d.problemId,false)||(!originalProducer&&d.objectiveId!==objectiveOf[d.problemId])||!flags(d.assistance))throw Error('Invalid attempt evidence.');
  const id=d.problemId,values=checkedResponses(id,d.responses,false),fields=problemFields[id]!;
  if(typeof d.correct!=='boolean')throw Error('Invalid saved correctness flag.');
  const correct=completeFields(fields,values);
  if(d.correct!==correct||record.note!=='Formative response: '+(correct?'Correct':'Try again'))throw Error('Saved correctness differs from regrading.');
  if(historical)return retained;
  rows.push(['Problem',id],['Assistance',Object.entries(d.assistance).filter(([,v])=>v).map(([k])=>k).join(', ')||'None reported']);
  fields.forEach((f,i)=>rows.push([f.label,values[i]!]));return {historical:false,summary:correct?'Correct formative response':'Formative response needs another try',objective:objectiveOf[id]!,rows};
 }
 if(record.kind==='observation'&&exact(d,[...baseKeys,'observation'])){
  const checked=await resolveObservation(d.observation);if(!checked||checked.observation.status!=='valid'||record.note!=='Paused position')throw Error('Saved position does not match the re-solved model.');
  if(historical)return retained;
  const diagram=poseDiagram(checked.observation,'Single-slider crank inversion pose');
  rows.push(...rowsFor(checked.observation));return {historical:false,summary:'Paused position',rows,csvText:gridCsv(checked.run),...(diagram?{diagrams:[diagram]}:{})};
 }
 const guidedKeys=[...baseKeys,'activityId','predictions','captures','responses','correct'];
 if(!originalProducer)guidedKeys.push('objectiveId','assistance');
 if(record.kind==='observation'&&exact(d,guidedKeys)&&typeof d.activityId==='string'&&known(d.activityId,true)&&(originalProducer||(d.objectiveId===known(d.activityId,true)!.objective&&flags(d.assistance)))){
  const id=d.activityId,cases=activityCases[id]!,fields=activityFields[id]!,values=checkedResponses(id,d.responses,true),diagrams:PlanarEvidenceDiagram[]=[];
  if(!Array.isArray(d.predictions)||d.predictions.length!==(id==='M04-A002'?2:1)||d.predictions.some(x=>typeof x!=='string'||!x.trim()||x.length>1000)||!Array.isArray(d.captures)||d.captures.length!==cases.length)throw Error('Incomplete investigation evidence.');
  if(typeof d.correct!=='boolean')throw Error('Invalid saved correctness flag.');
  const correct=completeFields(fields,values);if(d.correct!==correct||record.note!=='Formative investigation: '+(correct?'Correct':'Try again'))throw Error('Saved investigation correctness differs from regrading.');
  for(let i=0;i<cases.length;i++){
   const checked=await resolveObservation(d.captures[i]);
   if(!checked||!matchesCase(checked.run,checked.observation,cases[i]!))throw Error('Observation does not match the prescribed position or diagnostic.');
   if(!historical){
    rows.push(...rowsFor(checked.observation));
    const diagram=poseDiagram(checked.observation,cases[i]!.label);
    if(diagram)diagrams.push(diagram);
   }
  }
  if(historical)return retained;
  rows.push(['Investigation',known(id,true)!.heading],...d.predictions.map((p,i):[string,string]=>['Prediction '+(i+1),p]));fields.forEach((f,i)=>rows.push([f.label,values[i]!]));
  return {historical:false,summary:correct?'Completed formative investigation':'Investigation needs another try',objective:known(id,true)!.objective??'',rows,...(diagrams.length?{diagrams}:{})};
 }
 throw Error('Unsupported M04 notebook record type.');
}
// Full-resolution grid export is external, not stuffed into compact notebook records.
// Undefined fields are empty. csv() neutralizes text formulas and preserves numeric sign.
export function gridCsv(run:PositionRun):string{
 const d=domainOf(run);if(!d)throw Error('No admitted run to export.');
 const table:(string|number)[][]=[['q_rad','q_deg','event_id','event_kind','is_grid','s_m','O_x_m','O_y_m','A_x_m','A_y_m','B_x_m','B_y_m','theta1_rad','theta2_rad','theta3_rad','theta4_rad','D_m2','p_m','normalized_closure','query_status','quantity_validity','reason']];
 for(const row of d.rows){const o=row.outcome,p=o.data,event=d.events.find(e=>e.id===row.eventId);
  table.push([row.qRad,row.qRad*180/Math.PI,row.eventId??'',event?.kinds.join(';')??'',row.isGrid?'true':'false',p?.s??'',p?.O?.[0]??'',p?.O?.[1]??'',p?.A?.[0]??'',p?.A?.[1]??'',p?.B?.[0]??'',p?.B?.[1]??'',p?.theta?.[0]??'',p?.theta?.[1]??'',p?.theta?.[2]??'',p?.theta?.[3]??'',p?.D??'',p?.p??'',p?.normalizedClosure??'',o.status,canonicalJson(p?.quantityValidity??{}),o.diagnostics.map(x=>x.message).join('; ')]);
 }
 return csv(table);
}
export function gridJson(run:PositionRun,capture:Observation,appCommit:string):string{
 const actual=observed(run,capture.qRad);
 if(!actual||actual.status!=='valid'||canonicalJson(actual)!==canonicalJson(capture))throw Error('No current valid paused position.');
 return canonicalJson({...common(appCommit),created:new Date().toISOString(),capture,run});
}
