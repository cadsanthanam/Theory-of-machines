import {describe,it,expect} from 'vitest';
import {readFileSync,readdirSync} from 'node:fs';
import {buildRun,QuickReturnSession,defaults} from '../run';
import {snapshot,query,TAU} from '../model';
import {getCase} from '../cases';
import {activities,problems,blocks,figureUrls,contentVersion} from '../lesson';
import {metadata} from '../topic';
import {activitySteps,requiredCoordinates,activityFields,problemFields,checkActivity,checkProblem} from '../learning';
import type {Answers,AnswerField,Capture} from '../learning';
import {sampleCsv,scientificExport,parseRunExport,revalidateCapture,attemptData,observationData,inspectNotebookRecord,topicTitle} from '../evidence';
import {parseBackup,backupParts,mergeRecords} from '../../../src/shared/notebook-codec';
import type {ReviewRecord} from '../../../src/shared/notebook-codec';
const noHelp={hints:0,revealed:false,fixedCaseExposed:false};
const answer=(fields:readonly AnswerField[]):Answers=>Object.fromEntries(fields.map(f=>[f.key,String(f.expected)]));
async function capture(id:string,t=0):Promise<Capture>{const c=getCase(id),r=await buildRun(snapshot(c.mode,c.parameters)),q=query(c.mode,r,t);if(q.status!=='valid')throw Error(q.status);return {run:r,pose:q.data,cursorSI:t};}
const commit='a'.repeat(40),build='b'.repeat(64);
function record(kind:ReviewRecord['kind'],data:unknown):ReviewRecord{return {id:'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',created:'2026-12-05T00:00:00.000Z',topic:topicTitle,kind,note:'Independent test observation',data};}
describe('M05 candidate content inventory and reveal roles',()=>{
 it('exact stable source inventory and draft metadata',()=>{
  expect(metadata.status).toBe('draft');expect(metadata.sections).toHaveLength(6);expect(metadata.modelDependencies).toHaveLength(0);
  expect(problems.map(p=>p.id)).toEqual(Array.from({length:9},(_,i)=>'M05-P00'+(i+1)));expect(activities.map(a=>a.id)).toEqual(['M05-A001','M05-A002','M05-A003']);
  expect(Object.keys(figureUrls)).toHaveLength(25);expect(readdirSync(new URL('../assets/',import.meta.url)).filter(x=>x.endsWith('.svg')).sort()).toEqual(Object.keys(figureUrls).sort());
  for(const p of problems){expect(blocks[p.question]?.length).toBeGreaterThan(0);for(const id of [...p.hints,...p.solutions]){expect(id).not.toBe(p.question);expect(blocks[id]?.length).toBeGreaterThan(0);}for(const id of p.cases)if(id!=='F-T1')expect(getCase(id).id).toBe(id);}
  for(const a of activities){expect(blocks[a.question]?.length).toBeGreaterThan(0);expect(blocks[a.feedback]?.length).toBeGreaterThan(0);}
  for(const p of problems.filter(x=>x.kind==='assessment')){const q=JSON.stringify(blocks[p.question]);expect(q).not.toMatch(/csl-c5\.svg|whitworth-w5\.svg/);}
  for(const file of ['assessment-p007-first.svg','assessment-p007-second.svg']){const svg=readFileSync(new URL('../assets/'+file,import.meta.url),'utf8');expect(svg).not.toMatch(/<title[^>]*>[^<]*(Whitworth|slotted lever)|<desc[^>]*>[^<]*(Whitworth|slotted lever)/i);}
  expect(metadata.contentVersion).toBe(contentVersion);
 });
});
describe('M05 immutable admission and session',()=>{
 it('identity, cursor separation, pending rejection and exact undo',async()=>{
  const s=new QuickReturnSession();await s.start();const a=s.capture();expect(a.run.runId).toMatch(/^[0-9a-f]{64}$/);expect(Object.isFrozen(a.run.input.parametersSI)).toBe(true);
  s.seek(TAU);expect(s.capture().run.runId).toBe(a.run.runId);expect(s.capture().cursorSI).toBe(TAU);
  s.togglePlay();expect(()=>s.capture()).toThrow();s.pause();s.invalidate('Editing');expect(()=>s.capture()).toThrow();
  const p=s.commit('M05-WH',defaults('M05-WH'),0);expect(()=>s.capture()).toThrow();await p;expect(s.capture().run.runId).not.toBe(a.run.runId);
  await s.undo();expect(s.capture().run.runId).toBe(a.run.runId);expect(s.capture().cursorSI).toBe(TAU);s.stop();expect(()=>s.capture()).toThrow();
 });
 it('rapid requests admit only latest valid inputs',async()=>{const s=new QuickReturnSession();await s.start();const a=s.commit('M05-WH',defaults('M05-WH')),b=s.commit('M05-CSL',{...defaults('M05-CSL'),r:.15});await Promise.all([a,b]);expect(s.capture().run.input.parametersSI.r).toBe(.15);await s.commit('M05-CSL',{...defaults('M05-CSL'),d:.12});expect(s.getSnapshot().status).toBe('invalid');expect(()=>s.capture()).toThrow();s.stop();});
});
describe('M05 learning predicates and notebook interchange',()=>{
 for(const id of ['M05-P002','M05-P004','M05-P006','M05-P007','M05-P008'])it(id+' correct, incomplete, incorrect and assisted checks',()=>{
  const fields=problemFields(id),yes=answer(fields);expect(checkProblem(id,yes,{},noHelp).correct).toBe(true);expect(checkProblem(id,{}, {},noHelp).complete).toBe(false);
  const wrong={...yes,[fields[0]!.key]:'unacceptable'};expect(checkProblem(id,wrong,{},noHelp).correct).toBe(false);expect(checkProblem(id,yes,{}, {...noHelp,revealed:true}).independent).toBe(false);
 });
 it('P009 actual typed design acceptance and reject outside even if display rounds close',async()=>{
  const c=await capture('F-C5typed'),w=await capture('F-W5typed'),caps={csl:[c],wh:[w]},yes=answer(problemFields('M05-P009',caps));
  expect(checkProblem('M05-P009',yes,caps,noHelp)).toMatchObject({correct:true,independent:false});
  expect(checkProblem('M05-P009',yes,{csl:[await capture('F-P009outsideC')],wh:[w]},noHelp).correct).toBe(false);
  expect(checkProblem('M05-P009',yes,{wh:[w]},noHelp).complete).toBe(false);
  const data=attemptData('M05-P009',yes,caps,noHelp,commit,build),r=record('attempt',data);const restored=parseBackup(backupParts([r])[0]!)[0]!;
  expect((await inspectNotebookRecord(restored)).correctQuestion).toBeUndefined();
  await expect(inspectNotebookRecord(record('attempt',{...data,independent:true}))).rejects.toThrow();
  await expect(inspectNotebookRecord(record('attempt',{...data,correct:false}))).rejects.toThrow();
 });
 for(const a of activities)it(a.id+' requires every prediction and exact capture group, and regrades a restored record',async()=>{
  const caps:Record<string,Capture[]>={},predictions:Record<string,string>={};
  for(const step of activitySteps[a.id]!){
   const id=step.required??(step.mode==='M05-CSL'?'F-C2':'F-W2'),c=await capture(id);caps[step.key]=await Promise.all(requiredCoordinates(c,step.capture).map(t=>capture(id,t)));predictions[step.key]='Prediction entered before observing';
  }
  const answers=answer(activityFields(a.id,caps)),note='Compared actual travel and time intervals.';
  const grade=checkActivity(a.id,answers,caps,predictions,note,noHelp);expect(grade.correct).toBe(true);
  expect(checkActivity(a.id,answers,{},predictions,note,noHelp).complete).toBe(false);
  expect(checkActivity(a.id,answers,caps,{},note,noHelp).complete).toBe(false);
  const r=record('observation',observationData(a.id,answers,caps,predictions,note,noHelp,commit,build));
  expect((await inspectNotebookRecord(parseBackup(backupParts([r])[0]!)[0]!)).historical).toBe(false);
 });
 it('run JSON and full precision CSV reparse; tamper rejected',async()=>{
  const c=await capture('F-W1',TAU),raw=scientificExport(c,commit,build),r=await parseRunExport(JSON.stringify(raw));
  expect(r.run.runId).toBe(c.run.runId);expect(r.cursorSI).toBe(TAU);
  const csv=sampleCsv(c.run).trim().split('\r\n');expect(csv[0]).toContain('theta_rad');expect(Number(csv[1]!.split(',')[0])).toBe(0);expect(Number(csv.at(-1)!.split(',')[0])).toBe(TAU);
  await expect(revalidateCapture({...c,run:{...c.run,runId:'0'.repeat(64)}})).rejects.toThrow();
  await expect(revalidateCapture({...c,pose:{...c.pose,ramX:{...c.pose.ramX,valueSI:9}}})).rejects.toThrow();
  await expect(revalidateCapture({...c,pose:{...c.pose,slotAngle:{...c.pose.slotAngle,valueSI:c.pose.slotAngle.valueSI+TAU}}})).rejects.toThrow();
  await expect(parseRunExport(JSON.stringify({...raw,contentVersion:'unapproved'}))).rejects.toThrow();
 });
});

