// Static session: no cursor, timer, playback or query.
import {LatestRunAdmission} from '../../src/shared/run-admission';
import type {RunBuilder} from '../../src/shared/run-admission';
import type {Outcome} from '../../src/shared/scientific-run';
import {snapshot} from './model';
import type {Parameters,MobilityResult} from './model';
import {buildRun} from './run';
import type {MobilityRun} from './run';
export type SessionState=Readonly<{caseId:string;phase:'pending'|'ready'|'diagnostic'|'failed';run:MobilityRun|null;diagnostic:Outcome<MobilityResult>|null;message:string;history:readonly string[]}>;
export class MobilitySession{
 private admission=new LatestRunAdmission<Parameters,MobilityResult>();
 private listeners=new Set<()=>void>();
 private active=false;
 private generation=0;
 private state:SessionState;
 constructor(initial='M02-F01',private readonly build:RunBuilder<Parameters,MobilityResult>=buildRun){
  snapshot(initial);this.state=Object.freeze({caseId:initial,phase:'pending',run:null,diagnostic:null,message:'Preparing case…',history:Object.freeze([])});
 }
 getSnapshot=()=>this.state;
 subscribe=(fn:()=>void)=>{this.listeners.add(fn);return ()=>{this.listeners.delete(fn);};};
 private publish(patch:Partial<SessionState>){this.state=Object.freeze({...this.state,...patch});for(const fn of this.listeners)fn();}
 start(){if(this.active)return Promise.resolve();this.active=true;return this.request(this.state.caseId);}
 stop(){this.active=false;this.generation++;this.admission.cancel();this.publish({phase:'pending',run:null,diagnostic:null,message:'Preparing case…'});}
 private async request(caseId:string){
  const generation=++this.generation;this.admission.cancel();
  this.publish({caseId,phase:'pending',run:null,diagnostic:null,message:'Preparing case…'});
  if(!this.active)return;
  const result=await this.admission.request(snapshot(caseId),this.build);
  if(!this.active||generation!==this.generation||result.kind==='obsolete')return;
  if(result.kind==='failed'){this.publish({phase:'failed',run:null,diagnostic:null,message:result.message});return;}
  if(result.run.result.status==='valid'){this.publish({phase:'ready',run:result.run,diagnostic:null,message:''});return;}
  this.publish({phase:'diagnostic',run:null,diagnostic:result.run.result,message:result.run.result.diagnostics[0]?.message??'Case unavailable.'});
 }
 select(raw:unknown,allowed:readonly string[]){
  if(typeof raw!=='string'||!allowed.includes(raw)){
   this.generation++;this.admission.cancel();this.publish({phase:'failed',run:null,diagnostic:null,message:'This case is not supported. Choose a listed case.'});return Promise.resolve();
  }
  try{snapshot(raw);}catch{this.generation++;this.admission.cancel();this.publish({phase:'failed',run:null,diagnostic:null,message:'This case is not supported. Choose a listed case.'});return Promise.resolve();}
  if(raw===this.state.caseId&&this.state.phase==='ready')return Promise.resolve();
  if(raw!==this.state.caseId)this.publish({history:Object.freeze([...this.state.history,this.state.caseId].slice(-30))});
  return this.request(raw);
 }
 reset(initial:string,allowed:readonly string[]){return this.select(initial,allowed);}
 undo(allowed:readonly string[]){
  const next=this.state.history.at(-1);if(!next||!allowed.includes(next))return Promise.resolve();
  this.publish({history:Object.freeze(this.state.history.slice(0,-1))});return this.request(next);
 }
 clearHistory(){this.publish({history:Object.freeze([])});}
}
