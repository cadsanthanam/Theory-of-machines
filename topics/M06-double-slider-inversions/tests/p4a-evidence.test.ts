import {describe,expect,it} from 'vitest';
import {planarProjection} from '../../../src/shared/evidence-projection';
import {buildRun} from '../model';
import {makeCapture} from '../session';
import {activityCases,fieldsFor,gradeActivity} from '../learning';
import {captureCsv,evidenceBase,inspectNotebookRecord} from '../evidence';
import type {ReviewRecord} from '../../../src/shared/notebook-codec';

const commit='a'.repeat(40);
const rec=(data:unknown):ReviewRecord=>({id:'44444444-4444-4444-8444-444444444444',topic:'Double-slider inversions',kind:'observation',created:'2026-12-07T00:00:00.000Z',note:'M06 inversions check',data});

describe('M06 WP03 planar evidence across all three inversions',()=>{
 it('projects valid diagrams for trammel, Scotch yoke, and Oldham captures and rejects tampered/historical records',async()=>{
  const cases=activityCases['M06-A001'];
  const captures=await Promise.all(cases.map(async c=>makeCapture(await buildRun(c.input),c.theta)));
  const response=fieldsFor('M06-A001').map(f=>f.options?.[0]??'0');
  const correct=gradeActivity('M06-A001',response,captures).every(Boolean);
  const data={...evidenceBase(commit),activityId:'M06-A001',predictions:cases.map(()=> 'Same relative chain'),captures,response,correct};
  const view=await inspectNotebookRecord(rec(data));
  expect(view.diagrams).toHaveLength(cases.length);
  for(const d of view.diagrams!){
   expect(d.frame).toBe('xy');
   if(d.frame==='xy'){
    const proj=planarProjection(d);
    expect(proj.anchors.length).toBeGreaterThanOrEqual(2);
    expect(proj.segments.length).toBeGreaterThanOrEqual(1);
   }
  }
  expect(view.csvText).toContain('"Capture","Quantity","Unit"');
  expect(await captureCsv(captures[0]!)).toContain('"theta_rad"');

  const hist=await inspectNotebookRecord(rec({...data,contentVersion:'0.2.0-editorial-draft'}));
  expect(hist.historical).toBe(true);
  expect(hist.diagrams).toBeUndefined();
  expect(hist.correctQuestion).toBeUndefined();
  await expect(inspectNotebookRecord(rec({...data,contentVersion:'0.2.0-editorial-draft',correct:!correct}))).rejects.toThrow();
  await expect(inspectNotebookRecord(rec({...data,contentVersion:'0.2.0-editorial-draft',captures:[]}))).rejects.toThrow();
  await expect(inspectNotebookRecord(rec({...data,contentVersion:'0.2.0-editorial-draft',unexpected:true}))).rejects.toThrow();
  await expect(inspectNotebookRecord(rec({...data,correct:!correct}))).rejects.toThrow();
  await expect(inspectNotebookRecord(rec({...data,contentVersion:'0.0.1-old'}))).rejects.toThrow();
 });
});
