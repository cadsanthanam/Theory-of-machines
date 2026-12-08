import {describe,expect,it} from 'vitest';
import {planarProjection} from '../../../src/shared/evidence-projection';
import {createFourBarRun,fourBarModel,fourBarSnapshot} from '../model';
import {contentVersion} from '../lesson';
import {inspectNotebookRecord,observationRecord,verifiedExport} from '../evidence';
import type {ReviewRecord} from '../../../src/shared/notebook-codec';

const id='11111111-1111-4111-8111-111111111111';
const rec=(data:unknown):ReviewRecord=>({id,topic:'Four-bar chain and inversions',kind:'observation',created:'2026-12-07T00:00:00.000Z',note:'M03 planar check',data});

describe('M03 WP03 planar evidence and export checks',()=>{
 it('projects valid four-bar planar diagram, preserves CSV/JSON run identity, and rejects tampered/malformed records',async()=>{
  const run=await createFourBarRun(fourBarSnapshot({lengthsSI:[0.14,0.05,0.12,0.10],groundIndex:1,inputIndex:2,branch:1,couplerU:0,couplerV:0}));
  const q=fourBarModel.query(run,Math.PI/3);
  expect(q.status==='valid'||q.status==='event-limited').toBe(true);
  if(q.status!=='valid'&&q.status!=='event-limited')throw Error('Expected valid query');
  const obs={observationId:id,run,cursorRad:Math.PI/3,query:q};
  const view=await inspectNotebookRecord(rec(observationRecord(obs)));
  expect(view.historical).toBe(false);
  expect(view.diagrams).toHaveLength(1);
  const diag=view.diagrams![0]!;
  expect(diag.frame).toBe('xy');
  if(diag.frame==='xy'){
   const proj=planarProjection(diag);
   expect(proj.anchors.length).toBeGreaterThanOrEqual(3);
   expect(proj.segments.length).toBeGreaterThanOrEqual(3);
  }
  const exp=await verifiedExport(obs,{commit:'a'.repeat(40),release:'b'.repeat(64)});
  expect(JSON.parse(exp.json).observation.run.runId).toBe(run.runId);
  expect(exp.csv).toContain('signedMu_rad');

  const tampered=JSON.parse(JSON.stringify(obs));
  tampered.query.data.A[0]+=0.05;
  await expect(inspectNotebookRecord(rec({topicId:'M03',modelId:'M03-planar-four-bar-exact',modelVersion:'1.2.0-draft',contentVersion:'0.8.0-draft',schemaVersion:1,assumptionsId:'ideal-planar-rigid-four-pin-v1',kind:'observation',observation:{observationId:id,run,cursorRad:Math.PI/3,query:q}}))).rejects.toThrow();
  const compatible={...observationRecord(obs),contentVersion:'0.8.0-draft'};
  const hist=await inspectNotebookRecord(rec(compatible));expect(hist.historical).toBe(true);expect(hist.diagrams).toBeUndefined();expect(hist.correctQuestion).toBeUndefined();
  await expect(inspectNotebookRecord(rec({...compatible,observation:tampered}))).rejects.toThrow();
  await expect(inspectNotebookRecord(rec(observationRecord(tampered)))).rejects.toThrow();
  await expect(inspectNotebookRecord(rec({contentVersion,bad:true}))).rejects.toThrow();
 });
});
