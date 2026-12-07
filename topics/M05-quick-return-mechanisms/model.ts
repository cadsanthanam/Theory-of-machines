// M05 owns both distinct six-link loops. P0 candidate; no approval implied.
import type { Diagnostic, Failure, Numeric, Outcome, Run, Snapshot, Model } from '../../src/shared/scientific-run';
export type Mode='M05-CSL'|'M05-WH';
export interface Parameters { d:number;r:number;L:number;rodLength:number;omega:number }
export type Field=keyof Parameters;
export type Point=readonly [number,number];
export type ValidNumber=Extract<Numeric,{status:'valid'}>;
export type Phase='cutting'|'returning'|'reversal-min'|'reversal-max'|'stationary';
type Failed={status:Failure;diagnostics:Diagnostic[]};
type Reach={k:number;gmax:number};
export interface Cycle {
 O:Point;C:Point;h:ValidNumber;k:ValidNumber;gmax:ValidNumber;branch:'right';slotRay:'same'|'opposite';
 slotDistanceMin:ValidNumber;slotDistanceMax:ValidNumber;ramMin:ValidNumber;ramMax:ValidNumber;stroke:ValidNumber;
 thetaMin?:ValidNumber;thetaMax?:ValidNumber;cutAngle:Numeric;returnAngle:Numeric;period:ValidNumber;
 cutTime:Numeric;returnTime:Numeric;ratio:Numeric;meanCutVelocity:Numeric;meanReturnVelocity:Numeric;
 intervals:readonly {minSI:number;maxSI:number;includeMin:boolean;includeMax:boolean}[];
 periodic:true;events:readonly {coordinateSI:number;kind:'reversal-min'|'reversal-max'}[];sampleAngles:readonly number[];
 stationary:boolean;applicability:{reversals:boolean;reason?:string};
}
export interface Pose {O:Point;C:Point;B:Point;P:Point;R:Point;theta:ValidNumber;elapsed:ValidNumber;
 slotDistance:ValidNumber;slotAngle:ValidNumber;ramX:ValidNumber;displacement:ValidNumber;
 phase:Phase;direction:-1|0|1;normalizedClosure:ValidNumber}
export type MechanismRun=Run<Parameters,Cycle>;
export const TAU=2*Math.PI, STEP=Math.PI/180;
const EPS=Number.EPSILON, VERSION='0.1.0',CONVENTION='M05-xy-ccw-v1',ZERO='No distinct strokes at zero crank radius';
function exact(v:unknown, keys:readonly string[]): v is Record<string,unknown>{
  return v!==null && typeof v==="object" && Object.getPrototypeOf(v)===Object.prototype &&
    Object.getOwnPropertySymbols(v).length===0 && Object.getOwnPropertyNames(v).length===keys.length &&
    keys.every(k=>{const d=Object.getOwnPropertyDescriptor(v,k);return !!d&&d.enumerable&&Object.hasOwn(d,"value")});
}

export function bounds(mode:Mode):Record<Field,readonly [number,number]>{
  return {d:mode==="M05-CSL"?[.020,.500]:[0,.400],r:mode==="M05-CSL"?[0,.400]:[.020,.500],L:[.020,.300],rodLength:[.022,.900],omega:[Math.PI/3,4*Math.PI]};
}

function readParameters(mode:Mode,raw:unknown):Parameters{
  if(!exact(raw,["d","r","L","rodLength","omega"]))throw Error("Enter all five finite dimensions and driver speed.");
  const b=bounds(mode);
  for(const [key,range] of Object.entries(b)){
    const v=raw[key];
    if(typeof v!=="number"||!Number.isFinite(v)||v<range[0]||v>range[1])throw Error("Enter a finite value within the stated range: "+key);
  }
  return {d:Number(raw.d),r:Number(raw.r),L:Number(raw.L),rodLength:Number(raw.rodLength),omega:Number(raw.omega)};
}

