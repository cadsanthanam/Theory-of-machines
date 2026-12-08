import {describe,expect,it} from 'vitest';
import {planarProjection} from '../../../src/shared/evidence-projection';
import {buildDyadRun,dyadSnapshot} from '../model';
import {presets} from '../presets';
import {addChord,beginConstruction,drawCircle,intersectLines,measureConstruction,setMidpoint,setPerpendicular} from '../construction';
import {captureConstruction,CONTENT_VERSION,diagnoseCase,inspectNotebookRecord,staticCsv,TOPIC_TITLE} from '../evidence';
import type {ReviewRecord} from '../../../src/shared/notebook-codec';

const commit='a'.repeat(40);
const rec=(kind:'observation'|'attempt',data:unknown):ReviewRecord=>({id:'66666666-6666-4666-8666-666666666666',topic:TOPIC_TITLE,kind,created:'2026-12-07T00:00:00.000Z',note:'M08 static test',data});

describe('M08 WP03 planar evidence, rejected-diagnostic CSV, and historical checks',()=>{
 it('projects static circle exploration diagram, refuses fabricated distances for collinear cases, and preserves historical drafts',async()=>{
  const g=presets['V004']!;
  const run=await buildDyadRun(dyadSnapshot(g.parametersSI,g.modelId));
  expect(run.result.status).toBe('valid');
  let c=beginConstruction(g.parametersSI);
  c=addChord(c,g.parametersSI,0,1);c=setMidpoint(c,g.parametersSI,0);c=setPerpendicular(c,g.parametersSI,0);
  c=addChord(c,g.parametersSI,1,2);c=setMidpoint(c,g.parametersSI,1);c=setPerpendicular(c,g.parametersSI,1);
  c=intersectLines(c,g.parametersSI);c=drawCircle(c,g.parametersSI,0);
  const cap=captureConstruction(run,c,measureConstruction(c,g.parametersSI));
  const base={schemaVersion:2,topicId:'M08',modelVersion:run.input.modelVersion,contentVersion:CONTENT_VERSION,appCommit:commit,assistance:{hints:0,revealed:false}};
  const obsView=await inspectNotebookRecord(rec('observation',{...base,observationKind:'explore',capture:cap,explanation:'Unique center at intersection.'}));
  expect(obsView.diagrams).toHaveLength(1);
  const diag=obsView.diagrams![0]!;
  expect(diag.frame).toBe('xy');
  if(diag.frame==='xy'){
   expect(diag.originLabel).toBe('Pivot');
   expect(planarProjection(diag).anchors).toHaveLength(3);
  }
  const collinear=await diagnoseCase('V006');
  expect(collinear.status).toBe('infeasible');
  const csvOut=staticCsv([],[collinear]);
  expect(csvOut).toContain('"infeasible"');

  const hist=await inspectNotebookRecord(rec('observation',{...base,contentVersion:'0.3-draft',observationKind:'explore',capture:cap,explanation:'Historical check.'}));
  expect(hist.historical).toBe(true);
  expect(hist.diagrams).toBeUndefined();
  await expect(inspectNotebookRecord(rec('observation',{...base,contentVersion:'0.3-draft',observationKind:'explore',capture:{...cap,runId:'0'.repeat(64)},explanation:'Historical tampering.'}))).rejects.toThrow();
  await expect(inspectNotebookRecord(rec('observation',{...base,observationKind:'explore',capture:{...cap,runId:'0'.repeat(64)},explanation:'Tampered.'}))).rejects.toThrow();
 });
});
