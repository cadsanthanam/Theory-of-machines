import {describe,expect,it} from 'vitest';
import {planarProjection} from '../../../src/shared/evidence-projection';
import {query,snapshot} from '../model';
import {buildRun,defaults} from '../run';
import {attemptData,freeObservationData,inspectNotebookRecord,sampleCsv,scientificExport,parseRunExport,topicTitle} from '../evidence';
import {problemFields} from '../learning';
import type {ReviewRecord} from '../../../src/shared/notebook-codec';

const commit='a'.repeat(40),buildId='b'.repeat(64);
const rec=(data:unknown):ReviewRecord=>({id:'33333333-3333-4333-8333-333333333333',topic:topicTitle,kind:'observation',created:'2026-12-07T00:00:00.000Z',note:'M05 pose',data});

describe('M05 WP03 planar evidence and export checks',()=>{
 it('projects CSL planar pose diagram, checks CSV/JSON export fidelity, and rejects tampered or version-mismatched records',async()=>{
  const run=await buildRun(snapshot('M05-CSL',defaults('M05-CSL')));
  const q=query('M05-CSL',run,Math.PI/3);
  expect(q.status).toBe('valid');
  if(q.status!=='valid')throw Error('Expected valid pose');
  const capture={run,cursorSI:Math.PI/3,pose:q.data};
  const data=freeObservationData(capture,commit,buildId);
  const view=await inspectNotebookRecord(rec(data));
  expect(view.diagrams).toHaveLength(1);
  const diag=view.diagrams![0]!;
  expect(diag.frame).toBe('xy');
  if(diag.frame==='xy'){
   expect(diag.originLabel).toBe('O');
   expect(diag.anchorLabels).toEqual(['C','B','P','R']);
   const proj=planarProjection(diag);
   expect(proj.anchors).toHaveLength(4);
   expect(proj.segments).toHaveLength(4);
  }
  expect(view.csvText).toBe(sampleCsv(run));
  const exported=scientificExport(capture,commit,buildId);
  const parsed=await parseRunExport(JSON.stringify(exported));
  expect(parsed.run.runId).toBe(run.runId);

  const tampered=JSON.parse(JSON.stringify(data));
  tampered.scientific.pose.P[0]+=0.1;
  const {buildId:_,...legacyData}=data;void _;
  const hist=await inspectNotebookRecord(rec({...legacyData,schemaVersion:1}));
  expect(hist.historical).toBe(true);
  expect(hist.diagrams).toBeUndefined();
  expect(hist.correctQuestion).toBeUndefined();
  await expect(inspectNotebookRecord(rec({...legacyData,schemaVersion:1,scientific:{}}))).rejects.toThrow();
  await expect(inspectNotebookRecord(rec({...legacyData,schemaVersion:1,scientific:tampered.scientific}))).rejects.toThrow();
  await expect(inspectNotebookRecord(rec(tampered))).rejects.toThrow();
  await expect(inspectNotebookRecord(rec({...data,contentVersion:'0.0.0-old'}))).rejects.toThrow();
  const id='M05-P008',answers=Object.fromEntries(problemFields(id).map(f=>[f.key,String(f.expected)]));
  const saved=attemptData(id,answers,{},{hints:0,revealed:false,fixedCaseExposed:false},commit,buildId);
  const historical={...saved,schemaVersion:1};
  const attempt=(payload:unknown):ReviewRecord=>({...rec(payload),kind:'attempt'});
  const oldView=await inspectNotebookRecord(attempt(historical));
  expect(oldView.historical).toBe(true);expect(oldView.correctQuestion).toBeUndefined();
  await expect(inspectNotebookRecord(attempt({...historical,correct:!saved.correct}))).rejects.toThrow();
 });
});
