import {describe,it,expect} from 'vitest';
import {buildDyadRun,dyadSnapshot} from '../model';
import {addChord,beginConstruction,drawCircle,intersectLines,measureConstruction,selectOffsetCenter,setMidpoint,setPerpendicular} from '../construction';
import {activityCases,assessmentCases,captureConstruction,checkClassification,checkPivotAssessment,checkPractice,diagnoseCase,diagnosisOptions,familyOptions,inspectNotebookRecord,validateActivity,validateCapture,CONTENT_VERSION,TOPIC_TITLE} from '../evidence';
import {presets} from '../presets';
import type {Capture,VariantId} from '../evidence';
import type {ReviewRecord} from '../../../src/shared/notebook-codec';
import {backupParts,parseBackup} from '../../../src/shared/notebook-codec';
async function correctConstruction(id:string):Promise<Capture>{
 const g=presets[id]!,p=g.parametersSI;const run=await buildDyadRun(dyadSnapshot(p,g.modelId));let c=beginConstruction(p);
 for(let i=1;i<p.pointsSI.length;i++){c=addChord(c,p,0,i);c=setMidpoint(c,p,i-1);c=setPerpendicular(c,p,i-1);}
 c='offsetSI'in p?selectOffsetCenter(c,p,p.offsetSI):intersectLines(c,p);c=drawCircle(c,p,0);return captureConstruction(run,c,measureConstruction(c,p));
}
const base={schemaVersion:2,topicId:'M08',modelVersion:'0.4-draft',contentVersion:CONTENT_VERSION,appCommit:'a'.repeat(40),assistance:{hints:0,revealed:false}};
const record=(kind:'attempt'|'observation',data:unknown):ReviewRecord=>({id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',topic:TOPIC_TITLE,kind,created:'2026-12-05T00:00:00.000Z',note:'Learner observation',data});
describe('Static formative keys and evidence',()=>{
 for(const v of ['primary','reserve'] as const){
  it('P009 '+v,()=>{const answer=v==='primary'?['Motion','Function','Path']:['Function','Path','Motion'];expect(checkClassification(v,[...answer,familyOptions[0]])).toBe(true);expect(checkClassification(v,[...answer,familyOptions[1]])).toBe(false);});
  it('P010 '+v+' requires both constructions, numerical answers, rank and reasons',async()=>{const cases=assessmentCases[v],caps=await Promise.all(cases.slice(0,2).map(correctConstruction));const a=v==='primary'?['60','-20','50','60','-30','56.56854','2']:['-55','35','50','15','35','42.42641','2'];const resp=[...a,...diagnosisOptions.slice(0,3)];expect(await checkPivotAssessment(v,resp,caps)).toBe(true);expect(await checkPivotAssessment(v,[...resp.slice(0,7),diagnosisOptions[1],...resp.slice(8)],caps)).toBe(false);await expect(checkPivotAssessment(v,resp,[caps[0]])).rejects.toThrow();await expect(checkPivotAssessment(v,resp,[caps[1],caps[0]])).rejects.toThrow();const rec=record('attempt',{...base,assistance:{hints:0,revealed:true},problemId:'M08-P010',activityId:'M08-A006',variant:v,response:resp,captures:caps});const checked=await inspectNotebookRecord(parseBackup(backupParts([rec])[0]!)[0]!);expect(checked.correctQuestion).toBeUndefined();expect(checked.rows.some(x=>x[0]==='Rechecked response'&&x[1]==='Correct')).toBe(true);});
 }
 for(const [id,caseId,answer] of [['M08-P001','V002',['30','40','50']],['M08-P002','V005',['30','40','50','Right']],['M08-P003','V004',['30','40','50']],['M08-P004','V009-three',['40','60','50','2']]] as const)it(id+' practice',async()=>{const c=await correctConstruction(caseId);expect(await checkPractice(id,answer,c)).toBe(true);expect(await checkPractice(id,['0',...answer.slice(1)],c)).toBe(false);});
 it('rejects altered run identity, other-case capture and corrupted construction',async()=>{const c=await correctConstruction('V002');await expect(validateCapture({...c,runId:'0'.repeat(64)},'V002')).rejects.toThrow();await expect(validateCapture(c,'V005')).rejects.toThrow();await expect(validateCapture({...c,construction:{...c.construction,chords:[]}},'V002')).rejects.toThrow();});
 it('A001 re-solves all offset captures and checks classifications',async()=>{const caps=await Promise.all(activityCases['M08-A001'].map(correctConstruction)),predictions=caps.map(()=> 'Both positions remain on the circle; radius may change'),diagnoses=['Path','Function','Motion','No'];const result=await validateActivity('M08-A001',caps,predictions,diagnoses,'Radius changes with offset.',[]);expect(result.correct).toBe(true);const rec=record('observation',{...base,activityId:'M08-A001',captures:caps,predictions,diagnoses,explanation:'Radius changes with offset.',observed:[]});const verified=await inspectNotebookRecord(parseBackup(backupParts([rec])[0]!)[0]!);expect(verified.csvText).toContain('"distance_m","residual_m","status","reason"');expect(verified.correctQuestion).toBeUndefined();});
 it('A002 records rejected comparisons as diagnostics, not valid numeric captures',async()=>{const cases=activityCases['M08-A002'],caps=[await correctConstruction(cases[0])],observed=await Promise.all(cases.slice(1).map(diagnoseCase)),predictions=[diagnosisOptions[3],...diagnosisOptions.slice(0,3)],diagnoses=diagnosisOptions.slice(0,3);const result=await validateActivity('M08-A002',caps,predictions,diagnoses,'Increase angular separation.',observed);expect(result.correct).toBe(true);expect(observed.map(x=>x.status)).toEqual(['infeasible','underdetermined','singular']);await expect(validateActivity('M08-A002',caps,predictions,diagnoses,'Increase angular separation.',[])).rejects.toThrow();await expect(validateActivity('M08-A002',caps,predictions,diagnoses,'Increase angular separation.',[{...observed[0],status:'valid'},...observed.slice(1)])).rejects.toThrow();});
 it('no conditional credit, historical or forged current attempt cannot become mastery',async()=>{const v:VariantId='primary';const rec=record('attempt',{...base,problemId:'M08-P009',activityId:'M08-A005',variant:v,response:['Motion','Function','Path',familyOptions[0]],captures:[]});expect((await inspectNotebookRecord(rec)).correctQuestion).toBeUndefined();await expect(inspectNotebookRecord({...rec,data:{...(rec.data as object),correct:true}})).rejects.toThrow();await expect(inspectNotebookRecord({...rec,data:{...(rec.data as object),problemId:'M08-P011',activityId:'M08-A007'}})).rejects.toThrow();});
});

it('current P010 notebook evidence requires explicit reveal; historical v1 remains ungraded',async()=>{
 const caps=await Promise.all(assessmentCases.primary.slice(0,2).map(correctConstruction)),response=['60','-20','50','60','-30','56.56854','2',...diagnosisOptions.slice(0,3)];
 const data={...base,problemId:'M08-P010',activityId:'M08-A006',variant:'primary',response,captures:caps};
 await expect(inspectNotebookRecord(record('attempt',data))).rejects.toThrow(/reveal/);
 const old=caps.map(c=>({input:c.input,runId:c.runId,construction:c.construction}));
 const historical=await inspectNotebookRecord(record('attempt',{...data,schemaVersion:1,captures:old}));
 expect(historical.historical).toBe(true);expect(historical.correctQuestion).toBeUndefined();expect(historical.csvText).toBeUndefined();
});
it('rejects modified scientific output, measurement values and changed parent identity',async()=>{
 const c=await correctConstruction('V002');if(c.result.status!=='valid')throw Error('Expected valid result.');
 await expect(validateCapture({...c,result:{...c.result,data:{...c.result.data,radiusSI:.051}}})).rejects.toThrow();
 await expect(validateCapture({...c,measurements:{...c.measurements,distancesSI:[.05,.06]}})).rejects.toThrow();
 await expect(validateCapture({...c,measurements:{...c.measurements,constructionKey:'wrong'}})).rejects.toThrow();
});
it('exploration backup retains full SI capture and no mastery credit',async()=>{
 const c=await correctConstruction('V005'),data={...base,assistance:{hints:0,revealed:true},observationKind:'explore',capture:c,explanation:'The signed offset is negative.'};
 const saved=record('observation',data),restored=parseBackup(backupParts([saved])[0]!)[0]!;
 expect(restored).toEqual(saved);
 const presentation=await inspectNotebookRecord(restored);
 expect(presentation.csvText?.split('\r\n').filter(Boolean)).toHaveLength(3);
 expect(presentation.csvText).toContain('"point_index","x_m","y_m"');
 expect(presentation.correctQuestion).toBeUndefined();
});
it('diagnostic rows have actual input and reason but empty numeric outputs',async()=>{
 const cases=activityCases['M08-A002'],captures=[await correctConstruction(cases[0])],observed=await Promise.all(cases.slice(1).map(diagnoseCase)),predictions=[diagnosisOptions[3],...diagnosisOptions.slice(0,3)],diagnoses=diagnosisOptions.slice(0,3);
 const rec=record('observation',{...base,activityId:'M08-A002',captures,predictions,diagnoses,explanation:'Spread the points.',observed});
 const result=await inspectNotebookRecord(parseBackup(backupParts([rec])[0]!)[0]!);
 expect(result.csvText).toContain('"","","infeasible","M08_COLLINEAR:');
 expect(result.csvText).toContain('"","","underdetermined","M08_RANK:');
 expect(result.csvText).toContain('"","","singular","M08_CONDITION:');
});
