
// Explicitly curated relationships. A reference/trace is not an identity migration.
// The complete historical text and original identifiers remain immutable.
const prefix="K04.contract.";
const links={
 "LO1.01":["kennedy.pair-count"],"LO1.02":["kennedy.pin"],"LO1.03":["kennedy.pin"],
 "LO2.01":["kennedy.line","kennedy.intersection","rubric.independence"],"LO2.02":["kennedy.line","kennedy.intersection","rubric.independence"],"LO2.03":["twist.finite","twist.translation","twist.nonunique","conditioning.unresolved"],"LO2.04":["kennedy.coincidence","kennedy.coincident-points"],
 "LO3.01":["predict.w3","predict.ratio"],"LO3.02":["predict.vB3","predict.vB4"],"LO3.03":["predict.ratio"],"LO3.04":["model.owner-velocity"],"LO3.05":["predict.no-acceleration"],
 "LO4.01":["twist.translation"],"LO4.02":["twist.nonunique"],"LO4.03":["kennedy.pin"],"LO4.04":["kennedy.coincidence","conditioning.line-warning"],
 "scope.02":["predict.no-acceleration"],"scope.03":["predict.no-acceleration"],"scope.06":["algorithm.no-solver"],"scope.08":["scope.no-live-slider"],
 "static.menu.01":["static.immutable"],"static.menu.04":["static.immutable","K04.protection.immutable","K04.protection.route-protection"],
 "display.layers.03":["K04.protection.no-visible-leak"],"display.layers.04":["K04.protection.no-visible-leak"],"display.layers.06":["K04.protection.no-visible-leak"],
 "display.tools.01":["rubric.scale"],"display.tools.02":["evidence.history"],"display.tools.03":["evidence.history"],
 "output.pair.01":["kennedy.pair-count"],"output.pair.05":["kennedy.pin"],
 "output.twist.01":["twist.relative-u"],"output.twist.02":["twist.relative-w"],"output.twist.03":["twist.common-point"],"output.twist.04":["evidence.owners"],"output.twist.05":["rubric.numeric-vel"],"output.twist.06":["evidence.json"],
 "output.centre.01":["twist.finite"],"output.centre.02":["twist.translation"],"output.centre.03":["twist.nonunique"],"output.centre.04":["conditioning.unresolved"],"output.centre.05":["rubric.numeric-coord"],"output.centre.07":["rubric.infinite-direction"],"output.centre.08":["ui.infinity"],"output.centre.09":["twist.nonunique","conditioning.unresolved"],
 "output.construction.01":["kennedy.intersection"],"output.construction.02":["kennedy.parallel"],"output.construction.03":["kennedy.coincidence"],"output.construction.04":["kennedy.coincident-points"],"output.construction.05":["conditioning.unresolved"],"output.construction.07":["rubric.labels"],"output.construction.08":["kennedy.normalize"],"output.construction.09":["conditioning.line-warning"],"output.construction.10":["conditioning.bound"],
 "output.prediction.01":["predict.vB3","predict.vB4"],"output.prediction.02":["predict.w3","predict.ratio"],"output.prediction.03":["predict.ratio"],"output.prediction.05":["predict.ratio-denominator","predict.zero-arm"],"output.prediction.06":["rubric.numeric-vel"],"output.prediction.07":["rubric.numeric-ratio"],"output.prediction.09":["twist.zero-direction"],
 "output.owner.07":["live.owner-identity"],"output.owner.08":["static.no-query","live.no-override"],
 "output.diagnostics.02":["conditioning.line-warning"],"output.diagnostics.04":["live.cursor","live.branch"],"output.diagnostics.05":["kennedy.geometry-not-twist"],
 "output.validity.02":["evidence.csv"],"output.validity.04":["conditioning.zero-proof"],"output.validity.05":["ui.infinity","twist.nonunique"],"output.validity.06":["twist.nonunique"],"output.validity.08":["twist.unavailable"],
 "intro.01":["K04.gap.scope.01"],"intro.02":["kennedy.pair-count"],"intro.06":["model.world"],"intro.07":["predict.no-acceleration"],
 "concepts.01":["kennedy.pair-count"],"concepts.02":["twist.swap"],"concepts.03":["kennedy.pin"],"concepts.04":["K04.activity.A002.F01.line123","K04.activity.A002.F01.line134"],"concepts.05":["K04.activity.A002.F01.line124","K04.activity.A002.F01.line234"],"concepts.06":["rubric.independence"],"concepts.07":["ui.offscreen"],"concepts.08":["ui.infinity"],"concepts.09":["twist.velocity"],"concepts.10":["twist.speed"],"concepts.11":["twist.relative-u","twist.relative-w"],"concepts.12":["twist.translation"],"concepts.13":["twist.nonunique"],"concepts.14":["kennedy.coincidence"],"concepts.15":["twist.zero-direction"],"concepts.16":["conditioning.line-warning"],"concepts.17":["predict.no-acceleration"],"concepts.18":["K04.assessment.P003.F03.equal-rate-different-field"],
 "explore.03":["K04.protection.no-erasure"],"explore.04":["static.immutable"],"explore.05":["live.owner-identity"],"explore.06":["static.no-query"],
 "solve.01":["scope.rights"],"solve.02":["model.world","rubric.scale"],"solve.04":["K04.protection.no-visible-leak"],"solve.05":["static.immutable"],"solve.06":["live.owner-identity"],
 "summary.01":["kennedy.pair-count"],"summary.02":["kennedy.pin"],"summary.03":["kennedy.det"],"summary.04":["twist.velocity"],"summary.05":["twist.translation"],"summary.06":["twist.nonunique"],"summary.07":["kennedy.parallel","kennedy.coincidence"],"summary.08":["conditioning.line-warning"],"summary.09":["model.owner-velocity"],"summary.10":["predict.no-acceleration"],
 "static.admission.01":["static.immutable"],"static.admission.02":["kennedy.geometry-not-twist"],"static.admission.03":["K04.protection.immutable","scope.rights"],"static.admission.04":["live.lengths"],"static.admission.05":["K04.fixture.F05.owner.admission"],"static.admission.06":["live.no-override"],"static.admission.07":["K04.fixture.F07.pair.14.class"],"static.admission.08":["live.owner-identity"],"static.admission.09":["model.owner-velocity"],
 "future.tests.04":["live.owner-identity"],"future.tests.06":["conditioning.pin-residual"],"future.tests.07":["kennedy.det"],"future.tests.08":["conditioning.twist-residual"],"future.tests.09":["ui.offscreen"],"future.tests.10":["ui.zero"],"future.tests.11":["conditioning.line-warning"],"future.tests.12":["conditioning.zero-proof"],"future.tests.13":["evidence.edit","live.no-override"],"future.tests.17":["algorithm.no-snap"],"future.tests.19":["sampling.cap-failure"],"future.tests.21":["algorithm.no-snap"],"future.tests.22":["live.branch"],"future.tests.23":["conditioning.enclosures"],"future.tests.25":["rubric.history"],"future.tests.26":["drawing.anchor"],"future.tests.27":["ui.offscreen"],"future.tests.28":["ui.infinity","drawing.zero"],"future.tests.29":["drawing.coincident","drawing.invalid-line"],"future.tests.30":["evidence.edit"],"future.tests.31":["tools.undo","tools.reset"],"future.tests.32":["K04.protection.no-visible-leak","K04.protection.export-protection"],"future.tests.33":["K04.protection.no-erasure"],"future.tests.34":["tools.keyboard"],"future.tests.37":["evidence.single-query"],"future.tests.38":["evidence.save"],"future.tests.39":["evidence.import"],"future.tests.40":["evidence.local-mastery"],"future.tests.42":["evidence.save"],"future.tests.43":["evidence.privacy","scope.rights"],
 "gate.K1.01":["conditioning.enclosures"],"gate.K1.02":["live.cursor"],"gate.K1.03":["rubric.history"],"gate.K1.04":["scope.source-ledger"],"gate.K1.05":["gate.phaseB","gate.faculty"],"gate.K1.08":["gate.phaseB"]
};
// Only context-identical summary restatements are proposed deduplications.
// Pedagogical objective/assessment/figure/test occurrences remain distinct.
const duplicateCandidates={
 "summary.01":"kennedy.pair-count","summary.02":"kennedy.pin","summary.03":"kennedy.det","summary.04":"twist.velocity","summary.05":"twist.translation","summary.06":"twist.nonunique","summary.10":"predict.no-acceleration",
 "concepts.01":"kennedy.pair-count","concepts.02":"twist.swap","concepts.03":"kennedy.pin","concepts.10":"twist.speed","concepts.12":"twist.translation","concepts.13":"twist.nonunique","concepts.14":"kennedy.coincidence","concepts.15":"twist.zero-direction","concepts.17":"predict.no-acceleration"
};
const formulas=[
 [30,"J(x,y)=(-y,x)","model.J"],
 [30,"cross(a,b)=a_x b_y−a_y b_x.","model.cross"],
 [38,"u_ji=u_j−u_i","twist.relative-u"],
 [38,"w_ji=w_j−w_i","twist.relative-w"],
 [38,"v_ji(r)=u_ji+w_ji Jr.","twist.relative-v"]
];
function reconcile(rows,cases,gap,historical,lines){
 const ids=new Set(rows.map(r=>r.id)),allClaims=gap.gaps.flatMap(g=>g.claims),gids=new Set(allClaims.map(c=>c.id)),results=[],tests=[],t=(id,p)=>{tests.push({id,pass:!!p});if(!p)throw Error(id)};
 const full=id=>id.startsWith("K04.")?id:prefix+id;
 const sourceMap=new Map();for(const r of rows)for(let l=r.source.start;l<=r.source.end;l++){if(!sourceMap.has(l))sourceMap.set(l,[]);sourceMap.get(l).push(r.id)}
 const claimsByLine=new Map(gap.gaps.map(g=>[g.source.start,g.claims.map(c=>c.id)]));
 for(const g of gap.gaps){for(const c of g.claims){const key=c.id.slice(8),mapping=(links[key]||[]).map(full);
  for(const id of mapping)t(c.id+".link."+id,ids.has(id)||gids.has(id));
  let disposition="retain-distinct-provisional",relation="no proven equivalence",targets=mapping;
  if(g.group.startsWith("trace.")){
   const x=c.meaning;
   if(/^[AP]\d{3}$/.test(x)){targets=rows.filter(r=>r.id.startsWith("K04."+(x[0]==="A"?"activity":"assessment")+"."+x+".")).map(r=>r.id);t(c.id+".trace-target",targets.length>0);disposition="objective-trace-edge";relation="objective-to-activity/problem, not duplicate"}
   else if(/^[FV]\d\d$/.test(x)){targets=Object.keys(cases).filter(k=>k===x||k.startsWith(x+"."));t(c.id+".case-target",targets.length>0);disposition="objective-trace-edge";relation="objective-to-case identity, not duplicate"}
  }else if(Object.hasOwn(duplicateCandidates,key)){targets=[full(duplicateCandidates[key])];t(c.id+".duplicate-target",ids.has(targets[0]));disposition="candidate-shared-scientific-meaning";relation="concept/summary restates science; retain occurrence and require reviewer confirmation before merging"}
  else if(mapping.length){disposition="linked-distinct-context";relation="related existing obligation; context/output/teaching/test remains separately traceable"}
  results.push({id:c.id,source:g.source,meaning:c.meaning,disposition,relation,targets,authority:"draft",migrationApproved:false});
 }}
 t("gap-identities-preserved",results.length===289&&new Set(results.map(r=>r.id)).size===results.length);
 const hist=[],seen=new Set();
 for(const [id,kind,claim,loc,meta] of historical.rows){t(id+".source-range",loc.every(l=>Number.isInteger(l)&&l>=1&&l<=lines.length));if(seen.has(id))throw Error("duplicate historical "+id);seen.add(id);
  const candidates=[...new Set(loc.flatMap(l=>sourceMap.get(l)||[]))],gapIds=[...new Set(loc.flatMap(l=>claimsByLine.get(l)||[]))];
  const explicit=formulas.find(([l,s])=>loc.length===1&&loc[0]===l&&claim===s);
  let disposition="historical-preserved-no-equivalence",semanticIds=[],why="Composite or lexical historical claim; line overlap is navigation only. No status inherited.";
  if(explicit){semanticIds=[full(explicit[2])];t(id+".explicit-formula",ids.has(semanticIds[0]));disposition="explicit-formula-correspondence-candidate";why="Exact authored formula text manually mapped; retain old identity; formal equivalence review pending."}
  else if(kind==="fixture"&&meta?.column==="Complete effective static inputs (m, rad/s unless specified)"){
   const k=meta.rowKey?.match(/^[FV]\d\d/)?.[0];if(k){semanticIds=Object.keys(cases).filter(x=>x===k||x.startsWith(k+"."));if(semanticIds.length){disposition="historical-composite-givens-to-case-catalogue";why="One original table cell is composite; points to case records, not atom-level equivalence."}}
  }else if(kind==="fixture"&&meta?.column==="Expected signed results / status"){disposition="historical-composite-result-split-required";why="Retain compound source cell and candidate per-field navigation; no wholesale migration."}
  hist.push({id,kind,sourceLines:loc,disposition,semanticIds,navigationIds:candidates,gapNavigationIds:gapIds,reason:why,approvedEquivalence:false})
 }
 t("historical-preserved",hist.length===historical.rows.length&&hist.length===891);
 const by=(a,k)=>a.reduce((o,x)=>(o[x[k]]=(o[x[k]]||0)+1,o),{});
 return {schema:"k04-migration-candidate-ledger-v1",scope:"Candidate relationships and preserved historical rows; no automatic equivalence, no deletion, no approval. Partial manual semantic reconciliation.",gapClaims:results,historical:hist,tests,summary:{gapClaims:results.length,gapDisposition:by(results,"disposition"),historical:hist.length,historicalDisposition:by(hist,"disposition"),noNavigation:hist.filter(x=>!x.navigationIds.length&&!x.gapNavigationIds.length).length,approvedEquivalence:0}};
}
export {reconcile};
