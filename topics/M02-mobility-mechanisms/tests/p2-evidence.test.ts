import {beforeEach,describe,it,expect,vi} from 'vitest';
import {readFileSync} from 'node:fs';
import {parseBackup,mergeRecords} from '../../../src/shared/notebook-codec';
import type {ReviewRecord} from '../../../src/shared/notebook-codec';
import {activities} from '../lesson';
import {findCase} from '../catalogue';
import {runCase} from '../run';
import {predictionFields,validPrediction,validStarPrediction,validateCapture,saveGuided,saveDiagnostic,saveActivity,saveExplore,saveExploreDiagnostic,inspectNotebookRecord,recordBackup} from '../evidence';
import type {Capture} from '../evidence';
import type {Response} from '../answers';
import {reasonToChoice} from './p2-oracle';
const store=vi.hoisted(()=>({write:vi.fn()}));
vi.mock('../../../src/shared/review-notebook',()=>({mergeValidatedRecords:store.write}));
const source=JSON.parse(readFileSync(new URL('../draft/fixtures.json',import.meta.url),'utf8')) as {
 activityCases:{id:string;case:string;expected:Record<string,unknown>}[];
 activityReasons:{activity:string;reason?:string;perCase?:Record<string,string[]>}[];
};
const build='a'.repeat(40),study={prediction:'My earlier estimate',observation:'I inspected the restrictions.',conclusion:'The count alone does not establish feasible motion.'};
const dataOf=(r:ReviewRecord)=>r.data as Record<string,unknown>;
const changed=(r:ReviewRecord,patch:Record<string,unknown>):ReviewRecord=>({...r,data:{...dataOf(r),...patch}});
async function captureFor(activityId:string,caseId:string):Promise<Capture>{
 const a=activities.find(x=>x.id===activityId)!,o=a.observations.find(x=>x.caseId===caseId)!;
 const key=source.activityCases.find(x=>x.id===activityId&&x.case===caseId)!.expected;
 const r=source.activityReasons.find(x=>x.activity===activityId)!,declared=r.perCase?.[caseId]??(activityId==='M02-A002'?[r.reason]:[]);
 const observation:Response=Object.fromEntries(o.fields.map(f=>{const v=key[f.key];return [f.key,f.kind==='reason'&&declared.includes(f.reason)?reasonToChoice[f.reason]!:Array.isArray(v)?v.map(String):String(v)];}));
 let prediction:Response=Object.fromEntries(predictionFields(activityId,caseId).map(f=>[f.key,observation[f.key]??'yes']));
 if(activityId==='M02-A004')prediction={Mnom:'4',finiteMotion:'yes'};
 if(activityId==='M02-A001')prediction={...prediction,n:'1'};
 const run=await runCase(caseId);
 if(activityId==='M02-A002'){
  const joint=findCase(caseId)!.joints.find(j=>j.id===observation.commonJoint)!;
  const a=joint.members.at(-1)!,edges=joint.members.filter(m=>m!==a).map(m=>[m,a].sort((x,y)=>x-y).join(':'));
  return {caseId,prediction:{...prediction,commonEquivalent:'1'},observation,run,predictionStar:{anchor:String(a),edges:edges.slice(0,1)},observationStar:{anchor:String(a),edges}};
 }
 return {caseId,prediction,observation,run};
}
describe('M02 P2 formative evidence (mocked shared transaction, real re-solve and codec)',()=>{
 beforeEach(()=>{store.write.mockReset();store.write.mockResolvedValue(1);});
 for(const a of activities)it(a.id+' all required captures, exact completion and backup',async()=>{
  const records:ReviewRecord[]=[];
  for(const o of a.observations){
   if(o.diagnostic){const record=await saveDiagnostic({caseId:'M02-F15',prediction:{feasibility:'can-assemble'},reason:'incompatible-offsets'},build);expect(dataOf(record).run).toBeUndefined();expect((await inspectNotebookRecord(record)).csvText).toBeUndefined();records.push(record);continue;}
   const c=await captureFor(a.id,o.caseId);expect(validPrediction(a.id,o.caseId,c.prediction)).toBe(true);expect(validateCapture(a.id,c)).toBe(true);
   if(c.predictionStar)expect(validStarPrediction(c.caseId,String(c.prediction.commonJoint),c.predictionStar)).toBe(true);
   const wrong={...c.observation,[o.fields[0]!.key]:'invalid'};expect(validateCapture(a.id,{...c,observation:wrong})).toBe(false);
   const saved=await saveGuided(a.id,c,'Observation',build);
   expect(dataOf(saved).objectiveId).toBe(a.objective);expect(dataOf(saved).formative).toBe(true);
   const display=await inspectNotebookRecord(saved);expect(display.correctQuestion).toBeUndefined();expect(display.csvText).toBeTruthy();
   await expect(inspectNotebookRecord(changed(saved,{catalogue:{}}))).rejects.toThrow();
   await expect(inspectNotebookRecord(changed(saved,{objectiveId:'LO9'}))).rejects.toThrow();
   records.push(saved);
  }
  const comparison=a.id==='M02-A001'?'one-added':'',complete=await saveActivity(a.id,records,comparison,build);
  const parsed=parseBackup(await recordBackup(complete));expect(parsed).toEqual([complete]);expect((await inspectNotebookRecord(parsed[0]!)).correctQuestion).toBeUndefined();
  expect(mergeRecords([],parsed).added).toBe(1);expect(mergeRecords(parsed,parsed).added).toBe(0);
  await expect(saveActivity(a.id,records.slice(1),comparison,build)).rejects.toThrow();
  await expect(saveActivity(a.id,[records[0]!,...records.slice(0,-1)],comparison,build)).rejects.toThrow();
  await expect(inspectNotebookRecord(changed(complete,{formative:false}))).rejects.toThrow();
  await expect(inspectNotebookRecord(changed(complete,{correctQuestion:1}))).rejects.toThrow();
 });
 it('Explore valid observation, separate diagnostic, no protected or invalid capture',async()=>{
  const run=await runCase('M02-F07'),record=await saveExplore(run,study,build);
  const view=await inspectNotebookRecord(record);expect(view.csvText).toContain(',-1,2,1,1,');expect(view.correctQuestion).toBeUndefined();
  expect(parseBackup(await recordBackup(record))).toEqual([record]);
  const d=await saveExploreDiagnostic(study,'incompatible-offsets',build);expect((await inspectNotebookRecord(d)).csvText).toBeUndefined();expect(dataOf(d).run).toBeUndefined();
  await expect(saveExploreDiagnostic(study,'compatible',build)).rejects.toThrow();
  await expect(saveExplore(await runCase('M02-F15'),study,build)).rejects.toThrow();
  await expect(saveExplore(await runCase('M02-F09'),study,build)).rejects.toThrow();
  await expect(inspectNotebookRecord(changed(record,{run:await runCase('M02-F09'),caseId:'M02-F09',catalogue:findCase('M02-F09')}))).rejects.toThrow();
  await expect(inspectNotebookRecord(changed(d,{run}))).rejects.toThrow();
  await expect(inspectNotebookRecord(changed(record,{appCommit:'bad'}))).rejects.toThrow();
  await expect(saveExplore(run,{...study,conclusion:''},build)).rejects.toThrow();
 });
 it('failed shared transaction rejects without success/credit',async()=>{
  store.write.mockRejectedValueOnce(Error('Notebook storage unavailable.'));
  await expect(saveExplore(await runCase('M02-F01'),study,build)).rejects.toThrow('Notebook storage unavailable.');
  expect(store.write).toHaveBeenCalledTimes(1);
 });
});
