import {canonicalJson,immutableJson} from '../../src/shared/scientific-run';
import {csv,exact,plain,validateRecord} from '../../src/shared/notebook-codec';
import type {NotebookPresentation,ReviewRecord} from '../../src/shared/notebook-codec';
import {query,sampleRun,createSpecialRun,validateSnapshot,VERSION} from './model';
import type {SpecialRun,Pose} from './model';
import {grade,targetMatches,CONTENT_VERSION} from './learning';
import {activities,problems} from './lesson';
import type {Capture} from './session';
const TOPIC='Special linkages';
const equal=(a:unknown,b:unknown)=>canonicalJson(a)===canonicalJson(b);
const tolerance=(unit:unknown)=>unit==='rad'?1e-9:unit==='1'?1e-9:unit==='m²'?1e-12:1e-10;
// Only physical outputs are compared with S4 tolerance. Discrete states, interval endpoints,
// coordinates of requests, counts, source versions and input identities must match exactly.
function matches(a:unknown,b:unknown,path:string[]=[]):boolean{
 if(typeof a==='number')return typeof b==='number'&&Number.isFinite(b)&&(path.includes('anchors')||path.includes('vectors')?Math.abs(a-b)<=(path.includes('vectors')?1e-9:1e-10)+1e-8*Math.abs(a):a===b);
 if(Array.isArray(a))return Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>matches(v,b[i],[...path,String(i)]));
 if(plain(a)){
  if(!exact(b,Object.keys(a)))return false;
  if(a.status==='valid'&&typeof a.valueSI==='number'&&typeof a.unitSI==='string')return b.status==='valid'&&b.unitSI===a.unitSI&&typeof b.valueSI==='number'&&Number.isFinite(b.valueSI)&&Math.abs(a.valueSI-b.valueSI)<=tolerance(a.unitSI)+1e-8*Math.abs(a.valueSI);
  return Object.keys(a).every(k=>matches(a[k],b[k],[...path,k]));
 }
 return a===b;
}
export async function revalidateCapture(raw:unknown):Promise<Capture>{
 if(!exact(raw,['run','cursorSI','query'])||!exact(raw.run,['runId','input','result'])||typeof raw.cursorSI!=='number'||!Number.isFinite(raw.cursorSI))throw Error('Invalid scientific capture.');
 const input=validateSnapshot(raw.run.input),run=await createSpecialRun(input),result=query(run,raw.cursorSI);
 if(raw.run.runId!==run.runId||!equal(raw.run.input,run.input)||!matches(run.result,raw.run.result)||!matches(result,raw.query))throw Error('The saved results do not match the re-solved case.');
 if(run.result.status!=='valid'&&run.result.status!=='event-limited')throw Error('No admitted run in saved capture.');
 return immutableJson({run,cursorSI:raw.cursorSI,query:result});
}
const common=(appCommit:string,buildId:string)=>{if(!/^[a-f0-9]{40}$/.test(appCommit)||!buildId.trim()||buildId.length>200)throw Error('The application build identity is not available.');return {schemaVersion:1,topicId:'M07',modelVersion:VERSION,contentVersion:CONTENT_VERSION,appCommit,buildId};};
const keys=['schemaVersion','topicId','modelVersion','contentVersion','appCommit','buildId'];
export function observationData(activityId:string,index:number,prediction:string,capture:Capture,equalComparison:boolean,appCommit:string,buildId:string,investigationId:string){
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(investigationId))throw Error('Invalid investigation identity.');
 const activity=activities.find(a=>a.id===activityId),target=activity?.targets[index];
 if(!target||!prediction.trim()||prediction.length>2000||!targetMatches(target,capture,equalComparison))throw Error('The paused observation does not match the requested task.');
 return immutableJson({...common(appCommit,buildId),activityId,investigationId,targetIndex:index,caseId:target.caseId,prediction,diagnosticOnly:target.diagnosticOnly,equalComparison,scientific:capture});
}
export function attemptData(problemId:string,values:string[],capture:Capture,appCommit:string,buildId:string,assisted:boolean){
 const p=problems.find(x=>x.id===problemId);if(!p||p.kind==='worked'||capture.query.status!=='valid')throw Error('No supported response case.');
 const result=grade(p,values,capture.run,capture.cursorSI);if(result.kind!=='correct'&&result.kind!=='incorrect')throw Error(result.message);
 return immutableJson({...common(appCommit,buildId),problemId,variant:p.variant,response:values,correct:result.kind==='correct',formative:true,assisted,scientific:capture});
}
function poseRows(p:Pose):[string,string][]{
 return [...Object.entries(p.quantities).map(([key,n]):[string,string]=>[key+' ('+n.unitSI+')',n.status==='valid'?String(n.valueSI):n.reason]),...Object.entries(p.anchors).map(([key,a]):[string,string]=>[key+' (m)',a.join(', ')])];
}
export function runCSV(run:SpecialRun,cursorSI:number,includeSamples=true):string{
 const rows:(string|number)[][]=[['row','q (rad)','query status','quantity','unit SI','value SI','quantity status','reason']];
 for(const [label,q,p] of [['capture',cursorSI,query(run,cursorSI)] as const,...(includeSamples?sampleRun(run).map(r=>['sample',r.q,r.result] as const):[])]){
  if(p.status!=='valid'&&p.status!=='event-limited'){rows.push([label,q,p.status,'','','',p.status,p.diagnostics.map(d=>d.message).join('; ')]);continue;}
  const d=p.data;
  for(const [key,n] of [...Object.entries(d.quantities),...d.radii.map((n,i)=>['radius '+(i+1),n] as const),...d.intercepts.map((n,i)=>['intercept '+(i+1),n] as const)])rows.push([label,q,p.status,key,n.unitSI,n.valueSI??'',n.status,n.status==='valid'?'':n.reason]);
  for(const [key,xy] of Object.entries(d.anchors))for(const [i,v] of xy.entries())rows.push([label,q,p.status,key+(i===0?'.x':'.y'),'m',v,'valid','']);
 }
 return csv(rows);
}
function present(c:Capture,summary:string,rows:[string,string][],objective:string):NotebookPresentation{
 const p=c.query;
 rows.push(['Model',c.run.input.modelId],['Run identity',c.run.runId],['Inputs (SI)',canonicalJson(c.run.input.parametersSI)],['Angle (rad)',String(c.cursorSI)],['Validity',p.status],['Diagnostic',p.diagnostics.map(d=>d.message).join('; ')],['Assumptions','Ideal rigid planar geometry; no physical load rating, collision or vehicle handling claim.']);
 if(p.status==='valid'||p.status==='event-limited')rows.push(...poseRows(p.data));
 return {historical:false,summary,objective,rows,csvText:runCSV(c.run,c.cursorSI,p.status==='valid'||p.status==='event-limited')};
}
export async function inspectNotebookRecord(record:ReviewRecord):Promise<NotebookPresentation>{
 record=validateRecord(record);const d=record.data;if(record.topic!==TOPIC||!plain(d)||d.topicId!=='M07')throw Error('Invalid M07 record.');
 if(typeof d.contentVersion!=='string'||!d.contentVersion.trim()||typeof d.modelVersion!=='string'||!d.modelVersion.trim()||typeof d.appCommit!=='string'||typeof d.buildId!=='string'||!Number.isInteger(d.schemaVersion))throw Error('Invalid evidence version metadata.');
 common(d.appCommit,d.buildId);
 if(d.contentVersion!==CONTENT_VERSION||d.modelVersion!==VERSION||d.appCommit==='edbb9d10eb42bdf9088ac4d7bfe2877aab2150a5')return {historical:true,summary:'Historical M07 record — ungraded',rows:[['Content version',String(d.contentVersion)],['Model version',String(d.modelVersion)],['Original note',record.note]]};
 if(d.schemaVersion!==1||typeof d.appCommit!=='string'||typeof d.buildId!=='string')throw Error('Invalid evidence identity.');common(d.appCommit,d.buildId);
 if(record.kind==='observation'){
  if(!exact(d,[...keys,'activityId','investigationId','targetIndex','caseId','prediction','diagnosticOnly','equalComparison','scientific'])||typeof d.targetIndex!=='number'||!Number.isInteger(d.targetIndex)||typeof d.prediction!=='string'||typeof d.investigationId!=='string'||typeof d.equalComparison!=='boolean')throw Error('Invalid observation shape.');
  const c=await revalidateCapture(d.scientific),expected=observationData(String(d.activityId),d.targetIndex,d.prediction,c,d.equalComparison,d.appCommit,d.buildId,d.investigationId);
  if(expected.caseId!==d.caseId||expected.diagnosticOnly!==d.diagnosticOnly)throw Error('Incorrect observation case or applicability.');
  const a=activities.find(a=>a.id===d.activityId)!;return present(c,expected.diagnosticOnly?'Diagnostic observation':a.title,[['Investigation identity',d.investigationId],['Prediction',d.prediction],['Observation',record.note],['Equal-angle comparison',d.equalComparison?'Yes':'No']],a.objective);
 }
 if(record.kind==='attempt'){
  if(!exact(d,[...keys,'problemId','variant','response','correct','formative','assisted','scientific'])||!Array.isArray(d.response)||d.response.some(x=>typeof x!=='string')||d.formative!==true||typeof d.assisted!=='boolean')throw Error('Invalid response record.');
  const c=await revalidateCapture(d.scientific),expected=attemptData(String(d.problemId),d.response as string[],c,d.appCommit,d.buildId,d.assisted);
  if(expected.correct!==d.correct||expected.variant!==d.variant)throw Error('The saved score does not match regrading.');
  const p=problems.find(p=>p.id===d.problemId)!;return present(c,expected.correct?'Correct formative response':'Formative response needs another try',[['Status','Practice only; no independent mastery credit']],p.objective);
 }
 throw Error('This candidate does not yet support personal-note evidence.');
}

