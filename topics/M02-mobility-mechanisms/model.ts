// M02 owns the finite planar topology count. No M01 joint or geometry solver dependency.
import {immutableJson} from '../../src/shared/scientific-run';
import type {Diagnostic,Model,Outcome,Snapshot} from '../../src/shared/scientific-run';
import {findCase,defaultCase} from './catalogue';
import type {JointKind,Topology} from './catalogue';
export const modelId='planar-mobility-count',modelVersion='0.2.0-draft',schemaVersion=1,conventionId='planar-fixed-frame-v1';
export interface Parameters {caseId:string}
export interface Pair {joint:string;type:JointKind;members:number[];constraints:1|2}
export interface Inventory {
 n:number;movingBodies:number;physicalJoints:number;pinLocations:number;prismaticLocations:number;contactLocations:number;
 equivalentPairs:Pair[];j1:number;j2:number;Cnom:number;freeCoordinates:number;
 connected:boolean;reachableBodies:number[];components:number[][];
}
type GeometryClass='not-assessed'|'regular-triangle'|'redundant-compatible'|'singular-locked'|'incompatible'|'disconnected';
type Applicability='specific-exact-geometry'|'frame-only'|'not-established'|'no-assembly'|'unsupported-assembly';
type NominalClass='nominal-positive'|'nominal-zero'|'nominal-excess'|'frame-only';
export interface MobilityResult extends Inventory {
 geometryClass:GeometryClass;actualMobilityApplicability:Applicability;
 Mnom?:number;nominalClass?:NominalClass;rank?:number;instantaneousDOF?:number;finiteDOF?:number;
 fieldStatus:Readonly<Record<string,'valid'|'diagnostic-only'>>;
}
const invalid:Diagnostic={code:'INVALID_CASE',message:'This case is not supported. Choose a listed case.',fields:['parametersSI.caseId']};
function exact(v:unknown,keys:readonly string[]):v is Record<string,unknown>{
 return v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
}
export function validateTopology(raw:unknown):Topology{
 const v=immutableJson(raw);
 if(!exact(v,['n','ground','joints'])||typeof v.n!=='number'||!Number.isInteger(v.n)||v.n<1||v.n>12||v.ground!==0||!Array.isArray(v.joints)||v.joints.length>20)throw Error('Invalid topology inventory.');
 const n=v.n,ids=new Set<string>();let incidences=0;
 for(const j of v.joints as unknown[]){
  if(!exact(j,['id','type','members'])||typeof j.id!=='string'||!/^J[1-9][0-9]?$/.test(j.id)||ids.has(j.id)||
   (j.type!=='R'&&j.type!=='P'&&j.type!=='H')||!Array.isArray(j.members)||j.members.length<2||j.members.length>(j.type==='R'?4:2)||
   j.members.some(m=>typeof m!=='number'||!Number.isInteger(m)||m<0||m>=n)||new Set(j.members).size!==j.members.length)throw Error('Invalid physical joint.');
  ids.add(j.id);incidences+=j.members.length;
 }
 if(incidences>80)throw Error('Too many incidences.');
 return v as unknown as Topology;
}
// Structural accounting is reusable for independent property checks; solve admits only the exact curated enum.
export function inventory(raw:unknown):Inventory{
 const {n,joints}=validateTopology(raw);
 const adj:number[][]=Array.from({length:n+joints.length},()=>[]);
 const pairs:Pair[]=[];let pinLocations=0,prismaticLocations=0,contactLocations=0,j1=0,j2=0;
 joints.forEach((j,i)=>{
  const node=n+i,m=[...j.members].sort((a,b)=>a-b);
  for(const body of m){adj[body]!.push(node);adj[node]!.push(body);}
  if(j.type==='R'){
   pinLocations++;j1+=m.length-1;
   for(const other of m.slice(1))pairs.push({joint:j.id,type:'R',members:[m[0]!,other],constraints:2});
  }else{
   if(j.type==='P'){prismaticLocations++;j1++;}else{contactLocations++;j2++;}
   pairs.push({joint:j.id,type:j.type,members:m,constraints:j.type==='P'?2:1});
  }
 });
 const seen=new Set<number>(),components:number[][]=[];
 for(let body=0;body<n;body++){
  if(seen.has(body))continue;
  const stack=[body],members:number[]=[];seen.add(body);
  while(stack.length){const u=stack.pop()!;if(u<n)members.push(u);for(const v of adj[u]!)if(!seen.has(v)){seen.add(v);stack.push(v);}}
  components.push(members.sort((a,b)=>a-b));
 }
 return immutableJson({n,movingBodies:n-1,physicalJoints:joints.length,pinLocations,prismaticLocations,contactLocations,equivalentPairs:pairs,
  j1,j2,Cnom:2*j1+j2,freeCoordinates:3*(n-1),connected:components.length===1,reachableBodies:components[0]!,components});
}
function parameters(raw:unknown):Parameters{
 const v=immutableJson(raw);
 if(!exact(v,['caseId'])||typeof v.caseId!=='string'||!findCase(v.caseId))throw Error('Unknown curated case.');
 return immutableJson({caseId:v.caseId});
}
export function validateSnapshot(raw:unknown):Snapshot<Parameters>{
 const v=immutableJson(raw);
 if(!exact(v,['topicId','modelId','modelVersion','schemaVersion','conventionId','parametersSI','solverConfig'])||
  v.topicId!=='M02'||v.modelId!==modelId||v.modelVersion!==modelVersion||v.schemaVersion!==schemaVersion||v.conventionId!==conventionId||!exact(v.solverConfig,[]))throw Error('Invalid mobility snapshot.');
 return immutableJson({topicId:'M02',modelId,modelVersion,schemaVersion,conventionId,parametersSI:parameters(v.parametersSI),solverConfig:{}});
}
export function snapshot(caseId:unknown=defaultCase):Snapshot<Parameters>{
 return validateSnapshot({topicId:'M02',modelId,modelVersion,schemaVersion,conventionId,parametersSI:{caseId},solverConfig:{}});
}
function tagged(data:Omit<MobilityResult,'fieldStatus'>,status:'valid'|'diagnostic-only'):MobilityResult{
 return immutableJson({...data,fieldStatus:Object.fromEntries(Object.keys(data).map(k=>[k,status]))});
}
function solve(input:Snapshot<Parameters>):Outcome<MobilityResult>{
 try{
  const {caseId}=validateSnapshot(input).parametersSI,c=findCase(caseId)!;
  const t={n:c.n,ground:c.ground,joints:c.joints},v=inventory(t);
  const repeated=new Set<string>();for(const j of c.joints){const key=[...j.members].sort((a,b)=>a-b).join(',');if(repeated.has(key)&&caseId!=='M02-F07'&&caseId!=='M02-F15')throw Error('Unapproved repeated membership.');repeated.add(key);}
  if(!v.connected)return {status:'unsupported',data:tagged({...v,geometryClass:'disconnected',actualMobilityApplicability:'unsupported-assembly'},'diagnostic-only'),diagnostics:[{code:'DISCONNECTED_GRAPH',message:'Not one grounded mechanism: at least one body has no connection to the frame.',fields:['parametersSI.caseId']}]};
  const Mnom=v.freeCoordinates-v.Cnom,nominalClass:NominalClass=c.n===1?'frame-only':Mnom>0?'nominal-positive':Mnom===0?'nominal-zero':'nominal-excess';
  const nominal={...v,Mnom,nominalClass};
  if(caseId==='M02-F15'){
   const guide=c.geometrySI;if(guide?.kind!=='guides'||guide.guideNormalOffsets_m[0]===guide.guideNormalOffsets_m[1])throw Error('Invalid incompatible guide catalogue.');
   return {status:'infeasible',data:tagged({...nominal,geometryClass:'incompatible',actualMobilityApplicability:'no-assembly'},'diagnostic-only'),diagnostics:[{code:'INCOMPATIBLE_GUIDES',message:'No assembly: the specified guides require incompatible offsets.',fields:['parametersSI.caseId']}]};}
  // §2.4: identical y=0 and theta=0 guide constraints have two independent rows.
  if(caseId==='M02-F07'){
   const guide=c.geometrySI;if(guide?.kind!=='guides'||guide.guideNormalOffsets_m[0]!==guide.guideNormalOffsets_m[1]||guide.orientation_rad!==0||guide.guideAxis[0]!==1||guide.guideAxis[1]!==0)throw Error('Invalid compatible guide catalogue.');
   return {status:'valid',data:tagged({...nominal,geometryClass:'redundant-compatible',actualMobilityApplicability:'specific-exact-geometry',rank:2,instantaneousDOF:v.freeCoordinates-2,finiteDOF:1},'valid'),diagnostics:[]};
  }
  // §2.4 exact named triangles, no general closure or rank solver.
  // d = fixed pivot separation in m, a2/b2 = squared bar lengths in m².
  if(caseId==='M02-F05'||caseId==='M02-F14'||caseId==='M02-F23'){
   const geometry=c.geometrySI;
   if(geometry?.kind!=='triangle'||geometry.A_m[0]!==0||geometry.A_m[1]!==0||geometry.B_m[1]!==0)throw Error('Invalid triangle catalogue.');
   const d=geometry.B_m[0],[a2,b2]=geometry.squaredLengths_m2;
   const X=(d*d+a2-b2)/(2*d),Y2=a2-X*X;
   if(d<=0||Y2<0||geometry.C_m[0]!==X||geometry.C_m[1]**2!==Y2)throw Error('Inconsistent exact triangle catalogue.');
   // At these exact feasible poses the two angular rows have determinant -dY.
   // Each circle intersection is isolated; at Y=0 only first-order nullity survives.
   const rank=Y2===0?5:6;
   return {status:'valid',data:tagged({...nominal,geometryClass:Y2===0?'singular-locked':'regular-triangle',actualMobilityApplicability:'specific-exact-geometry',rank,instantaneousDOF:v.freeCoordinates-rank,finiteDOF:0},'valid'),diagnostics:[]};
  }
  return {status:'valid',data:tagged({...nominal,geometryClass:'not-assessed',actualMobilityApplicability:c.n===1?'frame-only':'not-established'},'valid'),diagnostics:[]};
 }catch{return {status:'invalid-input',diagnostics:[immutableJson(invalid)]};}
}
export const mobilityModel:Extract<Model<Parameters,MobilityResult,never>,{kind:'static'}>={
 kind:'static',
 validate(raw){try{return {ok:true,value:parameters(raw)};}catch{return {ok:false,diagnostics:[immutableJson(invalid)]};}},
 solve
};
