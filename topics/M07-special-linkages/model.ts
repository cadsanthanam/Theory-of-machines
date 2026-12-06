import { canonicalJson, createRun, immutableJson, snapshotIdentity } from '../../src/shared/scientific-run';
import type { Diagnostic, Failure, Model, Numeric, Outcome, Run, Snapshot } from '../../src/shared/scientific-run';

import {fourBarSnapshot,createFourBarRun,verifyFourBarRun,fourBarModel,modelId as ownerModelId,modelVersion as ownerVersion} from '../M03-four-bar/model';
import type {FourBarRun} from '../M03-four-bar/model';

// Coordinator-authorized Q3a composition only. The M03 files remain on their own branch.
export const WATT_OWNER = Object.freeze({commit:'1febdfe20c8246d0a249a614ef75d9e773cfe5f0',modelBlob:'f9fdd81fa8ad122f8f1da9c8f91553ed432b587f',domainBlob:'0a24cdbd10031ffc6ac44de5081aa5d98fc5430b',modelId:'M03-planar-four-bar-exact',version:'1.3.0-draft'});
export const DEG = Math.PI / 180;
export const GUARD = 1e-10;
export const VERSION = '0.1.0-draft';
export const CONVENTION = 'planar-ccw-x-right-y-up';
export const MODEL_IDS = ['M07-watt-path', 'M07-peaucellier-path', 'M07-knee-toggle', 'M07-ideal-steering'] as const;
export type Mode = 'W' | 'P' | 'T' | 'S';
export type Parameters = { rockerSI:number; shape:'W1'|'W2'; halfWindowRad:number } | { crankSI:number } | { linkSI:number } | { trackSI:number; wheelbaseSI:number; turnSide:'left'|'right' };
export type Point = readonly [number,number];
export type Interval = {minSI:number; maxSI:number; includeMin:boolean; includeMax:boolean};
export type Event = {q:number; kind:'collapse'|'tangent'|'alignment'|'straight'; guardMin:number; guardMax:number};
export type Pose = {mode:Mode; q:number; anchors:Record<string,Point>; quantities:Record<string,Numeric>; vectors:Record<string,Point>; radii:Numeric[]; intercepts:Numeric[]};
export type Sample = {q:number; result:Outcome<Pose>};
export type Grid = {stepRad:number; count:number; regularCount:number; E:Numeric; S:Numeric; relativeError:Numeric; segmentSpans:Numeric[]};
export type Domain = {owner?:{commit:string;run:FourBarRun};mode:Mode; requested:Interval; candidateIntervals:Interval[]; regularIntervals:Interval[]; queryValidIntervals:Interval[]; events:Event[]; isolatedCollapse:number[]; effective:Record<string,number|string>; grids:Grid[]; samplingNotice:boolean; periodic:false};
export type SpecialRun = Run<Parameters,Domain>;
const modes:readonly Mode[]=['W','P','T','S'];
const plain=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype;
const exact=(v:unknown,keys:readonly string[]):v is Record<string,unknown>=>plain(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const diag=(code:string,message:string,fields:string[]=[]):Diagnostic=>({code,message,fields});
const badInput=()=>diag('M07_INPUT','Check the highlighted value and its allowed range.',['parametersSI']);
const failure=<T>(status:Failure,d:Diagnostic):Outcome<T>=>({status,diagnostics:[d]});
const good=<T>(data:T,d?:Diagnostic):Outcome<T>=>({status:d?'event-limited':'valid',data,diagnostics:d?[d]:[]});
const val=(valueSI:number,unitSI:string):Numeric=>{if(!Number.isFinite(valueSI))throw Error('Nonfinite result');return {valueSI,unitSI,status:'valid'};};
const missing=(unitSI:string,status:Failure,reason:string):Numeric=>({valueSI:null,unitSI,status,reason});
const numerical=()=>diag('M07_NUMERICAL','The geometry check failed. Reset the case or choose another setting.');
const nearEvent=()=>diag('M07_NEAR_EVENT','The joints are too close to a limiting configuration for a reliable position. Select the limit or move away.');
const tick=(v:unknown,scale:number,min:number,max:number,step:number):number=>{
 if(typeof v!=='number'||!Number.isFinite(v))throw Error('Invalid number');
 const n=Math.round(v*scale);
 if(Math.abs(v*scale-n)>1e-9||n<min||n>max||(n-min)%step!==0)throw Error('Outside declared grid');
 return n/scale;
};
export function modeOf(p:Parameters):Mode {return 'rockerSI'in p?'W':'crankSI'in p?'P':'linkSI'in p?'T':'S';}
export function validateParameters(raw:unknown):Parameters {
 raw=immutableJson(raw);
 if(exact(raw,['rockerSI','shape','halfWindowRad'])){
  if((raw.shape!=='W1'&&raw.shape!=='W2')||typeof raw.halfWindowRad!=='number'||![5,10,15,20].some(n=>n*DEG===raw.halfWindowRad))throw Error('Invalid Watt parameters');
  return {rockerSI:tick(raw.rockerSI,1000,80,120,5),shape:raw.shape,halfWindowRad:raw.halfWindowRad};
 }
 if(exact(raw,['crankSI']))return {crankSI:tick(raw.crankSI,1000,60,130,1)};
 if(exact(raw,['linkSI']))return {linkSI:tick(raw.linkSI,1000,50,150,5)};
 if(exact(raw,['trackSI','wheelbaseSI','turnSide'])&&(raw.turnSide==='left'||raw.turnSide==='right'))return {trackSI:tick(raw.trackSI,10,8,20,1),wheelbaseSI:tick(raw.wheelbaseSI,10,20,40,1),turnSide:raw.turnSide};
 throw Error('Unknown parameter fields');
}
export function validateSnapshot(raw:unknown):Snapshot<Parameters> {
 raw=immutableJson(raw);
 if(!exact(raw,['topicId','modelId','modelVersion','schemaVersion','conventionId','parametersSI','solverConfig'])||raw.topicId!=='M07'||raw.modelVersion!==VERSION||raw.schemaVersion!==1||raw.conventionId!==CONVENTION||!exact(raw.solverConfig,['sampleStepRad'])||raw.solverConfig.sampleStepRad!==DEG)throw Error('Unsupported M07 snapshot');
 const parametersSI=validateParameters(raw.parametersSI),modelId=MODEL_IDS[modes.indexOf(modeOf(parametersSI))]!;
 if(raw.modelId!==modelId)throw Error('Model and parameter mismatch');
 return {topicId:'M07',modelId,modelVersion:VERSION,schemaVersion:1,conventionId:CONVENTION,parametersSI,solverConfig:{sampleStepRad:DEG}};
}
export function snapshot(p:Parameters):Snapshot<Parameters>{return validateSnapshot({topicId:'M07',modelId:MODEL_IDS[modes.indexOf(modeOf(p))],modelVersion:VERSION,schemaVersion:1,conventionId:CONVENTION,parametersSI:p,solverConfig:{sampleStepRad:DEG}});}
const interval=(minSI:number,maxSI:number,includeMin=true,includeMax=true):Interval=>({minSI,maxSI,includeMin,includeMax});
export function contains(i:Interval,q:number):boolean{return (q>i.minSI||q===i.minSI&&i.includeMin)&&(q<i.maxSI||q===i.maxSI&&i.includeMax);}
const event=(q:number,kind:Event['kind'],i:Interval):Event=>({q,kind,guardMin:Math.max(i.minSI,q-GUARD),guardMax:Math.min(i.maxSI,q+GUARD)});
function trim(intervals:Interval[],events:Event[]):Interval[]{
 let result=intervals;
 for(const e of events)result=result.flatMap(i=>{
  if(e.guardMax<i.minSI||e.guardMin>i.maxSI)return [i];
  const out:Interval[]=[];
  if(i.minSI<e.guardMin)out.push(interval(i.minSI,e.guardMin,i.includeMin,false));
  if(i.maxSI>e.guardMax)out.push(interval(e.guardMax,i.maxSI,false,i.includeMax));
  return out;
 });return result;
}
function requestedInterval(p:Parameters):Interval{
 return 'rockerSI'in p?interval(-p.halfWindowRad,p.halfWindowRad):'crankSI'in p?interval(-Math.PI/2,Math.PI/2):'linkSI'in p?interval(-60*DEG,60*DEG):interval(0,60*DEG);
}
// The finite, authorized Watt dependency is resolved once before module exposure.
// No request or scientific operation prepares, evicts or mutates an owner.
function ownerInput(p:Extract<Parameters,{rockerSI:number}>){
 const a=Math.round(p.rockerSI*1000),g=a*(p.shape==='W1'?6:8)/5,b=a*(p.shape==='W1'?8:6)/5;
 return fourBarSnapshot({lengthsSI:[g/1000,a/1000,b/1000,a/1000],groundIndex:1,inputIndex:2,branch:-1,couplerU:.5,couplerV:0});
}
const unavailable=()=>failure<Domain>('unsupported',diag('M07_W_OWNER','This four-bar configuration is not supported by the approved geometry model.'));
type WattDependencies={owners:Readonly<Record<string,FourBarRun>>;identities:Readonly<Record<string,string>>};
async function initializeWattDependencies():Promise<WattDependencies>{
 // A version mismatch is a fixed dependency incompatibility, not a cache miss.
 if(ownerModelId!==WATT_OWNER.modelId||ownerVersion!==WATT_OWNER.version)return Object.freeze({owners:Object.freeze({}),identities:Object.freeze({})});
 const entries=await Promise.all(Array.from({length:9},(_,i)=>80+i*5).flatMap(mm=>(['W1','W2'] as const).map(async shape=>{
  const p={rockerSI:mm/1000,shape,halfWindowRad:10*DEG},input=ownerInput(p),key=canonicalJson(input);
  const run=await verifyFourBarRun(await createFourBarRun(input));
  if(canonicalJson(run.input)!==key||!Object.isFrozen(run)||!/^[a-f0-9]{64}$/.test(run.runId))throw Error('M03 owner verification failed');
  const ids=await Promise.all([5,10,15,20].map(async h=>{
   const caseInput=snapshot({...p,halfWindowRad:h*DEG});
   return [canonicalJson(caseInput),await snapshotIdentity(caseInput)] as const;
  }));
  return {key,run,ids};
 })));
 // Keep the genuine branded references. immutableJson would destroy the M03 brand.
 const owners=Object.freeze(Object.fromEntries(entries.map(e=>[e.key,e.run])));
 const identities=Object.freeze(Object.fromEntries(entries.flatMap(e=>e.ids)));
 if(Object.keys(owners).length!==18||Object.keys(identities).length!==72)throw Error('Incomplete Watt dependency initialization');
 return Object.freeze({owners,identities});
}
// The topic is lazy-loaded on a secure origin. Module evaluation is the admission
// barrier for the synchronous S2 interface; initialization failure rejects import
// rather than masquerading as a history-dependent scientific failure.
const wattDependencies=await initializeWattDependencies();
// Only a pure, immutable computed-result memo (at most 72 canonical snapshots).
// A miss recomputes with the same fixed owner; clearing it cannot affect science.
const wattResults=new Map<string,Outcome<Domain>>();
export async function createSpecialRun(raw:unknown):Promise<SpecialRun>{
 return createRun(raw,validateSnapshot,solve);
}
function domain(p:Parameters):Outcome<Domain>{
 const m=modeOf(p);
 if('rockerSI'in p){
  const owner=wattDependencies.owners[canonicalJson(ownerInput(p))];
  if(!owner||owner.result.status!=='valid'&&owner.result.status!=='event-limited')return unavailable();
  const requested=requestedInterval(p),[g,a,b]=owner.input.parametersSI.lengthsSI,theta0=Math.atan2(b!,g!),lo=theta0+requested.minSI,hi=theta0+requested.maxSI;
  const domain=owner.result.data.domain;
  if(!domain.regularIntervals.some(i=>(lo>i.startRad||lo===i.startRad&&i.startIncluded)&&(hi<i.endRad||hi===i.endRad&&i.endIncluded))||domain.events.some(e=>e.thetaRad>=lo&&e.thetaRad<=hi))return unavailable();
  return good({mode:'W',requested,candidateIntervals:[requested],regularIntervals:[requested],queryValidIntervals:[requested],events:[],isolatedCollapse:[],effective:{g:g!,a:a!,b:b!,theta0,branch:'-1'},owner:{commit:WATT_OWNER.commit,run:owner},grids:[],samplingNotice:false,periodic:false});
 }
 const requested=requestedInterval(p);
 let candidateIntervals=[requested],regularIntervals=[requested],queryValidIntervals=[requested],events:Event[]=[],isolatedCollapse:number[]=[],effective:Domain['effective'];
 if('crankSI'in p){
  const c=p.crankSI,mm=Math.round(c*1000);
  if(mm===60)return failure('infeasible',diag('M07_P_NO_REGULAR','No regular outer-branch motion exists for these lengths. Increase the crank radius.'));
  const collapse=2*mm*mm<120*120,tangent=2*mm>=240,A=mm>120?2*Math.acos(120/mm):0,B=collapse?2*Math.acos(60/mm):Math.PI/2;
  if(collapse){events.push(event(-B,'collapse',requested),event(B,'collapse',requested));isolatedCollapse=[-B,B];}
  if(tangent){events.push(event(A,'tangent',requested));if(A!==0)events.push(event(-A,'tangent',requested));}
  events.sort((a,b)=>a.q-b.q);
  candidateIntervals=tangent?[interval(-B,-A),interval(A,B)]:[interval(-B,B)];
  regularIntervals=tangent?[interval(-B,-A,!collapse,false),interval(A,B,false,!collapse)]:[interval(-B,B,!collapse,!collapse)];
  queryValidIntervals=trim(regularIntervals,events);
  effective={c,l:.15,r:.09,k:.0144,xRef:.0144/(2*c),lowerAbsAngleRad:A,upperAbsAngleRad:B,branch:'outer-noncoincident'};
 }else if('linkSI'in p){
  events=[event(0,'alignment',requested)];regularIntervals=trim([requested],events);effective={ell:p.linkSI,branch:'right-of-knee',input:'vertical',output:'+x'};
 }else{
  events=[event(0,'straight',requested)];effective={t:p.trackSI,L:p.wheelbaseSI,turnSide:p.turnSide};
 }
 const data:Domain={mode:m,requested,candidateIntervals,regularIntervals,queryValidIntervals,events,isolatedCollapse,effective,grids:[],samplingNotice:false,periodic:false};
 return {status:m==='T'||m==='P'&&events.length>0?'event-limited':'valid',data,diagnostics:[]};
}
const add=(a:Point,b:Point):Point=>[a[0]+b[0],a[1]+b[1]];
const sub=(a:Point,b:Point):Point=>[a[0]-b[0],a[1]-b[1]];
const scale=(a:Point,k:number):Point=>[a[0]*k,a[1]*k];
const norm=(a:Point)=>Math.hypot(...a);
const dot=(a:Point,b:Point)=>a[0]*b[0]+a[1]*b[1];
const J=(a:Point):Point=>[-a[1],a[0]];
const dist=(a:Point,b:Point)=>norm(sub(a,b));
function pointPose(p:Parameters,d:Domain,q:number):Outcome<Pose>{
 if(!Number.isFinite(q)||!contains(d.requested,q))return failure('invalid-input',diag('M07_INPUT','Check the highlighted value and its allowed range.',['coordinateSI']));
 const pose:Pose={mode:d.mode,q,anchors:{},quantities:{},vectors:{},radii:[],intercepts:[]};
 const v=(key:string,n:number,u:string)=>{pose.quantities[key]=val(n,u);};
 const absent=(key:string,u:string,status:Failure,reason:string)=>{pose.quantities[key]=missing(u,status,reason);};
 try{
 if('rockerSI'in p){
  const owner=wattDependencies.owners[canonicalJson(ownerInput(p))];
  if(!owner||!d.owner||d.owner.commit!==WATT_OWNER.commit||d.owner.run.runId!==owner.runId||canonicalJson(d.owner.run)!==canonicalJson(owner))return failure('invalid-input',diag('M07_W_OWNER','The verified owner identity does not match this run.'));
  const {g,a,b,theta0}=d.effective,theta=Number(theta0)+q,got=fourBarModel.query(owner,theta);
  if(got.status!=='valid')return failure(got.status==='nonconverged'?'nonconverged':'unsupported',diag('M07_W_OWNER','The owner did not admit this regular Watt pose.'));
  const {O,D,A,B,P,closureResidualM}=got.data,P0:Point=[Number(g)/2,0],u:Point=[-Number(b)/(2*Number(a)),Number(g)/(2*Number(a))],n:Point=[Number(g)/(2*Number(a)),Number(b)/(2*Number(a))],delta=sub(P,P0);
  if(closureResidualM/Math.max(Number(a),Number(b),Number(g))>1e-9||got.data.branch!==-1)return failure('nonconverged',numerical());
  pose.anchors={O,D,A,B,P,P0};pose.vectors={u,n};v('s',dot(u,delta),'m');v('e',dot(n,delta),'m');v('absError',Math.abs(dot(n,delta)),'m');v('thetaRad',theta,'rad');v('theta0Rad',Number(theta0),'rad');v('closureResidual',closureResidualM,'m');
  const grid=d.grids[0];if(grid){pose.quantities.E=grid.E;pose.quantities.S=grid.S;pose.quantities.relativeError=grid.relativeError;}
  return good(pose);
 }
 if('crankSI'in p){
  const c=p.crankSI,mm=Math.round(c*1000),l=.15,r=.09,k=.0144,z=Math.abs(q),A=Number(d.effective.lowerAbsAngleRad),B=Number(d.effective.upperAbsAngleRad),ev=d.events.find(e=>q===e.q);
  if(ev?.kind==='tangent')return failure('underdetermined',diag('M07_P_TANGENT','The two side joints coincide. The tracing point is not uniquely determined; move into a regular interval.'));
  if(z<A)return failure('infeasible',diag('M07_P_GAP','The cell cannot close at this crank angle. Move into a reachable interval.'));
  if(z>B)return failure('unsupported',diag('M07_P_INNER','This is the other inverse-cell branch; choose an angle in the indicated outer-branch range.'));
  const collapsed=ev?.kind==='collapse';
  if(!collapsed&&d.events.some(e=>q>=e.guardMin&&q<=e.guardMax))return failure('singular',nearEvent());
  if(!collapsed&&!d.queryValidIntervals.some(i=>contains(i,q)))return failure('nonconverged',numerical());
  const rho=2*c*Math.cos(q/2),rho2=rho*rho,dir:Point=[Math.cos(q/2),Math.sin(q/2)],P=scale(dir,rho),O:Point=[0,0],C:Point=[c,0];
  const upper=mm<120?(240**2-(2*mm)**2)*1e-6+4*c*c*Math.sin(z/2)**2:mm===120?4*c*c*Math.sin(z/2)**2:4*c*c*Math.sin((z+A)/2)*Math.sin((z-A)/2);
  const sep=collapsed?0:(d.isolatedCollapse.length?4*c*c*Math.sin((B+z)/2)*Math.sin((B-z)/2):((2*mm)**2-120**2)*1e-6-4*c*c*Math.sin(z/2)**2)/rho;
  const h=Math.sqrt(upper*(rho2-(l-r)**2))/(2*rho),Q=collapsed?P:sub(P,scale(dir,sep)),T=scale(add(P,Q),.5),U=add(T,scale(J(dir),h)),V=sub(T,scale(J(dir),h));
  const residual=Math.max(Math.abs(norm(U)-l),Math.abs(norm(V)-l),Math.abs(dist(U,P)-r),Math.abs(dist(V,P)-r),Math.abs(dist(U,Q)-r),Math.abs(dist(V,Q)-r),Math.abs(dist(C,P)-c),Math.abs(dist(O,C)-c));
  const inv=rho*norm(Q),error=Q[0]-k/(2*c);
  if(!Number.isFinite(residual)||!Number.isFinite(h)||!(h>0)||residual/Math.max(c,l,r)>1e-9||Math.abs(inv-k)/k>1e-9||(!collapsed&&(!(sep>0)||!(dot(sub(P,Q),dir)>0)||!(dot(sub(U,V),J(dir))>0)||Math.abs(error)>1e-10)))return failure('nonconverged',numerical());
  pose.anchors={O,C,P,Q,U,V,T};v('rho',rho,'m');v('f',norm(T),'m');v('h',h,'m');v('separation',sep,'m');v('xRef',k/(2*c),'m');v('k',k,'m²');v('inverseProduct',inv,'m²');v('closureResidual',residual,'m');v('inversionResidual',Math.abs(inv-k),'m²');
  if(collapsed){for(const key of ['s','e','absError'])absent(key,'m','singular','Isolated collapse is not a regular path sample.');return good(pose,diag('M07_P_COLLAPSE','The tracing and driven points coincide. This is a singular position. Playback pauses here.'));}
  v('s',Q[1],'m');v('e',error,'m');v('absError',Math.abs(error),'m');return good(pose);
 }
 if('linkSI'in p){
  const ell=p.linkSI,x=2*ell*Math.cos(q),y=ell*Math.sin(q),xp=q===0?0:-2*ell*Math.sin(q),yp=ell*Math.cos(q),O:Point=[0,0],B:Point=[x/2,y],C:Point=[x,0],residual=Math.max(Math.abs(norm(B)-ell),Math.abs(dist(B,C)-ell));
  if(residual/ell>1e-9)return failure('nonconverged',numerical());
  pose.anchors={O,B,C};v('x',x,'m');v('y',y,'m');v('xPrime',xp,'m/rad');v('yPrime',yp,'m/rad');v('closureResidual',residual,'m');
  if(Math.abs(q)<=GUARD){const reason=q===0?'The bars are straight. The ideal force ratio is not defined here.':'The bars are almost straight. The ideal force ratio is not reported this close to alignment.';absent('signedRatio','1','singular',reason);absent('MA','1','singular',reason);return good(pose,diag(q===0?'M07_T_ALIGNED':'M07_NEAR_EVENT',reason));}
  pose.vectors={inputDirection:[0,q>0?-1:1],outputDirection:[1,0]};
  const ratio=yp/xp;if(Math.abs(yp-ratio*xp)/Math.max(Math.abs(yp),Math.abs(ratio*xp),ell)>1e-9)return failure('nonconverged',numerical());v('signedRatio',ratio,'1');v('MA',Math.abs(ratio),'1');return good(pose);
 }
 if('trackSI'in p){
  const t=p.trackSI,L=p.wheelbaseSI,sigma=p.turnSide==='left'?1:-1,si=Math.sin(q),co=Math.cos(q),outer=Math.atan2(si,co+(t/L)*si),left=sigma*(sigma===1?q:outer),right=sigma*(sigma===1?outer:q),delta=Math.atan2((t/L)*si*si,1+(t/L)*si*co),rS=si*Math.cos(outer)-co*Math.sin(outer)-(t/L)*si*Math.sin(outer);
  if(Math.abs(rS)>1e-9)return failure('nonconverged',numerical());
  pose.anchors={rearLeft:[-t/2,0],rearRight:[t/2,0],frontLeft:[-t/2,L],frontRight:[t/2,L]};
  pose.vectors={leftHeading:[-Math.sin(left),Math.cos(left)],rightHeading:[-Math.sin(right),Math.cos(right)],leftNormal:[Math.cos(left),Math.sin(left)],rightNormal:[Math.cos(right),Math.sin(right)]};
  v('innerRad',q,'rad');v('outerRad',outer,'rad');v('leftRad',left,'rad');v('rightRad',right,'rad');v('rS',rS,'1');
  if(q>0&&delta===0)absent('differenceRad','rad','singular','Angle difference below numerical resolution');else v('differenceRad',delta,'rad');
  if(q===0||q<=GUARD){
   const status=q===0?'unsupported':'singular',reason=q===0?'Both wheels point straight ahead. There is no finite turning centre.':'The turning centre is too distant to resolve reliably; the steering angles remain valid.';
   for(const key of ['R','I.x','I.y'])absent(key,'m',status,reason);
   for(const key of ['leftIncidence','rightIncidence'])absent(key,'1',status,reason);
   pose.radii=Array.from({length:4},()=>missing('m',status,reason));pose.intercepts=Array.from({length:2},()=>missing('m',status,reason));
   if(q===0)absent('gap','m',status,reason);else v('gap',t,'m');
   return {status:'valid',data:pose,diagnostics:[diag(q===0?'M07_S_STRAIGHT':'M07_S_DISTANT',reason)]};
  }
  const base=L*co/si,R=t/2+base,I:Point=[-sigma*R,0];pose.anchors.I=I;v('R',R,'m');v('I.x',I[0],'m');v('I.y',0,'m');v('gap',t,'m');
  pose.radii=[base,base+t,Math.hypot(base,L),Math.hypot(base+t,L)].map(n=>val(n,'m'));pose.intercepts=[-t/2-sigma*base,t/2-sigma*base].map(n=>val(n,'m'));
  for(const side of ['left','right'] as const){const a=pose.anchors[side==='left'?'frontLeft':'frontRight']!,n=pose.vectors[side==='left'?'leftNormal':'rightNormal']!,r=sub(I,a),res=Math.abs(r[0]*n[1]-r[1]*n[0])/Math.max(L,t,norm(r));if(res>1e-9)return failure('nonconverged',numerical());v(side+'Incidence',res,'1');}
  return good(pose);
 }
 return failure('unsupported',diag('M07_W_OWNER','This four-bar configuration is not supported by the approved geometry model.'));
 }catch{return failure('nonconverged',numerical());}
}
export function sampleCoordinates(d:Domain,stepDegrees:1|0.5|0.25|0.125=1):number[]{
 const lo=Math.round(d.requested.minSI/DEG),hi=Math.round(d.requested.maxSI/DEG),grid=Array.from({length:Math.round((hi-lo)/stepDegrees)+1},(_,i)=>(lo+i*stepDegrees)*DEG);
 grid[0]=d.requested.minSI;grid[grid.length-1]=d.requested.maxSI;
 const exactEvents=d.events.map(e=>e.q),extras=d.events.flatMap(e=>[e.q,e.guardMin,e.guardMax]);
 if(d.mode==='P')for(const i of d.queryValidIntervals)extras.push(i.minSI+(i.maxSI-i.minSI)/2);
 const coords=[...new Set([...grid.filter(q=>!exactEvents.some(e=>Math.abs(q-e)<=1e-12)),...extras])].sort((a,b)=>a-b);
 if(coords.length>(stepDegrees===.125?1500:750))throw Error('Sample row limit exceeded');return coords;
}
export function sampleRun(run:SpecialRun,step:1|0.5|0.25|0.125=1):Sample[]{
 try{
  const input=validateSnapshot(run.input);
  if('rockerSI'in input.parametersSI&&!matchesWattRun(run,input))return [];
  if(run.result.status!=='valid'&&run.result.status!=='event-limited')return [];
  if(run.result.data.mode!==modeOf(input.parametersSI))return [];
  return sampleCoordinates(run.result.data,step).map(q=>({q,result:immutableJson(pointPose(input.parametersSI,run.result.data as Domain,q))}));
 }catch{return [];}
}
function gridSummary(p:Parameters,d:Domain,step:1|0.5|0.25|0.125):Grid{
 const coords=sampleCoordinates(d,step),rows=coords.map(q=>({q,result:pointPose(p,d,q)}));
 if(rows.some(r=>d.queryValidIntervals.some(i=>contains(i,r.q))&&r.result.status!=='valid'))throw Error('Failed regular sample');
 const regular=rows.filter(r=>r.result.status==='valid'&&d.queryValidIntervals.some(i=>contains(i,r.q)));
 const span=(rs:typeof rows):Numeric=>{const s=rs.flatMap(r=>r.result.status==='valid'&&r.result.data.quantities.s?.status==='valid'?[r.result.data.quantities.s.valueSI]:[]);return s.length<2?missing('m','unsupported','Fewer than two regular samples.'):val(Math.max(...s)-Math.min(...s),'m');};
 const errors=regular.map(r=>{if(r.result.status!=='valid')throw Error('Regular status required');const n=r.result.data.quantities.absError,s=r.result.data.quantities.s;if(n?.status!=='valid'||s?.status!=='valid')throw Error('Regular path metrics unavailable');return n.valueSI;});
 const E=errors.length&&(d.mode==='P'||d.mode==='W')?val(Math.max(...errors),'m'):missing('m','unsupported','Not a regular path-error sample.');
 const S=span(regular),relativeError=E.status==='valid'&&S.status==='valid'&&S.valueSI>0?val(E.valueSI/S.valueSI,'1'):missing('1','unsupported','No nonzero regular sampled span.');
 return {stepRad:step*DEG,count:coords.length,regularCount:regular.length,E,S,relativeError,segmentSpans:d.queryValidIntervals.map(i=>span(regular.filter(r=>contains(i,r.q))))};
}
function compute(input:Snapshot<Parameters>):Outcome<Domain>{
 const s=input;
 try{const result=domain(s.parametersSI);if(result.status!=='valid'&&result.status!=='event-limited')return result;
  if(result.data.mode==='P'||result.data.mode==='W'){
   const grids=([1,.5,.25] as const).map(step=>gridSummary(s.parametersSI,result.data,step));
   const change=(k:'E'|'S',gs:Grid[])=>{const nums=gs.flatMap(g=>g[k].status==='valid'?[g[k].valueSI]:[]);return nums.length===gs.length?Math.max(...nums)-Math.min(...nums):Infinity;};
   if(result.data.mode==='W'&&(change('E',grids)>1e-5||change('S',grids)>1e-5))grids.push(gridSummary(s.parametersSI,result.data,.125));
   result.data.grids=grids;result.data.samplingNotice=change('S',grids)>1e-5||result.data.mode==='W'&&change('E',grids)>1e-5;
  }
  return result;
 }catch{return failure('nonconverged',numerical());}
}
export function solve(input:Snapshot<Parameters>):Outcome<Domain>{
 let s:Snapshot<Parameters>;
 try{s=validateSnapshot(input);}catch{return immutableJson(failure<Domain>('invalid-input',badInput()));}
 if(!('rockerSI'in s.parametersSI))return immutableJson(compute(s));
 const key=canonicalJson(s),existing=wattResults.get(key);
 if(existing)return existing;
 const result=immutableJson(compute(s));
 // Only canonical authorized inputs have an identity, so at most 72 entries.
 if(Object.hasOwn(wattDependencies.identities,key))wattResults.set(key,result);
 return result;
}
function matchesWattRun(run:SpecialRun,input:Snapshot<Parameters>):boolean{
 const key=canonicalJson(input),identity=wattDependencies.identities[key];
 // Independently derive identity and full outcome; a caller cannot forge
 // effective geometry, grid metrics, owner identity or admission status.
 return typeof identity==='string'&&run.runId===identity&&canonicalJson(run.input)===key&&canonicalJson(run.result)===canonicalJson(solve(input));
}
export function query(run:SpecialRun,q:number):Outcome<Pose>{
 try{
  const s=validateSnapshot(run.input);
  if(!Number.isFinite(q)||!contains(requestedInterval(s.parametersSI),q))return failure('invalid-input',diag('M07_INPUT','Check the highlighted value and its allowed range.',['coordinateSI']));
  if('rockerSI'in s.parametersSI&&Object.hasOwn(wattDependencies.identities,canonicalJson(s))&&!matchesWattRun(run,s))return failure('invalid-input',diag('M07_W_OWNER','The saved Watt run does not match the verified owner and scientific outcome.'));
  if('rockerSI'in s.parametersSI&&!Object.hasOwn(wattDependencies.identities,canonicalJson(s)))return failure('unsupported',diag('M07_W_OWNER','The pinned geometry owner is incompatible.'));
  if(run.result.status!=='valid'&&run.result.status!=='event-limited')return failure(run.result.status,run.result.diagnostics[0]??badInput());
  if(run.result.data.mode!==modeOf(s.parametersSI))return failure('invalid-input',badInput());
  return immutableJson(pointPose(s.parametersSI,run.result.data,q));
 }catch{return failure('invalid-input',badInput());}
}

/** Display-only refinement. The projector is a view transform of admitted model
 * outputs, never a geometry solver. No interpolation across gaps or events;
 * fixed scientific sample grids remain unchanged. At most 8,192 vertices and
 * eight subdivision levels. A bounded failure is reported to the view. */
export type DisplayPolyline={segments:Point[][];limited:boolean;vertices:number};
export function displayPolyline(run:SpecialRun,rows:readonly Sample[],project:(p:Pose)=>Point|null,pixelScale=1):DisplayPolyline{
 const segments:Point[][]=[];let current:Point[]|null=null,vertices=0,limited=false;
 const maxVertices=8192;
 const projectRow=(r:Sample):Point|null=>r.result.status==='valid'||r.result.status==='event-limited'?project(r.result.data):null;
 const chord=(p:Point,a:Point,b:Point)=>{const dx=b[0]-a[0],dy=b[1]-a[1],len=dx*dx+dy*dy;
  const t=len===0?0:Math.min(1,Math.max(0,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/len));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)*pixelScale;};
 const append=(p:Point)=>{if(vertices>=maxVertices){limited=true;current=null;return;}if(!current){current=[];segments.push(current);}current.push(p);vertices++;};
 const split=(qa:number,a:Point,qb:number,b:Point,depth:number)=>{
  if(vertices>=maxVertices){limited=true;current=null;return;}
  const qm=qa+(qb-qa)/2;if(qm===qa||qm===qb){append(b);return;}
  const outcome=query(run,qm),mid=outcome.status==='valid'||outcome.status==='event-limited'?project(outcome.data):null;
  if(!mid){current=null;append(b);return;}
  const error=chord(mid,a,b);
  if(error<=.5){append(b);return;}
  if(depth>=8||vertices>=maxVertices-2){limited=true;append(b);return;}
  split(qa,a,qm,mid,depth+1);split(qm,mid,qb,b,depth+1);
 };
 let previous:{q:number;point:Point}|null=null;
 for(const row of rows){const point=projectRow(row);
  if(!point){previous=null;current=null;continue;}
  if(!previous||!current)append(point);else split(previous.q,previous.point,row.q,point,0);
  previous={q:row.q,point};
 }
 return {segments,limited,vertices};
}

export const specialModel:Extract<Model<Parameters,Domain,Pose>,{kind:'swept'}>={kind:'swept',validate(raw){try{return {ok:true,value:validateParameters(raw)};}catch{return {ok:false,diagnostics:[badInput()]};}},solve,query};
