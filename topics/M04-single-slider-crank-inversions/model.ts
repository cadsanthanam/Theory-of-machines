import {Arithmetic, adjacent, Uncertified} from './numeric';
import type {Interval} from './numeric';
import {immutableJson} from '../../src/shared/scientific-run';
import type {Diagnostic, Failure, Model, Outcome, Snapshot, Run} from '../../src/shared/scientific-run';

export const MODEL_ID='m04-rrrp-position', MODEL_VERSION='0.1.0', CONVENTION='m04-planar-ground-v1';
export const modes=['frame','crank','rod','slider'] as const;
export type Mode=typeof modes[number];
export type Parameters={mode:Mode;r:number;l:number;e:number;branch:1|-1};
export type Vec=[number,number];
export type Validity='valid'|'inapplicable'|Failure;
export type Pose={O:Vec|null;A:Vec|null;B:Vec|null;F:Vec|null;theta:[number|null,number|null,number|null,number|null];s:number|null;x:number|null;h:number|null;p:number|null;D:number|null;guideUnit:Vec|null;normalizedClosure:number|null;groundId:string;branch:1|-1;eventId:string|null;quantityValidity:Record<string,Validity>;errorBounds:Record<string,number>;locallyDifferentiable:boolean};
export type Definition={type:'cardinal';index:number}|{type:'branch';hSign:1|-1;cosSign:1|-1}|{type:'stroke';extreme:'outer'|'inner'}|{type:'swing';side:1|-1};
export type Event={id:string;physicalId:string;qRad:number;definition:Definition;kinds:string[];angleEnclosure:{loNumerator:string;hiNumerator:string;fractionBits:number};leftFeasible:boolean;rightFeasible:boolean;branchType:'crossing'|'touch'|'isolated'|null};
export type DomainInterval={minSI:number;maxSI:number;includeMin:boolean;includeMax:boolean};
export type Row={qRad:number;isGrid:boolean;eventId:string|null;outcome:Outcome<Pose>};
export type Domain={intervals:DomainInterval[];events:Event[];periodic:true;seamRegular:boolean;rows:Row[];stroke:number|null;minS:number|null;maxS:number|null;swing:number|null;guideMotion:string;errorBounds:Record<string,number>};
export type PositionRun=Run<Parameters,Domain>;
const cardinal=[0,Math.PI/2,Math.PI,3*Math.PI/2,2*Math.PI] as const;
export const TURN=cardinal[4];
export const topology=Object.freeze({L1:'member carrying O and guide',L2:'OA',L3:'AB',L4:'member carrying B',R12:'O',R23:'A',R34:'B',P41:'common guide'});
export const home=():Parameters=>({mode:'frame',r:.05,l:.15,e:0,branch:1});
export function radians(deg:number):number{if(!Number.isFinite(deg)||deg<0||deg>360)throw new InputError('invalid-input','Angle must be 0–360 degrees.');const i=deg/90;return Number.isInteger(i)?cardinal[i]!:deg*Math.PI/180;}
const ground:Record<Mode,string>={frame:'L1',crank:'L2',rod:'L3',slider:'L4'};
const exact=(v:unknown,keys:readonly string[]):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
class InputError extends Error{constructor(readonly status:'invalid-input'|'unsupported',message:string){super(message);}}
const invalid=(message:string):never=>{throw new InputError('invalid-input',message);};
function checkedJson(raw:unknown):unknown{try{return immutableJson(raw);}catch{return invalid('Input must be finite plain JSON.');}}
function parameters(raw:unknown):Parameters{
 const v=checkedJson(raw);if(!exact(v,['mode','r','l','e','branch']))return invalid('Enter all five mechanism parameters.');
 const {mode,r,l,e,branch}=v;if(!modes.includes(mode as Mode)||typeof r!=='number'||typeof l!=='number'||typeof e!=='number'||r<.02||r>.12||l<.04||l>.3||e<-.08||e>.08||(branch!==1&&branch!==-1))return invalid('Enter valid dimensions, grounding and assembly root.');
 if(mode!=='frame'&&e!==0)return invalid('This inversion requires a centered guide.');if(mode==='rod'&&branch!==1)return invalid('The rod-fixed chart uses the positive guide direction only.');
 return {mode:mode as Mode,r,l,e,branch};
}
export function validateSnapshot(raw:unknown):Snapshot<Parameters>{
 const v=checkedJson(raw);if(!exact(v,['topicId','modelId','modelVersion','schemaVersion','conventionId','parametersSI','solverConfig'])||v.topicId!=='M04'||v.modelId!==MODEL_ID||v.conventionId!==CONVENTION||!exact(v.solverConfig,[])||typeof v.modelVersion!=='string'||typeof v.schemaVersion!=='number'||!Number.isInteger(v.schemaVersion))return invalid('Invalid position snapshot.');
 if(v.modelVersion!==MODEL_VERSION||v.schemaVersion!==1)throw new InputError('unsupported','This position model version is not supported.');
 return immutableJson({topicId:'M04',modelId:MODEL_ID,modelVersion:MODEL_VERSION,schemaVersion:1,conventionId:CONVENTION,parametersSI:parameters(v.parametersSI),solverConfig:{}});
}
export function snapshot(p:Parameters):Snapshot<Parameters>{return validateSnapshot({topicId:'M04',modelId:MODEL_ID,modelVersion:MODEL_VERSION,schemaVersion:1,conventionId:CONVENTION,parametersSI:p,solverConfig:{}});}
const diagnostic=(code:string,message:string,fields:string[]=[]):Diagnostic=>({code,message,fields});
function failure<T>(status:Failure,message:string,data?:Partial<T>):Outcome<T>{return data===undefined?{status,diagnostics:[diagnostic(status,message)]}:{status,data,diagnostics:[diagnostic(status,message)]};}
function checked<T>(f:()=>Outcome<T>):Outcome<T>{try{return f();}catch(err){return failure(err instanceof InputError?err.status:'nonconverged',err instanceof InputError?err.message:'The configuration cannot be resolved accurately.');}}
const normal=new Arithmetic(224), precise=new Arithmetic(2304);
function retry<T>(fn:(a:Arithmetic)=>T):T{try{return fn(normal);}catch(e){if(!(e instanceof Uncertified))throw e;return fn(precise);}}
const signAbs=(a:Interval):Interval=>a.lo>=0n?a:a.hi<=0n?{lo:-a.hi,hi:-a.lo}:{lo:0n,hi:-a.lo>a.hi?-a.lo:a.hi};
const isZero=(a:Interval)=>a.lo===0n&&a.hi===0n;
const equalExact=(a:Interval,b:Interval)=>a.lo===a.hi&&b.lo===b.hi&&a.lo===b.lo;
function globalClass(p:Parameters,a=precise){const r=a.from(p.r),l=a.from(p.l),e=a.from(Math.abs(p.e));return {regular:p.mode==='rod'?p.r!==p.l:a.sign(a.sub(a.sub(l,r),e))>0,any:p.mode==='rod'||a.sign(a.sub(a.add(l,r),e))>=0};}
type Trig={c:Interval;t:Interval};
function cardinalTrig(a:Arithmetic,index:number):Trig{const cs=[1,0,-1,0,1],ts=[0,1,0,-1,0];return {c:a.integer(cs[index]!),t:a.integer(ts[index]!)};}
function ordinaryTrig(a:Arithmetic,q:number):Trig{const i=cardinal.findIndex(x=>x===q);if(i>=0)return cardinalTrig(a,i);const t=a.from(q);return {c:a.trig(t,true),t:a.trig(t)};}
function strokeMagnitudes(a:Arithmetic,p:Parameters):[Interval,Interval]{const r=a.from(p.r),l=a.from(p.l),e2=a.square(a.from(p.e));return [a.sqrt(a.sub(a.square(a.sub(l,r)),e2)),a.sqrt(a.sub(a.square(a.add(l,r)),e2))];}
function eventTrig(a:Arithmetic,p:Parameters,d:Definition):Trig{
 const r=a.from(p.r),l=a.from(p.l),e=a.from(p.e),one=a.integer(1);
 switch(d.type){
  case 'cardinal':return cardinalTrig(a,d.index);
  case 'branch':{const t=a.div(a.sub(e,a.mul(a.integer(d.hSign),l)),r);return {t,c:a.mul(a.integer(d.cosSign),a.sqrt(a.sub(one,a.square(t))))};}
  case 'stroke':{const outer=d.extreme==='outer',m=strokeMagnitudes(a,p)[outer?1:0],rho=outer?a.add(l,r):a.sub(l,r),k=outer?1:-1;return {c:a.div(a.mul(a.integer(k*p.branch),m),rho),t:a.div(a.mul(a.integer(k),e),rho)};}
  case 'swing':{const c=a.div(r,l);return {c,t:a.mul(a.integer(d.side),a.sqrt(a.sub(one,a.square(c))))};}
 }
}
function angle(a:Arithmetic,t:Trig):Interval{let q=a.atan2(t.t,t.c);if(q.hi<0n)q=a.add(q,a.mul(a.integer(2),a.pi()));return q;}
function eventAngle(a:Arithmetic,p:Parameters,d:Definition):Interval{return d.type==='cardinal'?a.div(a.mul(a.pi(),a.integer(d.index)),a.integer(2)):angle(a,eventTrig(a,p,d));}
function geometricFeasible(p:Parameters,q:number):boolean{
 if(p.mode==='rod')return !(p.r===p.l&&(q===0||q===TURN));
 return retry(a=>{const {t}=ordinaryTrig(a,q),h=a.sub(a.from(p.e),a.mul(a.from(p.r),t));return a.sign(a.sub(a.from(p.l),signAbs(h)))>=0;});
}
function makeCatalogue(p:Parameters,regular:boolean):{events:Event[];intervals:DomainInterval[];seamRegular:boolean}{
 const a=normal,r=a.from(p.r),l=a.from(p.l),e=a.from(p.e),events:Event[]=[];
 function add(d:Definition,kind:string,physicalId:string){
  const q=eventAngle(a,p,d),v=d.type==='cardinal'?cardinal[d.index]!:a.alias(q);
  if(d.type!=='cardinal'&&cardinal.some(c=>c===v))throw new Uncertified('Distinct event collides with canonical angle');
  const existing=events.find(x=>x.qRad===v);if(existing){if(d.type!=='cardinal'||existing.definition.type!=='cardinal'||d.index!==existing.definition.index)throw new Uncertified('Distinct event representatives collide');if(!existing.kinds.includes(kind))existing.kinds.push(kind);if(kind!=='seam')existing.physicalId=physicalId;return;}
  events.push({id:d.type==='cardinal'?`cardinal-${d.index}`:physicalId,physicalId,qRad:v,definition:d,kinds:[kind],angleEnclosure:a.bound(q),leftFeasible:false,rightFeasible:false,branchType:null});
 }
 const card=(i:number,k:string,id:string)=>add({type:'cardinal',index:i},k,id);
 const seam=(k:string,id:string)=>{card(0,k,id);card(4,k,id);};
 seam('seam','seam');
 if(p.mode==='rod'){
  if(p.r===p.l)seam('orientation-underdetermined','rod-coincidence');
  else{seam('stroke-min','stroke-min');card(2,'stroke-max','stroke-max');if(p.r<p.l)for(const side of [-1,1] as const)add({type:'swing',side},'guide-extremum',`swing-${side}`);else seam('orientation-wrap','rod-wrap');}
 }else if(regular){
  if(p.e===0){seam('stroke-max','stroke-at-seam');card(2,'stroke-min','stroke-at-pi');}
  else for(const extreme of ['outer','inner'] as const)add({type:'stroke',extreme},(extreme==='outer')===(p.branch===1)?'stroke-max':'stroke-min',`stroke-${extreme}`);
 }else{
  for(const hSign of [-1,1] as const){const n=a.sub(e,a.mul(a.integer(hSign),l)),id=`root-h${hSign}`;const above=a.sign(a.sub(n,r)),below=a.sign(a.add(n,r));if(above>0||below<0)continue;
   if(above===0){card(1,'branch-meeting',id);continue;}if(below===0){card(3,'branch-meeting',id);continue;}if(isZero(n)){seam('branch-meeting',id+'-seam');card(2,'branch-meeting',id+'-pi');continue;}
   for(const cosSign of [-1,1] as const)add({type:'branch',hSign,cosSign},'branch-meeting',id+`-c${cosSign}`);
  }
 }
 events.sort((x,y)=>x.qRad-y.qRad);
 const endpoint=events.map(v=>!v.kinds.includes('orientation-underdetermined')&&(v.kinds.includes('branch-meeting')||geometricFeasible(p,v.qRad)));
 const cells:boolean[]=[];for(let i=0;i<events.length-1;i++){
  const left=events[i]!,right=events[i+1]!;if(BigInt(left.angleEnclosure.hiNumerator)>=BigInt(right.angleEnclosure.loNumerator))throw new Uncertified('Event enclosures overlap');
  const first=adjacent(left.qRad,1),last=adjacent(right.qRad,-1);if(first>last||first>=right.qRad||last<=left.qRad)throw new Uncertified('No representable interior coordinate');
  const mid=left.qRad+(right.qRad-left.qRad)/2;if(mid<=left.qRad||mid>=right.qRad)throw new Uncertified('No interior sample');
  const feasible=geometricFeasible(p,mid);if(geometricFeasible(p,first)!==feasible||geometricFeasible(p,last)!==feasible)throw new Uncertified('Event adjacency mismatch');cells.push(feasible);
 }
 for(let i=0;i<events.length;i++){const v=events[i]!;v.leftFeasible=cells[i===0?cells.length-1:i-1]!;v.rightFeasible=cells[i===events.length-1?0:i]!;if(v.kinds.includes('branch-meeting'))v.branchType=v.leftFeasible&&v.rightFeasible?'touch':v.leftFeasible||v.rightFeasible?'crossing':'isolated';}
 const intervals:DomainInterval[]=[];for(let i=0;i<events.length;i++){
  const q=events[i]!.qRad,prev=intervals.at(-1);if(endpoint[i]&&!cells[i-1]&&!cells[i])intervals.push({minSI:q,maxSI:q,includeMin:true,includeMax:true});
  if(cells[i]){const next=events[i+1]!.qRad;if(prev&&prev.maxSI===q&&prev.includeMax&&endpoint[i]){prev.maxSI=next;prev.includeMax=endpoint[i+1]!;}else intervals.push({minSI:q,maxSI:next,includeMin:endpoint[i]!,includeMax:endpoint[i+1]!});}
 }
 if(intervals.length===0)throw new Uncertified('Feasible interval catalogue empty');
 return {events,intervals,seamRegular:regular};
}
function belongs(intervals:readonly DomainInterval[],q:number):boolean{return intervals.some(i=>(q>i.minSI||(q===i.minSI&&i.includeMin))&&(q<i.maxSI||(q===i.maxSI&&i.includeMax)));}
function poseAt(p:Parameters,q:number,event:Event|undefined):Outcome<Pose>{return retry(a=>{
 const r=a.from(p.r),l=a.from(p.l),e=a.from(p.e),zero=a.integer(0),one=a.integer(1),{c,t}=event?eventTrig(a,p,event.definition):ordinaryTrig(a,q),rc=a.mul(r,c),rt=a.mul(r,t);
 const bounds:Record<string,number>={},valid:Record<string,Validity>={};
 const val=(key:string,i:Interval,atol=1e-10,signed=false)=>{const n=a.value(i,atol,signed);bounds[key]=n.error;valid[key]='valid';return n.value;};
 const vec=(key:string,x:Interval,y:Interval):Vec=>{const v:Vec=[val(key+'.x',x),val(key+'.y',y)];valid[key]='valid';return v;};
 const none=(key:string,status:Validity='inapplicable')=>{valid[key]=status;return null;};
 const direction=a.atan2(t,c);let O:Vec,A:Vec,B:Vec,F:Vec|null,theta:Pose['theta'],s:number,h:number|null=null,D:number|null=null,projection:number|null=null,guideUnit:Vec,locallyDifferentiable=true;
 const common={groundId:ground[p.mode],branch:p.branch,eventId:event?.id??null};
 if(p.mode==='rod'){
  O=vec('O',rc,rt);A=vec('A',zero,zero);B=vec('B',l,zero);F=none('F');
  const crank=a.atan2(a.neg(t),a.neg(c));const theta2=val('theta2',crank),theta3=val('theta3',zero);none('D');none('h');none('p');none('x');
  if(p.r===p.l&&(q===0||q===TURN))return failure<Pose>('underdetermined','The crank pivot and slider pin coincide. Guide direction is not determined.',{...common,O,A,B,F,s:val('s',zero),theta:[none('theta1','underdetermined'),theta2,theta3,none('theta4','underdetermined')],guideUnit:none('guideUnit','underdetermined'),normalizedClosure:none('normalizedClosure','underdetermined'),quantityValidity:valid,errorBounds:bounds,locallyDifferentiable:false});
  let vx=a.sub(l,rc);if(!event&&!cardinal.some(v=>v===q)){const sh=a.trig(a.div(a.from(q),a.integer(2)));vx=a.add(a.sub(l,r),a.mul(a.mul(a.integer(2),r),a.square(sh)));}const vy=a.neg(rt),norm=a.sqrt(a.add(a.square(vx),a.square(vy)));s=val('s',norm,1e-10,true);
  const alpha=val('theta1',a.atan2(vy,vx));valid.theta4='valid';bounds.theta4=bounds.theta1!;theta=[alpha,theta2,theta3,alpha];guideUnit=vec('guideUnit',a.div(vx,norm),a.div(vy,norm));
 }else{
  const tangent=event?.kinds.includes('branch-meeting')===true;
  const hi=tangent&&event.definition.type==='branch'?a.mul(a.integer(event.definition.hSign),l):a.sub(e,rt),gap=a.sub(l,signAbs(hi));const sg=tangent?0:a.sign(gap);
  const discriminant=tangent?zero:a.mul(gap,a.add(l,signAbs(hi)));
  if(p.mode==='frame')h=val('h',hi);else none('h');
  if(sg<0){try{D=val('D',discriminant,1e-12,true);}catch(err){if(!(err instanceof Uncertified))throw err;D=none('D','nonconverged');}const partial:Partial<Pose>={...common,D,h,quantityValidity:valid,errorBounds:bounds,locallyDifferentiable:false};
   if(p.mode==='frame'){partial.O=vec('O',zero,zero);partial.F=vec('F',zero,e);partial.A=vec('A',rc,rt);partial.theta=[val('theta1',zero),val('theta2',direction),none('theta3','infeasible'),val('theta4',zero)];}
   if(p.mode==='crank'){partial.O=vec('O',zero,zero);partial.A=vec('A',r,zero);partial.theta=[val('theta1',direction),val('theta2',zero),none('theta3','infeasible'),val('theta4',direction)];}
   if(p.mode==='slider'){partial.B=vec('B',zero,zero);partial.theta=[val('theta1',zero),val('theta2',direction),none('theta3','infeasible'),val('theta4',zero)];}
   none('s','infeasible');none('p','infeasible');none('normalizedClosure','infeasible');none('guideUnit','infeasible');none('x',p.mode==='frame'?'infeasible':'inapplicable');if(p.mode==='slider'){none('O','infeasible');none('A','infeasible');}else none('B','infeasible');if(p.mode!=='frame')none('F');return failure('infeasible','No assembly at this angle: the rod cannot reach the guide.',partial);
  }
  if(sg===0&&!tangent)throw new Uncertified('No certified symbolic meeting');
  D=val('D',discriminant,1e-12,true);const pi=a.mul(a.integer(p.branch),a.sqrt(discriminant));projection=val('p',pi,1e-10,true);let slide=a.add(rc,pi);
  if(p.e===0&&p.r===p.l&&(isZero(c)||a.sign(c)===-p.branch))slide=zero;
  else if(equalExact(discriminant,a.square(rc))&&!isZero(rc)&&a.sign(rc)===-p.branch)slide=zero;
  s=val('s',slide,1e-10,true);locallyDifferentiable=sg>0;
  const localRodY=p.mode==='crank'?rt:hi;
  const rod=p.mode==='crank'?(isZero(slide)?a.pi():a.atan2(a.add(a.mul(pi,t),a.mul(localRodY,c)),a.sub(a.mul(pi,c),a.mul(localRodY,t)))):a.atan2(localRodY,pi);
  if(p.mode==='frame'){O=vec('O',zero,zero);A=vec('A',rc,rt);F=vec('F',zero,e);B=vec('B',slide,e);theta=[val('theta1',zero),val('theta2',direction),val('theta3',rod),val('theta4',zero)];guideUnit=vec('guideUnit',one,zero);}
  else if(p.mode==='crank'){O=vec('O',zero,zero);A=vec('A',r,zero);B=vec('B',a.mul(slide,c),a.mul(slide,t));F=none('F');theta=[val('theta1',direction),val('theta2',zero),val('theta3',rod),val('theta4',direction)];guideUnit=vec('guideUnit',c,t);}
  else{B=vec('B',zero,zero);O=vec('O',a.neg(slide),zero);A=vec('A',a.sub(rc,slide),rt);F=none('F');theta=[val('theta1',zero),val('theta2',direction),val('theta3',rod),val('theta4',zero)];guideUnit=vec('guideUnit',one,zero);}
 }
 const origin=F??O,transverse=Math.abs((B[0]-origin[0])*(-guideUnit[1])+(B[1]-origin[1])*guideUnit[0]);
 const normalizedClosure=Math.max(Math.abs(Math.hypot(A[0]-O[0],A[1]-O[1])-p.r),Math.abs(Math.hypot(B[0]-A[0],B[1]-A[1])-p.l),transverse)/Math.max(p.r,p.l,Math.abs(p.e));
 if(!Number.isFinite(normalizedClosure)||normalizedClosure>1e-9)throw new Uncertified('Closure residual exceeds tolerance');valid.normalizedClosure='valid';if(p.mode==='frame'){valid.x='valid';bounds.x=bounds.s!;}else none('x');
 return {status:'valid',data:{...common,O,A,B,F,theta,s,x:p.mode==='frame'?s:null,h,p:projection,D,guideUnit,normalizedClosure,quantityValidity:valid,errorBounds:bounds,locallyDifferentiable},diagnostics:locallyDifferentiable?[]:[diagnostic('branch-meeting','The two assembly roots meet here. Position is defined.')]};
 });}
