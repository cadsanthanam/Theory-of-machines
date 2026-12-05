import {describe,it,expect} from 'vitest';
import {runCase} from '../run';
import {revalidateRun,resultCSV,validPrediction,validateCapture,inspectNotebookRecord} from '../evidence';
import {decodeCase,encodeCase} from '../share';
import {cases} from '../catalogue';
describe('M02 evidence and links',()=>{
 for(const c of cases)it(c.id+' canonical share round trip',()=>expect(decodeCase(encodeCase(c.id))).toBe(c.id));
 it('rejects invalid or oversized links',()=>{for(const x of ['', 'a=', 'a'.repeat(2049),'not-a-case'])expect(()=>decodeCase(x)).toThrow();});
 it('valid exact run round trip; invalid, protected and altered records blocked',async()=>{
  const run=await runCase('M02-F07');expect(await revalidateRun(run)).toEqual(run);expect(resultCSV(run)).toContain(',-1,2,1,1,');
  await expect(revalidateRun({...run,runId:'x'})).rejects.toThrow();
  await expect(revalidateRun(await runCase('M02-F15'))).rejects.toThrow();
  expect(()=>resultCSV(awaitNever())).toThrow();
  const protectedRun=await runCase('M02-F09');expect(()=>resultCSV(protectedRun)).toThrow();
 });
 it('guided prediction and observation are separate; wrong prediction not penalized',async()=>{
  const run=await runCase('M02-F01');
  const prediction={ground:'0',movingSelection:['1','2'],physicalJointSelection:['J1'],n:'2',physicalJoints:'1'};
  const observation={ground:'0',movingSelection:['1','2','3'],physicalJointSelection:['J1','J2','J3','J4'],n:'4',physicalJoints:'4'};
  expect(validPrediction('M02-A001','M02-F01',prediction)).toBe(true);
  expect(validateCapture('M02-A001',{caseId:'M02-F01',prediction,observation,run})).toBe(true);
  expect(validateCapture('M02-A001',{caseId:'M02-F01',prediction,observation:{...observation,n:'2'},run})).toBe(false);
 });
 it('re-solve imported record and reject unsupported versions or changed result',async()=>{
  const run=await runCase('M02-F01');
  const record={id:'12345678-1234-4234-8234-123456789abc',topic:'Mobility and mechanisms',kind:'observation' as const,created:'2026-12-05T00:00:00.000Z',note:'Observation',data:{schemaVersion:1,topicId:'M02',modelVersion:'0.2.0-draft',contentVersion:'0.5.0-editorial-draft',appCommit:'a'.repeat(40),recordType:'explore',run}};
  expect((await inspectNotebookRecord(record)).historical).toBe(false);
  await expect(inspectNotebookRecord({...record,data:{...record.data,modelVersion:'0.1.0-draft'}})).rejects.toThrow();
  await expect(inspectNotebookRecord({...record,data:{...record.data,run:{...run,runId:'x'}}})).rejects.toThrow();
 });
});
function awaitNever():never{throw Error('No run');}
