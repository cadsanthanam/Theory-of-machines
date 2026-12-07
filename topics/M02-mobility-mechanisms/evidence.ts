// E1/E2: shared notebook transactions and codec, exact current-version re-solve.
import {canonicalJson,immutableJson} from '../../src/shared/scientific-run';
import {backupParts,csv,exact,validateRecord} from '../../src/shared/notebook-codec';
import type {NotebookPresentation,PlanarEvidenceDiagram,ReviewRecord} from '../../src/shared/notebook-codec';
import {mergeValidatedRecords} from '../../src/shared/review-notebook';
import {findCase} from './catalogue';
import {modelVersion,mobilityModel,snapshot} from './model';
import type {MobilityResult} from './model';
import {buildRun} from './run';
import type {MobilityRun} from './run';
import {activities,contentVersion,initialExplore} from './lesson';
import type {Field} from './lesson';
import {checkFields,checkStar,parseInteger} from './answers';
import type {Response} from './answers';
import {bodyLabel,jointLabel} from './artwork';
const title='Mobility and mechanisms',legacyVersion=1,version=2;
const baseKeys=['schemaVersion','topicId','modelVersion','contentVersion','appCommit','recordType'];
const requireThat=(condition:unknown,message:string)=>{if(!condition)throw Error(message);};
const same=(a:unknown,b:unknown)=>canonicalJson(a)===canonicalJson(b);
const commit=/^[a-f0-9]{40}$/;
function base(recordType:string,appCommit:string){requireThat(commit.test(appCommit),'Missing build identity.');return {schemaVersion:version,topicId:'M02',modelVersion,contentVersion,appCommit,recordType,formative:true};}
function validData(run:MobilityRun):MobilityResult{
 if(run.result.status!=='valid')throw Error('Only a valid static case can be recorded.');
 return run.result.data;
}
export async function revalidateRun(raw:unknown):Promise<MobilityRun>{
 const copy=immutableJson(raw);
 if(!exact(copy,['runId','input','result']))throw Error('Invalid saved scientific run.');
 const fresh=await buildRun(copy.input);
 requireThat(fresh.result.status==='valid'&&same(copy,fresh),'Saved run does not match its exact scientific input and result.');
 return fresh;
}
const safeCase=(id:string)=>initialExplore.includes(id);
export function resultCSV(run:MobilityRun):string{
 const v=validData(run),id=run.input.parametersSI.caseId;
 requireThat(safeCase(id),'Protected study cases cannot be exported in this candidate.');
 return csv([['case_id','n_count','physical_joints_count','j1_count','j2_count','free_coordinates_count','nominal_constraints_count','nominal_mobility_count','rank_count','instantaneous_dof_count','finite_local_dof_count','actual_dof_applicability','validity','reason'],
 [id,v.n,v.physicalJoints,v.j1,v.j2,v.freeCoordinates,v.Cnom,v.Mnom??'',v.rank??'',v.instantaneousDOF??'',v.finiteDOF??'',v.actualMobilityApplicability,'valid',v.actualMobilityApplicability==='not-established'?'Actual mobility not established by topology.':v.actualMobilityApplicability==='frame-only'?'No moving bodies.':'Exact named ideal geometry.']]);
}
function predictionField(caseId:string,f:Field,value:unknown):boolean{
 const c=findCase(caseId);if(!c)return false;
 if(f.kind==='integer')return parseInteger(value)!==undefined;
 if(f.kind==='reason')return typeof value==='string'&&f.options.some(o=>o.id===value);
 const ids=f.kind==='body'||f.kind==='bodies'?Array.from({length:c.n},(_,i)=>String(i)):c.joints.map(j=>j.id);
 if(f.kind==='bodies'||f.kind==='joints')return Array.isArray(value)&&value.length>0&&new Set(value).size===value.length&&value.every(x=>typeof x==='string'&&ids.includes(x));
 return typeof value==='string'&&ids.includes(value);
}
export function predictionFields(activityId:string,caseId:string):Field[]{
 const activity=activities.find(a=>a.id===activityId),observation=activity?.observations.find(o=>o.caseId===caseId);
 if(!activity||!observation)throw Error('Unknown investigation case.');
 if(activityId==='M02-A004'){
  if(observation.diagnostic)return [{key:'feasibility',label:'Can both required offsets be satisfied?',kind:'reason',reason:'incompatible-offsets',options:[{id:'can-assemble',text:'The requirements can be satisfied together.'},{id:'conflict',text:'The requirements cannot be satisfied together.'}]}];
  return [{key:'Mnom',label:'Predict signed nominal mobility',kind:'integer'},{key:'finiteMotion',label:'Can finite movement occur?',kind:'reason',reason:'finite-prediction',options:[{id:'yes',text:'Finite movement is possible.'},{id:'no',text:'No finite movement is possible.'}]}];
 }
 return observation.fields.filter(f=>f.kind!=='reason');
}
export function validPrediction(activityId:string,caseId:string,raw:unknown):boolean{
 try{const fields=predictionFields(activityId,caseId),v=immutableJson(raw);return exact(v,fields.map(f=>f.key))&&fields.every(f=>predictionField(caseId,f,v[f.key]));}catch{return false;}
}
export interface StarResponse {anchor:string;edges:string[]}
export function validStarPrediction(caseId:string,jointId:string,raw:unknown):boolean{
 // Prediction can be wrong; preserve a bounded selection from actual member pairs.
 const j=findCase(caseId)?.joints.find(x=>x.id===jointId&&x.type==='R');
 if(!j||!exact(raw,['anchor','edges'])||typeof raw.anchor!=='string'||!j.members.map(String).includes(raw.anchor)||!Array.isArray(raw.edges)||new Set(raw.edges).size!==raw.edges.length)return false;
 const all:string[]=[];for(const x of j.members)for(const y of j.members)if(x<y)all.push(x+':'+y);
 return raw.edges.every(e=>typeof e==='string'&&all.includes(e));
}
export type Capture={caseId:string;prediction:Response;observation:Response;run:MobilityRun;predictionStar?:StarResponse;observationStar?:StarResponse};
export type DiagnosticCapture={caseId:'M02-F15';prediction:Response;reason:'incompatible-offsets'};
export function validateCapture(activityId:string,capture:Capture):boolean{
 try{const o=activities.find(a=>a.id===activityId)?.observations.find(v=>v.caseId===capture.caseId);
 if(!o||o.diagnostic||capture.run.input.parametersSI.caseId!==capture.caseId||capture.run.result.status!=='valid'||!validPrediction(activityId,capture.caseId,capture.prediction)||!checkFields(capture.caseId,o.fields,capture.observation,capture.run.result.data))return false;
 if(activityId==='M02-A002'){
  const jp=capture.prediction.commonJoint,jo=capture.observation.commonJoint;
  return typeof jp==='string'&&typeof jo==='string'&&validStarPrediction(capture.caseId,jp,capture.predictionStar)&&!!capture.observationStar&&checkStar(capture.caseId,jo,capture.observationStar.anchor,capture.observationStar.edges);
 }
 return capture.predictionStar===undefined&&capture.observationStar===undefined;}catch{return false;}
}
async function checkedCapture(activityId:string,raw:unknown):Promise<Capture>{
 const keys=['caseId','prediction','observation','run',...(activityId==='M02-A002'?['predictionStar','observationStar']:[])];
 if(!exact(raw,keys)||typeof raw.caseId!=='string')throw Error('Invalid investigation observation.');
 const run=await revalidateRun(raw.run);
 const c=immutableJson({...raw,run}) as unknown as Capture;
 requireThat(validateCapture(activityId,c),'Observation does not meet the specified activity case and response.');
 return c;
}
function validDiagnostic(raw:unknown):raw is DiagnosticCapture{
 return exact(raw,['caseId','prediction','reason'])&&raw.caseId==='M02-F15'&&raw.reason==='incompatible-offsets'&&validPrediction('M02-A004','M02-F15',raw.prediction)&&mobilityModel.solve(snapshot('M02-F15')).status==='infeasible';
}
// Version 2 records are self-contained, formative only, and use shared atomic storage.
// Record id and UTC time identify an observation, never a scientific run or independent attempt.
export interface StudyText {prediction:string;observation:string;conclusion:string}
function checkedText(raw:unknown):StudyText{
 if(!exact(raw,['prediction','observation','conclusion'])||
  typeof raw.prediction!=='string'||typeof raw.observation!=='string'||typeof raw.conclusion!=='string'||
  [raw.prediction,raw.observation,raw.conclusion].some(s=>s.length>2000)||!raw.observation.trim()||!raw.conclusion.trim())throw Error('Enter an observation and physical explanation (each at most 2000 characters).');
 return immutableJson({prediction:raw.prediction.trim(),observation:raw.observation.trim(),conclusion:raw.conclusion.trim()});
}
function objective(activityId:string){const a=activities.find(x=>x.id===activityId);if(!a)throw Error('Unknown investigation.');return a.objective;}
async function persist(data:Record<string,unknown>,note:string):Promise<ReviewRecord>{
 const record=validateRecord({id:crypto.randomUUID(),topic:title,kind:'observation',created:new Date().toISOString(),note:note.trim()||'Mechanism observation',data:immutableJson(data)});
 await inspectNotebookRecord(record);
 await mergeValidatedRecords([record]);
 return record;
}
export async function saveExplore(run:MobilityRun,study:StudyText,appCommit:string):Promise<ReviewRecord>{
 requireThat(safeCase(run.input.parametersSI.caseId),'Protected study cases cannot be saved in this candidate.');
 const fresh=await revalidateRun(run),text=checkedText(study);
 return persist({...base('explore',appCommit),caseId:fresh.input.parametersSI.caseId,catalogue:findCase(fresh.input.parametersSI.caseId),study:text,run:fresh},text.observation);
}
export async function saveExploreDiagnostic(study:StudyText,reason:string,appCommit:string):Promise<ReviewRecord>{
 requireThat(reason==='incompatible-offsets'&&mobilityModel.solve(snapshot('M02-F15')).status==='infeasible','The specified guide diagnostic is required.');
 const text=checkedText(study);
 return persist({...base('explore-diagnostic',appCommit),caseId:'M02-F15',status:'infeasible',input:snapshot('M02-F15'),catalogue:findCase('M02-F15'),reason,study:text},text.observation);
}
export async function saveGuided(activityId:string,capture:Capture,note:string,appCommit:string):Promise<ReviewRecord>{
 const checked=await checkedCapture(activityId,capture);
 return persist({...base('guided',appCommit),activityId,objectiveId:objective(activityId),caseId:checked.caseId,catalogue:findCase(checked.caseId),capture:checked},note.trim()||'Investigation observation');
}
export async function saveDiagnostic(capture:DiagnosticCapture,appCommit:string):Promise<ReviewRecord>{
 requireThat(validDiagnostic(capture),'Invalid guide reasoning.');
 return persist({...base('diagnostic',appCommit),activityId:'M02-A004',objectiveId:'LO4',caseId:'M02-F15',status:'infeasible',input:snapshot('M02-F15'),catalogue:findCase('M02-F15'),capture},'Incompatible guide requirements');
}
export async function saveActivity(activityId:string,records:readonly ReviewRecord[],comparison:string,appCommit:string):Promise<ReviewRecord>{
 return persist({...base('activity',appCommit),activityId,objectiveId:objective(activityId),records:immutableJson(records),comparison},'Completed investigation (formative)');
}
export async function recordBackup(record:ReviewRecord):Promise<string>{
 await inspectNotebookRecord(record);
 const parts=backupParts([record]);if(parts.length!==1||!parts[0])throw Error('Observation backup is unavailable.');
 return parts[0];
}
function rowsFor(run:MobilityRun):[string,string][]{
 const d=validData(run),id=run.input.parametersSI.caseId,c=findCase(id)!;return [['Arrangement',c.name],['Assumptions','Ideal rigid planar links and ideal joint restrictions; smooth contacts are maintained, with no no-slip condition.'],['Units','Dimensionless counts; geometry in metres and radians'],['Physical connections',c.joints.map(j=>jointLabel(id,j.id)+': '+j.members.map(b=>bodyLabel(id,b)).join('–')).join('; ')||'No physical joints'],...(c.geometrySI?[['Exact SI geometry',canonicalJson(c.geometrySI)] as [string,string]]:[]),['Rigid links',String(d.n)],['Physical joint locations',String(d.physicalJoints)],['One-freedom pairs',String(d.j1)],['Maintained smooth contacts',String(d.j2)],['Nominal scalar constraints',String(d.Cnom)],['Signed nominal mobility',String(d.Mnom)],['Instantaneous freedom',d.instantaneousDOF===undefined?'Not established or not applicable':String(d.instantaneousDOF)],['Finite local freedom',d.finiteDOF===undefined?'Not established or not applicable':String(d.finiteDOF)],['Actual-mobility applicability',({'specific-exact-geometry':'Established for this exact named geometry','frame-only':'Frame only; not a moving mechanism','not-established':'Not established by counting','no-assembly':'No assembly','unsupported-assembly':'Not one grounded assembly'} as const)[d.actualMobilityApplicability]],['Scientific run identity',run.runId]];
}
function responseRows(activityId:string,c:Capture):[string,string][]{
 const fields=activities.find(a=>a.id===activityId)!.observations.find(x=>x.caseId===c.caseId)!.fields;
 const convert=(f:Field|undefined,v:string|string[])=>{const values=Array.isArray(v)?v:[v];return values.map(x=>f?.kind==='body'||f?.kind==='bodies'?bodyLabel(c.caseId,Number(x)):f?.kind==='joint'||f?.kind==='joints'?jointLabel(c.caseId,x):f?.kind==='reason'?f.options.find(o=>o.id===x)?.text??x:x).join(', ');};
 const result:[string,string][]=[];for(const f of predictionFields(activityId,c.caseId))result.push(['Prediction — '+f.label,convert(f,c.prediction[f.key]!)]);
 for(const f of fields)result.push(['Observation — '+f.label,convert(f,c.observation[f.key]!)]);
 if(c.predictionStar&&c.observationStar){const star=(v:StarResponse)=>bodyLabel(c.caseId,Number(v.anchor))+'; '+v.edges.map(e=>e.split(':').map(x=>bodyLabel(c.caseId,Number(x))).join('–')).join(', ');result.push(['Predicted equivalent connections',star(c.predictionStar)],['Observed equivalent connections',star(c.observationStar)]);}
 return result;
}
export async function inspectNotebookRecord(raw:ReviewRecord):Promise<NotebookPresentation>{
 const record=validateRecord(raw),d=record.data;
 if(record.topic!==title||record.kind!=='observation'||d===null||typeof d!=='object'||Array.isArray(d))throw Error('Unsupported mobility record.');
 const data=d as Record<string,unknown>;
 const historicalContent=['0.1.0-draft','0.1.0-editorial-draft','0.2.0-editorial-draft','0.3.0-editorial-draft','0.4.0-editorial-draft'];
 if(data.schemaVersion===legacyVersion&&data.topicId==='M02'&&(data.modelVersion==='0.1.0-draft'||data.modelVersion===modelVersion)&&typeof data.contentVersion==='string'&&historicalContent.includes(data.contentVersion)&&typeof data.appCommit==='string'&&commit.test(data.appCommit)&&typeof data.recordType==='string'&&['explore','guided','diagnostic','activity','explore-diagnostic'].includes(data.recordType)&&data.formative!==false&&data.correctQuestion===undefined){
  return {historical:true,summary:'Earlier M02 record — retained without assessment credit.',rows:[['Content version',data.contentVersion],['Model version',String(data.modelVersion)],['Original note',record.note]]};
 }
 requireThat((data.schemaVersion===version||data.schemaVersion===legacyVersion)&&data.topicId==='M02'&&data.modelVersion===modelVersion&&data.contentVersion===contentVersion&&typeof data.appCommit==='string'&&commit.test(data.appCommit),'Unsupported mobility evidence version.');
 if(data.schemaVersion===version)return inspectV2(record,data);
 if(data.recordType==='explore'){
  requireThat(exact(data,[...baseKeys,'run']),'Invalid observation envelope.');
  const run=await revalidateRun(data.run);requireThat(safeCase(run.input.parametersSI.caseId),'Protected study evidence cannot be imported.');
  return {historical:false,summary:'Mechanism observation',rows:rowsFor(run),csvText:resultCSV(run)};
 }
 if(data.recordType==='guided'){
  requireThat(exact(data,[...baseKeys,'activityId','capture'])&&typeof data.activityId==='string','Invalid guided evidence.');
  const activityId=String(data.activityId),capture=await checkedCapture(activityId,data.capture);
  const a=activities.find(x=>x.id===activityId)!;
  return {historical:false,summary:a.title,objective:a.title,rows:[...rowsFor(capture.run),...responseRows(activityId,capture)],csvText:resultCSV(capture.run)};
 }
 if(data.recordType==='diagnostic'){
  requireThat(exact(data,[...baseKeys,'activityId','capture'])&&data.activityId==='M02-A004'&&validDiagnostic(data.capture),'Invalid diagnostic acknowledgement.');
  return {historical:false,summary:'Guide requirements',rows:[['Prediction',data.capture&&typeof data.capture==='object'&&(data.capture as DiagnosticCapture).prediction.feasibility==='conflict'?'Requirements conflict':'Requirements can be satisfied'],['Observation','No assembly satisfies both specified offsets.']]};
 }
 if(data.recordType==='activity'){
  if(!exact(data,[...baseKeys,'activityId','captures','diagnostic','comparison'])||typeof data.activityId!=='string'||!Array.isArray(data.captures)||data.captures.length>3||typeof data.comparison!=='string')throw Error('Invalid investigation completion.');
  const activityId=data.activityId,a=activities.find(x=>x.id===activityId);if(!a)throw Error('Unknown investigation.');
  const captures=await Promise.all(data.captures.map(c=>checkedCapture(activityId,c)));
  requireThat(same(captures.map(c=>c.caseId).sort(),a.observations.filter(o=>!o.diagnostic).map(o=>o.caseId).sort()),'Missing or duplicate investigation cases.');
  requireThat(activityId==='M02-A004'?validDiagnostic(data.diagnostic):data.diagnostic===null,'Invalid diagnostic acknowledgement.');
  requireThat(activityId==='M02-A001'?data.comparison==='one-added':data.comparison==='','Invalid comparison conclusion.');
  return {historical:false,summary:a.title,objective:a.title,rows:[...captures.flatMap(c=>[...rowsFor(c.run),...responseRows(activityId,c)]),...(activityId==='M02-A004'?[['Guide arrangement B','Incompatible offsets; no assembly.'] as [string,string]]:[]),...(activityId==='M02-A001'?[['Comparison','The frame remains one body; a moving body and a pin were added.'] as [string,string]]:[])]};
 }
 throw Error('Unknown mobility evidence type.');
}

