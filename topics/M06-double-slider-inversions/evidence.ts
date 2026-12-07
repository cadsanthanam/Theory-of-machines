// Current M06 capture validation and regrading. No new storage system or imported score authority.
import {canonicalJson,immutableJson} from '../../src/shared/scientific-run';
import {csv,exact,plain,validateRecord,IMPORT_CAP,utf8Size} from '../../src/shared/notebook-codec';
import type {NotebookPresentation,PlanarEvidenceDiagram,ReviewRecord} from '../../src/shared/notebook-codec';
import {buildRun,validateSnapshot,modelVersion,contentVersion,schemaVersion,validCoordinate,sampleRun,isModelId,rowNames,names} from './model';
import type {Capture} from './session';
import {makeCapture} from './session';
import {activities,activityCases,matchesCase,problems,fieldsFor,gradeActivity,gradeProblem} from './learning';
import type {ActivityId,ProblemId} from './learning';
const title='Double-slider inversions',assumptions='ideal-rigid-constant-rate-inversions';
const same=(a:unknown,b:unknown)=>canonicalJson(a)===canonicalJson(b);
const assert=(v:unknown,msg:string)=>{if(!v)throw Error(msg);};
// Full output shape required, with dimension-specific numerical tolerances only.
function close(a:unknown,b:unknown,path:string[]=[]):boolean{
  if(typeof a==='number'){
    if(typeof b!=='number'||!Number.isFinite(b))return false;
    const key=path.join('.');
    if(/(?:^|\.)(?:thetaRad|schemaVersion|intervals|includeMin|includeMax|orbitTurns)$/.test(key)||key.startsWith('intervals.')||key.startsWith('grid.'))return a===b;
    const atol=/^rows\.2\.|acceleration|Acceleration/.test(key)?1e-10:/^rows\.1\.|velocity|Velocity|Speed|period|Period|halfTime/.test(key)?1e-11:1e-12;
    return Math.abs(a-b)<=atol+1e-8*Math.abs(a);
  }
  if(Array.isArray(a))return Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>close(v,b[i],[...path,String(i)]));
  if(plain(a))return exact(b,Object.keys(a))&&Object.keys(a).every(k=>close(a[k],b[k],[...path,k]));
  return a===b;
}
export async function revalidateCapture(raw:unknown):Promise<Capture>{
  const v=immutableJson(raw);
  if(!exact(v,['topicId','schemaVersion','modelVersion','contentVersion','assumptionsId','run','cursorSI','query'])||v.topicId!=='M06'||v.schemaVersion!==schemaVersion||v.modelVersion!==modelVersion||v.contentVersion!==contentVersion||v.assumptionsId!==assumptions||!validCoordinate(v.cursorSI)||!exact(v.run,['runId','input','result']))throw Error('Unsupported or malformed mechanism observation.');
  const input=validateSnapshot(v.run.input),run=await buildRun(input),current=makeCapture(run,v.cursorSI);
  assert(same(run.input,v.run.input)&&run.runId===v.run.runId,'Saved run identity does not match the settings.');
  assert(run.result.status==='valid'&&exact(v.run.result,['status','data','diagnostics'])&&v.run.result.status==='valid'&&same(run.result.diagnostics,v.run.result.diagnostics)&&close(run.result.data,v.run.result.data),'Saved run outputs differ from the re-solved run.');
  assert(plain(v.query)&&v.query.thetaRad===v.cursorSI&&close(current.query,v.query),'Saved query differs from the re-solved pose.');
  return current;
}
export async function captureCsv(raw:Capture):Promise<string>{
  const c=await revalidateCapture(raw),id=c.run.input.modelId;
  if(!isModelId(id))throw Error('Unknown model.');
  const names=rowNames[id],rows:(string|number)[][]=[['theta_rad','status','reason',...names.flatMap(n=>[n+'_m',n+'_velocity_m_s',n+'_acceleration_m_s2']), 'body_angle_rad','body_rate_rad_s',...(id==='m06-oldham'?['orbit_phase_rad','orbit_phase_status','orbit_phase_reason','orbit_rate_rad_s','orbit_rate_status','orbit_rate_reason']:[])]];
  for(const q of sampleRun(c.run)){
    const row:(string|number)[]=[q.thetaRad,'valid','',...names.flatMap((_,i)=>[q.rows[0][i]!,q.rows[1][i]!,q.rows[2][i]!]),q.bodyAngle_rad,q.bodyRate_rad_s];
    if(id==='m06-oldham'){for(const k of ['orbitPhase_rad','orbitRate_rad_s'] as const){const f=q.quantityValidity[k];row.push(q[k]??'',f?.status??'valid',f?.reason??'');}}
    rows.push(row);
  }
  return csv(rows);
}
// Standalone run backup is distinct from the shared notebook backup. It never grants credit.
export async function exportRunBackup(raw:Capture,appCommit:string,savedAt:string):Promise<string>{
  const scientific=await revalidateCapture(raw);
  const envelope={...evidenceBase(appCommit),savedAt,scientific};
  await validateRunBackup(envelope);
  return canonicalJson(envelope);
}
async function validateRunBackup(raw:unknown):Promise<Capture>{
  if(!exact(raw,[...base,'savedAt','scientific'])||raw.topicId!=='M06'||raw.schemaVersion!==schemaVersion||raw.modelVersion!==modelVersion||raw.contentVersion!==contentVersion||typeof raw.appCommit!=='string'||!/^[0-9a-f]{40}$/.test(raw.appCommit)||typeof raw.savedAt!=='string')throw Error('Unsupported run backup.');
  // Reuse the bounded shared record validator for depth, size, keys and UTC timestamp. Nothing is stored.
  validateRecord({id:'00000000-0000-4000-8000-000000000000',topic:title,kind:'observation',created:raw.savedAt,note:'Run backup validation',data:raw});
  return revalidateCapture(raw.scientific);
}
export async function importRunBackup(text:string):Promise<Capture>{
  if(utf8Size(text)>IMPORT_CAP)throw Error('Import exceeds 5 MiB.');
  return validateRunBackup(JSON.parse(text));
}
export function captureTable(c:Capture):readonly (readonly (string|number)[])[]{
  const id=c.run.input.modelId;if(!isModelId(id)||c.run.result.status!=='valid')throw Error('Invalid capture.');
  const rows:(string|number)[][]=[['Quantity','Unit','Value','Validity','Reason'],['Phase','rad',c.cursorSI,'valid','']];
  const units=['m','m/s','m/s²'];
  rowNames[id].forEach((name,i)=>c.query.rows.forEach((r,k)=>rows.push([name+' '+['position','velocity','acceleration'][k],units[k]!,r[i]!,'valid',''])));
  const add=(name:string,unit:string,value:string|number|null,validity?:{status:string;reason:string})=>rows.push([name,unit,value??'',validity?.status??'valid',validity?.reason??'']);
  add('Body angle','rad',c.query.bodyAngle_rad);add('Body rate','rad/s',c.query.bodyRate_rad_s);
  if(id==='m06-yoke'){add('Yoke angle','rad',c.query.yokeAngle_rad!);add('Yoke rate','rad/s',c.query.yokeRate_rad_s!);}
  if(id==='m06-oldham'){
    add('Orbit phase','rad',c.query.orbitPhase_rad!,c.query.quantityValidity.orbitPhase_rad);add('Orbit rate','rad/s',c.query.orbitRate_rad_s!,c.query.quantityValidity.orbitRate_rad_s);
    c.query.flangeDiscRates_rad_s!.forEach((v,i)=>add(['Input','Output','Disc'][i]!+' rate','rad/s',v));
    c.query.flangeDiscAngles_rad!.forEach((v,i)=>add(['Input','Output','Disc'][i]!+' angle','rad',v));
    for(const [label,vec,unit] of [['A',c.query.A_m!,'m'],['B',c.query.B_m!,'m'],['M',c.query.M_m!,'m'],['u',c.query.u!,'1'],['v',c.query.v!,'1']] as const)vec.forEach((v,i)=>add(label+' '+['x','y'][i],unit,v));
  }
  const metricUnits:Record<string,string>={L:'m',width:'m',height:'m',stroke:'m',amplitude:'m',maxSpeed:'m/s',maxAcceleration:'m/s²',offset:'m',radius:'m',diameter:'m',maxSlotSpeed:'m/s',centreSpeed:'m/s',ratio:'1',period:'s',halfTime:'s',orbitPeriod:'s',orbitTurns:'1',locus:'classification'};
  Object.entries(c.run.result.data.metrics).forEach(([key,value])=>add(key,metricUnits[key]??'1',value,c.run.result.status==='valid'?c.run.result.data.quantityValidity[key]:undefined));
  return rows;
}
const base=['schemaVersion','topicId','modelVersion','contentVersion','appCommit'];
export const evidenceBase=(appCommit:string)=>({schemaVersion,topicId:'M06',modelVersion,contentVersion,appCommit});
function responses(id:ProblemId|ActivityId,raw:unknown):string[]{const f=fieldsFor(id);if(!Array.isArray(raw)||raw.length!==f.length||raw.some(v=>typeof v!=='string'||v.length>200||!v.trim()))throw Error('Invalid saved response.');return raw as string[];}
function problemId(v:unknown):ProblemId{const p=problems.find(x=>x.id===v);if(!p||p.kind==='worked')throw Error('Unknown practice or assessment problem.');return p.id;}
function activityId(v:unknown):ActivityId{const a=activities.find(x=>x.id===v);if(!a)throw Error('Unknown activity.');return a.id;}
function doubleSliderDiagram(c:Capture,label:string):PlanarEvidenceDiagram|null{
  if(c.run.result.status!=='valid')return null;
  const id=c.run.input.modelId,q=c.query,x=q.rows[0];
  if(id==='m06-trammel')return {frame:'xy',unit:'m',label,origin:[0,0],originLabel:'O',anchors:[[x[0]!,x[1]!],[x[2]!,x[3]!],[x[4]!,x[5]!]],anchorLabels:['A','B','P'],edges:[[1,2]]};
  if(id==='m06-yoke')return {frame:'xy',unit:'m',label,origin:[0,0],originLabel:'O',anchors:[[x[0]!,x[1]!],[x[0]!,0]],anchorLabels:['Q','X'],edges:[[0,1],[1,2]]};
  if(id==='m06-oldham')return {frame:'xy',unit:'m',label,origin:q.A_m!,originLabel:'A',anchors:[q.B_m!,q.M_m!,[x[0]!,x[1]!]],anchorLabels:['B','M','C'],edges:[[0,1],[2,3]]};
  return null;
}
// Supported records can be re-solved without a UI. No earlier M06 runtime schema exists.
// Assistance notes are append-only in the notebook; imported history cannot prove independent mastery.
export async function inspectNotebookRecord(raw:ReviewRecord):Promise<NotebookPresentation>{
  const record=validateRecord(raw),d=record.data;
  if(record.topic!==title||!plain(d)||d.topicId!=='M06'||d.modelVersion!==modelVersion||d.schemaVersion!==schemaVersion||typeof d.appCommit!=='string'||!/^[0-9a-f]{40}$/.test(d.appCommit)||d.correctQuestion!==undefined)throw Error('Unsupported mechanism record version.');
  const historicalContent=new Set(['0.1.0-draft','0.1.0-editorial-draft','0.2.0-editorial-draft','0.3.0-editorial-draft']);
  const validHistoricalShape=(record.kind==='note'&&typeof d.problemId==='string')||(record.kind==='attempt'&&typeof d.problemId==='string'&&Array.isArray(d.response))||(record.kind==='observation'&&typeof d.activityId==='string'&&Array.isArray(d.captures));
  if(typeof d.contentVersion==='string'&&historicalContent.has(d.contentVersion)&&validHistoricalShape){
    return {historical:true,summary:'Earlier M06 record — retained without assessment credit.',rows:[['Model',String(d.modelVersion)],['Content',d.contentVersion],['Original note',record.note]]};
  }
  if(d.contentVersion!==contentVersion)throw Error('Unsupported mechanism record version.');
  if(record.kind==='note'){
    if(!exact(d,[...base,'problemId','assisted'])||d.assisted!==true)throw Error('Unsupported mechanism note.');
    problemId(d.problemId);return {historical:false,summary:'Guided practice assistance recorded',rows:[]};
  }
  if(record.kind==='attempt'){
    if(!exact(d,[...base,'problemId','response','assisted','correct'])||typeof d.assisted!=='boolean'||typeof d.correct!=='boolean')throw Error('Invalid attempt.');
    const id=problemId(d.problemId),values=responses(id,d.response),grade=await gradeProblem(id,values),ok=grade.every(Boolean);
    assert(ok===d.correct,'Saved assessment score differs from regrading.');
    return {historical:false,summary:ok?'Correct response (self-study)':'Response needs another try',objective:problems.find(x=>x.id===id)!.objective,rows:fieldsFor(id).map((f,i)=>[f.label,values[i]!])};
  }
  if(!exact(d,[...base,'activityId','predictions','captures','response','correct'])||!Array.isArray(d.captures)||d.captures.length>6||!Array.isArray(d.predictions)||d.predictions.length!==d.captures.length||d.predictions.some(v=>typeof v!=='string'||!v.trim()||v.length>2000)||typeof d.correct!=='boolean')throw Error('Invalid observation record.');
  const id=activityId(d.activityId),captures=await Promise.all(d.captures.map(revalidateCapture)),values=responses(id,d.response);
  assert(captures.length===activityCases[id].length&&captures.every((c,i)=>matchesCase(c,activityCases[id][i]!)),'Saved captures do not match the required activity cases.');
  const ok=gradeActivity(id,values,captures).every(Boolean);
  assert(ok===d.correct,'Saved activity result differs from regrading.');
  const rows:[string,string][]=[['Observation',record.note],...d.predictions.map((prediction,i):[string,string]=>['Prediction '+(i+1),String(prediction)]),...fieldsFor(id).map((f,i):[string,string]=>[f.label,values[i]!])];
  for(const c of captures){const model=c.run.input.modelId;if(!isModelId(model))throw Error('Unknown model.');rows.push(['Mechanism',names[model]],['Run identity',c.run.runId],['Angle (rad)',String(c.cursorSI)],['Inputs (SI)',canonicalJson(c.run.input.parametersSI)],['Assumptions','Ideal rigid mechanisms; prescribed constant rate; no loads or wear.']);}
  // Do not present imported correctQuestion credit: assistance history cannot be established by one record.
  const table:(string|number)[][]=[['Capture','Quantity','Unit','Value','Validity','Reason']];
  captures.forEach((c,i)=>captureTable(c).slice(1).forEach(r=>{table.push([i+1,...r]);rows.push([`Capture ${i+1}: ${r[0]} (${r[1]})`,r[3]==='valid'?String(r[2]):String(r[4])]);}));
  const diagrams=captures.map((c,i)=>{const m=c.run.input.modelId;return doubleSliderDiagram(c,`Observation ${i+1}${isModelId(m)?` (${names[m]})`:''}`);}).filter((x):x is PlanarEvidenceDiagram=>x!==null);
  return {historical:false,summary:ok?'Observation checked':'Review the observations',objective:activities.find(x=>x.id===id)!.objective,rows,csvText:csv(table),...(diagrams.length?{diagrams}:{})};
}
