import {createRun,immutableJson,canonicalJson} from '../../src/shared/scientific-run';
import type {Outcome} from '../../src/shared/scientific-run';
import {LatestRunAdmission} from '../../src/shared/run-admission';
import {model,validateSnapshot,snapshot} from './model';
import type {Domain,Parameters,PositionRun,Pose} from './model';

// Model.query is the low-level owner query for an already solved run. The UI
// and import/evidence paths must enter through this adapter, not trust JSON runs.
const admitted=new WeakSet<PositionRun>();
export function queryPosition(run:PositionRun,qRad:number):Outcome<Pose>{
 if(!admitted.has(run))return {status:'invalid-input',diagnostics:[{code:'unadmitted-run',message:'Calculate the current case before selecting an angle.',fields:[]}]};
 return immutableJson(model.query(run,qRad));
}
export class PositionAdmission {
 private latest=new LatestRunAdmission<Parameters,Domain>();
 cancel():void{this.latest.cancel();}
 async request(parameters:Parameters){
  const input=snapshot(parameters);
  const result=await this.latest.request(input,async (value,signal)=>{
   if(signal.aborted)throw Error('Calculation cancelled.');
   return createRun(value,validateSnapshot,model.solve);
  });
  if(result.kind==='admitted')admitted.add(result.run);
  return result;
 }
}
export type PositionCapture=Readonly<{topicId:'M04';schemaVersion:1;input:PositionRun['input'];runId:string;qRad:number;eventId:string|null;pose:Pose}>;
// Captures are scientific pose records, not evidence of independent mastery.
export function capturePosition(run:PositionRun,qRad:number):PositionCapture|null{
 const result=queryPosition(run,qRad);
 if(result.status!=='valid')return null;
 return immutableJson({topicId:'M04',schemaVersion:1,input:run.input,runId:run.runId,qRad,eventId:result.data.eventId,pose:result.data});
}
// Recompute instead of adopting an imported run or a claimed result. Reject
// mismatched identities and values; no imported score or completion is used.
export async function verifyCapture(raw:unknown):Promise<PositionCapture|null>{
 try{
  const c=immutableJson(raw) as PositionCapture;
  if(c.topicId!=='M04'||c.schemaVersion!==1)return null;
  const input=validateSnapshot(c.input);
  const run=await createRun(input,validateSnapshot,model.solve);
  admitted.add(run);
  const verified=capturePosition(run,c.qRad);
  return verified&&canonicalJson(c)===canonicalJson(verified)?verified:null;
 }catch{return null;}
}
