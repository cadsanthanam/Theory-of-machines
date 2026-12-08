import {canonicalJson,immutableJson} from '../../src/shared/scientific-run';
import {csv,exact,plain,validateRecord} from '../../src/shared/notebook-codec';
import type {NotebookPresentation,PlanarEvidenceDiagram,ReviewRecord} from '../../src/shared/notebook-codec';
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
function poseDiagram(c:Capture,label?:string):PlanarEvidenceDiagram|null{
 if(c.query.status!=='valid'&&c.query.status!=='event-limited')return null;
 const d=c.query.data,a=d.anchors,title=label??`${d.mode} special linkage pose`;
 if(d.mode==='W'&&a.O&&a.A&&a.B&&a.D&&a.P)return {frame:'xy',unit:'m',label:title,origin:a.O,originLabel:'O',anchors:[a.A,a.B,a.D,a.P],anchorLabels:['A','B','D','P'],edges:[[0,1],[1,2],[2,3]]};
 if(d.mode==='P'&&a.O&&a.C&&a.U&&a.V&&a.P&&a.Q)return {frame:'xy',unit:'m',label:title,origin:a.O,originLabel:'O',anchors:[a.C,a.U,a.V,a.P,a.Q],anchorLabels:['C','U','V','P','Q'],edges:[[0,2],[0,3],[1,4],[2,4],[4,3],[3,5],[5,2]]};
 if(d.mode==='T'&&a.O&&a.B&&a.C)return {frame:'xy',unit:'m',label:title,origin:a.O,originLabel:'O',anchors:[a.B,a.C],anchorLabels:['B','C'],edges:[[0,1],[1,2]]};
 if(d.mode==='S'&&a.rearLeft&&a.rearRight&&a.frontLeft&&a.frontRight)return {frame:'xy',unit:'m',label:title,origin:a.rearLeft,originLabel:'RL',anchors:[a.rearRight,a.frontLeft,a.frontRight,...(a.I?[a.I]:[])],anchorLabels:['RR','FL','FR',...(a.I?['I']:[])],edges:[[0,1],[0,2],[1,3]]};
 return null;
}
function present(c:Capture,summary:string,rows:[string,string][],objective:string):NotebookPresentation{
 const p=c.query;
 rows.push(['Model',c.run.input.modelId],['Run identity',c.run.runId],['Inputs (SI)',canonicalJson(c.run.input.parametersSI)],['Angle (rad)',String(c.cursorSI)],['Validity',p.status],['Diagnostic',p.diagnostics.map(d=>d.message).join('; ')],['Assumptions','Ideal rigid planar geometry; no physical load rating, collision or vehicle handling claim.']);
 if(p.status==='valid'||p.status==='event-limited')rows.push(...poseRows(p.data));
 const diagram=poseDiagram(c);
 return {historical:false,summary,objective,rows,csvText:runCSV(c.run,c.cursorSI,p.status==='valid'||p.status==='event-limited'),...(diagram?{diagrams:[diagram]}:{})};
}
export async function inspectNotebookRecord(record:ReviewRecord):Promise<NotebookPresentation>{
 record=validateRecord(record);const d=record.data;if(record.topic!==TOPIC||!plain(d)||d.topicId!=='M07')throw Error('Invalid M07 record.');
 if(d.schemaVersion!==1||typeof d.contentVersion!=='string'||!d.contentVersion.trim()||typeof d.modelVersion!=='string'||!d.modelVersion.trim()||typeof d.appCommit!=='string'||typeof d.buildId!=='string'||d.correctQuestion!==undefined)throw Error('Invalid evidence version metadata.');
 common(d.appCommit,d.buildId);
 const historicalContent=new Set(['0.1.0-old','0.1.0-draft','0.2.0-editorial-draft','0.3.0-editorial-draft',CONTENT_VERSION]);
 const historical=d.contentVersion!==CONTENT_VERSION||d.appCommit==='edbb9d10eb42bdf9088ac4d7bfe2877aab2150a5';
 if(!historicalContent.has(d.contentVersion)||d.modelVersion!==VERSION)throw Error('Unsupported historical M07 record version.');
 const retained:NotebookPresentation={historical:true,summary:'Historical M07 record — ungraded',rows:[]};
 if(record.kind==='observation'){
  if(!exact(d,[...keys,'activityId','investigationId','targetIndex','caseId','prediction','diagnosticOnly','equalComparison','scientific'])||typeof d.targetIndex!=='number'||!Number.isInteger(d.targetIndex)||typeof d.prediction!=='string'||typeof d.investigationId!=='string'||typeof d.equalComparison!=='boolean')throw Error('Invalid observation shape.');
  const c=await revalidateCapture(d.scientific),expected=observationData(String(d.activityId),d.targetIndex,d.prediction,c,d.equalComparison,d.appCommit,d.buildId,d.investigationId);
  if(expected.caseId!==d.caseId||expected.diagnosticOnly!==d.diagnosticOnly)throw Error('Incorrect observation case or applicability.');
  if(historical)return retained;
  const a=activities.find(a=>a.id===d.activityId)!;return present(c,expected.diagnosticOnly?'Diagnostic observation':a.title,[['Investigation identity',d.investigationId],['Prediction',d.prediction],['Observation',record.note],['Equal-angle comparison',d.equalComparison?'Yes':'No']],a.objective);
 }
 if(record.kind==='attempt'){
  if(!exact(d,[...keys,'problemId','variant','response','correct','formative','assisted','scientific'])||!Array.isArray(d.response)||d.response.some(x=>typeof x!=='string')||d.formative!==true||typeof d.assisted!=='boolean')throw Error('Invalid response record.');
  if(historical)throw Error('Historical M07 attempt requires its archived learning validator; retain original backup.');
  const c=await revalidateCapture(d.scientific),expected=attemptData(String(d.problemId),d.response as string[],c,d.appCommit,d.buildId,d.assisted);
  if(expected.correct!==d.correct||expected.variant!==d.variant)throw Error('The saved score does not match regrading.');
  const p=problems.find(p=>p.id===d.problemId)!;return present(c,expected.correct?'Correct formative response':'Formative response needs another try',[['Status','Practice only; no independent mastery credit']],p.objective);
 }
 if(record.kind==='note'){
  if(historical)throw Error('Historical M07 comparison requires its archived owner validator; retain original backup.');
  if(!exact(d,[...keys,'comparisonKind','sourceRecordIds','sources'])||(d.comparisonKind!=='watt-window'&&d.comparisonKind!=='watt-peaucellier')||!Array.isArray(d.sources)||d.sources.length!==2)throw Error('Invalid comparison record.');
  const checked=await comparisonData(d.comparisonKind,d.sources[0],d.sources[1],d.appCommit,d.buildId);
  if(!equal(checked.sourceRecordIds,d.sourceRecordIds))throw Error('Comparison source identity mismatch.');
  const first=await comparisonSource(checked.sources[0]),second=await comparisonSource(checked.sources[1]);
  const rows:[string,string][]=[['Observation A',first.record.id],['Observation B',second.record.id],['Learner explanation',record.note],['Assumptions','Base 1° sampled quantities, different projected spans; not continuous extrema.']];
  const table:(string|number)[][]=[['case','source observation ID','run ID','grid step (rad)','E (m)','S (m)','E/S']];
  for(const [label,source] of [['A',first],['B',second]] as const){
   const g=source.grid;
   rows.push([label+' run',source.capture.run.runId],[label+' inputs (SI)',canonicalJson(source.capture.run.input.parametersSI)],[label+' E (m)',String(g.E.valueSI)],[label+' S (m)',String(g.S.valueSI)],[label+' E/S',String(g.relativeError.valueSI)]);
   table.push([label,source.record.id,source.capture.run.runId,g.stepRad,g.E.valueSI??'',g.S.valueSI??'',g.relativeError.valueSI??'']);
  }
  const diagrams=[poseDiagram(first.capture,'Comparison pose A'),poseDiagram(second.capture,'Comparison pose B')].filter((x):x is PlanarEvidenceDiagram=>x!==null);
  return {historical:false,summary:'Saved path comparison',objective:d.comparisonKind==='watt-window'?'LO1':'LO2',rows,csvText:csv(table),...(diagrams.length?{diagrams}:{})};
 }
 throw Error('Unsupported M07 notebook record.');
}

