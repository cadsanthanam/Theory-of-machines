import {validate as legacy} from '../semantic-validator.mjs';
class IntegrityReject extends Error {constructor(code,id){super(code+":"+id);this.code=code}}
const fail=(code,id)=>{throw new IntegrityReject(code,id)};
const canonical=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canonical).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canonical(x[k])).join(",")+"}";
function verifyFrozen(candidate,cases,approvedBaseline,approvedCases,coverage,pin,lineCount,pilot){
 // An integrity gate for immutable provisional data, not evidence of scientific completeness.
 // Baseline must come from independently pinned Git blobs, never the candidate.
 if(!Array.isArray(candidate)||!Array.isArray(approvedBaseline))fail("SHAPE","records");
 const expected=new Map(approvedBaseline.map(r=>[r.id,r])),seen=new Set();
 if(expected.size!==approvedBaseline.length)fail("BASELINE_DUPLICATE","ids");
 for(const r of candidate){
  if(typeof r.id!=="string"||!expected.has(r.id))fail("ORPHAN_OBLIGATION",String(r.id));
  if(seen.has(r.id))fail("DUPLICATE_OBLIGATION",r.id);seen.add(r.id);
  const e=expected.get(r.id);
  for(const [k,code] of [["expected","EXPECTED_MUTATION"],["source","SOURCE_LOCATOR_MUTATION"],["referenceResult","EVIDENCE_BINDING_MUTATION"],["comparison","COMPARISON_POLICY_MUTATION"],["type","OBLIGATION_TYPE_MUTATION"],["statuses","STATUS_MUTATION"],["semantics","SEMANTIC_MUTATION"],["givensRef","GIVENS_ID_MUTATION"],["blockingDependencies","BLOCKER_MUTATION"],["unresolved","BLOCKER_MUTATION"],["sourceExpectation","SOURCE_PROVENANCE_MUTATION"],["evidence","EVIDENCE_REQUIREMENT_MUTATION"],["migration","MIGRATION_MUTATION"]])if(canonical(r[k])!==canonical(e[k]))fail(code,r.id);
  if(canonical(r)!==canonical(e))fail("RECORD_MUTATION",r.id)
 }
 for(const id of expected.keys())if(!seen.has(id))fail("MISSING_OBLIGATION",id);
 if(canonical(cases)!==canonical(approvedCases))fail("CASE_GIVENS_MUTATION","case catalogue");
 return legacy(candidate,cases,coverage,pin,lineCount,pilot);
}
function adversarialFrozen(rows,cases,coverage,pin,lineCount,pilot){
 const mutations=[
 ["invented-extra","ORPHAN_OBLIGATION",(r,c)=>r.push({...r[0],id:"K04.fabricated"})],
 ["nonminimum-deletion","MISSING_OBLIGATION",(r,c)=>r.splice(r.findIndex(x=>!coverage.includes(x.id)),1)],
 ["scientific-value","EXPECTED_MUTATION",(r,c)=>{r.find(x=>x.expected.kind==="quantity").expected.value="999"}],
 ["source-range","SOURCE_LOCATOR_MUTATION",(r,c)=>{r[0].source.start=r[0].source.end=1}],
 ["evidence-alias","EVIDENCE_BINDING_MUTATION",(r,c)=>{const q=r.filter(x=>x.statuses.mathematical==="representative-reference-pass");q[1].referenceResult=q[0].referenceResult}],
 ["comparison-mode","COMPARISON_POLICY_MUTATION",(r,c)=>{r[0].comparison.mode="invented"}],
 ["wrong-type","OBLIGATION_TYPE_MUTATION",(r,c)=>{r[0].type="governance"}],
 ["joint-case-coordinate","SEMANTIC_MUTATION",(r,c)=>{c.F01.coordinate="wrong-coordinate";r.filter(x=>x.givensRef==="F01").forEach(x=>x.semantics.coordinate="wrong-coordinate")}],
 ["givens-value","CASE_GIVENS_MUTATION",(r,c)=>{c.F01.givens["A.x"].value=".999"}],
 ["blank-blocker","BLOCKER_MUTATION",(r,c)=>{r[0].blockingDependencies=[""]}],
 ["evidence-method","EVIDENCE_REQUIREMENT_MUTATION",(r,c)=>{r[0].evidence.method="invented"}],
 ["reference-pass-relabel","STATUS_MUTATION",(r,c)=>{r[0].statuses.mathematical="representative-reference-pass"}]
 ];
 const copy=x=>JSON.parse(JSON.stringify(x));return mutations.map(([id,expected,mut])=>{let r=copy(rows),c=copy(cases);mut(r,c);let oldAccepted=false,actual=null;try{legacy(r,c,coverage,pin,lineCount,pilot);oldAccepted=true}catch{}try{verifyFrozen(r,c,rows,cases,coverage,pin,lineCount,pilot)}catch(e){actual=e instanceof IntegrityReject?e.code:String(e)}return {id,oldAccepted,expected,actual,pass:actual===expected}});
}
export {verifyFrozen,adversarialFrozen};