describe('P2-R fail-closed formative credit',()=>{
 for(const id of ['M05-P007','M05-P008'])it(id+' never claims independence regardless of assistance, new draft or import',async()=>{
  const yes=answer(problemFields(id));
  for(const help of [noHelp,{...noHelp,hints:1},{...noHelp,revealed:true},{...noHelp,fixedCaseExposed:true}]){
   expect(checkProblem(id,yes,{},help)).toMatchObject({complete:true,correct:true,independent:false});
   const data=attemptData(id,yes,{},help,commit,build);
   const restored=parseBackup(backupParts([record('attempt',data)])[0]!)[0]!;
   expect((await inspectNotebookRecord(restored)).correctQuestion).toBeUndefined();
   await expect(inspectNotebookRecord(record('attempt',{...data,independent:true}))).rejects.toThrow();
   await expect(inspectNotebookRecord(record('attempt',{...data,correct:false}))).rejects.toThrow();
  }
 });
 it('rejects fabricated pose and cycle at the learning boundary',async()=>{
  const c=await capture('F-C5typed'),w=await capture('F-W5typed'),caps={csl:[c],wh:[w]},yes=answer(problemFields('M05-P009',caps));
  expect(checkProblem('M05-P009',yes,{...caps,csl:[{...c,pose:{...c.pose,ramX:{...c.pose.ramX,valueSI:9}}}]},noHelp).correct).toBe(false);
  expect(checkProblem('M05-P009',{...yes,extra:'1'},caps,noHelp).complete).toBe(false);
 });
 it('requires A002 endpoint coordinates, event angles, elapsed times and period; A003 actual dimension and Q',()=>{
  expect(activityFields('M05-A002',{}).map(x=>x.key)).toEqual(expect.arrayContaining(['base-min','base-max','base-thetaMin','base-thetaMax','base-tMin','base-tMax','base-period']));
  expect(activityFields('M05-A003',{}).map(x=>x.key)).toEqual(expect.arrayContaining(['csl-dimension','csl-ratio','wh-dimension','wh-ratio']));
 });
});

