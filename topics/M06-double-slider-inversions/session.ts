// Model-neutral admission is shared; this session owns the M06 cursor and controls.
import {immutableJson} from '../../src/shared/scientific-run';
import type {Snapshot} from '../../src/shared/scientific-run';
import {LatestRunAdmission} from '../../src/shared/run-admission';
import type {RunBuilder} from '../../src/shared/run-admission';
import {buildRun, snapshot, validateSnapshot, query, validCoordinate, tau, sameInput, modelVersion, contentVersion, schemaVersion} from './model';
import type {Parameters, RunData, InversionRun, QueryData, ModelId} from './model';
export type Case=Readonly<{input:Snapshot<Parameters>;theta:number}>;
export type Capture=Readonly<{topicId:'M06';schemaVersion:number;modelVersion:string;contentVersion:string;assumptionsId:string;run:InversionRun;cursorSI:number;query:QueryData}>;
export type ViewSettings=Readonly<{trace:boolean;axes:boolean;velocities:boolean;scale:number}>;
export type SessionState=Readonly<{view:ViewSettings;comparison:Capture|null;settings:Case;resetCase:Case;history:readonly {settings:Case;resetCase:Case}[];run:InversionRun|null;current:QueryData|null;phase:'pending'|'ready'|'invalid'|'failed';message:string;playing:boolean;factor:.25|.5|1|2;editEpoch:number}>;
export const home=(id:ModelId='m06-trammel'):Case=>immutableJson({input:snapshot(id),theta:0});
export function exactCase(input:Snapshot<Parameters>,theta:number):Case{
  if(!validCoordinate(theta))throw Error('Choose an angle from 0° to 360°.');
  return immutableJson({input:validateSnapshot(input),theta});
}
export function makeCapture(run:InversionRun,theta:number):Capture{
  const q=query(run,theta);if(run.result.status!=='valid'||q.status!=='valid')throw Error('Pause at a valid pose before saving.');
  return immutableJson({topicId:'M06',schemaVersion,modelVersion,contentVersion,assumptionsId:'ideal-rigid-constant-rate-inversions',run,cursorSI:theta,query:q.data});
}
export class InversionSession{
  private active=false;
  private generation=0;
  private readonly admission=new LatestRunAdmission<Parameters,RunData>();
  private readonly listeners=new Set<()=>void>();
  private state:SessionState;
  constructor(private readonly builder:RunBuilder<Parameters,RunData>=buildRun,initial=home()){
    const settings=exactCase(initial.input,initial.theta);
    this.state=Object.freeze({settings,resetCase:settings,history:Object.freeze([]),view:Object.freeze({trace:true,axes:true,velocities:false,scale:1}),comparison:null,run:null,current:null,phase:'pending',message:'Preparing motion…',playing:false,factor:1,editEpoch:0});
  }
  getSnapshot=():SessionState=>this.state;
  subscribe=(listener:()=>void):(()=>void)=>{this.listeners.add(listener);return ()=>{this.listeners.delete(listener);};};
  private publish(patch:Partial<SessionState>):void{
    const old=this.state,n={...old,...patch};let current:QueryData|null=null;
    if(n.phase==='ready'&&n.run&&sameInput(n.run.input,n.settings.input)){
      if(old.run===n.run&&old.settings.theta===n.settings.theta&&old.current)current=old.current;
      else{const q=query(n.run,n.settings.theta);if(q.status==='valid')current=q.data;else{n.phase='failed';n.run=null;n.message=q.diagnostics[0]?.message??'Motion unavailable.';}}
    }
    this.state=Object.freeze({...n,current,playing:n.playing&&current!==null&&n.settings.input.parametersSI.omega!==0});
    this.listeners.forEach(f=>f());
  }
  private async request():Promise<void>{
    const g=++this.generation,input=this.state.settings.input;
    this.publish({phase:'pending',run:null,playing:false,message:'Preparing motion…'});
    if(!this.active)return;
    const a=await this.admission.request(input,this.builder);
    if(!this.active||g!==this.generation||a.kind==='obsolete')return;
    if(a.kind==='failed'||a.run.result.status!=='valid'){this.publish({phase:'failed',run:null,message:a.kind==='failed'?a.message:a.run.result.diagnostics[0]?.message??'Motion unavailable.'});return;}
    this.publish({phase:'ready',run:a.run,message:''});
  }
  start():Promise<void>{if(this.active)return Promise.resolve();this.active=true;return this.request();}
  stop():void{this.active=false;this.generation++;this.admission.cancel();this.publish({phase:'pending',run:null,playing:false});}
  invalid(message:string):void{this.generation++;this.admission.cancel();this.publish({phase:'invalid',run:null,playing:false,message});}
  async commit(raw:Case,makeReset=false):Promise<void>{
    let next:Case;try{next=exactCase(raw.input,raw.theta);}catch(e){this.invalid(e instanceof Error?e.message:'Invalid setting.');return;}
    const old=this.state,changed=!sameInput(old.settings.input,next.input)||old.settings.theta!==next.theta;
    const history=changed?Object.freeze([...old.history.slice(-29),Object.freeze({settings:old.settings,resetCase:old.resetCase})]):old.history;
    const keep=old.phase==='ready'&&old.run&&sameInput(old.run.input,next.input);
    this.publish({settings:next,resetCase:makeReset?next:old.resetCase,history,playing:false,editEpoch:old.editEpoch+1,...(keep?{}:{phase:'pending' as const,run:null,message:'Preparing motion…'})});
    if(!keep)await this.request();
  }
  async parameters(raw:unknown):Promise<void>{
    try{const input=validateSnapshot({...this.state.settings.input,parametersSI:raw});await this.commit({input,theta:this.state.settings.theta});}
    catch(e){this.invalid(e instanceof Error?e.message:'Invalid setting.');}
  }
  beginAngleEdit():void{if(this.state.phase==='ready'||(this.state.phase==='invalid'&&this.state.message==='Choose an angle from 0° to 360°.'))this.invalid('Choose an angle from 0° to 360°.');}
  setView(patch:Partial<ViewSettings>):void{const view={...this.state.view,...patch};if(![.75,1,1.25].includes(view.scale))return;this.publish({view:Object.freeze(view)});}
  pinComparison():void{this.publish({comparison:this.capture()});}
  clearComparison():void{this.publish({comparison:null});}
  async angle(theta:number):Promise<void>{if(this.state.phase!=='ready'&&!(this.state.phase==='invalid'&&this.state.message==='Choose an angle from 0° to 360°.'))return;if(!validCoordinate(theta)){this.invalid('Choose an angle from 0° to 360°.');return;}await this.commit({input:this.state.settings.input,theta});}
  // A cursor-only operation never rehashes a valid run.
  step(direction:1|-1):Promise<void>{if(!this.state.current)return Promise.resolve();const next=this.state.settings.theta+direction*Math.PI/36;const seam=8*Number.EPSILON*tau;return this.angle(next<=seam?0:next>=tau-seam?tau:next);}
  pause():void{if(this.state.playing)this.publish({playing:false});}
  togglePlay():void{if(this.state.current&&this.state.settings.input.parametersSI.omega!==0)this.publish({playing:!this.state.playing});}
  setFactor(factor:SessionState['factor']):void{if([.25,.5,1,2].includes(factor))this.publish({factor});}
  tick(seconds:number):void{
    const s=this.state;if(!s.playing||!s.current||!Number.isFinite(seconds)||seconds<0)return;
    const next=s.settings.theta+s.settings.input.parametersSI.omega*s.factor*seconds;if(!Number.isFinite(next))return;
    const theta=next>=0&&next<=tau?next:((next%tau)+tau)%tau;
    this.publish({settings:Object.freeze({input:s.settings.input,theta})});
  }
  reset():Promise<void>{return this.commit(this.state.resetCase);}
  async undo():Promise<void>{const s=this.state,last=s.history.at(-1);if(!last)return;this.publish({settings:last.settings,resetCase:last.resetCase,history:Object.freeze(s.history.slice(0,-1)),run:null,phase:'pending',playing:false,editEpoch:s.editEpoch+1});await this.request();}
  capture():Capture{const s=this.state;if(!s.run||!s.current||s.playing)throw Error('Pause at a valid pose before saving.');return makeCapture(s.run,s.settings.theta);}
}