/** Reconstruct only a contiguous, revalidated sequence of observations with
 * the same prediction. Never infer completion from a saved count. */
export async function restoreActivity(records:readonly ReviewRecord[],activityId:string){
 const activity=activities.find(a=>a.id===activityId);
 if(!activity)throw Error('Unknown investigation.');
 const candidates=records.filter(r=>r.topic===TOPIC&&r.kind==='observation'&&plain(r.data)&&r.data.activityId===activityId&&r.data.contentVersion===CONTENT_VERSION).sort((a,b)=>a.created.localeCompare(b.created)||a.id.localeCompare(b.id));
 const verified:{record:ReviewRecord;capture:Capture;index:number;prediction:string;investigationId:string}[]=[];
 for(const r of candidates){try{const view=await inspectNotebookRecord(r);const d=r.data;if(view.historical||!plain(d)||typeof d.targetIndex!=='number'||typeof d.prediction!=='string'||typeof d.investigationId!=='string')continue;
  const capture=await revalidateCapture(d.scientific);verified.push({record:r,capture,index:d.targetIndex,prediction:d.prediction,investigationId:d.investigationId});}catch{/* Invalid records cannot contribute to restored task progress. */}}
 let best:typeof verified=[];
 for(const start of verified.filter(r=>r.index===0)){
  const seq=[start];for(let i=1;i<activity.targets.length;i++){const next=verified.find(r=>r.index===i&&r.investigationId===start.investigationId&&r.prediction===start.prediction&&r.record.created>=seq[seq.length-1]!.record.created&&!seq.some(v=>v.record.id===r.record.id));if(!next)break;seq.push(next);}
  if(seq.length>=best.length)best=seq;
 }
 return {investigationId:best[0]?.investigationId??null,prediction:best[0]?.prediction??'',count:best.length,records:best.map(v=>v.record),captures:best.map(v=>v.capture)};
}