describe('P2-R record conflicts and stale capture checks',()=>{
 it('atomic backup conflict leaves original immutable record and denies legacy independence',async()=>{
  const id='M05-P008',yes=answer(problemFields(id)),data=attemptData(id,yes,{},noHelp,commit,build),r=record('attempt',data);
  const original=JSON.stringify(r),conflict=record('attempt',{...data,correct:false});
  expect(mergeRecords([r],[r]).added).toBe(0);expect(()=>mergeRecords([r],[conflict])).toThrow();expect(JSON.stringify(r)).toBe(original);
  const {buildId,...legacy}=data;expect(buildId).toBe(build);
  await expect(inspectNotebookRecord(record('attempt',{...legacy,schemaVersion:1,independent:true}))).rejects.toThrow();
  const invalid=record('attempt',{...data,buildId:'bad'});await expect(inspectNotebookRecord(invalid)).rejects.toThrow();
 });
 it('P009 rejects altered fixed dimension, forged result, and outside both-mode cases',async()=>{
  const c=await capture('F-C5typed'),w=await capture('F-W5typed'),caps={csl:[c],wh:[w]},yes=answer(problemFields('M05-P009',caps));
  const altered=await buildRun(snapshot('M05-CSL',{...c.run.input.parametersSI,L:.151})),q=query('M05-CSL',altered,0);
  if(q.status!=='valid')throw Error(q.status);
  expect(checkProblem('M05-P009',yes,{...caps,csl:[{run:altered,pose:q.data,cursorSI:0}]},noHelp).correct).toBe(false);
  expect(checkProblem('M05-P009',yes,{...caps,wh:[await capture('F-P009outsideW')]},noHelp).correct).toBe(false);
  await expect(revalidateCapture({...w,run:{...w.run,result:{...w.run.result,diagnostics:[{code:'fake',message:'fake',fields:[]}]}}})).rejects.toThrow();
 });
 it('does not admit invalid or obsolete runs after rapid preset and cursor changes',async()=>{
  const s=new QuickReturnSession();await s.start();
  const a=s.commit('M05-WH',defaults('M05-WH')),b=s.commit('M05-CSL',{...defaults('M05-CSL'),r:.3});
  await Promise.all([a,b]);expect(s.getSnapshot().status).toBe('invalid');expect(()=>s.capture()).toThrow();
  await s.commit('M05-WH',defaults('M05-WH'),TAU);const valid=s.capture();
  s.togglePlay();s.tick(Number.MAX_VALUE);s.pause();expect(Number.isFinite(s.capture().cursorSI)).toBe(true);expect(s.capture().run.runId).toBe(valid.run.runId);s.stop();
 });
});
