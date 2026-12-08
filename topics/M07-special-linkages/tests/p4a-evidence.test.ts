import {describe,expect,it} from 'vitest';
import {planarProjection} from '../../../src/shared/evidence-projection';
import {createSpecialRun,query,snapshot} from '../model';
import {activities} from '../lesson';
import {comparisonData,inspectNotebookRecord,observationData,runCSV} from '../evidence';
import type {ReviewRecord} from '../../../src/shared/notebook-codec';

const commit='a'.repeat(40),buildId='b'.repeat(64);
const invId='55555555-5555-4555-8555-555555555555';
const mkRec=(id:string,kind:'observation'|'note',data:unknown):ReviewRecord=>({id,topic:'Special linkages',kind,created:'2026-12-07T00:00:00.000Z',note:'M07 test record',data});

describe('M07 WP03 planar evidence, historical retention, and comparison checks',()=>{
 it('projects Watt observation & comparison diagrams, retains historical records ungraded, and respects includeSamples flag',async()=>{
  const a001=activities.find(a=>a.id==='M07-A001')!;
  const t0=a001.targets[0]!,t3=a001.targets[3]!;
  const [r0,r3]=await Promise.all([createSpecialRun(snapshot(t0.case.parameters)),createSpecialRun(snapshot(t3.case.parameters))]);
  const c0={run:r0,cursorSI:t0.case.q,query:query(r0,t0.case.q)};
  const c3={run:r3,cursorSI:t3.case.q,query:query(r3,t3.case.q)};
  const o0=mkRec('55555555-5555-4555-8555-000000000001','observation',observationData('M07-A001',0,'Symmetry window prediction',c0,t0.equalComparison,commit,buildId,invId));
  const o3=mkRec('55555555-5555-4555-8555-000000000002','observation',observationData('M07-A001',3,'Symmetry window prediction',c3,t3.equalComparison,commit,buildId,invId));
  const v0=await inspectNotebookRecord(o0);
  expect(v0.diagrams).toHaveLength(1);
  const d0=v0.diagrams![0]!;
  expect(d0.frame).toBe('xy');
  if(d0.frame==='xy')expect(planarProjection(d0).anchors.length).toBeGreaterThanOrEqual(3);

  const comp=mkRec('55555555-5555-4555-8555-000000000003','note',await comparisonData('watt-window',o0,o3,commit,buildId));
  const vComp=await inspectNotebookRecord(comp);
  expect(vComp.diagrams).toHaveLength(2);
  vComp.diagrams!.forEach(d=>{if(d.frame==='xy')expect(planarProjection(d).anchors.length).toBeGreaterThanOrEqual(3);});
  expect(vComp.csvText).toContain('grid step (rad)');
  expect(runCSV(r0,0,false).trim().split('\n').length).toBeLessThan(runCSV(r0,0,true).trim().split('\n').length);

  const hist=await inspectNotebookRecord({...o0,data:{...(o0.data as object),contentVersion:'0.1.0-old'}});
  expect(hist.historical).toBe(true);
  expect(hist.diagrams).toBeUndefined();
  await expect(inspectNotebookRecord({...o0,data:{...(o0.data as object),contentVersion:'0.1.0-old',scientific:{}}})).rejects.toThrow();
  await expect(inspectNotebookRecord({...o0,data:{...(o0.data as object),contentVersion:'0.1.0-old',unexpected:true}})).rejects.toThrow();
 });
});
