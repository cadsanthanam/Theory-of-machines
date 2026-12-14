// M01 session owns committed settings, admitted run, cursor, history and playback.
// No renderer, assessment, or persistence code may solve the physical model independently.
import {canonicalJson,createRun,immutableJson} from '../../src/shared/scientific-run';
import {LatestRunAdmission} from '../../src/shared/run-admission';
import type {RunBuilder} from '../../src/shared/run-admission';
import {angular,bound,home,setCoordinate,switchDrive,toSI} from './model';
import type {Coordinate,JointCase} from './model';
import {displayCursorAt} from './playback-clock';
import {evidenceFromJointQuery,jointModel,jointSnapshot,validateJointSnapshot} from './run';
import type {JointDomain,JointParameters,JointQuery,JointRun} from './run';

export type JointSessionState=Readonly<{
  settings:JointCase; history:readonly JointCase[]; invalid:readonly Coordinate[];
  playing:boolean; playbackEpoch:number; phase:'pending'|'ready'|'failed'; run:JointRun|null;
  query:JointQuery|null; message:string; editEpoch:number;
}>;
type Core=Omit<JointSessionState,'query'|'playbackEpoch'>;
const buildJoint:RunBuilder<JointParameters,JointDomain>=(input)=>
  createRun(input,validateJointSnapshot,jointModel.solve);

