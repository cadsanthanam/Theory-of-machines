// M03 sole lattice position owner. SSOT 2.1–2.7; continuous extension excluded.
import {canonicalJson,createRun,immutableJson} from '../../src/shared/scientific-run';
import type {Failure,Model,Outcome,Run,Snapshot} from '../../src/shared/scientific-run';
import {TAU,buildDomain,contains,distanceAllowed,distances,nearEvent,physicalSide} from './domain';
import type {FourBarDomain,FourBarEvent,LengthRoles,RotationFlags} from './domain';
export const modelId='M03-planar-four-bar-exact',modelVersion='1.3.0-draft';
const conventionId='planar-ccw-x-right-y-up',sampleStepRad=0.017453292519943295;
export type FourBarParameters={lengthsSI:[number,number,number,number];groundIndex:number;inputIndex:number;branch:1|-1;couplerU:number;couplerV:number};
export type Roles={groundIndex:number;inputIndex:number;couplerIndex:number;outputIndex:number;gSI:number;aSI:number;bSI:number;cSI:number};
export type Classification='double-crank'|'crank-rocker'|'double-rocker'|'non-Grashof'|'change-point';
export type FourBarRunData={roles:Roles;jointIndices:{O:number;A:number;B:number;D:number};classification:Classification;closureMarginSI:number;grashofMarginSI:number;domain:FourBarDomain;oppositeInput:RotationFlags&{inputIndex:number}};
export type Point=[number,number];
export type FourBarQuery={thetaRad:number;branch:1|-1;O:Point;D:Point;A:Point;B:Point;P:Point;phiRad:number;psiRad:number;muRad:number;signedMuRad:number;acuteMuRad:number;closureResidualM:number};
export type FourBarRun=Run<FourBarParameters,FourBarRunData>;
const diagnostic=(code:string,message:string,fields:string[]=[])=>({code,message,fields});
function fail<T>(status:Failure,code:string,message:string,fields:string[]=[]):Outcome<T>{return {status,diagnostics:[diagnostic(code,message,fields)]};}
const exact=(v:unknown,keys:readonly string[]):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
function grid(v:unknown,scale:number,min:number,max:number):number{
  if(typeof v!=='number'||!Number.isFinite(v))throw Error('Nonfinite parameter');
  const k=Math.round(v*scale);
  if(k<min||k>max||Math.abs(v*scale-k)>1e-9)throw Error('Off-grid or out-of-range parameter');
  return k===0?0:k/scale;
}
const wrap=(i:number)=>1+((i-1+4)%4);
function index(v:unknown):number{if(typeof v!=='number'||!Number.isInteger(v)||v<1||v>4)throw Error('Invalid link index');return v;}
export function validateFourBarParameters(raw:unknown):FourBarParameters{
  const v=immutableJson(raw);
  if(!exact(v,['lengthsSI','groundIndex','inputIndex','branch','couplerU','couplerV'])||!Array.isArray(v.lengthsSI)||v.lengthsSI.length!==4)throw Error('Invalid four-bar parameters');
  const lengthsSI=v.lengthsSI.map(x=>grid(x,1000,10,300)) as FourBarParameters['lengthsSI'];
  const groundIndex=index(v.groundIndex),inputIndex=index(v.inputIndex);
  if(inputIndex!==wrap(groundIndex+1)&&inputIndex!==wrap(groundIndex-1))throw Error('Input must share a ground joint');
  if(v.branch!==1&&v.branch!==-1)throw Error('Invalid assembly branch');
  return immutableJson({lengthsSI,groundIndex,inputIndex,branch:v.branch,couplerU:grid(v.couplerU,20,-20,40),couplerV:grid(v.couplerV,20,-20,20)});
}
// Exact lattice arithmetic for diagnostic observations, not a moving pose.
export function latticeMargins(raw:unknown):{closureMarginSI:number;grashofMarginSI:number|null}{
  const p=validateFourBarParameters(raw),[s,j,k,l]=p.lengthsSI.map(x=>Math.round(x*1000)).sort((a,b)=>a-b) as [number,number,number,number];
  const C=s+j+k-l;return {closureMarginSI:C/1000,grashofMarginSI:C>0?(j+k-s-l)/1000:null};
}
export function validateFourBarSnapshot(raw:unknown):Snapshot<FourBarParameters>{
  const v=immutableJson(raw);
  if(!exact(v,['topicId','modelId','modelVersion','schemaVersion','conventionId','parametersSI','solverConfig'])||v.topicId!=='M03'||v.modelId!==modelId||v.modelVersion!==modelVersion||v.schemaVersion!==1||v.conventionId!==conventionId||!exact(v.solverConfig,['sampleStepRad'])||v.solverConfig.sampleStepRad!==sampleStepRad)throw Error('Invalid four-bar snapshot');
  return fourBarSnapshot(validateFourBarParameters(v.parametersSI));
}
export function fourBarSnapshot(raw:unknown):Snapshot<FourBarParameters>{
  return immutableJson({topicId:'M03',modelId,modelVersion,schemaVersion:1,conventionId,parametersSI:validateFourBarParameters(raw),solverConfig:{sampleStepRad}});
}
function mapRoles(p:FourBarParameters,inputIndex=p.inputIndex){
  const f=p.groundIndex,e=inputIndex===wrap(f+1)?1:-1, couplerIndex=wrap(f+2),outputIndex=wrap(f-e);
  const mm=(i:number)=>Math.round(p.lengthsSI[i-1]!*1000); // canonical lattice only
  const r={g:mm(f),a:mm(inputIndex),b:mm(couplerIndex),c:mm(outputIndex)};
  const roles={groundIndex:f,inputIndex,couplerIndex,outputIndex,gSI:r.g/1000,aSI:r.a/1000,bSI:r.b/1000,cSI:r.c/1000};
  const jointIndices=e===1?{O:f,A:wrap(f+1),B:wrap(f+2),D:wrap(f-1)}:{O:wrap(f-1),A:wrap(f+2),B:wrap(f+1),D:f};
  return {r,roles,jointIndices};
}
const eventCode=(e:FourBarEvent)=>e.kind==='coincident'?'M03_COINCIDENT':e.kind==='inner-tangent'?'M03_INNER_TANGENT':'M03_OUTER_TANGENT';
const principal=(x:number)=>x===Math.PI?-Math.PI:x===0?0:x;
function pose(p:FourBarParameters,r:LengthRoles,domain:FourBarDomain,theta:number,event?:FourBarEvent):Outcome<FourBarQuery>{
  const {g,a,b,c}=r,{min,max,lo,hi}=distances(r),{alphaRad:alpha,betaRad:beta}=domain;
  const reduced=Math.min(theta,TAU-theta),sign=theta>Math.PI?-1:1;
  let dx:number,dy:number,d:number,x:number,h:number;
  if(event){
    const t=event.kind==='outer-tangent'?hi:lo, low=t*t-min*min,high=max*max-t*t;
    dx=g-a+low/(2*g);dy=low===0||high===0?0:-sign*Math.sqrt(low*high)/(2*g);d=t;
    x=event.kind==='outer-tangent'||b>=c?b:-b;h=0;
  }else{
    const sh=Math.sin(reduced/2);
    dx=g-a+2*a*sh*sh;dy=reduced===0||theta===Math.PI?0:-sign*a*Math.sin(reduced);
    d=Math.hypot(g-a,2*Math.sqrt(g*a)*sh);
    const da=theta<=Math.PI?theta-alpha:(TAU-alpha)-theta,db=theta<=Math.PI?beta-theta:theta-(TAU-beta);
    const L=lo<=min?min*min-lo*lo+4*g*a*sh*sh:4*g*a*Math.sin((reduced+alpha)/2)*Math.sin(da/2);
    const H=hi>=max?hi*hi-max*max+4*g*a*Math.sin((Math.PI-reduced)/2)**2:4*g*a*Math.sin((beta+reduced)/2)*Math.sin(db/2);
    if(!(L>0&&H>0&&d>0))return fail('nonconverged','M03_NUMERICAL','The geometry calculation failed its numerical check.');
    x=((b-c)*(b+c)+d*d)/(2*d);h=Math.sqrt(L*H)/(2*d);
  }
  const ax=reduced===0?a:theta===Math.PI?-a:g-dx,ay=-dy;
  const abx=x*dx/d-p.branch*h*dy/d,aby=x*dy/d+p.branch*h*dx/d;
  const bx=ax+abx,by=ay+aby;
  const toSI=(x:number,y:number):Point=>[x/1000,y/1000];
  const O:Point=[0,0],D=toSI(g,0),A=toSI(ax,ay),B=toSI(bx,by),P=toSI(ax+p.couplerU*abx-p.couplerV*aby,ay+p.couplerU*aby+p.couplerV*abx);
  const len=(p1:Point,p2:Point)=>Math.hypot(p1[0]-p2[0],p1[1]-p2[1]);
  const closureResidualM=Math.max(Math.abs(len(O,A)-a/1000),Math.abs(len(A,B)-b/1000),Math.abs(len(D,B)-c/1000),Math.abs(len(O,D)-g/1000));
  const dot=(b*b+c*c-d*d)/2;
  const muRad=event?event.kind==='outer-tangent'?Math.PI:0:Math.atan2(d*h,dot);
  const signedMuRad=event?muRad:Math.atan2(p.branch*d*h,dot);
  const data={thetaRad:theta,branch:p.branch,O,D,A,B,P,phiRad:principal(Math.atan2(aby,abx)),psiRad:principal(Math.atan2(by,bx-g)),muRad,signedMuRad,acuteMuRad:Math.min(muRad,Math.PI-muRad),closureResidualM};
  if(closureResidualM>1e-9*Math.max(g,a,b,c)/1000||(!event&&(!(muRad>0&&muRad<Math.PI)||Math.sign(signedMuRad)!==p.branch)))return fail('nonconverged','M03_NUMERICAL','The geometry calculation failed its numerical check.');
  try{return immutableJson({status:event?'event-limited':'valid',data,diagnostics:event?[diagnostic(eventCode(event),'The links are aligned. Automatic playback must stop here.')]:[]});}
  catch{return fail('nonconverged','M03_NUMERICAL','The geometry calculation failed its numerical check.');}
}
// The owner marks only immutable runs constructed using shared SHA-256 identity.
// A shared-admission clone or deserialized record must first be revalidated with
// verifyFourBarRun; the cursor itself never changes run identity.
const checkedRuns=new WeakSet<object>();
export const fourBarModel:Extract<Model<FourBarParameters,FourBarRunData,FourBarQuery>,{kind:'swept'}>={
  kind:'swept',
  validate(raw){try{return {ok:true,value:validateFourBarParameters(raw)};}catch{return {ok:false,diagnostics:[diagnostic('M03_INPUT','Check the input and its allowed range.',['parametersSI'])]};}},
  solve(raw){
    let p:FourBarParameters;
    try{p=validateFourBarSnapshot(raw).parametersSI;}catch{return fail('invalid-input','M03_INPUT','Check the input and its allowed range.',['input']);}
    const mm=p.lengthsSI.map(x=>Math.round(x*1000)),[s,j,k,l]=[...mm].sort((a,b)=>a-b) as [number,number,number,number];
    const C=s+j+k-l,G=j+k-s-l;
    if(C<=0)return fail('infeasible',C===0?'M03_DEGENERATE':'M03_CLOSURE',C===0?'The links can only lie on one straight line.':'These four lengths cannot form a closed chain.',['lengthsSI']);
    const {r,roles,jointIndices}=mapRoles(p),other=roles.outputIndex;
    const relative=(mm.indexOf(s)+1-p.groundIndex+4)%4;
    const classification:Classification=G===0?'change-point':G<0?'non-Grashof':relative===0?'double-crank':relative===2?'double-rocker':'crank-rocker';
    try{
      const domain=buildDomain(r),op=buildDomain(mapRoles(p,other).r);
      const oppositeInput={inputIndex:other,fullAngularCoverage:op.fullAngularCoverage,geometricFullRotation:op.geometricFullRotation,uninterruptedRotation:op.uninterruptedRotation};
      return immutableJson({status:domain.events.length?'event-limited':'valid',data:{roles,jointIndices,classification,closureMarginSI:C/1000,grashofMarginSI:G/1000,domain,oppositeInput},diagnostics:domain.events.map(e=>diagnostic(eventCode(e),'An exact geometric event limits regular motion.'))});
    }catch{return fail('unsupported','M03_RESOLUTION','The regular angular range could not be resolved.');}
  },
  query(run,theta){
    let p:FourBarParameters;
    try{
      const input=validateFourBarSnapshot(run.input);
      if(canonicalJson(input)!==canonicalJson(run.input)||!/^[a-f0-9]{64}$/.test(run.runId)||typeof theta!=='number'||!Number.isFinite(theta)||theta<0||theta>TAU)throw Error('Invalid run or coordinate');
      p=input.parametersSI;
      if(!checkedRuns.has(run))throw Error('Unverified four-bar run');
    }catch{return fail('invalid-input','M03_INPUT','Check the run and input angle.',['run','coordinateSI']);}
    if(run.result.status!=='valid'&&run.result.status!=='event-limited')return fail('invalid-input','M03_INPUT','No admitted four-bar run.',['run']);
    const {r}=mapRoles(p),domain=run.result.data.domain;
    const event=domain.events.find(e=>e.thetaRad===(theta===TAU?0:theta));
    if(event?.kind==='coincident')return fail('underdetermined','M03_COINCIDENT','The circle centres coincide. The input does not determine a unique position.');
    if(event)return pose(p,r,domain,theta,event);
    if((theta===0||theta===TAU)&&r.g===r.a&&r.b!==r.c)return fail('infeasible','M03_COINCIDENT_UNEQUAL','The circle centres coincide but their radii differ.');
    const side=physicalSide(r,theta);
    if(side==='outside')return fail('infeasible','M03_ANGLE_UNREACHABLE','The selected input angle is outside the reachable range.');
    if(side==='unresolved')return fail('unsupported','M03_RESOLUTION','The physical side of this coordinate could not be resolved.');
    const distance=distanceAllowed(r,theta);
    if(domain.events.some(e=>nearEvent(theta,e.thetaRad))||distance===false)return fail('singular','M03_NEAR_EVENT','Too close to a singular position. Inspect the exact event or move slightly away.');
    if(distance===null||!domain.regularIntervals.some(i=>contains(i,theta)))return fail('unsupported','M03_RESOLUTION','This coordinate is not in a resolved regular interval.');
    return pose(p,r,domain,theta);
  }
};
export async function createFourBarRun(raw:unknown):Promise<FourBarRun>{
  const run=await createRun(raw,validateFourBarSnapshot,fourBarModel.solve);
  checkedRuns.add(run);return run;
}
// For a deserialized record, regenerate rather than accept a supplied digest or
// result. This is a scientific integrity check, not an authentication claim.
export async function verifyFourBarRun(raw:unknown):Promise<FourBarRun>{
  const v=immutableJson(raw);
  if(!exact(v,['runId','input','result']))throw Error('Invalid four-bar run record');
  const run=await createFourBarRun(v.input);
  if(canonicalJson(run)!==canonicalJson(v))throw Error('Four-bar run identity or result mismatch');
  return run;
}
