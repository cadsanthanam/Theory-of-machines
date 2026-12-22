// M01 review-scope evidence adapter. No second physical solver.
import {createRun,immutableJson} from '../../src/shared/scientific-run';
import type {Diagnostic,Model,Outcome,Run,Snapshot} from '../../src/shared/scientific-run';
import {bound,pose,validate} from './model';
import type {Coordinate,Joint,JointCase,Pose} from './model';
import {metadata} from './topic';

export type JointParameters=Omit<JointCase,'q'>;
export type JointDomain={
  intervals:{minSI:number;maxSI:number;includeMin:boolean;includeMax:boolean}[];
  events:never[]; periodic:false;
};
const modelId='relative-joint-pose';
const conventionId='right-handed-relative-xyz-v1';
const schemaVersion=1;
// Model 0.2.0 added the fixed joint. The six pairs give the same results as in 0.1.0, so a record made with 0.1.0 is still solved and keeps its own
// version and run identity. The fixed joint did not exist in 0.1.0, so a 0.1.0 record that names it is refused.
export const modelVersions:readonly string[]=['0.1.0',metadata.modelApiVersion];
const exact=(v:unknown,keys:readonly string[]):v is Record<string,unknown>=>
  v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype&&
  Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const diagnostic=(code:string,message:string,fields:string[]):Diagnostic=>({code,message,fields});
function checkedParameters(raw:unknown):JointParameters{
  const copy=immutableJson(raw);
  if(!exact(copy,['joint','drive','fixedSI'])) throw Error('Invalid joint parameters.');
  const candidate={...copy,q:0} as unknown as JointCase;
  validate(candidate);
  return {joint:candidate.joint,drive:candidate.drive,fixedSI:candidate.fixedSI};
}
export function validateJointSnapshot(raw:unknown):Snapshot<JointParameters>{
  const v=immutableJson(raw);
  if(!exact(v,['topicId','modelId','modelVersion','schemaVersion','conventionId','parametersSI','solverConfig'])||
    v.topicId!==metadata.id||v.modelId!==modelId||typeof v.modelVersion!=='string'||!modelVersions.includes(v.modelVersion)||
    v.schemaVersion!==schemaVersion||v.conventionId!==conventionId||!exact(v.solverConfig,[]))
    throw Error('Unsupported joint snapshot or configuration.');
  const parametersSI=checkedParameters(v.parametersSI);
  if(parametersSI.joint==='F'&&v.modelVersion!==metadata.modelApiVersion)throw Error('The fixed joint is not part of this model version.');
  return immutableJson({topicId:metadata.id,modelId,modelVersion:v.modelVersion,
    schemaVersion,conventionId,parametersSI,solverConfig:{}});
}
export function jointSnapshot(settings:JointCase):Snapshot<JointParameters>{
  const s=immutableJson(settings);
  validate(s);
  return validateJointSnapshot({topicId:metadata.id,modelId,modelVersion:metadata.modelApiVersion,
    schemaVersion,conventionId,parametersSI:{joint:s.joint,drive:s.drive,fixedSI:s.fixedSI},solverConfig:{}});
}
export const jointModel:Extract<Model<JointParameters,JointDomain,Pose>,{kind:'swept'}>={
  kind:'swept',
  validate(raw){
    try{return {ok:true,value:checkedParameters(raw)};}
    catch{return {ok:false,diagnostics:[diagnostic('joint-parameters','Invalid joint parameters.',['parametersSI'])]};}
  },
  solve(input):Outcome<JointDomain>{
    try{
      const s=validateJointSnapshot(input).parametersSI;
      const b=bound(s.joint,s.drive);
      return {status:'valid',data:{intervals:[{minSI:-b,maxSI:b,includeMin:true,includeMax:true}],events:[],periodic:false},diagnostics:[]};
    }catch{return {status:'invalid-input',diagnostics:[diagnostic('joint-snapshot','Invalid joint snapshot.',['input'])]};}
  },
  query(run:Run<JointParameters,JointDomain>,coordinateSI:number):Outcome<Pose>{
    if(run.result.status!=='valid') return {status:'invalid-input',diagnostics:[diagnostic('joint-run','No valid joint run.',['run'])]};
    try{
      const s=validateJointSnapshot(run.input).parametersSI;
      return {status:'valid',data:immutableJson(pose({...s,q:coordinateSI})),diagnostics:[]};
    }catch{return {status:'invalid-input',diagnostics:[diagnostic('joint-coordinate','Coordinate or joint settings outside the supported range.',['coordinateSI'])]};}
  }
};
export type JointRun=Run<JointParameters,JointDomain>;
export type JointQuery=Extract<Outcome<Pose>,{status:'valid'|'event-limited'}>;
export function evidenceFromJointQuery(run:JointRun,cursorSI:number,query:JointQuery,contentVersion:string=metadata.contentVersion){
  return immutableJson({schemaVersion,topicId:metadata.id,modelVersion:run.input.modelVersion,
    contentVersion,run,cursorSI,query,assumptionsId:'ideal-rigid-bilateral-joints-v1'});
}
export async function captureJointEvidence(settings:JointCase){
  // Capture the clicked state synchronously before hashing; later edits cannot alter this capture.
  const input=jointSnapshot(settings),cursorSI=settings.q;
  const run=await createRun(input,validateJointSnapshot,jointModel.solve);
  const query=jointModel.query(run,cursorSI);
  if(run.result.status!=='valid'||query.status!=='valid') throw Error('A valid joint pose is required.');
  return evidenceFromJointQuery(run,cursorSI,query);
}
// Keep public coordinate and joint types model-owned; no duplicate enumeration.
export type {Coordinate,Joint};