export function readSnapshot(mode:Mode,raw:unknown):Snapshot<Parameters>{
  if(!exact(raw,["topicId","modelId","modelVersion","schemaVersion","conventionId","parametersSI","solverConfig"])||
     raw.topicId!=="M05"||raw.modelId!==mode||raw.modelVersion!==VERSION||raw.schemaVersion!==1||raw.conventionId!==CONVENTION||
     !exact(raw.solverConfig,["sampleStepRad","eventPolicy"])||raw.solverConfig.sampleStepRad!==STEP||raw.solverConfig.eventPolicy!=="analytic-insert-v1")throw Error("Unsupported quick-return snapshot or configuration.");
  return {topicId:"M05",modelId:mode,modelVersion:VERSION,schemaVersion:1,conventionId:CONVENTION,parametersSI:readParameters(mode,raw.parametersSI),solverConfig:{sampleStepRad:STEP,eventPolicy:"analytic-insert-v1"}};
}

export function snapshot(mode:Mode,p:Parameters):Snapshot<Parameters>{
  return readSnapshot(mode,{topicId:"M05",modelId:mode,modelVersion:VERSION,schemaVersion:1,conventionId:CONVENTION,parametersSI:p,solverConfig:{sampleStepRad:STEP,eventPolicy:"analytic-insert-v1"}});
}

function fail(status:Failure,code:string,message:string,fields:string[]):Failed{return {status,diagnostics:[{code,message,fields}]}}

function slack(a:number,b:number):number{return 8*EPS*Math.max(Math.abs(a),Math.abs(b))}

function less(a:number,b:number):boolean{return a<b && b-a>slack(a,b)}

function gt(a:number,b:number):boolean{return less(b,a)}

function cosine(d:number,r:number):number{return Math.sqrt((d-r)*(d+r))/d}

function guard(mode:Mode,p:Parameters):{status:'valid';data:Reach;diagnostics:Diagnostic[]}|Failed{
  const {d,r,L,rodLength:l}=p,csl=mode==="M05-CSL";
  if(d===r&&r>0)return fail("singular","singular-pivot","The crank pin meets the slot pivot during the cycle; slot direction is undefined.",["d","r"]);
  if(csl?r>d:d>r)return fail("unsupported","unsupported-topology","This pivot position belongs to a different mechanism configuration.",["d","r"]);
  const k=csl?r/d:d/r;
  const gmax=csl?L*k*k/(1+cosine(d,r)):L, e=8*EPS*Math.max(L,l,gmax);
  if(l-gmax < -e)return fail("infeasible","infeasible-reach","The rod cannot reach the ram guide for the full cycle.",["rodLength","L","d","r"]);
  if(Math.abs(l-gmax)<=e)return fail("singular","rod-reach-unresolved","The rod reaches the guide tangentially or within numerical uncertainty; no regular full cycle is available.",["rodLength","L","d","r"]);
  if((csl?(r!==0&&(less(r,.01*d)||gt(r,.8*d))):gt(d,.8*r))||less(l,1.1*L)||gt(l,3*L))
    return fail("unsupported","unsupported-ratio","Choose a dimension ratio within the supported range.",["d","r","L","rodLength"]);
  return {status:"valid",data:{k,gmax},diagnostics:[]};
}

function number(valueSI:number,unitSI:string):ValidNumber{
  if(!Number.isFinite(valueSI))throw Error("Nonfinite scientific quantity.");
  return {valueSI,unitSI,status:"valid"};
}

function undefinedStroke(unitSI:string):Numeric{return {valueSI:null,unitSI,status:"underdetermined",reason:ZERO}}

export function grid(thetaMin:number|null,thetaMax:number|null,intervals=360):number[]{
  if(![360,720,1440].includes(intervals))throw Error("Unsupported grid.");
  const values=Array.from({length:intervals+1},(_,i)=>i===intervals?TAU:i*(TAU/intervals));
  if(thetaMin!==null)values.push(thetaMin);
  if(thetaMax!==null)values.push(thetaMax);
  return [...new Set(values)].sort((a,b)=>a-b);
}

