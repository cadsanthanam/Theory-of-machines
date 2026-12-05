// Static S3 session: no cursor or playback. Invalid/editing state cannot expose a prior result.
import {canonicalJson,immutableJson} from '../../src/shared/scientific-run';
import {LatestRunAdmission} from '../../src/shared/run-admission';
import type {RunBuilder} from '../../src/shared/run-admission';
import {buildDyadRun,defaultDyad,dyadSnapshot} from './model';
import type {DyadParameters,DyadResult,DyadRun,DyadSnapshot,ModelId} from './model';
type State=Readonly<{input:DyadSnapshot;phase:'pending'|'ready'|'editing'|'failed';run:DyadRun|null;history:readonly DyadSnapshot[];message:string}>;
export class DyadSession{
  private listeners=new Set<()=>void>();
  private admission=new LatestRunAdmission<DyadParameters,DyadResult>();
  private active=false;
  private generation=0;
  private state:State;
  private readonly initial:DyadSnapshot;
  constructor(private readonly build:RunBuilder<DyadParameters,DyadResult>=buildDyadRun,initial=dyadSnapshot(defaultDyad(2),'M08-dyad2-exact')){
    this.initial=immutableJson(initial);
    this.state=Object.freeze({input:this.initial,phase:'pending',run:null,history:Object.freeze([]),message:'Preparing construction…'});
  }
  getSnapshot=()=>this.state;
  subscribe=(fn:()=>void)=>{this.listeners.add(fn);return ()=>{this.listeners.delete(fn);};};
  private publish(patch:Partial<State>){this.state=Object.freeze({...this.state,...patch});for(const fn of this.listeners)fn();}
  start(){if(this.active)return Promise.resolve();this.active=true;return this.request();}
  stop(){this.active=false;this.generation++;this.admission.cancel();this.publish({phase:'pending',run:null,message:'Construction unavailable.'});}
  edit(){this.generation++;this.admission.cancel();this.publish({phase:'editing',run:null,message:'Finish editing the coordinates.'});}
  cancelEdit(){return this.request();}
  async commit(raw:unknown,id:ModelId){
    let input:DyadSnapshot;
    try{input=dyadSnapshot(raw,id);}catch{this.edit();this.publish({phase:'failed',message:'Check the highlighted input and its allowed range.'});return;}
    const history=canonicalJson(input)===canonicalJson(this.state.input)?this.state.history:[...this.state.history.slice(-29),this.state.input];
    this.publish({input,history:Object.freeze(history),run:null,phase:'pending',message:'Preparing construction…'});
    await this.request();
  }
  async undo(){const s=this.state,last=s.history.at(-1);if(!last)return;this.publish({input:last,history:Object.freeze(s.history.slice(0,-1)),run:null,phase:'pending'});await this.request();}
  reset(){return this.commit(this.initial.parametersSI,this.initial.modelId as ModelId);}
  private async request(){
    const generation=++this.generation,input=this.state.input;
    this.publish({phase:'pending',run:null,message:'Preparing construction…'});
    if(!this.active)return;
    const result=await this.admission.request(input,this.build);
    if(!this.active||generation!==this.generation||result.kind==='obsolete')return;
    if(result.kind==='failed'){this.publish({phase:'failed',run:null,message:result.message});return;}
    // Committed scientific rejection is an admitted diagnostic, not an admitted numeric result.
    this.publish({phase:'ready',run:result.run,message:''});
  }
  capture(){
    const s=this.state;
    if(s.phase!=='ready'||!s.run||s.run.result.status!=='valid'||canonicalJson(s.run.input)!==canonicalJson(s.input))throw Error('A current valid static construction is required.');
    return immutableJson(s.run);
  }
}
