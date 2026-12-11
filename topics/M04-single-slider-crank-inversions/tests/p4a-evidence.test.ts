import {describe,expect,it} from 'vitest';
import {planarProjection} from '../../../src/shared/evidence-projection';
import {home,radians} from '../model';
import {PositionSession} from '../session';
import {activityCases,activityFields} from '../tasks';
import {guidedData,poseData,inspectNotebookRecord,gridCsv} from '../evidence';
import {metadata} from '../topic';
import type {ReviewRecord} from '../../../src/shared/notebook-codec';

const commit='a'.repeat(40);
const rec=(note:string,data:unknown):ReviewRecord=>({id:'22222222-2222-4222-8222-222222222222',topic:metadata.title,kind:'observation',created:'2026-12-07T00:00:00.000Z',note,data});

describe('M04 WP03 planar evidence and adversarial checks',()=>{
 it('replays the original producer without granting credit or accepting incomplete current records',async()=>{
  const appCommit='fd1ad16c239f844d8ed28b8890dd32fbe32a012a';
  const data={appCommit,schemaVersion:1,evidenceVersion:'m04-formative-v1',topicId:'M04',modelVersion:'0.1.0',contentVersion:'0.1.0-editorial-draft',
   assumptionsId:'ideal-rigid-bilateral-rrrp-v1',independence:'unverified-formative-only',problemId:'M04-P001',
   responses:['L1','R12','R23','R34','P41','1'],assistance:{hint:false,solution:false,caseOpened:false},correct:true};
  const attempt=(value:unknown)=>({...rec('Formative response: Correct',value),kind:'attempt' as const});
  const original=JSON.stringify(data);
  const view=await inspectNotebookRecord(attempt(data));
  expect(view.historical).toBe(true);expect(view.correctQuestion).toBeUndefined();expect(view.objective).toBeUndefined();
  expect(JSON.stringify(data)).toBe(original);
  for(const invalid of [{...data,appCommit:commit},{...data,correct:false},{...data,responses:['L1']},
   {...data,objectiveId:'LO1'},{...data,contentVersion:'0.1.0-draft'},{...data,correctQuestion:1}]){
   await expect(inspectNotebookRecord(attempt(invalid))).rejects.toThrow();
  }
 });
 it('projects valid paused pose diagram, skips infeasible diagnostic poses without fabrication, and rejects tampered/historical records',async()=>{
  const s=new PositionSession();
  expect(await s.load(home(),radians(60))).toBe(true);
  const o=s.record();
  expect(o?.status).toBe('valid');
  const data=poseData(o!,commit);
  const shown=await inspectNotebookRecord(rec('Paused position',data));
  expect(shown.diagrams).toHaveLength(1);
  const diag=shown.diagrams![0]!;
  expect(diag.frame).toBe('xy');
  if(diag.frame==='xy'){
   expect(diag.originLabel).toBe('O');
   expect(diag.anchorLabels).toEqual(['A','B']);
   const proj=planarProjection(diag);
   expect(proj.anchors).toHaveLength(2);
   expect(proj.segments).toHaveLength(2);
  }
  expect(shown.csvText).toBe(gridCsv(s.run!));

  // M04-A004 includes an infeasible 90 deg diagnostic case whose diagram must not be fabricated
  const a004Cases=activityCases['M04-A004']!;
  const obsList=[] as NonNullable<ReturnType<PositionSession['record']>>[];
  for(const c of a004Cases){
   expect(await s.load(c.parameters,c)).toBe(true);
   obsList.push(s.record(c)!);
  }
  const answers=activityFields['M04-A004']!.map(f=>String(f.expected));
  const guided=guidedData('M04-A004',['Predicted root merge'],obsList,answers,commit,{hint:false,solution:false,caseOpened:true});
  const guidedView=await inspectNotebookRecord(rec('Formative investigation: Correct',guided));
  expect(guidedView.diagrams).toHaveLength(obsList.filter(x=>x.status==='valid').length);
  expect(guidedView.diagrams!.length).toBeLessThan(a004Cases.length);
  const historicalGuided={...guided,contentVersion:'0.1.0-draft'};
  expect((await inspectNotebookRecord(rec('Formative investigation: Correct',historicalGuided))).historical).toBe(true);
  await expect(inspectNotebookRecord(rec('Formative investigation: Correct',{...historicalGuided,correct:false}))).rejects.toThrow();
  await expect(inspectNotebookRecord(rec('Formative investigation: Try again',historicalGuided))).rejects.toThrow();

  const hist=await inspectNotebookRecord(rec('Paused position',{...data,contentVersion:'0.1.0-draft'}));
  expect(hist.historical).toBe(true);
  expect(hist.diagrams).toBeUndefined();
  expect(hist.correctQuestion).toBeUndefined();
  await expect(inspectNotebookRecord(rec('Paused position',{...data,contentVersion:'0.1.0-draft',observation:{}}))).rejects.toThrow();
  await expect(inspectNotebookRecord(rec('Paused position',{...data,contentVersion:'0.1.0-draft',unexpected:true}))).rejects.toThrow();
  await expect(inspectNotebookRecord(rec('Paused position',{...data,schemaVersion:2}))).rejects.toThrow(/historical/i);
  await expect(inspectNotebookRecord(rec('Paused position',{...data,appCommit:'bad'}))).rejects.toThrow();
 }, 20000);
});