export function solve(mode:Mode,raw:unknown):Outcome<Cycle>{
  try{
    const s=readSnapshot(mode,raw),p=s.parametersSI,{d,r,L,rodLength:l,omega}=p,csl=mode==="M05-CSL";
    const check=guard(mode,p);if(check.status!=="valid")return check;
    const {k,gmax}=check.data,h=csl?L:0,stationary=csl&&r===0,a=Math.asin(k);
    const H=Math.sqrt((l-gmax)*(l+gmax)),ramMin=csl?H-L*k:l-L,ramMax=csl?H+L*k:l+L,stroke=csl?2*L*k:2*L;
    const thetaMin=stationary?null:csl?Math.PI+a:a,thetaMax=stationary?null:csl?TAU-a:Math.PI-a;
    const cut=Math.PI+2*a,ret=Math.PI-2*a,period=TAU/omega,tc=cut/omega,tr=ret/omega;
    const O:Point=[0,0],C:Point=[0,csl?d:-d];
    return {status:"valid",diagnostics:[],data:{
      O,C,h:number(h,"m"),k:number(k,"1"),gmax:number(gmax,"m"),branch:"right",slotRay:csl?"same":"opposite",
      slotDistanceMin:number(Math.abs(d-r),"m"),slotDistanceMax:number(d+r,"m"),
      ramMin:number(ramMin,"m"),ramMax:number(ramMax,"m"),stroke:number(stroke,"m"),
      ...(thetaMin===null||thetaMax===null?{}:{thetaMin:number(thetaMin,"rad"),thetaMax:number(thetaMax,"rad")}),
      cutAngle:stationary?undefinedStroke("rad"):number(cut,"rad"),returnAngle:stationary?undefinedStroke("rad"):number(ret,"rad"),
      period:number(period,"s"),cutTime:stationary?undefinedStroke("s"):number(tc,"s"),returnTime:stationary?undefinedStroke("s"):number(tr,"s"),
      ratio:stationary?undefinedStroke("1"):number(cut/ret,"1"),
      meanCutVelocity:stationary?undefinedStroke("m/s"):number(-stroke/tc,"m/s"),
      meanReturnVelocity:stationary?undefinedStroke("m/s"):number(stroke/tr,"m/s"),
      intervals:[{minSI:0,maxSI:TAU,includeMin:true,includeMax:true}],periodic:true,
      events:thetaMin===null||thetaMax===null?[]:[{coordinateSI:thetaMin,kind:"reversal-min"},{coordinateSI:thetaMax,kind:"reversal-max"}],
      sampleAngles:grid(thetaMin,thetaMax),stationary,
      applicability:stationary?{reversals:false,reason:ZERO}:{reversals:true}
    }};
  }catch(e){return fail("invalid-input","snapshot",e instanceof Error?e.message:"Invalid quick-return snapshot.",["input"])}
}

export function phaseAt(data:Cycle,theta:number):Phase{
  if(data.stationary)return "stationary";
  const min=data.thetaMin?.valueSI,max=data.thetaMax?.valueSI;
  if(min===undefined||max===undefined)throw Error("Missing reversal coordinates.");
  if(theta===min||(min===0&&theta===TAU))return "reversal-min";
  if(theta===max)return "reversal-max";
  return theta>min&&theta<max?"returning":"cutting";
}

