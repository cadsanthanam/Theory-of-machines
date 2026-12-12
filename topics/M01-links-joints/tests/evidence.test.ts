import {it,expect} from 'vitest';
import {inspectNotebookRecord,revalidateJointEvidence,checkAnswer} from '../evidence';
import {captureJointEvidence} from '../run';
import {home,makeCase} from '../model';
import {questions} from '../lesson';
import type {ReviewRecord} from '../../../src/shared/notebook-codec';
const base={schemaVersion:3,topicId:'M01',modelVersion:'0.1.0',contentVersion:'0.2.0',appCommit:'a'.repeat(40)};
const record=(kind:ReviewRecord['kind'],note:string,data:unknown):ReviewRecord=>({
 id:'00000000-0000-4000-8000-000000000001',topic:'Links, joints and constrained motion',created:'2026-12-03T12:00:00.000Z',kind,note,data
});
it('re-solves scientific captures and rejects altered run identity, cursor and calculated quantities',async()=>{
 const c=await captureJointEvidence(makeCase('H',{gRad:4*Math.PI/3}));
 expect(await revalidateJointEvidence(c)).toEqual(c);
 await expect(revalidateJointEvidence({...c,run:{...c.run,runId:'0'.repeat(64)}})).rejects.toThrow();
 await expect(revalidateJointEvidence({...c,cursorSI:100})).rejects.toThrow();
 await expect(revalidateJointEvidence({...c,query:{...c.query,data:{...c.query.data,pM:[0,0,.009]}}})).rejects.toThrow();
 // Cross-engine final-bit differences are accepted; exact replay is computed again.
 const perturbed={...c,query:{...c.query,data:{...c.query.data,pM:[0,0,.008+1e-14]}}};
 expect(await revalidateJointEvidence(perturbed)).toEqual(c);
});
it('regrades conceptual and model-dependent answers using the live answer rules',async()=>{
 const scientific=await captureJointEvidence(makeCase('H',{gRad:4*Math.PI/3}));
 const data={...base,problemId:'M01-P015',question:7,response:['8','1','5'],correct:true,scientific};
 const result=await inspectNotebookRecord(record('attempt','Question 7: Correct',data));
 expect(result.correctQuestion).toBe(7);expect(result.diagrams).toHaveLength(1);
 expect(result.csvText).toContain('0.008');expect(checkAnswer(questions[6]!,data.response)).toBe(true);
 await expect(inspectNotebookRecord(record('attempt','Question 7: Correct',{...data,response:['9','1','5']}))).rejects.toThrow(/regrading/);
 await expect(inspectNotebookRecord(record('attempt','Question 7: Correct',{...data,scientific:await captureJointEvidence(home('H'))}))).rejects.toThrow(/case/);
 const conceptual=await inspectNotebookRecord(record('attempt','Question 1: Correct',{...base,problemId:'M01-P009',question:1,response:['3'],correct:true}));
 expect(conceptual.correctQuestion).toBe(1);expect(conceptual.diagrams).toBeUndefined();
});
it('requires three independent comparison captures and rejects visit-only or duplicate joint evidence',async()=>{
 const comparisons=await Promise.all([makeCase('R',{gRad:Math.PI/4}),makeCase('P',{sM:.01}),makeCase('C',{gRad:Math.PI/4,sM:.01})].map(captureJointEvidence));
 const data={...base,activityId:'M01-A002',activity:'Independent motions',prediction:'Cylindrical',comparisons};
 const result=await inspectNotebookRecord(record('observation','Independent travel and rotation.',data));
 expect(result.diagrams).toHaveLength(3);expect(result.csvText).toContain('Cylindrical');
 await expect(inspectNotebookRecord(record('observation','note',{...data,comparisons:[comparisons[0],comparisons[0],comparisons[2]]}))).rejects.toThrow();
 await expect(inspectNotebookRecord(record('observation','note',{...base,activityId:'M01-A002',activity:'Independent motions',prediction:'Cylindrical',comparedJoints:['R','P','C']}))).rejects.toThrow();
});
it('requires the actual screw observation case and preserves recognized historical records ungraded',async()=>{
 const scientific=await captureJointEvidence(makeCase('H',{gRad:3*Math.PI/4}));
 expect((await inspectNotebookRecord(record('observation','observed', {...base,activityId:'M01-A004',activity:'Turn a screw',prediction:'+4.5 mm',scientific}))).diagrams).toHaveLength(1);
 await expect(inspectNotebookRecord(record('observation','note',{...base,activityId:'M01-A004',activity:'Turn a screw',prediction:'+4.5 mm',scientific:await captureJointEvidence(home('H'))}))).rejects.toThrow();
 const old=await inspectNotebookRecord(record('attempt','Question 1: Correct',{modelVersion:'0.1.0',contentVersion:'0.1.0',question:1,response:['3'],correct:true}));
 expect(old.historical).toBe(true);expect(old.correctQuestion).toBeUndefined();
 const previous={modelVersion:'0.1.0',contentVersion:'0.1.0'};
 await expect(inspectNotebookRecord(record('attempt','Question 1: Correct',{...previous,question:1,response:['4'],correct:true}))).rejects.toThrow();
 await expect(inspectNotebookRecord(record('attempt','Question 1: Try again',{...previous,question:1,response:['3'],correct:true}))).rejects.toThrow();
 const scientificV1={...scientific,contentVersion:previous.contentVersion};
 const v1={...previous,schemaVersion:1,topicId:'M01',appCommit:base.appCommit};
 expect((await inspectNotebookRecord(record('observation','My prediction',{...v1,activity:'Turn a screw',prediction:'+4.5 mm',scientific:scientificV1}))).historical).toBe(true);
 await expect(inspectNotebookRecord(record('attempt','Question 7: Correct',{...v1,question:7,response:['8','1','5'],correct:true,scientific:scientificV1}))).rejects.toThrow();
 await expect(inspectNotebookRecord(record('observation','My prediction',{...v1,activity:'Turn a screw',prediction:'+4.5 mm',scientific}))).rejects.toThrow();
 await expect(inspectNotebookRecord(record('observation','My comparison',{...v1,activity:'Independent motions',prediction:'Cylindrical',scientific:scientificV1,comparedJoints:['R']}))).rejects.toThrow();
 const oldNote=await inspectNotebookRecord(record('note','historical text',{section:'concepts',contentVersion:'0.1.0'}));expect(oldNote.historical).toBe(true);
 await expect(inspectNotebookRecord(record('note','unsupported',{...base,schemaVersion:99,section:'concepts'}))).rejects.toThrow();
});
