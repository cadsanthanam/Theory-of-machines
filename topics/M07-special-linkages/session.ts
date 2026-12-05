import {canonicalJson,createRun,immutableJson} from '../../src/shared/scientific-run';
import type {Outcome,Snapshot} from '../../src/shared/scientific-run';
import {LatestRunAdmission} from '../../src/shared/run-admission';
import type {RunBuilder} from '../../src/shared/run-admission';
import {DEG,contains,modeOf,query,snapshot,solve,validateSnapshot} from './model';
import type {Domain,Mode,Parameters,Pose,SpecialRun} from './model';
export type Case = {parameters:Parameters;q:number};
export const defaults:Record<Mode,Case>={W:{parameters:{rockerSI:.1,shape:'W1',halfWindowRad:10*DEG},q:0},P:{parameters:{crankSI:.1},q:0},T:{parameters:{linkSI:.1},q:30*DEG},S:{parameters:{trackSI:1.5,wheelbaseSI:3,turnSide:'left'},q:45*DEG}};
export type SessionState = Readonly<{current:Case;run:SpecialRun|null;result:Outcome<Pose>|null;phase:'idle'|'pending'|'admitted'|'invalid'|'failed';playing:boolean;direction:1|-1;rate:.25|.5|1|2;message:string;history:readonly Case[]}>;
export type Capture = {run:SpecialRun;cursorSI:number;query:Outcome<Pose>};
export const buildRun:RunBuilder<Parameters,Domain>=async(input)=>createRun(input,validateSnapshot,solve);
export const admitted=(r:Outcome<unknown>|null):boolean=>r?.status==='valid'||r?.status==='event-limited';
export const sameCase=(a:Case,b:Case):boolean=>a.q===b.q&&canonicalJson(snapshot(a.parameters))===canonicalJson(snapshot(b.parameters));
function adjacent(x:number,direction:1|-1):number{
 if(x===0)return direction*Number.MIN_VALUE;
 const floats=new Float64Array([x]),bits=new BigUint64Array(floats.buffer);bits[0]=bits[0]!+BigInt(Math.sign(x)===direction?1:-1);return floats[0]!;
}
function recover(run:SpecialRun,q:number):{q:number;message:string}{
 if(!admitted(run.result)||run.result.status!=='valid'&&run.result.status!=='event-limited')return {q,message:''};
 if(admitted(query(run,q)))return {q,message:''};
 const d=run.result.data,choices=d.queryValidIntervals.map(i=>contains(i,q)?q:q<=i.minSI?(i.includeMin?i.minSI:adjacent(i.minSI,1)):(i.includeMax?i.maxSI:adjacent(i.maxSI,-1)));
 choices.sort((a,b)=>Math.abs(a-q)-Math.abs(b-q)||a-b);
 const nearest=choices[0];if(nearest!==undefined&&admitted(query(run,nearest)))return {q:nearest,message:'Moved to the nearest admitted angle.'};
 const mids=d.queryValidIntervals.map(i=>i.minSI+(i.maxSI-i.minSI)/2).sort((a,b)=>Math.abs(a-q)-Math.abs(b-q)||a-b);
 const midpoint=mids.find(x=>admitted(query(run,x)));return midpoint===undefined?{q,message:'No admitted position was recovered.'}:{q:midpoint,message:'Moved to a regular interval midpoint for numerical recovery.'};
}
export class SpecialSession {
 private readonly admission=new LatestRunAdmission<Parameters,Domain>();
 private readonly listeners=new Set<()=>void>();
 private state:SessionState;
 private previous:Case|null=null;
 private resetCase:Case;
 constructor(initial:Case=defaults.P,private readonly builder:RunBuilder<Parameters,Domain>=buildRun){this.resetCase=immutableJson(initial);this.state=immutableJson({current:initial,run:null,result:null,phase:'idle',playing:false,direction:1,rate:1,message:'',history:[]});}
 subscribe=(f:()=>void)=>{this.listeners.add(f);return ()=>{this.listeners.delete(f);};};
 getSnapshot=()=>this.state;
 private update(patch:Partial<SessionState>){this.state=Object.freeze({...this.state,...patch,...(patch.current?{current:immutableJson(patch.current)}:{}),...(patch.history?{history:immutableJson(patch.history)}:{})});this.listeners.forEach(f=>f());}
 async start(){await this.commit(this.state.current,false,false);}
 stop(){this.admission.cancel();this.update({playing:false,run:null,result:null,phase:'idle'});}
 invalidate(message='Finish editing the input.'){this.admission.cancel();this.update({phase:'invalid',playing:false,run:null,result:null,message});}
 async commit(next:Case,record=true,recoverCursor=true){
  let input:Snapshot<Parameters>;try{input=snapshot(next.parameters);if(!Number.isFinite(next.q))throw Error('Invalid angle');}catch{this.invalidate('Check the value and its allowed range.');return;}
  const current={parameters:input.parametersSI,q:next.q};
  const history=record&&this.previous&&!sameCase(this.previous,current)?[...this.state.history,this.previous].slice(-30):this.state.history;
  this.update({current,history,run:null,result:null,phase:'pending',playing:false,message:'Preparing the geometry…'});
  const outcome=await this.admission.request(input,this.builder);
  if(outcome.kind==='obsolete')return;
  if(outcome.kind==='failed'){this.update({phase:'failed',message:outcome.message});return;}
  const run=outcome.run,choice=recoverCursor?recover(run,current.q):{q:current.q,message:''},q=choice.q,result=query(run,q);
  this.previous=immutableJson({parameters:input.parametersSI,q});
  this.update({current:this.previous,run,result,phase:'admitted',playing:false,message:choice.message||result.diagnostics[0]?.message||''});
 }
 async open(next:Case){this.resetCase=immutableJson(next);await this.commit(next,true,false);}
 async reset(){await this.commit(this.resetCase,true,false);}
 async undo(){const h=this.state.history,last=h[h.length-1];if(!last)return;this.update({history:h.slice(0,-1)});await this.commit(last,false,false);}
 setCursor(q:number){this.pause();this.move(q);}
 private move(q:number,keepPlaying=false){const {run,phase,current}=this.state;if(!run||phase!=='admitted')return;
  if(!Number.isFinite(q)){this.invalidate('Check the angle.');return;}
  const result=query(run,q);this.previous=immutableJson({parameters:current.parameters,q});this.update({current:this.previous,result,playing:keepPlaying&&result.status==='valid',message:result.diagnostics[0]?.message||''});
 }
 pause(){if(this.state.playing)this.update({playing:false});}
 setDirection(direction:1|-1){this.pause();this.update({direction});}
 setRate(rate:.25|.5|1|2){this.update({rate});}
 play(){const {run,result,phase}=this.state;if(phase==='admitted'&&run&&result?.status==='valid')this.update({playing:true});}
 step(direction:1|-1){this.pause();this.advance(direction*DEG,false);}
 tick(seconds:number){if(!this.state.playing||!Number.isFinite(seconds)||seconds<=0)return;this.advance(this.state.direction*20*DEG*seconds*this.state.rate,true);}
 private advance(delta:number,playing:boolean){const {run,current,result}=this.state;if(!run||run.result.status!=='valid'&&run.result.status!=='event-limited')return;
  const d=run.result.data,q=current.q,target=Math.max(d.requested.minSI,Math.min(d.requested.maxSI,q+delta));
  if(!admitted(result)&&!d.events.some(e=>e.q===q))return;
  if(d.events.some(e=>e.q===q)&&!admitted(query(run,target)))return;
  const approaching=d.events.filter(e=>e.kind!=='straight'&&((delta>0&&q<e.q&&target>=e.guardMin)||(delta<0&&q>e.q&&target<=e.guardMax))).sort((a,b)=>Math.abs(a.q-q)-Math.abs(b.q-q));
  const first=approaching[0];if(first){this.move(first.q,false);this.update({message:'Paused at the exact limiting position. '+(this.state.result?.diagnostics[0]?.message??'')});return;}
  this.move(target,playing&&target!==d.requested.minSI&&target!==d.requested.maxSI);
 }
 capture(diagnosticOnly=false):Capture{
  const {run,phase,playing,result,current}=this.state;
  if(phase!=='admitted'||playing||!run||!result||!admitted(run.result))throw Error('Pause at an admitted case before recording.');
  if(diagnosticOnly?result.status!=='underdetermined':!admitted(result))throw Error('No matching admissible observation.');
  return immutableJson({run,cursorSI:current.q,query:result});
 }
 get mode(){return modeOf(this.state.current.parameters);}
}
