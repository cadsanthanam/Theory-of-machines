// M06 sole owner of the three explicit ideal inversion geometries. SSOT §2.
import {canonicalJson, immutableJson, createRun} from '../../src/shared/scientific-run';
import type {Diagnostic, Model, Outcome, Run, Snapshot} from '../../src/shared/scientific-run';

export const modelIds = ['m06-trammel','m06-yoke','m06-oldham'] as const;
export type ModelId = typeof modelIds[number];
export type Trammel = Readonly<{a:number;b:number;omega:number}>;
export type Yoke = Readonly<{r:number;omega:number}>;
export type Oldham = Readonly<{e:number;omega:number}>;
export type Parameters = Trammel|Yoke|Oldham;
export const modelVersion='0.1.0', schemaVersion=1, conventionId='m06-xy-phase-v1';
export const contentVersion='0.3.1-editorial-draft';
export const tau=2*Math.PI;
export const names:Record<ModelId,string>={'m06-trammel':'Elliptical trammel','m06-yoke':'Scotch yoke','m06-oldham':'Oldham coupling'};
export const rowNames:Record<ModelId,readonly string[]>={'m06-trammel':['Ax','Ay','Bx','By','Px','Py'],'m06-yoke':['X','h'],'m06-oldham':['Cx','Cy','s','t']};
export const defaults:Readonly<Record<ModelId,Parameters>>=immutableJson({'m06-trammel':{a:.06,b:.04,omega:2},'m06-yoke':{r:.03,omega:4},'m06-oldham':{e:.02,omega:5}});
export type QuantityKey='a'|'b'|'r'|'e'|'omega';
export const fields:Readonly<Record<ModelId,readonly QuantityKey[]>>=immutableJson({'m06-trammel':['a','b','omega'],'m06-yoke':['r','omega'],'m06-oldham':['e','omega']});
export const fieldLimits:Readonly<Record<QuantityKey,readonly [number,number,number]>>=immutableJson({a:[0,120,1],b:[0,120,1],r:[5,120,1],e:[0,40,1],omega:[-10,10,.5]});
export const topology=immutableJson({edges:[[1,2,'P'],[2,3,'R'],[3,4,'R'],[4,1,'P']],ground:{'m06-trammel':1,'m06-yoke':2,'m06-oldham':3},equivalentYokeGround:4});
export type UndefinedQuantity={status:'underdetermined';reason:string};
export type Validity=Readonly<Record<string,UndefinedQuantity>>;
export type Metrics=Readonly<Record<string,number|string|null>>;
export type RunData=Readonly<{metrics:Metrics;quantityValidity:Validity;intervals:readonly [{minSI:0;maxSI:number;includeMin:true;includeMax:true}];events:readonly [];periodic:true;grid:{intervals:360;coordinateUnit:'rad';endpointPolicy:'inclusive-distinct'}}>; 
export type Vec=readonly [number,number];
export type Rows=readonly [readonly number[],readonly number[],readonly number[]];
export type QueryData=Readonly<{thetaRad:number;rows:Rows;bodyAngle_rad:number;bodyRate_rad_s:number;quantityValidity:Validity;Q_m?:Vec;Qvelocity_m_s?:Vec;Qacceleration_m_s2?:Vec;yokeAngle_rad?:number;yokeRate_rad_s?:number;u?:Vec;v?:Vec;A_m?:Vec;B_m?:Vec;M_m?:Vec;orbitPhase_rad?:number|null;orbitRate_rad_s?:number|null;flangeDiscAngles_rad?:readonly [number,number,number];flangeDiscRates_rad_s?:readonly [number,number,number]}>;
export type InversionRun=Run<Parameters,RunData>;
export type InversionQuery=Extract<Outcome<QueryData>,{status:'valid'|'event-limited'}>;
export class InputError extends Error {
  constructor(readonly status:'invalid-input'|'unsupported', message:string,readonly fields:string[]=['input']){super(message);this.name='InputError';}
}
const invalid=(message:string,fields?:string[]):never=>{throw new InputError('invalid-input',message,fields);};
const exact=(o:unknown,keys:readonly string[]):o is Record<string,unknown>=>o!==null&&typeof o==='object'&&Object.getPrototypeOf(o)===Object.prototype&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const plain=(o:unknown):o is Record<string,unknown>=>o!==null&&typeof o==='object'&&Object.getPrototypeOf(o)===Object.prototype;
export function isModelId(id:unknown):id is ModelId{return typeof id==='string'&&(modelIds as readonly string[]).includes(id);}
function copy(raw:unknown):unknown{try{return immutableJson(raw);}catch{return invalid('Enter finite JSON values only.');}}
export function checkedParameters(id:ModelId,raw:unknown):Parameters{
  const v=copy(raw),keys=fields[id];
  if(!exact(v,keys))return invalid('Unexpected or missing mechanism settings.',['parametersSI']);
  const ticks:Partial<Record<QuantityKey,number>>={};
  const data:Partial<Record<QuantityKey,number>>={};
  for(const k of keys){
    const x=v[k],f=k==='omega'?2:1000,[lo,hi]=fieldLimits[k],scale=k==='omega'?1:1000;
    if(typeof x!=='number'||!Number.isFinite(x)||x<lo/scale||x>hi/scale)return invalid('Enter a finite value within the displayed range and step.',[k]);
    const i=Math.round(x*f),rep=i/f;
    if(Math.abs(x-rep)>8*Number.EPSILON*Math.max(1,Math.abs(x)))return invalid('Enter a finite value within the displayed range and step.',[k]);
    ticks[k]=i;data[k]=rep===0?0:rep;
  }
  if(id==='m06-trammel'&&ticks.a!+ticks.b!<5)return invalid('The two distances must add to at least 5 mm.',['a','b']);
  return immutableJson(data as Parameters);
}
export function validateSnapshot(raw:unknown):Snapshot<Parameters>{
  const v=copy(raw);
  if(!exact(v,['topicId','modelId','modelVersion','schemaVersion','conventionId','parametersSI','solverConfig'])||v.topicId!=='M06'||typeof v.modelId!=='string'||typeof v.modelVersion!=='string'||typeof v.conventionId!=='string'||typeof v.schemaVersion!=='number'||!Number.isInteger(v.schemaVersion)||!plain(v.parametersSI)||!exact(v.solverConfig,[]))return invalid('Malformed mechanism snapshot.');
  if(!isModelId(v.modelId)||v.modelVersion!==modelVersion||v.schemaVersion!==schemaVersion||v.conventionId!==conventionId)throw new InputError('unsupported','This model or saved version is not supported.');
  return immutableJson({topicId:'M06',modelId:v.modelId,modelVersion,schemaVersion,conventionId,parametersSI:checkedParameters(v.modelId,v.parametersSI),solverConfig:{}});
}
export function snapshot(id:ModelId,parametersSI:Parameters=defaults[id]):Snapshot<Parameters>{return validateSnapshot({topicId:'M06',modelId:id,modelVersion,schemaVersion,conventionId,parametersSI,solverConfig:{}});}
function failure<T>(error:unknown):Outcome<T>{const e=error instanceof InputError?error:new InputError('invalid-input','Invalid mechanism input.');const d:Diagnostic={code:e.status,message:e.message,fields:e.fields};return {status:e.status,diagnostics:[d]};}
function validity(values:Readonly<Record<string,unknown>>,offset?:number):Validity{
  const result:Record<string,UndefinedQuantity>={};
  for(const [k,v] of Object.entries(values))if(v===null)result[k]={status:'underdetermined',reason:k==='ratio'?'Input angular rate is zero':k.startsWith('orbit')&&offset===0?'No nonzero-radius orbit':'No finite temporal period at zero rate'};
  return result;
}
export function solve(raw:Snapshot<Parameters>):Outcome<RunData>{
  try{
    const input=validateSnapshot(raw),p=input.parametersSI,w=p.omega,period=w===0?null:tau/Math.abs(w);let metrics:Metrics;
    if('a'in p){const {a,b}=p;metrics={L:a+b,width:2*a,height:2*b,locus:a===0?'y-segment':b===0?'x-segment':a===b?'circle':'ellipse',period};}
    else if('r'in p){const {r}=p;metrics={stroke:2*r,amplitude:r,maxSpeed:r*Math.abs(w),maxAcceleration:r*w*w,period,halfTime:period===null?null:period/2};}
    else{const {e}=p;metrics={offset:e,radius:e/2,diameter:e,maxSlotSpeed:e*Math.abs(w),centreSpeed:e*Math.abs(w),ratio:w===0?null:1,period,orbitPeriod:e===0||period===null?null:period/2,orbitTurns:e===0?null:2};}
    return {status:'valid',diagnostics:[],data:immutableJson({metrics,quantityValidity:validity(metrics,'e'in p?p.e:undefined),intervals:[{minSI:0,maxSI:tau,includeMin:true,includeMax:true}],events:[],periodic:true,grid:{intervals:360,coordinateUnit:'rad',endpointPolicy:'inclusive-distinct'}} as RunData)};
  }catch(e){return failure(e);}
}
export function validCoordinate(q:unknown):q is number{return typeof q==='number'&&Number.isFinite(q)&&q>=0&&q<=tau;}
export function query(run:InversionRun,q:number):Outcome<QueryData>{
  try{
    if(run.result.status!=='valid')return invalid('No valid mechanism run.',['run']);
    if(!validCoordinate(q))return invalid('Choose an angle from 0° to 360°.',['theta']);
    const p=validateSnapshot(run.input).parametersSI,w=p.omega,c=Math.cos(q),s=Math.sin(q);
    let data:QueryData;
    if('a'in p){const {a,b}=p,L=a+b;
      data={thetaRad:q,rows:[[L*c,0,0,L*s,a*c,b*s],[-L*w*s,0,0,L*w*c,-a*w*s,b*w*c],[-L*w*w*c,0,0,-L*w*w*s,-a*w*w*c,-b*w*w*s]],bodyAngle_rad:Math.PI-q,bodyRate_rad_s:-w,quantityValidity:{}};
    }else if('r'in p){const {r}=p,Q:Vec=[r*c,r*s],v:Vec=[-r*w*s,r*w*c],acc:Vec=[-r*w*w*c,-r*w*w*s];data={thetaRad:q,rows:[Q,v,acc],Q_m:Q,Qvelocity_m_s:v,Qacceleration_m_s2:acc,bodyAngle_rad:q,bodyRate_rad_s:w,yokeAngle_rad:0,yokeRate_rad_s:0,quantityValidity:{}};
    }else{const {e}=p,c2=Math.cos(2*q),s2=Math.sin(2*q),orbitPhase_rad=e===0?null:2*q,orbitRate_rad_s=e===0?null:2*w;
      data={thetaRad:q,rows:[[e*c*c,e*c*s,e*c,e*s],[-e*w*s2,e*w*c2,-e*w*s,e*w*c],[-2*e*w*w*c2,-2*e*w*w*s2,-e*w*w*c,-e*w*w*s]],bodyAngle_rad:q,bodyRate_rad_s:w,u:[c,s],v:[-s,c],A_m:[0,0],B_m:[e,0],M_m:[e/2,0],flangeDiscAngles_rad:[q,q,q],flangeDiscRates_rad_s:[w,w,w],orbitPhase_rad,orbitRate_rad_s,quantityValidity:validity({orbitPhase_rad,orbitRate_rad_s},e)};
    }
    return {status:'valid',diagnostics:[],data:immutableJson(data)};
  }catch(e){return failure(e);}
}
// Three model-specific adapters share only snapshot machinery; no second physical owner.
export function modelFor(id:ModelId):Extract<Model<Parameters,RunData,QueryData>,{kind:'swept'}>{
  const mismatch=():Outcome<never>=>({status:'unsupported',diagnostics:[{code:'model-id',message:'Wrong model for this adapter.',fields:['modelId']}]});
  return {kind:'swept',validate(raw){try{return {ok:true,value:checkedParameters(id,raw)};}catch(e){return {ok:false,diagnostics:failure(e).diagnostics};}},solve(input){try{const validated=validateSnapshot(input);return validated.modelId!==id?mismatch():solve(validated);}catch(e){return failure(e);}},query(run,q){return run.input.modelId!==id?mismatch():query(run,q);}};
}
export const buildRun=(input:Snapshot<Parameters>):Promise<InversionRun>=>createRun(input,validateSnapshot,solve);
export function sampleRun(run:InversionRun):readonly QueryData[]{
  if(run.result.status!=='valid')throw Error('No valid mechanism run.');
  return Object.freeze(Array.from({length:361},(_,i)=>{const v=query(run,i===360?tau:tau*i/360);if(v.status!=='valid')throw Error('Invalid sample.');return v.data;}));
}
// Bound in SI units of the selected path/rate, from SSOT §2.5.
export function interpolationBound(amplitude:number,harmonic:1|2,order:0|1|2,omega:number,intervals:number):number{
  if(!Number.isFinite(amplitude)||amplitude<0||!Number.isFinite(omega)||!Number.isInteger(intervals)||intervals<1)throw Error('Invalid interpolation bound input.');
  return amplitude*harmonic**(order+2)*Math.abs(omega)**order*(tau/intervals)**2/8;
}
export const sameInput=(a:Snapshot<Parameters>,b:Snapshot<Parameters>)=>canonicalJson(a)===canonicalJson(b);