const v2Keys=[...baseKeys,'formative'];
function textRows(text:StudyText):[string,string][]{return [['Learner prediction',text.prediction||'Not recorded'],['Learner observation',text.observation],['Physical explanation',text.conclusion]];}
function provenance(record:ReviewRecord,data:Record<string,unknown>):[string,string][]{
 return [['Record type','Formative observation — no independent credit'],['Observation identity',record.id],['Captured (UTC)',record.created],['App build',String(data.appCommit)],['Model version',modelVersion],['Content version',contentVersion],['Evidence schema',String(version)],['Observation note',record.note]];
}
function mobilityDiagram(caseId:string,label?:string):PlanarEvidenceDiagram|undefined{
 const c=findCase(caseId);
 if(c?.geometrySI?.kind!=='triangle')return undefined;
 return {frame:'xy',unit:'m',label:label??c.name+' triangle geometry',origin:c.geometrySI.A_m,originLabel:'A',anchors:[c.geometrySI.B_m,c.geometrySI.C_m],anchorLabels:['B','C'],edges:[[0,1],[1,2],[2,0]]};
}
async function inspectV2(record:ReviewRecord,data:Record<string,unknown>):Promise<NotebookPresentation>{
 requireThat(data.formative===true,'Independent credit is not supported by this candidate.');
 const rows=provenance(record,data);
 const shape=(keys:string[])=>requireThat(exact(data,[...v2Keys,...keys]),'Invalid mobility evidence envelope.');
 if(data.recordType==='explore'){
  shape(['caseId','catalogue','study','run']);
  const run=await revalidateRun(data.run),id=run.input.parametersSI.caseId;
  requireThat(id===data.caseId&&safeCase(id)&&same(data.catalogue,findCase(id)),'Protected or mismatched arrangement.');
  const study=checkedText(data.study),diagram=mobilityDiagram(id);
  return {historical:false,summary:'Mechanism observation (formative)',rows:[...rows,...rowsFor(run),...textRows(study)],csvText:resultCSV(run),...(diagram?{diagrams:[diagram]}:{})};
 }
 if(data.recordType==='explore-diagnostic'||data.recordType==='diagnostic'){
  const guided=data.recordType==='diagnostic';
  shape(guided?['activityId','objectiveId','caseId','status','input','catalogue','capture']:['caseId','status','input','catalogue','reason','study']);
  const input=snapshot('M02-F15');
  requireThat(data.caseId==='M02-F15'&&data.status==='infeasible'&&same(data.input,input)&&same(data.catalogue,findCase('M02-F15'))&&mobilityModel.solve(input).status==='infeasible','Invalid diagnostic identity.');
  if(guided)requireThat(data.activityId==='M02-A004'&&data.objectiveId==='LO4'&&validDiagnostic(data.capture),'Invalid guided diagnostic acknowledgement.');
  else requireThat(data.reason==='incompatible-offsets','Invalid diagnostic explanation.');
  const prediction=guided?(data.capture as DiagnosticCapture).prediction.feasibility:undefined;
  return {historical:false,summary:'Guide requirements (diagnostic only)',...(guided?{objective:'Interpret exceptional constraints and configurations'}:{}),rows:[...rows,['Required offsets','0 m and 0.01 m; orientation 0 rad'],['Status','No assembly satisfies both specified offsets.'],...(guided?[['Prediction',prediction==='conflict'?'Requirements conflict':'Requirements can be satisfied'] as [string,string]]:textRows(checkedText(data.study))),['Conclusion','No valid scientific run or mobility credit.']]};
 }
 if(data.recordType==='guided'){
  shape(['activityId','objectiveId','caseId','catalogue','capture']);
  if(typeof data.activityId!=='string')throw Error('Unknown investigation.');
  const activityId=data.activityId,a=activities.find(x=>x.id===activityId);
  if(!a||data.objectiveId!==a.objective)throw Error('Invalid objective identity.');
  const capture=await checkedCapture(activityId,data.capture);
  requireThat(data.caseId===capture.caseId&&safeCase(capture.caseId)&&same(data.catalogue,findCase(capture.caseId)),'Invalid guided case identity.');
  const diagram=mobilityDiagram(capture.caseId,a.title);
  return {historical:false,summary:a.title+' (formative)',objective:a.title,rows:[...rows,['Objective identity',a.objective],...rowsFor(capture.run),...responseRows(activityId,capture)],csvText:resultCSV(capture.run),...(diagram?{diagrams:[diagram]}:{})};
 }
 if(data.recordType==='activity'){
  shape(['activityId','objectiveId','records','comparison']);
  if(typeof data.activityId!=='string'||!Array.isArray(data.records)||typeof data.comparison!=='string')throw Error('Invalid investigation completion.');
  const activityId=data.activityId,a=activities.find(x=>x.id===activityId);
  if(!a||data.objectiveId!==a.objective||data.records.length!==a.cases.length)throw Error('Missing investigation observations.');
  const seen=new Set<string>(),cases=new Set<string>(),output:[string,string][]=[...rows,['Objective identity',a.objective]],diagrams:PlanarEvidenceDiagram[]=[];
  for(const raw of data.records){
   const item=validateRecord(raw),d=item.data;
   if(d===null||typeof d!=='object'||Array.isArray(d))throw Error('Invalid captured observation.');
   const capture=d as Record<string,unknown>;
   requireThat(item.id!==record.id&&!seen.has(item.id)&&item.created<=record.created&&capture.schemaVersion===version&&capture.activityId===activityId&&capture.objectiveId===a.objective&&typeof capture.caseId==='string'&&!cases.has(capture.caseId)&&a.cases.includes(capture.caseId)&&capture.recordType===(capture.caseId==='M02-F15'?'diagnostic':'guided'),'Mismatched or duplicate captured observation.');
   seen.add(item.id);cases.add(String(capture.caseId));
   const display=await inspectNotebookRecord(item);output.push(...display.rows.map(([k,v])=>[k,v] as [string,string]));if(display.diagrams)diagrams.push(...display.diagrams.filter((x):x is PlanarEvidenceDiagram=>x.frame==='xy'));
  }
  requireThat(a.cases.every(c=>cases.has(c))&&(activityId==='M02-A001'?data.comparison==='one-added':data.comparison===''),'Missing required comparison or case.');
  if(activityId==='M02-A001')output.push(['Comparison','The frame remains one body; a moving body and a pin were added.']);
  return {historical:false,summary:a.title+' (formative investigation)',objective:a.title,rows:output,...(diagrams.length?{diagrams}:{})};
 }
 throw Error('Unknown mobility evidence type.');
}
