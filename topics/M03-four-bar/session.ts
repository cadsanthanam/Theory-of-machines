// Topic-owned session. Revalidate the actual immutable clone from shared admission once.
import {LatestRunAdmission} from '../../src/shared/run-admission';
import {immutableJson} from '../../src/shared/scientific-run';
import type {Outcome} from '../../src/shared/scientific-run';
import {createFourBarRun,verifyFourBarRun,fourBarSnapshot,fourBarModel} from './model';
import type {FourBarRun,FourBarQuery,FourBarParameters,FourBarRunData} from './model';
import {TAU,contains} from './domain';
import type {Case,CaseCoordinate} from './lesson';
export const degree=Math.PI/180;
export const good=(q:Outcome<FourBarQuery>|null):q is Extract<Outcome<FourBarQuery>,{status:'valid'|'event-limited'}>=>!!q&&(q.status==='valid'||q.status==='event-limited');
export type Capture={observationId:string;run:FourBarRun;cursorRad:number;query:Extract<Outcome<FourBarQuery>,{status:'valid'|'event-limited'}>};
export type SessionState={run:FourBarRun|null;query:Outcome<FourBarQuery>|null;parameters:FourBarParameters;cursorRad:number;pending:boolean;editing:boolean;playing:boolean;direction:1|-1;rate:number;message:string};
const initial:Case={parameters:{lengthsSI:[.055,.025,.060,.040],groundIndex:1,inputIndex:2,branch:1,couplerU:.5,couplerV:0},coordinate:{kind:'angle',thetaRad:60*degree}};
const wrap=(t:number)=>{const x=t%TAU;return x<0?x+TAU:x===0?0:x;};
const circular=(a:number,b:number)=>Math.min(Math.abs(a-b),TAU-Math.abs(a-b));
export function coordinate(run:FourBarRun,c:CaseCoordinate):number{
  if(c.kind==='angle')return c.thetaRad;
  if(run.result.status!=='valid'&&run.result.status!=='event-limited')throw Error('Event unavailable');
  const e=run.result.data.domain.events.find(x=>x.kind===c.eventKind&&(c.selection==='seam'?x.thetaRad===0:c.selection==='pi'?x.thetaRad===Math.PI:c.selection==='first-half'?x.thetaRad>0&&x.thetaRad<Math.PI:x.thetaRad>Math.PI&&x.thetaRad<TAU));
  if(!e)throw Error('Event unavailable');return e.thetaRad;
}
function recovery(run:FourBarRun,old:number):number{
  if(good(fourBarModel.query(run,old)))return old;
  if(run.result.status!=='valid'&&run.result.status!=='event-limited')return old;
  const d=run.result.data.domain, options:number[]=[];
  for(const e of d.events)if(e.kind!=='coincident')options.push(e.thetaRad);
  for(const i of d.regularIntervals){
    const a=i.startRad===0?0:i.startRad+1e-6,b=i.endRad===TAU?TAU:i.endRad-1e-6;
    for(const x of [old,old-TAU,old+TAU])options.push(a<=b?Math.max(a,Math.min(b,x)):(i.startRad+i.endRad)/2);
  }
  return options.filter(x=>good(fourBarModel.query(run,x))).map(x=>x===TAU?0:x).sort((a,b)=>circular(a,old)-circular(b,old)||a-b)[0]??old;
}
export class FourBarSession{
  private admission=new LatestRunAdmission<FourBarParameters,FourBarRunData>();
  private generation=0;
  private history:Case[]=[];
  private baseline:Case=immutableJson(initial);
  private departure=0;
  private lastCommitted:Case|null=null;
  private listeners=new Set<()=>void>();
  private state:SessionState={run:null,query:null,parameters:initial.parameters,cursorRad:60*degree,pending:false,editing:false,playing:false,direction:1,rate:1,message:''};
  get=()=>this.state;
  subscribe=(fn:()=>void)=>{this.listeners.add(fn);return ()=>{this.listeners.delete(fn);};};
  private set(patch:Partial<SessionState>){this.state={...this.state,...patch};for(const f of this.listeners)f();}
  private cancel(){this.generation++;this.admission.cancel();this.departure=0;}
  dispose(){this.cancel();this.lastCommitted=null;this.history=[];this.set({pending:false,playing:false,run:null,query:null});}
  cancelPending(){this.cancel();this.set({pending:false,playing:false,...(this.state.pending?{run:null,query:null,message:'Calculation cancelled.'}:{})});}
  editCursor(){this.pause();if(this.state.run&&!this.state.editing&&!this.state.pending)this.set({query:null,message:'Commit the input angle.'});}
  edit(){if(!this.state.editing&&this.state.run)this.lastCommitted=immutableJson({parameters:this.state.parameters,coordinate:{kind:'angle',thetaRad:this.state.cursorRad}});this.cancel();this.set({editing:true,pending:false,playing:false,run:null,query:null,message:'Apply or cancel the edits.'});}
  async apply(c:Case,opts:{entry?:boolean;recover?:boolean;remember?:boolean;resetCase?:Case}={}):Promise<boolean>{
    const previous=this.state;
    this.cancel();const generation=this.generation;
    const previousCase=previous.run?immutableJson({parameters:previous.parameters,coordinate:{kind:'angle' as const,thetaRad:previous.cursorRad}}):this.lastCommitted;
    if(previousCase)this.lastCommitted=previousCase;
    this.set({pending:true,editing:false,playing:false,run:null,query:null,message:'Calculating position…'});
    try{
      const snapshot=fourBarSnapshot(c.parameters);
      const admission=await this.admission.request(snapshot,(input)=>createFourBarRun(input));
      if(generation!==this.generation)return false;
      if(admission.kind!=='admitted')throw Error(admission.kind==='failed'?admission.message:'Calculation superseded.');
      const run=await verifyFourBarRun(admission.run); // brand the regenerated immutable owner object
      if(generation!==this.generation)return false;
      let theta=coordinate(run,c.coordinate),message='';
      if(opts.recover&&Number.isFinite(theta)){const next=recovery(run,theta);if(next!==theta)message='Angle moved to a reachable position.';theta=next;}
      if(opts.remember!==false&&previousCase){this.history.push(previousCase);if(this.history.length>30)this.history.shift();}
      this.lastCommitted=immutableJson({parameters:run.input.parametersSI,coordinate:{kind:'angle',thetaRad:theta}});
      if(opts.entry)this.baseline=immutableJson(opts.resetCase??c);
      const admitted=run.result.status==='valid'||run.result.status==='event-limited';
      this.set({run,parameters:run.input.parametersSI,cursorRad:theta,query:admitted?fourBarModel.query(run,theta):null,pending:false,message,...(opts.entry?{direction:1 as const,rate:1}:{})});return true;
    }catch(error){if(generation===this.generation)this.set({pending:false,editing:true,message:error instanceof Error?error.message:'Calculation failed.'});return false;}
  }
  async reset(){this.departure=0;this.set({direction:1,rate:1});return this.apply(this.baseline,{remember:false});}
  async undo(){const c=this.history.pop();return c?this.apply(c,{remember:false}):false;}
  async cancelEdit(){const {parameters,cursorRad}=this.state;return this.apply(this.lastCommitted??{parameters,coordinate:{kind:'angle',thetaRad:cursorRad}},{remember:false});}
  scrub(theta:number){this.departure=0;const s=this.state;if(!s.run||s.pending||s.editing)return;if(!Number.isFinite(theta)||theta<0||theta>TAU){this.set({playing:false,query:null,message:'Enter an angle from 0 to 360 degrees.'});return;}const admitted=s.run.result.status==='valid'||s.run.result.status==='event-limited';this.set({playing:false,cursorRad:theta,query:admitted?fourBarModel.query(s.run,theta):null,message:''});}
  setRate(rate:number){if([.25,.5,1,2].includes(rate))this.set({rate});}
  pause(){this.departure=0;this.set({playing:false});}
  private eventDirection():1|-1|null{
    const {run,cursorRad}=this.state;if(!run||(run.result.status!=='valid'&&run.result.status!=='event-limited'))return null;
    const e=run.result.data.domain.events.find(x=>x.thetaRad===(cursorRad===TAU?0:cursorRad));
    if(!e||e.kind==='coincident'||e.feasibleBefore===e.feasibleAfter)return null;
    return e.feasibleAfter?1:-1;
  }
  reverse(){const d=this.eventDirection();this.departure=0;this.set({direction:d??(this.state.direction===1?-1:1),playing:false});}
  play(){const s=this.state;if(s.pending||s.editing||!good(s.query))return;if(s.query.status==='event-limited'&&this.eventDirection()!==s.direction)return;this.set({playing:true});}
  step(direction:1|-1){this.pause();this.advance(direction*degree);}
  tick(seconds:number){if(this.state.playing&&Number.isFinite(seconds)&&seconds>=0)this.advance(seconds*30*degree*this.state.rate*this.state.direction);}
  private advance(delta:number){
    const s=this.state;if(!s.run||!good(s.query)||s.pending||s.editing||delta===0||!Number.isFinite(delta))return;
    const r=s.run;if(r.result.status!=='valid'&&r.result.status!=='event-limited')return;
    const d=r.result.data.domain,dir=delta>0?1:-1,from=s.cursorRad;
    if(s.query.status==='event-limited'){if(this.eventDirection()!==dir){this.pause();return;}this.departure+=delta;delta=this.departure;}
    const magnitude=Math.abs(delta);
    const events=d.events.map(e=>({e,distance:dir===1?wrap(e.thetaRad-from):wrap(from-e.thetaRad)})).filter(x=>x.distance>0).sort((a,b)=>a.distance-b.distance);
    const next=events[0];if(next&&next.distance<=magnitude){this.scrub(next.e.thetaRad);this.set({message:'Motion stops at the exact event.'});return;}
    const theta=wrap(from+delta),q=fourBarModel.query(r,theta);
    if(q.status==='valid'){
      // A valid endpoint alone cannot authorize crossing a gap. Events and seam policy above bound the path.
      const current=d.regularIntervals.find(i=>contains(i,from));
      const target=d.regularIntervals.find(i=>contains(i,theta));
      if(s.query.status==='valid'&&current!==target&&(!d.seamRegular||!(dir===1?current?.endRad===TAU&&target?.startRad===0:current?.startRad===0&&target?.endRad===TAU))){this.pause();return;}
      this.departure=0;this.set({cursorRad:theta,query:q,message:''});return;
    }
    if(s.query.status==='event-limited'&&q.status==='singular')return; // accumulate departure from exact event
    this.pause();this.set({cursorRad:theta,query:q,message:'Choose a reachable regular angle.'});
  }
  capture():Capture{
    const s=this.state;if(s.pending||s.editing||s.playing||!s.run||!good(s.query))throw Error('Pause at a current valid position before recording.');
    return immutableJson({observationId:crypto.randomUUID(),run:s.run,cursorRad:s.cursorRad,query:s.query});
  }
}
