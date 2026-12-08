import {rat,ra,rn,rs,rm,rd,cmp,eq,fmt,exact,interval} from './reference-primitives.mjs';

class Rejection extends Error { constructor(code,detail){super(code+": "+detail);this.code=code;} }
const fail=(code,detail)=>{throw new Rejection(code,detail)};
const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const keys=(x,k,code)=>{if(!obj(x)||Object.keys(x).sort().join("|")!==[...k].sort().join("|"))fail(code,"unexpected/missing keys");};
const nonempty=x=>typeof x==="string"&&x.trim()===x&&x.length>0;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const ID=/^K0[1-7]\.[A-Za-z0-9][A-Za-z0-9._-]*$/;
const units=Object.freeze({"m":"L","m/s":"L/T","rad/s":"A/T","m/s^2":"L/T^2","rad/s^2":"A/T^2","rad":"A","1":"1","status":"classification"});
const kinds=["exact","rounded","category"];
const categories=Object.freeze({
 centre:["finite-unique","infinite-direction","nonunique-zero-twist","unresolved"],
 construction:["intersect-finite","parallel-distinct","coincident-underdetermined","undefined-line","unresolved-conditioning","not-applicable"],
 owner:["invalid-input","infeasible","singular","underdetermined","unsupported","nonconverged"]
});
function number(v){try{return exact(v)}catch(e){fail("INVALID_NUMBER",String(e))}}
function validateManifest(manifest){
 if(!Array.isArray(manifest)||!manifest.length)fail("EMPTY_MANIFEST","nonempty independently pinned set required");
 let seen=new Set();
 for(const m of manifest){
  keys(m,["id","topic","caseId","branch","coordinate","applicability","kind","unit","dimension","categorySet","budget","source","referenceMethod"],"MANIFEST_SCHEMA");
  if(!ID.test(m.id)||seen.has(m.id)||m.topic!==m.id.slice(0,3)||!nonempty(m.caseId))fail("MANIFEST_ID",m.id);
  seen.add(m.id);
  if(!["static-not-applicable","positive","negative"].includes(m.branch)||!nonempty(m.coordinate)||!["applicable-static","applicable-analytic","applicable-construction"].includes(m.applicability))fail("MANIFEST_SEMANTICS",m.id);
  if(!Object.hasOwn(units,m.unit)||units[m.unit]!==m.dimension||!kinds.includes(m.kind))fail("MANIFEST_UNIT_KIND",m.id);
  if(m.kind==="category"?(m.unit!=="status"||!Object.hasOwn(categories,m.categorySet)):(m.unit==="status"||m.categorySet!==null))fail("MANIFEST_CATEGORY",m.id);
  keys(m.budget,["mode","absolute","justification"],"MANIFEST_BUDGET");
  if(!nonempty(m.budget.justification)||m.budget.mode!==m.kind)fail("MANIFEST_BUDGET",m.id);
  const budget=number(m.budget.absolute);
  if(budget[0]<0n||(m.kind!=="rounded"&&budget[0]!==0n)||(m.kind==="rounded"&&budget[0]===0n))fail("MANIFEST_BUDGET",m.id);
  keys(m.source,["commit","blob","path","line","literal","pattern"],"MANIFEST_SOURCE");
  if(!/^[a-f0-9]{40}$/.test(m.source.commit)||!/^[a-f0-9]{40}$/.test(m.source.blob)||!nonempty(m.source.path)||!Number.isInteger(m.source.line)||m.source.line<1||!nonempty(m.source.literal)||!nonempty(m.source.pattern)||!nonempty(m.referenceMethod))fail("MANIFEST_SOURCE",m.id);
 }
 return manifest;
}
function sourceValue(m,sourceLines){
 const row=sourceLines[m.source.line-1];
 if(typeof row!=="string")fail("SOURCE_FIELD_MISSING",m.id);
 const re=new RegExp(m.source.pattern,"u"), hit=row.match(re);
 if(!hit||hit.length!==2)fail("SOURCE_FIELD_MISSING",m.id);
 if(hit[1]!==m.source.literal)fail("SOURCE_MUTATION",m.id);
 return hit[1];
}
function recordMeta(m){return {id:m.id,caseId:m.caseId,branch:m.branch,coordinate:m.coordinate,applicability:m.applicability,kind:m.kind,unit:m.unit,dimension:m.dimension};}
function verify(manifest,expected,actual,sourceLines){
 validateManifest(manifest);
 const index=(records,role)=>{
  if(!Array.isArray(records))fail("RECORD_SCHEMA",role);
  const map=new Map();
  for(const r of records){
   keys(r,["id","caseId","branch","coordinate","applicability","kind","unit","dimension","value","provenance"],"RECORD_SCHEMA");
   if(!nonempty(r.id)||!ID.test(r.id))fail("INVALID_ID",role);
   if(map.has(r.id))fail("DUPLICATE_ID",r.id);map.set(r.id,r);
  }
  const required=new Set(manifest.map(m=>m.id));
  for(const id of required)if(!map.has(id))fail("MISSING_REQUIRED_FIELD",role+":"+id);
  for(const id of map.keys())if(!required.has(id))fail("UNEXPECTED_FIELD",role+":"+id);
  return map;
 };
 const e=index(expected,"expected"),a=index(actual,"actual"),out=[];
 for(const m of manifest){
  const x=e.get(m.id),y=a.get(m.id);
  for(const r of [x,y]){
   for(const [k,v] of Object.entries(recordMeta(m)))if(r[k]!==v)fail(k==="unit"||k==="dimension"?"UNIT_DIMENSION_MISMATCH":k==="applicability"?"APPLICABILITY_MISMATCH":"SEMANTIC_METADATA_MISMATCH",m.id+":"+k);
   if(m.kind==="category"){if(!categories[m.categorySet].includes(r.value))fail("UNKNOWN_CATEGORY",m.id)}
   else number(r.value);
  }
  keys(x.provenance,["role","commit","blob","path","line","literal"],"SOURCE_PROVENANCE");
  keys(y.provenance,["role","method"],"REFERENCE_PROVENANCE");
  const {commit,blob,path,line,literal}=m.source;
  if(!same(x.provenance,{role:"source-expectation",commit,blob,path,line,literal}))fail("SOURCE_PROVENANCE",m.id);
  if(!same(y.provenance,{role:"independent-calculation",method:m.referenceMethod}))fail("REFERENCE_PROVENANCE",m.id);
  const raw=sourceValue(m,sourceLines);
  // Exact numerical source token or an independently enumerated source classification alias.
  if(m.kind==="category"){
   if(x.value!==sourceCategory(raw,m.categorySet))fail("SOURCE_VALUE_MISMATCH",m.id);
   if(x.value!==y.value)fail("CLASSIFICATION_MISMATCH",m.id);
   out.push({id:m.id,pass:true,error:null});
  }else{
   if(!eq(number(x.value),number(raw.replace(/−/g,"-"))))fail("SOURCE_VALUE_MISMATCH",m.id);
   const d=rs(number(x.value),number(y.value)),error=d[0]<0n?rn(d):d;
   if(cmp(error,number(m.budget.absolute))>0)fail("NUMERICAL_MISMATCH",m.id);
   out.push({id:m.id,pass:true,error:fmt(error)});
  }
 }
 return out;
}
function sourceCategory(raw,set){
 const aliases={"finite I":"finite-unique","nonunique":"nonunique-zero-twist","infinity along":"infinite-direction","distinct parallel":"parallel-distinct","underdetermined construction":"coincident-underdetermined","finite geometric intersection":"intersect-finite"};
 if(!Object.hasOwn(aliases,raw)||!categories[set].includes(aliases[raw]))fail("SOURCE_CATEGORY_UNMAPPED",raw);
 return aliases[raw];
}
function relativeField(i,j){const u=j.u.map((x,k)=>rs(number(x),number(i.u[k]))),w=rs(number(j.w),number(i.w));return {u,w}}
function centreFromTwist({u,w}){
 if(w[0]!==0n)return {category:"finite-unique",xy:[rd(rn(u[1]),w),rd(u[0],w)]};
 if(u.every(x=>x[0]===0n))return {category:"nonunique-zero-twist"};
 return {category:"infinite-direction",direction:[rn(u[1]),u[0]]};
}
function lineThrough(a,b){a=a.map(number);b=b.map(number);const l=[rs(a[1],b[1]),rs(b[0],a[0]),rs(rm(a[0],b[1]),rm(a[1],b[0]))];if(l.every(x=>x[0]===0n))fail("UNDEFINED_LINE","coincident endpoints");return l;}
function intersect(l,m){const [x,y,w]=[rs(rm(l[1],m[2]),rm(l[2],m[1])),rs(rm(l[2],m[0]),rm(l[0],m[2])),rs(rm(l[0],m[1]),rm(l[1],m[0]))];if(w[0]!==0n)return {category:"intersect-finite",xy:[rd(x,w),rd(y,w)]};if(x[0]===0n&&y[0]===0n)return {category:"coincident-underdetermined"};return {category:"parallel-distinct",direction:[x,y]};}
function classifyCertifiedZero(lo,hi,exactZero=false){const v=interval(lo,hi);if(exactZero){if(v.some(x=>x[0]!==0n))fail("INCONSISTENT_ZERO_CERTIFICATE","nonzero enclosure");return "zero";}return cmp(v[0],rat(0n))>0||cmp(v[1],rat(0n))<0?"nonzero":"unresolved";}

export {Rejection,verify,validateManifest,recordMeta,sourceValue,sourceCategory,relativeField,centreFromTwist,lineThrough,intersect,classifyCertifiedZero,number,same};
