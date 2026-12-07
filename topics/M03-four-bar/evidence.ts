// Topic-owned revalidation and export. Shared notebook is the only persistence.
import {canonicalJson,immutableJson} from '../../src/shared/scientific-run';
import {csv,exact,plain} from '../../src/shared/notebook-codec';
import type {NotebookPresentation,ReviewRecord} from '../../src/shared/notebook-codec';
import {modelId,modelVersion,latticeMargins} from './model';
import {revalidateObservation,checkAttempt,checkGuidedObservation} from './assessment';
import type {Observation,Attempt} from './assessment';
import {sampleRun} from './sampling';
import {contentVersion} from './lesson';
import {degree} from './session';
const assumptionsId='ideal-planar-rigid-four-pin-v1';
const guidedObjectives:Readonly<Record<string,readonly string[]>>={'M03-A001':['LO1','LO2','LO3'],'M03-A002':['LO2'],'M03-A003':['LO3'],'M03-A004':['LO4']};
const base={topicId:'M03',modelId,modelVersion,contentVersion,schemaVersion:1,assumptionsId};
export function observationRecord(observation:Observation,activityId:string|null=null,caseId:string|null=null,prediction='',response=''){
  return immutableJson({...base,kind:'observation',observation,activityId,caseId,prediction,response,objectiveIds:activityId?guidedObjectives[activityId]??[]:[]});
}
export function attemptRecord(attempt:Attempt){return immutableJson({...base,kind:'attempt',attempt});}
export function runCsv(o:Observation):string{
  if(o.query?.status!=='valid'&&o.query?.status!=='event-limited')throw Error('A current valid position is required.');
  const rows:(string|number)[][]=[['theta_rad','theta_deg','branch','status','reason','A_x_m','A_y_m','B_x_m','B_y_m','P_x_m','P_y_m','phi_rad','psi_rad','mu_rad','signedMu_rad','acuteMu_rad','closureResidual_m']];
  for(const sample of sampleRun(o.run)){const q=sample.query,d=q.status==='valid'||q.status==='event-limited'?q.data:null;
    rows.push([sample.thetaRad,sample.thetaRad/degree,o.run.input.parametersSI.branch,q.status,q.diagnostics.map(x=>x.code).join(';'),...(d?[...d.A,...d.B,...d.P,d.phiRad,d.psiRad,d.muRad,d.signedMuRad,d.acuteMuRad,d.closureResidualM]:Array<string>(12).fill(''))]);}
  return csv(rows);
}
export async function verifiedExport(raw:Observation,build:{commit:string;release:string}){
  const observation=await revalidateObservation(raw);if(observation.query?.status!=='valid'&&observation.query?.status!=='event-limited')throw Error('Choose a valid position before exporting.');
  return {json:JSON.stringify({...base,observation,build,savedAt:new Date().toISOString(),sampleStepRad:degree},null,2),csv:runCsv(observation)};
}
export async function inspectNotebookRecord(record:ReviewRecord):Promise<NotebookPresentation>{
  if(record.topic!=='Four-bar chain and inversions'||!plain(record.data))throw Error('Unsupported four-bar record');
  const d=record.data;
  if(d.topicId!=='M03')throw Error('Incorrect topic identity');
  if(d.modelId!==modelId||d.modelVersion!==modelVersion||d.contentVersion!==contentVersion||d.schemaVersion!==1||d.assumptionsId!==assumptionsId){
    const historicalContent=new Set(['0.1.0','0.6.0-draft','0.7.0-draft','0.8.0-draft','0.9.0-draft']);
    const historicalModel=new Set(['0.6.0-draft','1.0.0-draft','1.1.0-draft','1.2.0-draft','1.3.0-draft']);
    const validShape=(d.schemaVersion===0||d.schemaVersion===1)&&d.modelId===modelId&&d.assumptionsId===assumptionsId&&typeof d.contentVersion==='string'&&historicalContent.has(d.contentVersion)&&typeof d.modelVersion==='string'&&historicalModel.has(d.modelVersion)&&d.kind===record.kind&&d.correctQuestion===undefined&&(record.kind==='attempt'?plain(d.attempt):record.kind==='observation'?plain(d.observation):false);
    if(validShape)return {historical:true,summary:'Earlier M03 record — retained without assessment credit.',rows:[['Model version',String(d.modelVersion)],['Content version',String(d.contentVersion)],['Original note',record.note]]};
    // No inference or regrading for historical formats; do not accept arbitrary unsupported imports.
    throw Error('Unsupported or historical M03 record version; retain original backup for review.');
  }
  const common=Object.keys(base);
  if(d.kind==='attempt'&&record.kind==='attempt'&&exact(d,[...common,'kind','attempt'])){
    const a=d.attempt as Attempt,result=await checkAttempt(a);
    return {historical:false,summary:result.correct?'Formative response correct':'Formative response needs review',rows:[['Problem',a.problemId],['Variant',a.variant],['Objective',a.objectiveId??'Practice'],['Reasoning',String(result.reasoning)],['Observation requirements',String(result.observations)],['Credit','Practice only; independent exposure history is not established'],['Hints',String(a.hints)],['Solution viewed',String(a.revealed)]]};
  }
  if(d.kind==='observation'&&record.kind==='observation'&&exact(d,[...common,'kind','observation','activityId','caseId','prediction','response','objectiveIds'])){
    if(typeof d.prediction!=='string'||typeof d.response!=='string'||d.prediction.length>2000||d.response.length>2000)throw Error('Invalid observation text');
    if(canonicalJson(d.objectiveIds)!==canonicalJson(typeof d.activityId==='string'?guidedObjectives[d.activityId]??[]:[]))throw Error('Observation objective mismatch');
    const o=await revalidateObservation(d.observation as Observation);
    if(d.activityId!==null||d.caseId!==null){if(typeof d.activityId!=='string'||typeof d.caseId!=='string'||!d.prediction.trim()||!d.response.trim()||!await checkGuidedObservation(d.activityId,d.caseId,o))throw Error('Observation does not match its activity step');}
    const q=o.query,rows:[string,string][]=[['Angle (rad)',String(o.cursorRad)],['Branch',String(o.run.input.parametersSI.branch)],['Lengths (m)',o.run.input.parametersSI.lengthsSI.join(', ')],['Status',q?.status??o.run.result.status],['Prediction',d.prediction],['Explanation',d.response]];
    if(q?.status==='valid'||q?.status==='event-limited'){rows.push(['A (m)',q.data.A.join(', ')],['B (m)',q.data.B.join(', ')],['P (m)',q.data.P.join(', ')],['Included angle (rad)',String(q.data.muRad)]);return {historical:false,summary:'Four-bar observation',rows,csvText:runCsv(o),diagrams:[{frame:'xy',unit:'m',label:'Admitted four-bar pose',origin:q.data.O,originLabel:'O',anchors:[q.data.A,q.data.B,q.data.D,q.data.P],anchorLabels:['A','B','D','P'],edges:[[0,1],[1,2],[2,3],[3,0]]}]};}
    if(o.run.result.status==='infeasible')rows.push(['Closure margin (m)',String(latticeMargins(o.run.input.parametersSI).closureMarginSI)]);
    rows.push(['Diagnostic',(q?.diagnostics??o.run.result.diagnostics).map(x=>x.message).join('; ')]);
    return {historical:false,summary:'Diagnostic observation — no valid pose',rows};
  }
  throw Error('Invalid four-bar evidence');
}
export function sameObservation(a:Observation,b:Observation){return canonicalJson(a)===canonicalJson(b);}
