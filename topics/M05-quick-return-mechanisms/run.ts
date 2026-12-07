// Model-neutral immutable identity and admission are owned by the shared platform.
import {createRun,canonicalJson,immutableJson} from '../../src/shared/scientific-run';
import {LatestRunAdmission} from '../../src/shared/run-admission';
import type {Snapshot} from '../../src/shared/scientific-run';
import {readSnapshot,solve,query,snapshot,TAU,STEP} from './model';
import type {Mode,Parameters,Cycle,MechanismRun,Pose} from './model';
export type {MechanismRun};
export const defaults=(mode:Mode):Parameters=>mode==='M05-CSL'?{d:.3,r:.12,L:.2,rodLength:.3,omega:TAU}:{d:.05,r:.075,L:.06,rodLength:.15,omega:TAU};
export function modeOf(s:Snapshot<Parameters>):Mode {
 if(s.modelId==='M05-CSL'||s.modelId==='M05-WH')return s.modelId;
 throw Error('Unknown quick-return mechanism.');
}
export async function buildRun(input:Snapshot<Parameters>):Promise<MechanismRun>{
 const mode=modeOf(input);return createRun(input,raw=>readSnapshot(mode,raw),s=>solve(mode,s));
}
export type SessionState=Readonly<{mode:Mode;parameters:Parameters;cursor:number;playing:boolean;rate:number;run:MechanismRun|null;pose:Pose|null;status:'pending'|'ready'|'invalid';message:string;historySize:number;editEpoch:number}>;
type Saved=Readonly<{mode:Mode;parameters:Parameters;cursor:number}>;
export class QuickReturnSession{
 private state:SessionState;
 private history:Saved[]=[];
 private lastAdmitted:Saved|null=null;
 private listeners=new Set<()=>void>();
 private gate=new LatestRunAdmission<Parameters,Cycle>();
 private generation=0;
 private active=false;
 constructor(initial:Mode='M05-CSL'){this.state=immutableJson({mode:initial,parameters:defaults(initial),cursor:0,playing:false,rate:1,run:null,pose:null,status:'pending',message:'Preparing motion…',historySize:0,editEpoch:0});}
 getSnapshot=()=>this.state;
 subscribe=(listener:()=>void)=>{this.listeners.add(listener);return()=>{this.listeners.delete(listener);};};
 private publish(patch:Partial<SessionState>){
  const next={...this.state,...patch,historySize:this.history.length};
  const q=next.run&&next.status==='ready'?query(next.mode,next.run,next.cursor):null;
  next.pose=q?.status==='valid'?q.data:null;
  if(next.status==='ready'&&!next.pose){next.status='invalid';next.run=null;next.message=q?.diagnostics[0]?.message??'Motion unavailable.';}
  next.playing=next.playing&&next.pose!==null;
  // Run is already recursively immutable by createRun; avoid copying it at each animation tick.
  this.state=Object.freeze({...next,parameters:immutableJson(next.parameters),pose:next.pose?immutableJson(next.pose):null});
  if(next.status==='ready'&&next.pose)this.lastAdmitted=immutableJson({mode:next.mode,parameters:next.parameters,cursor:next.cursor});
  this.listeners.forEach(x=>x());
 }
 async start(){if(this.active)return;this.active=true;await this.request();}
 stop(){this.active=false;this.generation++;this.gate.cancel();this.publish({run:null,pose:null,playing:false,status:'pending',message:'Preparing motion…'});}
 private async request(){
  const n=++this.generation;this.gate.cancel();this.publish({status:'pending',run:null,pose:null,playing:false,message:'Preparing motion…'});
  if(!this.active)return;
  let input:Snapshot<Parameters>;
  try{input=snapshot(this.state.mode,this.state.parameters);}catch(e){this.invalidate(e instanceof Error?e.message:'Invalid dimensions.');return;}
  const a=await this.gate.request(input,(s)=>buildRun(s));
  if(!this.active||n!==this.generation||a.kind==='obsolete')return;
  if(a.kind==='failed'){this.publish({status:'invalid',message:a.message});return;}
  if(a.run.result.status!=='valid'){this.publish({status:'invalid',message:a.run.result.diagnostics[0]?.message??'Invalid mechanism.'});return;}
  this.publish({status:'ready',run:a.run,message:''});
 }
 invalidate(message:string){this.generation++;this.gate.cancel();this.publish({status:'invalid',run:null,pose:null,playing:false,message});}
 async commit(mode:Mode,parameters:Parameters,cursor=this.state.cursor,remember=true){
  if(!Number.isFinite(cursor)||cursor<0||cursor>TAU){this.invalidate('Choose a valid driver angle.');return;}
  const old=this.state;
  try{immutableJson(parameters);}catch{this.invalidate('Enter finite dimensions.');return;}
  const prior=this.lastAdmitted;
  if(remember&&prior&&(mode!==prior.mode||canonicalJson(parameters)!==canonicalJson(prior.parameters))&&canonicalJson(this.history.at(-1)??null)!==canonicalJson(prior))
   this.history=[...this.history.slice(-29),prior];
  this.publish({mode,parameters:immutableJson(parameters),cursor,playing:false,status:'pending',run:null,pose:null,editEpoch:old.editEpoch+1});
  await this.request();
 }
 switchMode(mode:Mode){return this.commit(mode,defaults(mode),0);}
 reset(){return this.commit(this.state.mode,defaults(this.state.mode),0);}
 async undo(){const last=this.history.pop();if(last)await this.commit(last.mode,last.parameters,last.cursor,false);}
 pause(){if(this.state.playing)this.publish({playing:false});}
 togglePlay(){if(this.state.pose)this.publish({playing:!this.state.playing});}
 setRate(rate:number){if([.25,.5,1,2].includes(rate))this.publish({rate});}
 seek(cursor:number){if(this.state.pose&&Number.isFinite(cursor)&&cursor>=0&&cursor<=TAU)this.publish({cursor,playing:false});}
 step(direction:-1|1){this.seek(Math.max(0,Math.min(TAU,this.state.cursor+direction*STEP)));}
 tick(seconds:number){if(this.state.playing&&this.state.pose&&Number.isFinite(seconds)&&seconds>=0){const period=TAU/(this.state.parameters.omega*this.state.rate);const advance=(seconds%period)*this.state.parameters.omega*this.state.rate;this.publish({cursor:(this.state.cursor+advance)%TAU});}}
 capture(){const s=this.state;if(s.status!=='ready'||!s.run||!s.pose||s.playing)throw Error('Pause at a valid pose before recording.');return immutableJson({run:s.run,cursorSI:s.cursor,pose:s.pose});}
}
