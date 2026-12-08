
function coverageList(){
 const out=[],add=(id,fields)=>fields.forEach(f=>out.push("K04.fixture."+id+"."+f));
 for(const id of ["F01","F02","F03","F05","F07","F11","V01","V02","V03"]){
  add(id,["pair.count","closure.g","closure.a","closure.b","closure.c"]);
  for(const p of ["12","13","14","23","24","34"]){add(id,["pair."+p+".class"]);if(["12","14","23","34"].includes(p))add(id,["pair."+p+".anchor.x","pair."+p+".anchor.y"]);if(id==="F05")add(id,["pair."+p+".withhold"]);else add(id,["pair."+p+".u.x","pair."+p+".u.y","pair."+p+".w"])}
  for(const p of ["13","24"])add(id,["construction."+p+".class"]);
  if(id==="F05")add(id,["rank.coefficient","rank.augmented","rank.witness1.w3","rank.witness1.w4","rank.witness2.w3","rank.witness2.w4","closure.margin"]);
  else {add(id,["velocity.A.x","velocity.A.y","velocity.B.x","velocity.B.y","velocity.closure.x","velocity.closure.y"]);if(id==="V03")add(id,["ratio.applicability"]);else add(id,["ratio.w4-over-w2","prediction.w3","prediction.w4","prediction.vB.x","prediction.vB.y"])}
 }
 for(const id of ["F04","F06","F08","F09","F10","F12","F13","F14"]){add(id,["relative.u.x","relative.u.y","relative.w","relative.v.x","relative.v.y","relative.class"]);if(["F08","F09","F12"].includes(id))add(id,["relative.I.x","relative.I.y"]);if(["F04","F10","F13"].includes(id))add(id,["relative.direction.x","relative.direction.y","relative.no-finite-xy"]);if(["F06","F14"].includes(id))add(id,["relative.no-unique-coordinate"])}
 for(const id of ["F15","F16","V04.zero","V04.eps001","V04.eps1e8","V04.neg001"]){add(id,["construction.class","line.det","physical-twist-applicability","graphical-placement"]);if(!["F15","V04.zero"].includes(id))add(id,["intersection.x","intersection.y","incidence.first","incidence.second"])}
 for(const id of ["V05.range","V05.grid","V05.nonfinite","V05.branch","V05.nonclosing","V05.missing-owner","V05.cursor-identity","V06.tangency","V06.coincident","V06.near-event","V06.adjacent-before","V06.adjacent-after"])add(id,["status","withhold"]);
 for(const k of ["drawing.line123","drawing.line134","drawing.line124","drawing.line234","drawing.I13","drawing.I24","rubric.endpoint","rubric.line-distance","rubric.line-angle","rubric.placement","rubric.line-residual","rubric.velocity-angle","rubric.ratio-bound","rubric.history","sampling.point-only","sampling.seam","evidence.no-leak","gate.T0","gate.T1","gate.T2","gate.T3","gate.T4"])out.push("K04.contract."+k);
 for(const k of ["collect-all","atomic-submit","group-assisted","F02-invariant","F09-invariant","ledger-required","import-union","no-visible-leak"])out.push("K04.protection."+k);
 return out;
}

export {coverageList};