function runMetrics(p:Parameters,regular:boolean){const a=normal,errorBounds:Record<string,number>={};let minS:number|null=null,maxS:number|null=null,stroke:number|null=null,swing:number|null=null;
 const val=(key:string,i:Interval)=>{const x=a.value(i,1e-10,true);errorBounds[key]=x.error;return x.value;};
 if(regular){const r=a.from(p.r),l=a.from(p.l);if(p.mode==='rod'){minS=val('minS',signAbs(a.sub(l,r)));maxS=val('maxS',a.add(l,r));stroke=val('stroke',a.mul(a.integer(2),a.from(Math.min(p.r,p.l))));if(p.r<p.l){const t=a.div(r,l);swing=val('swing',a.mul(a.integer(2),a.atan2(t,a.sqrt(a.sub(a.integer(1),a.square(t))))));}}
  else{const [lo,hi]=strokeMagnitudes(a,p);minS=val('minS',p.branch===1?lo:a.neg(hi));maxS=val('maxS',p.branch===1?hi:a.neg(lo));stroke=val('stroke',a.div(a.mul(a.integer(4),a.mul(l,r)),a.add(hi,lo)));}}
 const guideMotion=p.mode==='frame'||p.mode==='slider'?'fixed':p.mode==='crank'?(regular?'rotating':'restricted'):p.r===p.l?'interrupted':p.r<p.l?'oscillating':'rotating';return {minS,maxS,stroke,swing,guideMotion,errorBounds};
}
function solve(input:Snapshot<Parameters>):Outcome<Domain>{return checked(()=>{
 const p=validateSnapshot(input).parametersSI,{regular,any}=globalClass(p);if(!any)return failure<Domain>('infeasible','No angle assembles with these dimensions.',{intervals:[],events:[],stroke:null,minS:null,maxS:null,swing:null});
 const catalogue=makeCatalogue(p,regular),metrics=runMetrics(p,regular);const grid=new Set(Array.from({length:361},(_,i)=>radians(i)));const angles=[...new Set([...grid,...catalogue.events.map(e=>e.qRad)])].sort((a,b)=>a-b);if(angles.length>373)throw new Uncertified('Grid/event budget');
 const rows:Row[]=[];for(const qRad of angles){const event=catalogue.events.find(x=>x.qRad===qRad);const outcome=checked(()=>poseAt(p,qRad,event));if(outcome.status==='nonconverged'||outcome.status==='invalid-input'||outcome.status==='unsupported')return failure<Domain>('nonconverged','A mandatory angle or event could not be resolved accurately. Choose different dimensions.',{events:catalogue.events,intervals:catalogue.intervals});if((outcome.status==='valid')!==belongs(catalogue.intervals,qRad))throw new Uncertified('Grid and interval membership disagree');rows.push({qRad,isGrid:grid.has(qRad),eventId:event?.id??null,outcome});}
 return {status:regular?'valid':'event-limited',data:{...catalogue,...metrics,periodic:true,rows},diagnostics:[]};
 });}
function query(run:PositionRun,q:number):Outcome<Pose>{return checked(()=>{
 if(typeof q!=='number'||!Number.isFinite(q)||q<0||q>TURN)return failure('invalid-input','Enter an angle from 0 to 360 degrees.');if(run.result.status!=='valid'&&run.result.status!=='event-limited')return failure('invalid-input','No admitted position run.');
 const p=validateSnapshot(run.input).parametersSI,d=run.result.data;const row=d.rows.find(x=>x.qRad===q);if(row)return row.outcome;const event=d.events.find(x=>x.qRad===q),outcome=poseAt(p,q,event);
 if(outcome.status==='valid'&&!belongs(d.intervals,q)||outcome.status==='infeasible'&&belongs(d.intervals,q))return failure('nonconverged','Position and interval membership disagree.');return outcome;
 });}
export const model:Extract<Model<Parameters,Domain,Pose>,{kind:'swept'}>={kind:'swept',validate(raw){try{return {ok:true,value:parameters(raw)};}catch{return {ok:false,diagnostics:[diagnostic('invalid-input','Enter valid mechanism dimensions.',['parametersSI'])]};}},solve,query};
