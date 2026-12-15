import {it,expect} from 'vitest';
import {activityIds,workedIds,practiceIds,questionIds,learningMap,activities,worked,practice,questions} from '../lesson';
import {matchesComparison,checkModelAnswer,inspectNotebookRecord} from '../evidence';
import {makeCase,home,pose,jointKeys} from '../model';
import {captureJointEvidence} from '../run';
it('maps all four objectives to distinct stable tasks, practice and assessment identifiers',()=>{
 const ids=[...activityIds,...workedIds,...practiceIds,...questionIds];
 expect(new Set(ids).size).toBe(20);
 expect([activities.length,worked.length,practice.length,questions.length]).toEqual([4,4,4,8]);
 expect(learningMap.flatMap(x=>x.questions).sort()).toEqual([...questionIds].sort());
 expect(learningMap.map(x=>x.activity).sort()).toEqual([...activityIds].sort());
 expect(learningMap.map(x=>x.worked).sort()).toEqual([...workedIds].sort());
 expect(learningMap.map(x=>x.practice).sort()).toEqual([...practiceIds].sort());
});
it('requires non-home target poses for independent-motion comparisons',()=>{
 for(const j of jointKeys)expect(matchesComparison(j,pose(home(j)))).toBe(false);
 expect(matchesComparison('R',pose(makeCase('R',{gRad:Math.PI/4})))).toBe(true);
 expect(matchesComparison('P',pose(makeCase('P',{sM:.01})))).toBe(true);
 expect(matchesComparison('C',pose(makeCase('C',{gRad:Math.PI/4,sM:.01})))).toBe(true);
 expect(matchesComparison('C',pose(makeCase('C',{gRad:Math.PI/4})))).toBe(false);
 expect(matchesComparison('H',pose(makeCase('H',{gRad:Math.PI/4})))).toBe(false);
});
it('grades numerical response against the admitted pose rather than a duplicated answer constant',()=>{
 const p=pose(makeCase('H',{gRad:4*Math.PI/3}));
 expect(checkModelAnswer(6,['8','1','5'],p)).toBe(true);
 expect(checkModelAnswer(6,['8','1','5'])).toBe(false);
 expect(checkModelAnswer(6,['8','1','5'],pose(home('H')))).toBe(false);
 const c=pose(makeCase('C',{gRad:-Math.PI/4,sM:-.018}));
 expect(checkModelAnswer(7,['2','4','No'],c)).toBe(true);
 expect(checkModelAnswer(7,['2','4','Yes'],c)).toBe(false);
});
it('retains pre-F04 evidence without awarding current-version progress',async()=>{
 const capture=await captureJointEvidence(makeCase('H',{gRad:4*Math.PI/3}));
 const record={id:'00000000-0000-4000-8000-000000000001',topic:'Links, joints and constrained motion',kind:'attempt' as const,created:'2026-12-03T12:00:00.000Z',note:'Question 7: Correct',data:{schemaVersion:2,topicId:'M01',contentVersion:'0.1.0',modelVersion:'0.1.0',appCommit:'a'.repeat(40),question:7,correct:true,response:['8','1','5'],scientific:{...capture,contentVersion:'0.1.0'}}};
 const old=await inspectNotebookRecord(record);expect(old.historical).toBe(true);expect(old.correctQuestion).toBeUndefined();
});
