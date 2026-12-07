// P2-R candidate: current-run state and cursor are separate, all records paused.
import {canonicalJson,immutableJson} from '../../src/shared/scientific-run';
import type {Outcome} from '../../src/shared/scientific-run';
import {PositionAdmission,queryPosition} from './run';
import {validateSnapshot,home,TURN,radians} from './model';
import type {Parameters,PositionRun,Pose,Domain} from './model';
import {adjacent} from './numeric';
import {caseCursor} from './tasks';
import type {Case} from './tasks';

export type Observation=Readonly<{input:PositionRun['input'];runId:string;qRad:number;eventId:string|null;status:'valid'|'infeasible'|'underdetermined';pose:Pose|null;diagnostics:Outcome<Pose>['diagnostics']}>;
type Bookmark={parameters:Parameters;qRad:number};
export function domainOf(run:PositionRun|null):Domain|null{return run&&(run.result.status==='valid'||run.result.status==='event-limited')?run.result.data:null;}
function validAt(run:PositionRun,q:number):boolean{return queryPosition(run,q).status==='valid';}
export function nearestCursor(run:PositionRun,wanted:number):{qRad:number;fallback:boolean}{
 const d=domainOf(run);if(!d||validAt(run,wanted))return {qRad:wanted,fallback:false};
 const choices:number[]=[];
 for(const i of d.intervals){
  for(const q of [i.includeMin?i.minSI:adjacent(i.minSI,1),i.includeMax?i.maxSI:adjacent(i.maxSI,-1)])if(q>=i.minSI&&q<=i.maxSI&&validAt(run,q))choices.push(q);
 }
 for(const row of d.rows)if(row.isGrid&&row.outcome.status==='valid')choices.push(row.qRad);
 choices.sort((x,y)=>Math.abs(x-wanted)-Math.abs(y-wanted)||x-y);
 return {qRad:choices[0]??wanted,fallback:true};
}
export function observed(run:PositionRun,qRad:number):Observation|null{
 const d=domainOf(run);if(!d)return null;
 const o=queryPosition(run,qRad);if(o.status!=='valid'&&o.status!=='infeasible'&&o.status!=='underdetermined')return null;
 return immutableJson({input:run.input,runId:run.runId,qRad,eventId:d.events.find(e=>e.qRad===qRad)?.id??null,status:o.status,pose:o.status==='valid'?o.data:null,diagnostics:o.diagnostics});
}
export async function resolveObservation(raw:unknown):Promise<{observation:Observation;run:PositionRun}|null>{
 try{
  const c=immutableJson(raw) as Observation,input=validateSnapshot(c.input);
  const service=new PositionAdmission();const admitted=await service.request(input.parametersSI);
  if(admitted.kind!=='admitted')return null;
  const run=admitted.run,actual=observed(run,c.qRad);
  return actual&&canonicalJson(actual)===canonicalJson(c)?{observation:actual,run}:null;
 }catch{return null;}
}
export function matchesCase(run:PositionRun,o:Observation,c:Case):boolean{
 const target=caseCursor(run,c),actual=observed(run,o.qRad);
 return !!actual&&canonicalJson(actual)===canonicalJson(o)&&!!target&&o.runId===run.runId&&canonicalJson(o.input)===canonicalJson(run.input)&&target.qRad===o.qRad&&target.eventId===o.eventId&&o.status===c.status&&(o.status==='valid'?o.pose!==null:o.pose===null);
}
export class PositionSession{
 private service=new PositionAdmission();
 private generation=0;
 private history:Bookmark[]=[];
 private last:Bookmark|null=null;
 run:PositionRun|null=null;
 qRad=0;
 pending=false;
 busy=false;
 playing=false;
 message='Choose dimensions and calculate.';
 get domain(){return domainOf(this.run);}
 get query(){return !this.pending&&this.run&&this.domain?queryPosition(this.run,this.qRad):null;}
 get canUndo(){return this.history.length>0;}
 invalidate(message='Dimensions changed. Calculate the new case.'){
  this.generation++;this.service.cancel();this.run=null;this.busy=false;this.pending=false;this.playing=false;this.message=message;
 }
 dispose(){this.invalidate();}
 editAngle(){this.pending=true;this.playing=false;this.message='Select the edited angle before using a result.';}
 select(qRad:number){
  this.playing=false;
  if(!this.domain||!Number.isFinite(qRad)||qRad<0||qRad>TURN){this.pending=true;this.message='Enter an angle from 0 to 360 degrees.';return false;}
  this.qRad=qRad;this.pending=false;
  if(this.run)this.last={parameters:this.run.input.parametersSI,qRad};
  this.message=this.query?.diagnostics[0]?.message??'Position selected.';return true;
 }
 async load(parameters:Parameters,selection:number|Case,nearest=false,keepHistory=true):Promise<boolean>{
  const prev=this.last;this.invalidate('Calculating the position range.');const token=this.generation;this.busy=true;
  try{
   const result=await this.service.request(parameters);if(token!==this.generation)return false;
   if(result.kind!=='admitted'){this.message=result.kind==='failed'?result.message:'Calculation cancelled.';return false;}
   this.run=result.run;const d=this.domain;
   if(!d){this.message=result.run.result.diagnostics[0]?.message??'No admitted position range.';return false;}
   const target=typeof selection==='number'?{qRad:selection,eventId:null}:caseCursor(result.run,selection);
   if(!target||!Number.isFinite(target.qRad)||target.qRad<0||target.qRad>TURN){this.run=null;this.message='The requested position could not be resolved.';return false;}
   const selected=nearest?nearestCursor(result.run,target.qRad):{qRad:target.qRad,fallback:false};
   this.select(selected.qRad);
   if(keepHistory&&prev&&canonicalJson(prev.parameters)!==canonicalJson(parameters))this.history=[...this.history.slice(-29),prev];
   if(selected.fallback)this.message='Selected a certified feasible position; use the angle field to inspect other positions.';
   return true;
  }catch(error){if(token===this.generation)this.message=error instanceof Error?error.message:'Calculation failed.';return false;}
  finally{if(token===this.generation)this.busy=false;}
 }
 async undo(){const old=this.history.pop();if(!old)return false;const ok=await this.load(old.parameters,old.qRad,false,false);if(!ok)this.history.push(old);return ok;}
 async reset(){return this.load(home(),0);}
 pause(){this.playing=false;}
 play(){
  const o=this.query,d=this.domain;
  if(o?.status!=='valid'||!d||d.intervals.every(i=>i.minSI===i.maxSI)||!o.data.locallyDifferentiable)return false;
  this.playing=true;return true;
 }
 // A single display step cannot leap over an intervening event or disconnected interval.
 advance(delta:number):boolean{
  const run=this.run,d=this.domain,q=this.qRad,wasPlaying=this.playing;
  if(!run||!d||this.query?.status!=='valid'||!Number.isFinite(delta)||delta===0||Math.abs(delta)>radians(3)){this.pause();return false;}
  const dir=delta>0?1:-1;
  let from=q;
  if((dir===1&&q===TURN)||(dir===-1&&q===0)){
   if(!d.seamRegular){this.pause();return false;}
   from=dir===1?0:TURN;
  }
  const target=Math.max(0,Math.min(TURN,from+delta));
  const barrier=d.events.filter(e=>dir===1?e.qRad>from&&e.qRad<=target:e.qRad<from&&e.qRad>=target).sort((a,b)=>dir*(a.qRad-b.qRad))[0];
  const end=barrier?.qRad??target;
  const segment=d.intervals.find(i=>from>=i.minSI&&from<=i.maxSI&&end>=i.minSI&&end<=i.maxSI&&(from!==i.minSI||i.includeMin)&&(from!==i.maxSI||i.includeMax));
  if(!segment){this.pause();this.message='The next step crosses an assembly limit. Choose a position explicitly.';return false;}
  if(!validAt(run,end)){
   // For open endpoints stop on the last certified nominal row before the boundary.
   const rows=d.rows.filter(row=>row.isGrid&&row.outcome.status==='valid'&&(dir===1?row.qRad>from&&row.qRad<end:row.qRad<from&&row.qRad>end)&&row.qRad>=segment.minSI&&row.qRad<=segment.maxSI);
   const last=rows.sort((a,b)=>dir*(b.qRad-a.qRad))[0];if(last)this.select(last.qRad);
   this.pause();this.message='Stopped before an undefined or unresolved position.';return false;
  }
  this.select(end);
  this.playing=wasPlaying&&(!barrier||barrier.kinds.includes('seam')&&d.seamRegular&&!barrier.kinds.includes('branch-meeting'));
  return true;
 }
 record(expected?:Case):Observation|null{
  if(this.pending||this.busy||this.playing||!this.run)return null;
  const result=observed(this.run,this.qRad);
  if(!result)return null;
  if(expected)return matchesCase(this.run,result,expected)?result:null;
  return result.status==='valid'?result:null;
 }
}
