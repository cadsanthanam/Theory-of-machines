
class Reject extends Error{constructor(code,detail){super(code+":"+detail);this.code=code}}
const fail=(code,detail)=>{throw new Reject(code,detail)};
const obj=x=>x&&typeof x==="object"&&!Array.isArray(x),non=x=>typeof x==="string"&&x.trim().length>0;
const keys=(x,expected,code)=>{if(!obj(x)||Object.keys(x).sort().join("|")!==expected.slice().sort().join("|"))fail(code,"shape")};
const units={"m":"L","m/s":"L/T","rad/s":"A/T","1":"1","count":"1","rad":"A","deg":"A","drawing-mm":"D","status":"classification"};
const cats=["finite-unique","infinite-direction","nonunique-zero-twist","unresolved","intersect-finite","parallel-distinct","coincident-underdetermined","not-applicable","compatible-nonunique","invalid-input","infeasible","unsupported","singular","underdetermined","undefined-line","unresolved-conditioning","nonconverged"];
function validate(rows,cases,coverage,pin,lineCount,pilot){
 if(!Array.isArray(rows)||!rows.length||!obj(cases)||!Array.isArray(coverage)||!coverage.length)fail("EMPTY","registry");
 const source=s=>{keys(s,["commit","blob","path","start","end"],"SOURCE_SCHEMA");for(const k of ["commit","blob","path"])if(s[k]!==pin[k])fail("SOURCE_PIN",k);if(!Number.isInteger(s.start)||!Number.isInteger(s.end)||s.start<1||s.end<s.start||s.end>lineCount)fail("SOURCE_RANGE","bounds")};
 for(const [id,c] of Object.entries(cases)){
  keys(c,["id","kind","source","givens","branch","coordinate","frame","event","applicability","inheritance"],"CASE_SCHEMA");if(c.id!==id||!obj(c.givens))fail("CASE_ID",id);source(c.source);
  for(const k of ["branch","coordinate","frame","event","applicability"])if(!non(c[k]))fail("CASE_METADATA",id);
  for(const g of Object.values(c.givens)){keys(g,["value","unit","dimension"],"GIVEN_SCHEMA");if(!non(g.value)||!Object.hasOwn(units,g.unit)||units[g.unit]!==g.dimension)fail("GIVEN_UNIT",id)}
 }
 const seen=new Set();
 for(const r of rows){
  keys(r,["id","topic","type","source","givensRef","semantics","expected","sourceExpectation","referenceResult","comparison","evidence","statuses","blockingDependencies","unresolved","migration"],"RECORD_SCHEMA");
  if(!/^K0[1-7]\.[A-Za-z0-9][A-Za-z0-9._-]*$/.test(r.id)||r.topic!==r.id.slice(0,3))fail("ID",r.id);
  if(seen.has(r.id))fail("DUPLICATE",r.id);seen.add(r.id);source(r.source);
  if(!Object.hasOwn(cases,r.givensRef))fail("ORPHAN",r.id);
  if(!["quantity","symbolic","classification","construction","grading","assessment-exposure","governance","behaviour"].includes(r.type))fail("TYPE",r.id);
  const c=cases[r.givensRef];keys(r.semantics,["frame","branch","coordinate","event","applicability"],"SEMANTICS");
  for(const k of Object.keys(r.semantics))if(!non(r.semantics[k])||r.semantics[k]!==c[k])fail("SEMANTICS",r.id);
  const e=r.expected;if(!obj(e))fail("EXPECTED",r.id);
  if(["quantity","reference-required"].includes(e.kind)){
   keys(e,["kind",e.kind==="quantity"?"value":"reason","unit","dimension"],"EXPECTED");
   if(!Object.hasOwn(units,e.unit)||units[e.unit]!==e.dimension)fail("DIMENSION",r.id);
   if(e.kind==="quantity"&&!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+|\/[1-9]\d*)?$/.test(e.value))fail("NUMERIC",r.id);
   if(e.kind==="reference-required"&&!non(e.reason))fail("MISSING_BLOCKER",r.id);
  }else{keys(e,["kind","value"],"EXPECTED");if(!["classification","symbolic","predicate"].includes(e.kind)||!non(e.value))fail("EXPECTED",r.id);if(e.kind==="classification"&&!cats.includes(e.value))fail("CATEGORY",r.id)}
  if(r.type==="quantity"&&!["quantity","reference-required"].includes(e.kind)||r.type==="symbolic"&&e.kind!=="symbolic")fail("TYPE_MISMATCH",r.id);
  keys(r.sourceExpectation,["role","kind","meaning","inheritance"],"SOURCE_EXPECTATION");if(r.sourceExpectation.role!=="source-expectation"||!non(r.sourceExpectation.meaning)||!["explicit","inherited","derived-from-authored-givens","blocked"].includes(r.sourceExpectation.kind)||!Array.isArray(r.sourceExpectation.inheritance))fail("SOURCE_EXPECTATION",r.id);
  keys(r.referenceResult,["role","status","evidence"],"REFERENCE");if(r.referenceResult.role!=="independent-calculation")fail("REFERENCE",r.id);
  keys(r.comparison,["mode","absolute","unit","justification"],"COMPARISON");if(!non(r.comparison.justification)||r.comparison.mode==="exact-rational"&&(r.comparison.absolute!=="0"||r.comparison.unit!==e.unit)||e.kind==="reference-required"&&r.comparison.mode!=="unresolved")fail("BUDGET",r.id);
  keys(r.evidence,["method","required"],"EVIDENCE");if(!non(r.evidence.method)||!Array.isArray(r.evidence.required)||!r.evidence.required.length)fail("EVIDENCE",r.id);
  keys(r.statuses,["mathematical","native","specification","faculty","sourceRights"],"STATUS");
  if(!["pending","blocked","representative-reference-pass"].includes(r.statuses.mathematical)||r.statuses.native!=="not-executed"||r.statuses.specification!=="draft"||r.statuses.faculty!=="blocked"||r.statuses.sourceRights!=="blocked")fail("APPROVAL",r.id);
  if(!Array.isArray(r.blockingDependencies)||!r.blockingDependencies.length||!Array.isArray(r.unresolved)||!Array.isArray(r.migration))fail("MISSING_BLOCKER",r.id);
  if(e.kind==="reference-required"&&(r.statuses.mathematical!=="blocked"||!r.unresolved.length))fail("SILENT_UNVERIFIED",r.id);
  if(r.statuses.mathematical==="representative-reference-pass"){const x=r.referenceResult.evidence;if(r.referenceResult.status!=="executed-representative"||!obj(x)||!pilot.baseline.some(y=>y.id===x.id&&y.pass&&y.error===x.error))fail("FALSE_PASS",r.id)}
  else if(r.referenceResult.status!=="pending"||r.referenceResult.evidence!==null)fail("FALSE_PASS",r.id);
 }
 const required=new Set();for(const id of coverage){if(required.has(id))fail("DUPLICATE_COVERAGE",id);required.add(id);if(!seen.has(id))fail("MISSING_REQUIRED",id)}
 for(const id of Object.keys(cases))if(!rows.some(r=>r.givensRef===id))fail("ORPHAN_CASE",id);
 return {records:rows.length,cases:Object.keys(cases).length,independentMinimumRequired:required.size,representativeMath:rows.filter(r=>r.statuses.mathematical==="representative-reference-pass").length,blockedMath:rows.filter(r=>r.statuses.mathematical==="blocked").length,pendingMath:rows.filter(r=>r.statuses.mathematical==="pending").length};
}
function adversarial(rows,cases,coverage,pin,lineCount,pilot){
 const mutations=[
 ["missing","MISSING_REQUIRED",(r,c)=>r.splice(r.findIndex(x=>x.id===coverage[0]),1)],["duplicate","DUPLICATE",(r,c)=>r.push(r[0])],["orphan","ORPHAN",(r,c)=>{r[0].givensRef="ghost"}],["unit","DIMENSION",(r,c)=>{r.find(x=>x.expected.kind==="quantity").expected.dimension="bad"}],["bad-category","CATEGORY",(r,c)=>{r.find(x=>x.expected.kind==="classification").expected.value="invented"}],["wrong-pin","SOURCE_PIN",(r,c)=>{r[0].source.blob="0".repeat(40)}],["false-approval","APPROVAL",(r,c)=>{r[0].statuses.faculty="approved"}],["silent-unverified","SILENT_UNVERIFIED",(r,c)=>{r.find(x=>x.expected.kind==="reference-required").statuses.mathematical="pending"}],["fake-pass","FALSE_PASS",(r,c)=>{r[0].statuses.mathematical="representative-reference-pass"}],["changed-budget","BUDGET",(r,c)=>{r.find(x=>x.comparison.mode==="exact-rational").comparison.absolute="99"}],["metadata","SEMANTICS",(r,c)=>{r[0].semantics.branch="other"}],["malformed-givens","GIVEN_UNIT",(r,c)=>{c.F01.givens["O.x"].unit="rad/s"}]];
 return mutations.map(([id,expected,mut])=>{const r=JSON.parse(JSON.stringify(rows)),c=JSON.parse(JSON.stringify(cases));mut(r,c);let actual=null;try{validate(r,c,coverage,pin,lineCount,pilot)}catch(e){actual=e instanceof Reject?e.code:String(e)}return {id,expected,actual,pass:actual===expected}});
}

export {validate,adversarial};
