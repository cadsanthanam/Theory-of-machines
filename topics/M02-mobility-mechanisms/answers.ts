// One owner answer evaluator. Fixed diagnostic reasoning is not invalid-run numerical grading.
import {canonicalJson,immutableJson} from '../../src/shared/scientific-run';
import {findCase} from './catalogue';
import {mobilityModel,snapshot} from './model';
import type {MobilityResult} from './model';
import {problems,reasonAnswers} from './lesson';
import type {Field,Problem} from './lesson';
export type Response=Record<string,string|string[]>;
export function parseInteger(raw:unknown):number|undefined{
 if(typeof raw!=='string')return undefined;
 const s=raw.trim().replace(/^−/,'-');
 if(s.length>4||!/^[-+]?[0-9]+$/.test(s))return undefined;
 const n=Number(s);return Number.isInteger(n)&&Math.abs(n)<=120?(n===0?0:n):undefined;
}
const sameSet=(raw:unknown,expected:readonly string[])=>Array.isArray(raw)&&raw.every(x=>typeof x==='string')&&new Set(raw).size===raw.length&&raw.length===expected.length&&expected.every(x=>raw.includes(x));
export function expectedField(caseId:string,field:Field,data:Partial<MobilityResult>):string|number|string[]|undefined{
 if(field.kind==='reason')return reasonAnswers[field.reason];
 if(field.key==='ground')return 0;
 const c=findCase(caseId);if(!c)return undefined;
 const common=c.joints.find(j=>j.type==='R'&&j.members.length>2);
 if(field.key==='commonJoint')return common?.id;
 if(field.key==='commonEquivalent')return common?common.members.length-1:undefined;
 if(field.key==='movingSelection')return Array.from({length:c.n-1},(_,i)=>String(i+1));
 if(field.key==='physicalJointSelection')return c.joints.map(j=>j.id);
 if(field.key==='reachableBodies')return data.reachableBodies?.map(String);
 const v=data[field.key as keyof MobilityResult];return typeof v==='number'?v:undefined;
}
export function checkFields(caseId:string,fields:readonly Field[],raw:unknown,data:Partial<MobilityResult>):boolean{
 try{
  const v=immutableJson(raw);
  if(v===null||typeof v!=='object'||Array.isArray(v)||Object.getPrototypeOf(v)!==Object.prototype)return false;
  const r=v as Record<string,unknown>;
  if(Object.keys(r).length!==fields.length||fields.some(f=>!Object.hasOwn(r,f.key)))return false;
  return fields.every(f=>{const want=expectedField(caseId,f,data),got=r[f.key];
   if(want===undefined)return false;
   if(f.kind==='integer')return parseInteger(got)===want;
   if(f.kind==='bodies'||f.kind==='joints')return Array.isArray(want)&&sameSet(got,want);
   return typeof got==='string'&&got===String(want);
  });
 }catch{return false;}
}
export function checkProblem(problem:Problem,raw:unknown):boolean{
 if(!problem||typeof problem.id!=='string')return false;
 const owner=problems.find(p=>p.id===problem.id);
 if(!owner||owner.kind==='worked-not-scored')return false;
 try{if(canonicalJson(owner)!==canonicalJson(problem))return false;}catch{return false;}
 const outcome=mobilityModel.solve(snapshot(problem.caseId));
 if(outcome.status==='valid')return checkFields(problem.caseId,problem.fields,raw,outcome.data);
 if(outcome.status==='unsupported'&&(problem.id==='M02-P012'||problem.id==='M02-P016')&&outcome.data)return checkFields(problem.caseId,problem.fields,raw,outcome.data);
 return false;
}
// Pair identifiers are canonical unordered strings; no duplicate/self/nonmember edge.
export function checkStar(caseId:string,jointId:string,anchor:unknown,edges:unknown):boolean{
 const joint=findCase(caseId)?.joints.find(j=>j.id===jointId&&j.type==='R'&&j.members.length>2);
 if(!joint||typeof anchor!=='string'||!joint.members.map(String).includes(anchor))return false;
 const expected=joint.members.filter(m=>String(m)!==anchor).map(m=>[Number(anchor),m].sort((a,b)=>a-b).join(':'));
 return sameSet(edges,expected);
}
export function completeResponse(fields:readonly Field[],r:Response):boolean{
 return fields.every(f=>{const v=r[f.key];if(f.kind==='integer')return parseInteger(v)!==undefined;if(f.kind==='bodies'||f.kind==='joints')return Array.isArray(v)&&v.length>0;return typeof v==='string'&&v!=='';});
}
