// Model-owned strict snapshot adapter. Static models do not have a query coordinate.
import {createRun,immutableJson} from '../../src/shared/scientific-run';
import type {Model,Outcome,Run,Snapshot} from '../../src/shared/scientific-run';
import {solveDyad} from './geometry';
import type {DyadParameters,DyadResult,Point} from './geometry';
export type {DyadParameters,DyadResult,Point,Dyad2,Dyad3} from './geometry';
export const MODEL_VERSION='0.4-draft',CONVENTION='planar-world-ccw-x-right-y-up',SCHEMA_VERSION=1;
export type ModelId='M08-dyad2-exact'|'M08-dyad3-exact';
export type DyadRun=Run<DyadParameters,DyadResult>;
export type DyadSnapshot=Snapshot<DyadParameters>;
const exact=(v:unknown,keys:readonly string[]):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const inRange=(x:unknown):x is number=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=2;
const isPoint=(x:unknown):x is Point=>Array.isArray(x)&&x.length===2&&x.every(inRange);
const invalid=()=>({code:'M08_INPUT',message:'Check the highlighted input and its allowed range.',fields:['parametersSI']});
export function checkedParameters(raw:unknown,id:ModelId):DyadParameters{
  if(id!=='M08-dyad2-exact'&&id!=='M08-dyad3-exact')throw Error('Unsupported static model.');
  const p=immutableJson(raw),two=id==='M08-dyad2-exact';
  if(!exact(p,two?['pointsSI','offsetSI']:['pointsSI'])||!Array.isArray(p.pointsSI)||p.pointsSI.length!==(two?2:3)||!p.pointsSI.every(isPoint)||(two&&!inRange(p.offsetSI)))throw Error('Invalid static dyad parameters.');
  return p as unknown as DyadParameters;
}
export function validateDyadSnapshot(raw:unknown):DyadSnapshot{
  const s=immutableJson(raw);
  if(!exact(s,['topicId','modelId','modelVersion','schemaVersion','conventionId','parametersSI','solverConfig'])||
    s.topicId!=='M08'||(s.modelId!=='M08-dyad2-exact'&&s.modelId!=='M08-dyad3-exact')||s.modelVersion!==MODEL_VERSION||
    s.schemaVersion!==SCHEMA_VERSION||s.conventionId!==CONVENTION||!exact(s.solverConfig,['rankGuard','relativeResidualLimit'])||
    s.solverConfig.rankGuard!==.001||s.solverConfig.relativeResidualLimit!==1e-9)throw Error('Unsupported dyad snapshot or solver configuration.');
  return immutableJson({topicId:'M08',modelId:s.modelId,modelVersion:MODEL_VERSION,schemaVersion:SCHEMA_VERSION,conventionId:CONVENTION,
    parametersSI:checkedParameters(s.parametersSI,s.modelId),solverConfig:{rankGuard:.001,relativeResidualLimit:1e-9}});
}
export function dyadSnapshot(raw:unknown,id:ModelId):DyadSnapshot{
  return validateDyadSnapshot({topicId:'M08',modelId:id,modelVersion:MODEL_VERSION,schemaVersion:SCHEMA_VERSION,conventionId:CONVENTION,
    parametersSI:raw,solverConfig:{rankGuard:.001,relativeResidualLimit:1e-9}});
}
function makeModel(id:ModelId):Extract<Model<DyadParameters,DyadResult,never>,{kind:'static'}>{
  return {kind:'static',validate(raw){
    try{return {ok:true,value:checkedParameters(raw,id)};}catch{return {ok:false,diagnostics:[invalid()]};}
  },solve(raw):Outcome<DyadResult>{
    let s:DyadSnapshot;
    try{s=validateDyadSnapshot(raw);if(s.modelId!==id)throw Error('Wrong static model.');}
    catch{return {status:'invalid-input',diagnostics:[invalid()]};}
    return immutableJson(solveDyad(s.parametersSI));
  }};
}
export const dyad2Model=makeModel('M08-dyad2-exact'),dyad3Model=makeModel('M08-dyad3-exact');
export function modelFor(id:ModelId){if(id==='M08-dyad2-exact')return dyad2Model;if(id==='M08-dyad3-exact')return dyad3Model;throw Error('Unsupported static model.');}
export function buildDyadRun(input:DyadSnapshot):Promise<DyadRun>{
  return createRun(input,validateDyadSnapshot,validated=>modelFor(validated.modelId as ModelId).solve(validated));
}
export const defaultDyad=(count:2|3):DyadParameters=>count===2?
  immutableJson({pointsSI:[[0,0],[.06,0]],offsetSI:.04} as const):
  immutableJson({pointsSI:[[0,0],[.06,0],[0,.08]]} as const);