export function query(mode:Mode,run:MechanismRun,theta:number):Outcome<Pose>{
  if(typeof theta!=="number"||!Number.isFinite(theta)||theta<0||theta>TAU)return fail("invalid-input","coordinate","Choose a driver angle from 0 to 360 degrees.",["theta"]);
  if(run.result.status!=="valid"||run.input.modelId!==mode)return fail("invalid-input","run","A current valid mechanism run is required.",["run"]);
  try{
    const p=readSnapshot(mode,run.input).parametersSI,data=run.result.data,csl=mode==="M05-CSL",{d,r,L,rodLength:l,omega}=p;
    const phase=phaseAt(data,theta),direction=phase==="cutting"?-1:phase==="returning"?1:0;
    const C=data.C,h=data.h.valueSI,k=data.k.valueSI,phi=theta===TAU?0:theta;
    let bx=r*Math.cos(phi),by=C[1]+r*Math.sin(phi);
    const atEnd=phase==="reversal-min"||phase==="reversal-max";
    if(atEnd){
      if(csl){bx=(phase==="reversal-max"?1:-1)*r*cosine(d,r);by=d-r*k;}
      else {bx=(phase==="reversal-max"?-1:1)*Math.sqrt((r-d)*(r+d));by=0;}
    }
    const rho=Math.hypot(bx,by);
    if(!(rho>0))throw Error("Slot direction is undefined.");
    const sign=csl?1:-1,px=sign*L*(bx/rho),py=sign*L*(by/rho);
    const gap=Math.abs(h-py),radicand=(l-gap)*(l+gap);
    if(!(radicand>0))throw Error("Inconsistent admitted rod geometry.");
    const x=px+Math.sqrt(radicand);
    const raw=x-data.ramMin.valueSI,S=data.stroke.valueSI;
    const error=8*EPS*Math.max(Math.abs(x),Math.abs(data.ramMin.valueSI),Math.abs(data.ramMax.valueSI),L,l);
    if(raw < -error||raw>S+error)throw Error("Ram displacement is outside its admitted extrema.");
    const displacement=raw<0?0:raw>S?S:raw;
    const bearing=Math.atan2(by,bx),slotAngle=bearing===Math.PI?-Math.PI:bearing;
    const closure=Math.max(Math.abs(Math.hypot(bx,by-C[1])-r)/Math.max(d,r),Math.abs(Math.hypot(px,py)-L)/L,
       Math.abs(px*by-py*bx)/(L*rho),Math.abs((px*bx+py*by)/(L*rho)-sign),Math.abs(Math.hypot(x-px,h-py)-l)/l);
    if(closure>1e-9)throw Error("Link closure residual exceeds tolerance.");
    return {status:"valid",diagnostics:raw===displacement?[]:[{code:"displacement-roundoff",message:"Bounded floating-point endpoint correction.",fields:["displacement"]}],data:{
      O:data.O,C,B:[bx,by],P:[px,py],R:[x,h],theta:number(theta,"rad"),elapsed:number(theta/omega,"s"),
      slotDistance:number(rho,"m"),slotAngle:number(slotAngle,"rad"),ramX:number(x,"m"),displacement:number(displacement,"m"),
      phase,direction,normalizedClosure:number(closure,"1")
    }};
  }catch(e){return fail("nonconverged","geometry",e instanceof Error?e.message:"Mechanism calculation failed.",["run","theta"])}
}

export function targetDimension(mode:Mode,p:Parameters,Q:number):Outcome<Snapshot<Parameters>>{
  if(!Number.isFinite(Q)||Q<1)return fail("invalid-input","target","Enter a time ratio of at least one.",["ratio"]);
  if(mode==="M05-CSL"&&Q===1)return fail("unsupported","target","A stationary crank has no stroke time ratio.",["ratio"]);
  const k=Math.sin((Math.PI/2)*((Q-1)/(Q+1)));
  const next=mode==="M05-CSL"?{...p,r:p.d*k}:{...p,d:p.r*k};
  try{const s=snapshot(mode,next),result=solve(mode,s);if(result.status!=="valid")return fail(result.status==='event-limited'?'nonconverged':result.status,'target-dimension',result.diagnostics[0]?.message??'The requested geometry is not admitted.', ['ratio']);
    return {status:"valid",data:s,diagnostics:[]};
  }catch(e){return fail("invalid-input","target-dimension",e instanceof Error?e.message:"Invalid target dimension.",["ratio"])}
}

export function designAccept(run:MechanismRun,mode:Mode,required:Partial<Parameters>,target:number,tolerance:number):boolean{
  if(run.result.status!=="valid"||run.input.modelId!==mode)return false;
  const p=run.input.parametersSI;
  if(!Object.entries(required).every(([k,v])=>p[k as Field]===v))return false;
  const q=run.result.data.ratio;
  return q.status==="valid"&&Math.abs(q.valueSI-target)<=tolerance;
}

export function modelFor(mode:Mode):Extract<Model<Parameters,Cycle,Pose>,{kind:'swept'}>{
  return {kind:'swept',validate(raw){
    try{const p=readParameters(mode,raw),v=guard(mode,p);return v.status==='valid'?{ok:true,value:p}:{ok:false,diagnostics:v.diagnostics};}
    catch(e){return {ok:false,diagnostics:[{code:'parameters',message:e instanceof Error?e.message:'Invalid dimensions.',fields:['parametersSI']}]};}
  },solve:input=>solve(mode,input),query:(run,coordinate)=>query(mode,run,coordinate)};
}
export const cslModel=modelFor('M05-CSL'), whitworthModel=modelFor('M05-WH');
