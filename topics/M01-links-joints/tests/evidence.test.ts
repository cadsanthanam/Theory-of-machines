import {readFileSync} from 'node:fs';
import {it,expect} from 'vitest';
import {inspectNotebookRecord,revalidateJointEvidence,checkAnswer} from '../evidence';
import {captureJointEvidence} from '../run';
import {home,makeCase} from '../model';
import {questions} from '../lesson';
import {archivedQuestions} from '../lessonArchive';
import {metadata} from '../topic';
import type {ReviewRecord} from '../../../src/shared/notebook-codec';
const base={schemaVersion:3,topicId:'M01',modelVersion:'0.2.0',contentVersion:'0.3.0',appCommit:'a'.repeat(40)};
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
 const oldNote=await inspectNotebookRecord(record('note','historical text',{section:'concepts',contentVersion:'0.1.0'}));expect(oldNote.historical).toBe(true);
 await expect(inspectNotebookRecord(record('note','unsupported',{...base,schemaVersion:99,section:'concepts'}))).rejects.toThrow();
});

// Eleven records written by the lesson as it stood at commit e5a281d (model 0.1.0, content 0.2.0), with the run identities that code computed.
const saved=JSON.parse(readFileSync(new URL('./fixtures/records-0.2.0.json',import.meta.url),'utf8')) as (ReviewRecord&{data:Record<string,unknown>})[];
it('still reads every kind of record saved before this model and content version, with its details, credit and original versions',async()=>{
 expect([metadata.modelApiVersion,metadata.contentVersion]).toEqual(['0.2.0','0.3.0']);
 expect(saved).toHaveLength(11);
 const seen=[];for(const r of saved)seen.push(await inspectNotebookRecord(r));
 expect(seen.every(p=>!p.historical)).toBe(true);
 expect(seen.map(p=>p.correctQuestion)).toEqual([1,2,3,4,5,6,7,8,undefined,undefined,undefined]);
 // The question is shown as the learner read it, not as it is worded now.
 expect(seen[1]!.rows[0]).toEqual(['Question','A three-body serial arm has no closed loop. A roof truss has no intended relative rigid-body motion. Classify the arm and truss.']);
 expect(seen[6]!.rows).toContainEqual(['Model version','0.1.0']);
 const run=(saved[6]!.data.scientific as {run:{runId:string}}).run.runId;
 // The run identity stays in the saved record and its JSON file; the learner's view carries no hash.
 expect(run).toMatch(/^[0-9a-f]{64}$/);expect(JSON.stringify(seen.map(p=>p.rows))).not.toContain(run);
 expect(seen[8]!.diagrams).toHaveLength(3);expect(seen[9]!.diagrams).toHaveLength(1);
});
it('keeps credit for the earlier content because its answers are the answers of today',()=>{
 expect(archivedQuestions.map(q=>q.fields.map(f=>f.value))).toEqual(questions.map(q=>q.fields.map(f=>f.value)));
});
it('refuses an earlier record whose score, versions or saved pose has been changed',async()=>{
 const edit=(i:number,data:Record<string,unknown>)=>inspectNotebookRecord({...saved[i]!,data:{...saved[i]!.data,...data}});
 await expect(edit(0,{response:['2']})).rejects.toThrow(/regrading/);
 await expect(edit(0,{modelVersion:'0.2.0'})).rejects.toThrow(/Unsupported/); // no release had this pair of versions
 await expect(edit(0,{contentVersion:'0.3.0'})).rejects.toThrow(/Unsupported/);
 await expect(edit(0,{contentVersion:'9.9.9'})).rejects.toThrow(/Unsupported/);
 const scientific=saved[6]!.data.scientific as Record<string,unknown>;
 await expect(edit(6,{scientific:{...scientific,cursorSI:1}})).rejects.toThrow();
 await expect(edit(6,{scientific:{...scientific,modelVersion:'0.2.0',contentVersion:'0.3.0'}})).rejects.toThrow();
 await expect(edit(6,{scientific:await captureJointEvidence(makeCase('H',{gRad:4*Math.PI/3}))})).rejects.toThrow();
});