/** Reconstruct only a contiguous, revalidated sequence of observations with
 * the same prediction. Never infer completion from a saved count. */
export async function restoreActivity(records:readonly ReviewRecord[],activityId:string,investigationId?:string){
 const activity=activities.find(a=>a.id===activityId);
 if(!activity)throw Error('Unknown investigation.');
 const candidates=records.filter(r=>r.topic===TOPIC&&r.kind==='observation'&&plain(r.data)&&r.data.activityId===activityId&&r.data.contentVersion===CONTENT_VERSION&&(investigationId===undefined||r.data.investigationId===investigationId)).sort((a,b)=>a.created.localeCompare(b.created)||a.id.localeCompare(b.id));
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

/** Versioned, self-contained comparison evidence. The two source observation
 * IDs and immutable records travel together, including in a partial backup.
 * IDs express provenance, not authentication of the learner or of a database. */
type ComparisonKind='watt-window'|'watt-peaucellier';
async function comparisonSource(raw:unknown){
 const record=validateRecord(raw);
 if(record.kind!=='observation'||!plain(record.data))throw Error('Comparison requires two saved observations.');
 const view=await inspectNotebookRecord(record);
 if(view.historical)throw Error('Historical observations are not current comparison evidence.');
 const capture=await revalidateCapture(record.data.scientific),run=capture.run;
 if(capture.query.status!=='valid'||run.result.status!=='valid'||!run.result.data.grids[0]||run.result.data.mode!=='W'&&run.result.data.mode!=='P')throw Error('Comparison requires regular sampled paths.');
 const grid=run.result.data.grids[0];
 if(grid.E.status!=='valid'||grid.S.status!=='valid'||grid.relativeError.status!=='valid')throw Error('Comparison metrics unavailable.');
 return {record,data:record.data,capture,grid};
}
export async function comparisonData(kind:ComparisonKind,firstRaw:unknown,secondRaw:unknown,appCommit:string,buildId:string){
 const first=await comparisonSource(firstRaw),second=await comparisonSource(secondRaw),a=first.data,b=second.data;
 if(first.record.id===second.record.id||a.activityId!=='M07-A001'||a.targetIndex!==0||a.caseId!=='W-F01')throw Error('Select the saved 10° Watt centre observation first.');
 if(kind==='watt-window'){
  if(b.activityId!=='M07-A001'||b.targetIndex!==3||b.caseId!=='A001@H20-centre'||a.investigationId!==b.investigationId||a.prediction!==b.prediction||first.capture.run.runId===second.capture.run.runId)throw Error('Compare 10° and 20° observations from the same Watt investigation.');
 }else if(kind==='watt-peaucellier'){
  if(b.activityId!=='M07-A002'||(b.targetIndex!==1&&b.targetIndex!==5)||b.caseId!=='P-F01')throw Error('Select the saved regular 100 mm Peaucellier centre observation.');
 }else throw Error('Unknown comparison kind.');
 return immutableJson({...common(appCommit,buildId),comparisonKind:kind,sourceRecordIds:[first.record.id,second.record.id],sources:[first.record,second.record]});
}
