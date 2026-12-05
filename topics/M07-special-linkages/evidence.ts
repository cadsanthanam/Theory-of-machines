import {canonicalJson,createRun,immutableJson} from '../../src/shared/scientific-run';
import {csv,exact,plain} from '../../src/shared/notebook-codec';
import type {NotebookPresentation,ReviewRecord} from '../../src/shared/notebook-codec';
import {query,sampleRun,solve,validateSnapshot,VERSION} from './model';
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
 const input=validateSnapshot(raw.run.input),run=await createRun(input,validateSnapshot,solve),result=query(run,raw.cursorSI);
 if(raw.run.runId!==run.runId||!equal(raw.run.input,run.input)||!matches(run.result,raw.run.result)||!matches(result,raw.query))throw Error('The saved results do not match the re-solved case.');
 if(run.result.status!=='valid'&&run.result.status!=='event-limited')throw Error('No admitted run in saved capture.');
 return immutableJson({run,cursorSI:raw.cursorSI,query:result});
}
const common=(appCommit:string,buildId:string)=>{if(!/^[a-f0-9]{40}$/.test(appCommit)||!buildId.trim()||buildId.length>200)throw Error('The application build identity is not available.');return {schemaVersion:1,topicId:'M07',modelVersion:VERSION,contentVersion:CONTENT_VERSION,appCommit,buildId};};
const keys=['schemaVersion','topicId','modelVersion','contentVersion','appCommit','buildId'];
export function observationData(activityId:string,index:number,prediction:string,capture:Capture,equalComparison:boolean,appCommit:string,buildId:string){
 const activity=activities.find(a=>a.id===activityId),target=activity?.targets[index];
 if(!target||!prediction.trim()||prediction.length>2000||!targetMatches(target,capture,equalComparison))throw Error('The paused observation does not match the requested task.');
 return immutableJson({...common(appCommit,buildId),activityId,targetIndex:index,caseId:target.caseId,prediction,diagnosticOnly:target.diagnosticOnly,equalComparison,scientific:capture});
}
export function attemptData(problemId:string,values:string[],capture:Capture,appCommit:string,buildId:string,assisted:boolean){
 const p=problems.find(x=>x.id===problemId);if(!p||p.kind==='worked'||capture.query.status!=='valid')throw Error('No supported response case.');
 const result=grade(p,values,capture.run,capture.cursorSI);if(result.kind!=='correct'&&result.kind!=='incorrect')throw Error(result.message);
 return immutableJson({...common(appCommit,buildId),problemId,variant:p.variant,response:values,correct:result.kind==='correct',formative:true,assisted,scientific:capture});
}
function poseRows(p:Pose):[string,string][]{
 return [...Object.entries(p.quantities).map(([key,n]):[string,string]=>[key+' ('+n.unitSI+')',n.status==='valid'?String(n.valueSI):n.reason]),...Object.entries(p.anchors).map(([key,a]):[string,string]=>[key+' (m)',a.join(', ')])];
}
export function runCSV(run:SpecialRun,cursorSI:number):string{
 const rows:(string|number)[][]=[['row','q (rad)','query status','quantity','unit SI','value SI','quantity status','reason']];
 for(const [label,q,p] of [['capture',cursorSI,query(run,cursorSI)] as const,...sampleRun(run).map(r=>['sample',r.q,r.result] as const)]){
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
 return {historical:false,summary,objective,rows,csvText:runCSV(c.run,c.cursorSI)};
}
export async function inspectNotebookRecord(record:ReviewRecord):Promise<NotebookPresentation>{
 const d=record.data;if(record.topic!==TOPIC||!plain(d)||d.topicId!=='M07')throw Error('Invalid M07 record.');
 if(d.contentVersion!==CONTENT_VERSION||d.modelVersion!==VERSION)throw Error('Unsupported historical M07 runtime version; retain the original backup ungraded.');
 if(d.schemaVersion!==1||typeof d.appCommit!=='string'||typeof d.buildId!=='string')throw Error('Invalid evidence identity.');common(d.appCommit,d.buildId);
 if(record.kind==='observation'){
  if(!exact(d,[...keys,'activityId','targetIndex','caseId','prediction','diagnosticOnly','equalComparison','scientific'])||typeof d.targetIndex!=='number'||!Number.isInteger(d.targetIndex)||typeof d.prediction!=='string'||typeof d.equalComparison!=='boolean')throw Error('Invalid observation shape.');
  const c=await revalidateCapture(d.scientific),expected=observationData(String(d.activityId),d.targetIndex,d.prediction,c,d.equalComparison,d.appCommit,d.buildId);
  if(expected.caseId!==d.caseId||expected.diagnosticOnly!==d.diagnosticOnly)throw Error('Incorrect observation case or applicability.');
  const a=activities.find(a=>a.id===d.activityId)!;return present(c,expected.diagnosticOnly?'Diagnostic observation':a.title,[['Prediction',d.prediction],['Observation',record.note]],a.objective);
 }
 if(record.kind==='attempt'){
  if(!exact(d,[...keys,'problemId','variant','response','correct','formative','assisted','scientific'])||!Array.isArray(d.response)||d.response.some(x=>typeof x!=='string')||d.formative!==true||typeof d.assisted!=='boolean')throw Error('Invalid response record.');
  const c=await revalidateCapture(d.scientific),expected=attemptData(String(d.problemId),d.response as string[],c,d.appCommit,d.buildId,d.assisted);
  if(expected.correct!==d.correct||expected.variant!==d.variant)throw Error('The saved score does not match regrading.');
  const p=problems.find(p=>p.id===d.problemId)!;return present(c,expected.correct?'Correct formative response':'Formative response needs another try',[['Status','Practice only; no independent mastery credit']],p.objective);
 }
 throw Error('This candidate does not yet support personal-note evidence.');
}
