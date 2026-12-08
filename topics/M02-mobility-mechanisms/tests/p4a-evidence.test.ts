import {describe,expect,it} from 'vitest';
import {planarProjection} from '../../../src/shared/evidence-projection';
import {modelVersion,snapshot} from '../model';
import {findCase} from '../catalogue';
import {runCase} from '../run';
import {contentVersion} from '../lesson';
import {inspectNotebookRecord,resultCSV} from '../evidence';
import type {ReviewRecord} from '../../../src/shared/notebook-codec';

const commit='a'.repeat(40);
const base=(recordType:string)=>({schemaVersion:2,topicId:'M02',modelVersion,contentVersion,appCommit:commit,recordType,formative:true});
const rec=(data:unknown):ReviewRecord=>({id:'11111111-1111-4111-8111-111111111111',topic:'Mobility and mechanisms',kind:'observation',created:'2026-12-07T00:00:00.000Z',note:'Test note',data});

describe('M02 WP03 planar evidence, adversarial, and CSV checks',()=>{
 it('projects exact triangle geometry on metric cases, omits non-triangle/infeasible diagrams, and rejects tampered/protected records',async()=>{
  const runF05=await runCase('M02-F05');
  const dataF05={...base('explore'),caseId:'M02-F05',catalogue:findCase('M02-F05'),study:{prediction:'Triangle',observation:'Locked frame',conclusion:'Zero DOF truss triangle'},run:runF05};
  const viewF05=await inspectNotebookRecord(rec(dataF05));
  expect(viewF05.diagrams).toHaveLength(1);
  const diag=viewF05.diagrams![0]!;
  expect(diag.frame).toBe('xy');
  if(diag.frame==='xy'){
   expect(diag.originLabel).toBe('A');
   expect(diag.anchorLabels).toEqual(['B','C']);
   expect(diag.edges).toEqual([[0,1],[1,2],[2,0]]);
   expect(planarProjection(diag).anchors).toHaveLength(2);
   expect(planarProjection(diag).segments).toHaveLength(3);
  }
  expect(viewF05.csvText).toBe(resultCSV(runF05));

  const runF01=await runCase('M02-F01');
  const dataF01={...base('explore'),caseId:'M02-F01',catalogue:findCase('M02-F01'),study:{prediction:'1 DOF',observation:'Four-bar loop',conclusion:'Gruebler M=1'},run:runF01};
  expect((await inspectNotebookRecord(rec(dataF01))).diagrams).toBeUndefined();

  const dataF15={...base('explore-diagnostic'),caseId:'M02-F15',status:'infeasible',input:snapshot('M02-F15'),catalogue:findCase('M02-F15'),reason:'incompatible-offsets',study:{prediction:'Conflict',observation:'No assembly',conclusion:'Offset conflict'}};
  const viewF15=await inspectNotebookRecord(rec(dataF15));
  expect(viewF15.diagrams).toBeUndefined();
  expect(viewF15.summary).toContain('diagnostic only');

  const runF08=await runCase('M02-F08');
  expect(()=>resultCSV(runF08)).toThrow(/Protected/);
  await expect(inspectNotebookRecord(rec({schemaVersion:1,topicId:'M02',modelVersion:'0.1.0-draft',contentVersion:'0.4.0-editorial-draft',appCommit:commit,recordType:'explore'}))).rejects.toThrow();
  const compatible={schemaVersion:1,topicId:'M02',modelVersion,contentVersion:'0.4.0-editorial-draft',appCommit:commit,recordType:'explore',run:runF05};
  const hist=await inspectNotebookRecord(rec(compatible));
  expect(hist.historical).toBe(true);expect(hist.diagrams).toBeUndefined();expect(hist.correctQuestion).toBeUndefined();
  await expect(inspectNotebookRecord(rec({...compatible,run:{}}))).rejects.toThrow();
  await expect(inspectNotebookRecord(rec({...compatible,unexpected:true}))).rejects.toThrow();
  await expect(inspectNotebookRecord(rec({...dataF05,formative:false}))).rejects.toThrow();
  await expect(inspectNotebookRecord(rec({...dataF05,modelVersion:'9.9.9'}))).rejects.toThrow();
 });
});