export class JointSession{
  private listeners=new Set<()=>void>();
  private admission=new LatestRunAdmission<JointParameters,JointDomain>();
  private active=false;
  private generation=0;
  private playbackOrigin=0;
  private lastElapsedMs=0;
  private state:JointSessionState;
  constructor(private readonly build=buildJoint,initial=home()){
    const settings=immutableJson(initial);
    jointSnapshot(settings);
    this.state=Object.freeze({settings,history:Object.freeze([]),invalid:Object.freeze([]),
      playing:false,playbackEpoch:0,phase:'pending',run:null,query:null,message:'Preparing joint motion…',editEpoch:0});
  }
  getSnapshot=():JointSessionState=>this.state;
  subscribe=(listener:()=>void):(()=>void)=>{
    this.listeners.add(listener);
    return ()=>{this.listeners.delete(listener);};
  };
  private publish(patch:Partial<Core>):void{
    const previous=this.state;
    const next={...previous,...patch};
    let query:JointQuery|null=null;
    if(next.phase==='ready'&&next.run&&next.invalid.length===0){
      if(previous.query&&previous.run===next.run&&previous.settings.q===next.settings.q)
        query=previous.query;
      else{
        const value=jointModel.query(next.run,next.settings.q);
        if(value.status==='valid')query=immutableJson(value);
        else{next.phase='failed';next.run=null;next.message=value.diagnostics[0]?.message??'Joint motion unavailable.';}
      }
    }
    const playing=next.playing&&query!==null;
    const playbackEpoch=previous.playbackEpoch+Number(playing!==previous.playing);
    if(playing&&!previous.playing){
      this.playbackOrigin=next.settings.q;
      this.lastElapsedMs=0;
    }
    this.state=Object.freeze({...next,query,playing,playbackEpoch});
    for(const listener of this.listeners)listener();
  }
  start():Promise<void>{
    if(this.active)return Promise.resolve();
    this.active=true;
    return this.request();
  }
  stop():void{
    this.active=false;
    this.generation++;
    this.admission.cancel();
    // A stopped session cannot expose a current result or continue playback.
    this.publish({phase:'pending',run:null,playing:false,message:'Preparing joint motion…'});
  }
  private async request():Promise<void>{
    const generation=++this.generation;
    const snapshot=jointSnapshot(this.state.settings);
    this.publish({phase:'pending',run:null,playing:false,message:'Preparing joint motion…'});
    if(!this.active)return;
    const result=await this.admission.request(snapshot,this.build);
    if(!this.active||generation!==this.generation||result.kind==='obsolete')return;
    if(result.kind==='failed'){
      this.publish({phase:'failed',run:null,playing:false,message:result.message});
      return;
    }
    if(result.run.result.status!=='valid'){
      this.publish({phase:'failed',run:null,playing:false,message:result.run.result.diagnostics[0]?.message??'Joint motion unavailable.'});
      return;
    }
    this.publish({phase:'ready',run:result.run,message:''});
  }
  private async apply(raw:JointCase,history:readonly JointCase[],invalid:readonly Coordinate[],resetDrafts:boolean):Promise<void>{
    let settings:JointCase;
    try{settings=immutableJson(raw);jointSnapshot(settings);}
    catch{
      this.generation++;this.admission.cancel();
      this.publish({phase:'failed',run:null,playing:false,message:'Enter valid joint settings.'});
      return;
    }
    const previous=this.state;
    const sameInput=canonicalJson(jointSnapshot(previous.settings))===canonicalJson(jointSnapshot(settings));
    const patch={settings,history:Object.freeze([...history]),invalid:Object.freeze([...invalid]),
      playing:false,editEpoch:previous.editEpoch+Number(resetDrafts)};
    if(sameInput&&previous.phase!=='failed'){
      this.publish(patch);return;
    }
    // Mask the previous run synchronously, before any asynchronous work begins.
    this.publish({...patch,phase:'pending',run:null,message:'Preparing joint motion…'});
    await this.request();
  }
  commit(next:JointCase,edited?:Coordinate):Promise<void>{
    const s=this.state;
    let changed=true;
    try{changed=canonicalJson(next)!==canonicalJson(s.settings);}catch{/* apply rejects invalid JSON */}
    const history=changed?[...s.history.slice(-29),s.settings]:s.history;
    const invalid=edited===undefined?[]:s.invalid.filter(k=>k!==edited);
    return this.apply(next,history,invalid,edited===undefined);
  }
  editCoordinate(k:Coordinate,value:number):Promise<void>{
    try{return this.commit(setCoordinate(this.state.settings,k,value),k);}
    catch{this.setInvalid(k,true);return Promise.resolve();}
  }
  setDrive(k:Coordinate):Promise<void>{
    return this.commit(switchDrive(this.state.settings,k));
  }
  setInvalid(k:Coordinate,bad:boolean):void{
    const invalid=bad?[...new Set([...this.state.invalid,k])]:this.state.invalid.filter(x=>x!==k);
    this.publish({invalid:Object.freeze(invalid),playing:false});
  }
  pause():void{if(this.state.playing)this.publish({playing:false});}
  togglePlay():void{
    if(this.state.query)this.publish({playing:!this.state.playing});
  }
  step(direction:1|-1):Promise<void>{
    const s=this.state;
    if(!s.query)return Promise.resolve();
    const {joint,drive,q}=s.settings,b=bound(joint,drive);
    return this.commit({...s.settings,q:Math.max(-b,Math.min(b,q+direction*toSI(drive,angular(drive)?5:1)))},drive);
  }
  tick(elapsedMs:number,epoch:number):void{
    const s=this.state;
    if(!s.playing||!s.query||epoch!==s.playbackEpoch||!Number.isFinite(elapsedMs)||
      elapsedMs<=this.lastElapsedMs||elapsedMs>Number.MAX_SAFE_INTEGER)return;
    const {joint,drive,q}=s.settings,b=bound(joint,drive);
    // Use the fixed origin of this play interval, not frame count or accumulated
    // increments. Only the existing admitted model supplies the resulting pose.
    const next=displayCursorAt(this.playbackOrigin,b,elapsedMs);
    this.lastElapsedMs=elapsedMs;
    if(next!==q)this.publish({settings:immutableJson({...s.settings,q:next})});
  }
  undo():Promise<void>{
    const s=this.state,last=s.history.at(-1);
    return last?this.apply(last,s.history.slice(0,-1),[],true):Promise.resolve();
  }
  reset():Promise<void>{return this.commit(home(this.state.settings.joint));}
  capture(){
    const s=this.state;
    if(!s.run||!s.query||s.playing)throw Error('Pause at a valid joint pose before saving.');
    return evidenceFromJointQuery(s.run,s.settings.q,s.query);
  }
}
