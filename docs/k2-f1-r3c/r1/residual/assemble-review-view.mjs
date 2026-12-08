
const canonical=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canonical).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canonical(x[k])).join(",")+"}";
function assemble(data,reference,required,problems,overlay,selected,residual,gaps,migration){
 const rows=data.rows,cases=data.cases,ids=new Set(rows.map(r=>r.id)),tests=[],test=(id,p)=>{tests.push({id,pass:!!p});if(!p)throw Error(id)};
 if(ids.size!==rows.length)throw Error("duplicate baseline");
 const routes=new Map(),attach=(id,kind,path,selector)=>{if(!ids.has(id))throw Error("orphan evidence "+id);if(!routes.has(id))routes.set(id,[]);routes.get(id).push({kind,path,selector})};
 for(const id of required)attach(id,"secondary-identity-enumeration","../k04-secondary-required-ids.json",id);
 for(const id of Object.keys(reference.output))attach(id,"static-reference","../continuation/static-reference-results.json",id);
 for(const x of problems.targets)attach(x.id,"answer-rule","../closure/problem-qualification.json",x.id);
 for(const x of overlay.dispositions)attach(x.id,"fixture-disposition","../closure/semantic-revision-overlay.json",x.id);
 selected.results.forEach((x,i)=>attach(x.id,"selected-contract","../closure/selected-contract-results.json",i));
 for(const x of residual.results)attach(x.id,"residual-disposition","residual-results.json",x.id);
 for(const id of Object.keys(overlay.patches))if(!ids.has(id))throw Error("orphan overlay "+id);
 const revisedCases={...cases,...overlay.caseRevisions};
 const records=rows.map(r=>{
  const evidence=routes.get(r.id)||[];if(!evidence.length)throw Error("missing disposition "+r.id);
  const patch=overlay.patches[r.id]||null;
  const effectiveCase=revisedCases[r.givensRef];if(!effectiveCase)throw Error("orphan givens "+r.id);
  return {id:r.id,source:r.source,baselineType:r.type,givensRef:r.givensRef,sourceExpectation:r.expected,reviewedSemantics:{...r.semantics,frame:effectiveCase.frame},proposedRevision:patch,evidence,qualification:{reference:"review-evidence-present",native:"not-executed",specification:"draft",faculty:"blocked",sourceRights:"blocked",release:"blocked"},authority:"draft-review-only",approved:false}
 });
 const gapIds=new Set(gaps.map(x=>x.id));if(gapIds.size!==gaps.length)throw Error("duplicate gap");
 for(const x of gaps){if(x.migrationApproved!==false||x.authority!=="draft")throw Error("unapproved migration");for(const t of x.targets)if(!ids.has(t)&&!gapIds.has(t)&&!Object.hasOwn(revisedCases,t))throw Error("orphan gap target "+t)}
 const view={schema:"k04-integrated-review-view-v2-draft",scope:"Complete disposition coverage of baseline identities, not independently exhaustive semantic inventory. Original expectations and status remain immutable. Proposed changes are distinct. No gate promotion.",cases:revisedCases,records,gapClaims:gaps,historySummary:migration,approval:"NONE",disposition:"PARTIAL_NOT_CLOSED"};
 test("baseline-count",records.length===1579);test("all-disposed",records.every(x=>x.evidence.length>0));test("gap-count",gaps.length===289);test("migration-no-approval",migration.approvedEquivalence===0);test("relative-only-F08",Object.keys(revisedCases.F08.givens).every(x=>!/^([ij])\./.test(x)));test("all-cases",Object.keys(revisedCases).length===Object.keys(cases).length);test("no-approved",records.every(x=>x.approved===false&&x.qualification.native==="not-executed"));
 // A validator for an immutable candidate view. Independent pinned regeneration is mandatory.
 function validate(candidate,expected){
  if(candidate.disposition!=="PARTIAL_NOT_CLOSED"||candidate.approval!=="NONE")throw Error("GATE_PROMOTION");
  if(candidate.records.length!==expected.records.length)throw Error("RECORD_COUNT");
  const m=new Map(expected.records.map(x=>[x.id,x])),seen=new Set();
  for(const r of candidate.records){if(!m.has(r.id))throw Error("UNKNOWN_ID");if(seen.has(r.id))throw Error("DUPLICATE_ID");seen.add(r.id);const e=m.get(r.id);if(r.approved!==false||canonical(r.qualification)!==canonical(e.qualification))throw Error("STATUS_PROMOTION");if(canonical(r.source)!==canonical(e.source))throw Error("SOURCE_MUTATION");if(canonical(r.sourceExpectation)!==canonical(e.sourceExpectation))throw Error("SOURCE_EXPECTATION_MUTATION");if(canonical(r.proposedRevision)!==canonical(e.proposedRevision))throw Error("REVISION_MUTATION");if(canonical(r.evidence)!==canonical(e.evidence))throw Error("EVIDENCE_MUTATION");if(canonical(r)!==canonical(e))throw Error("RECORD_MUTATION")}
  if(canonical(candidate.cases)!==canonical(expected.cases))throw Error("CASE_MUTATION");
  if(canonical(candidate.gapClaims)!==canonical(expected.gapClaims))throw Error("GAP_MUTATION");
  if(canonical(candidate.historySummary)!==canonical(expected.historySummary))throw Error("MIGRATION_MUTATION");
  if(canonical(candidate)!==canonical(expected))throw Error("VIEW_MUTATION");
  return true
 }
 test("valid-regenerated-view",validate(view,view));
 const mutations=[
 ["gate","GATE_PROMOTION",v=>v.disposition="CLOSED"],["missing","RECORD_COUNT",v=>v.records.pop()],["duplicate","DUPLICATE_ID",v=>v.records[1]=v.records[0]],["orphan","UNKNOWN_ID",v=>v.records[0].id="K04.fabricated"],["status","STATUS_PROMOTION",v=>v.records[0].qualification.faculty="approved"],["source","SOURCE_MUTATION",v=>v.records[0].source.start=1],["expectation","SOURCE_EXPECTATION_MUTATION",v=>v.records[0].sourceExpectation={kind:"quantity",value:"999"}],["evidence","EVIDENCE_MUTATION",v=>v.records[0].evidence=[]],["revision","REVISION_MUTATION",v=>v.records[0].proposedRevision={fabricated:true}],["case","CASE_MUTATION",v=>v.cases.F08.givens["i.w"]={value:"0",unit:"rad/s"}],["gap","GAP_MUTATION",v=>v.gapClaims[0].migrationApproved=true],["migration","MIGRATION_MUTATION",v=>v.historySummary.approvedEquivalence=891]];
 for(const [id,expected,mutate] of mutations){const x=JSON.parse(JSON.stringify(view));mutate(x);let actual="accepted";try{validate(x,view)}catch(e){actual=e.message}test("negative."+id,actual===expected)}
 return {view,tests,summary:{baselineRecords:records.length,recordsWithDisposition:routes.size,caseCount:Object.keys(revisedCases).length,gapClaims:gaps.length,historicalCandidates:migration.historical,approvedHistoricalEquivalence:0,negativeControls:mutations.length,passed:tests.length,disposition:view.disposition}};
}
export {assemble};
