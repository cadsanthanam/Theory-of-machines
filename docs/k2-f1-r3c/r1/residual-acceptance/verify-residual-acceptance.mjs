// Node >=18, from exact checkout. No dependencies or network.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
const verify=function verify(lines,gaps,records,cases,history,old,follow,m){
 const ck=(v,c,d)=>{if(!v)throw Error(c+":"+d)},un=a=>new Set(a).size===a.length,ids=new Set(records.map(x=>x.id)),gid=new Set(gaps.map(x=>x.id)),oid=old.rows.map(x=>x[0]),nav=new Set([...ids,...gid,...Object.keys(cases)]);
 ck(records.length===1579&&un(records.map(x=>x.id)),"RECORD_IDENTITY",records.length);
 ck(gaps.length===289&&un(gaps.map(x=>x.id)),"GAP_IDENTITY",gaps.length);
 ck(history.length===891&&un(history.map(x=>x.id))&&un(oid)&&oid.length===891&&oid.every(x=>history.some(y=>y.id===x)),"HISTORICAL_IDENTITY",history.length);
 ck(history.every(x=>x.approvedEquivalence===false)&&gaps.every(x=>x.migrationApproved===false),"MIGRATION_APPROVAL","history or gap");
 ck(records.every(x=>x.approved===false&&x.qualification.native!=="passed"),"REVIEW_PROMOTION","record");
 const brokenHistory=[];for(const h of history)for(const k of ["semanticIds","navigationIds","gapNavigationIds"])for(const t of h[k]??[])if(!nav.has(t))brokenHistory.push({id:h.id,kind:k,target:t});
 ck(!brokenHistory.length,"HISTORY_ORPHAN",JSON.stringify(brokenHistory.slice(0,5)));
 const reviewed=[],missing=[],targetIssues=[],trace=[],used=new Set();
 for(const r of gaps){
  ck(r.source.commit===m.source.commit&&r.source.blob===m.source.blob&&r.source.path===m.source.path,"SOURCE_PIN",r.id);
  for(const t of r.targets??[])if(!nav.has(t))targetIssues.push({id:r.id,target:t});
  if(r.disposition==="objective-trace-edge"){trace.push(r);continue}
  const key=r.id.replace("K04.gap.",""),parts=key.split("."),n=+parts.pop(),group=parts.join("."),anchor=m.traceNotes[key]??m.anchors[group]?.[n-1];
  if(!anchor||!lines.slice(r.source.start-1,r.source.end).join("\n").includes(anchor)){missing.push({id:r.id,line:r.source.start,anchor:anchor??null});continue}
  used.add(key);reviewed.push({id:r.id,line:r.source.start,meaning:r.meaning,anchor,disposition:r.disposition,targets:r.targets??[],authority:"draft-review-only",native:"not-executed",approvedEquivalence:false,statusInheritance:false});
 }
 ck(!targetIssues.length,"GAP_ORPHAN",JSON.stringify(targetIssues.slice(0,5)));
 ck(!missing.length,"CONTEXT_SOURCE",JSON.stringify(missing.slice(0,5)));
 const expected=Object.entries(m.anchors).flatMap(([g,a])=>a.map((_,i)=>g+"."+String(i+1).padStart(2,"0"))).concat(Object.keys(m.traceNotes));
 ck(un(expected)&&expected.length===241&&expected.every(k=>used.has(k))&&used.size===241,"ANCHOR_ORPHAN","manifest");
 ck(m.supplements.every(r=>lines[r.line-1]?.includes(r.anchor)&&r.status==="draft-review-only"&&r.native==="not-executed"),"SUPPLEMENT_SOURCE","source anchor or unauthorized status");
 const sr=lines.slice(214,218).map((line,i)=>{const [lo,act,prob,fixtures]=line.split("|").slice(1,5).map(x=>x.trim());return{lo,line:i+215,ids:[act,...prob.split("/"),...fixtures.split(";")[0].split("/").flatMap(x=>x==="F13–F16"?["F13","F14","F15","F16"]:[x])]}});
 const et=sr.flatMap(r=>r.ids.map(v=>r.lo+":"+v)).sort(),at=trace.map(r=>r.id.split(".")[3]+":"+r.meaning).sort();
 ck(JSON.stringify(et)===JSON.stringify(at)&&trace.length===48,"TRACE_SET",trace.length);
 const traceTargetIssues=trace.flatMap(r=>(r.targets??[]).filter(t=>/^[AP]/.test(r.meaning)?!ids.has(t)||!t.includes("."+r.meaning+"."):!Object.hasOwn(cases,t)||!(t===r.meaning||t.startsWith(r.meaning+"."))).map(t=>({id:r.id,target:t})));
 ck(!traceTargetIssues.length,"TRACE_TARGET_FAMILY",JSON.stringify(traceTargetIssues.slice(0,5)));
 const headerDiscrepancies=[["P003",131],["P004",133]].map(([p,line])=>({problem:p,line,lo:"LO2",sourceConfirmed:lines[line-1].includes("K04-"+p)&&lines[line-1].includes("LO2/4")&&!sr[1].ids.includes(p),overlayRetained:follow.sourceDiscrepancy.proposedEdges.some(r=>r.problem===p&&r.statusInheritance===false)}));
 ck(headerDiscrepancies.every(x=>x.sourceConfirmed&&x.overlayRetained),"TRACE_REPAIR","LO2");
 ck(lines[126].includes("OD has y=0; AB has slope 5/12"),"DERIVATION_SOURCE","P001");
 const b=12n*40n-5n*30n;ck((90n-40n)*12n===(150n-30n)*5n&&12n*90n-5n*150n===b&&5n*(-66n)+b===0n,"DERIVATION_EXACT","P001");
 ck(follow.derivationReview.length===2&&follow.derivationReview.every(r=>r.grading==="not a newly authorized grading target"),"DERIVATION_SCOPE","P001");
 return {schema:"k04-residual-context-results-v1",baseline:m.baseline,source:m.source,summary:{records:records.length,historical:history.length,historicalApproved:0,historicalNoNavigation:history.filter(x=>!x.navigationIds.length&&!x.gapNavigationIds.length&&!x.semanticIds.length).length,claims:gaps.length,reviewed:reviewed.length,byDisposition:reviewed.reduce((a,r)=>(a[r.disposition]=(a[r.disposition]??0)+1,a),{}),unmatched:missing.length,traceEdges:trace.length,traceReferences:trace.reduce((a,r)=>a+r.targets.length,0),supplementGroups:m.supplements.length,supplementAtoms:m.supplements.reduce((a,r)=>a+r.atoms.length,0),historyBroken:brokenHistory.length,gapTargetIssues:targetIssues.length,traceTargetIssues:traceTargetIssues.length},reviewed,missing,brokenHistory,targetIssues,traceTargetIssues,headerDiscrepancies,disposition:"PARTIAL_NOT_CLOSED",limitations:["Residual claim context review only, not exhaustive canonical atomization of all SSOT clauses.","Target existence/family is not equivalence or mastery.","Supplement groups may refine existing obligations; no new canonical approval.","No native/owner/faculty/rights/Phase B qualification."]};
};
const runTests=function runTests(input,mutations,verify){return mutations.map(([name,expected,mutate])=>{let a=JSON.parse(JSON.stringify(input));mutate(a);let actual="ACCEPTED";try{verify(...a)}catch(e){actual=String(e.message).split(":")[0]}return{name,expected,actual,pass:actual===expected}})};
const mutations=[["duplicate-current-ID","RECORD_IDENTITY",a=>a[2][1].id=a[2][0].id],
["delete-historical-ID","HISTORICAL_IDENTITY",a=>a[4].pop()],
["historical-equivalence-injection","MIGRATION_APPROVAL",a=>a[4][0].approvedEquivalence=true],
["gap-approval-injection","MIGRATION_APPROVAL",a=>a[1][0].migrationApproved=true],
["review-approval-injection","REVIEW_PROMOTION",a=>a[2][0].approved=true],
["source-identity-corruption","SOURCE_PIN",a=>a[1][0].source.blob="invalid"],
["lost-trace-edge","TRACE_SET",a=>{a[1].find(x=>x.disposition==="objective-trace-edge").meaning="unrelated"}],
["supplement-source-corruption","SUPPLEMENT_SOURCE",a=>a[7].supplements[0].anchor="not present"],
["prior-trace-overlay-removed","TRACE_REPAIR",a=>a[6].sourceDiscrepancy.proposedEdges.pop()],
["P001-derivation-source-corruption","DERIVATION_SOURCE",a=>a[0][126]=a[0][126].replace("OD has y=0; AB has slope 5/12","wrong")],
["history-orphan","HISTORY_ORPHAN",a=>a[4][0].navigationIds.push("K04.nonexistent")],
["gap-orphan","GAP_ORPHAN",a=>a[1].find(x=>Array.isArray(x.targets)).targets.push("K04.nonexistent")],
["missing-context-anchor","CONTEXT_SOURCE",a=>a[7].anchors.LO1[0]="not present"],
["extra-context-anchor","ANCHOR_ORPHAN",a=>a[7].anchors.LO1.push("extra")],
["trace-wrong-family","TRACE_TARGET_FAMILY",a=>{const r=a[1].find(x=>x.disposition==="objective-trace-edge"&&x.meaning==="F01");r.targets[0]="F02"}],
["supplement-approval-injection","SUPPLEMENT_SOURCE",a=>a[7].supplements[0].status="approved"]];
const baseline="5f0d2ca89d256e6022f5588c01cc52f8c6576e24",manifestCommit="7ed35194c6d275af57732af7957eaf441c4a0e2b",pin={"commit":"accb3955e91e4459550c7617f7d2a3157b7712e9","blob":"c867729321f11b188468891e5747bce319fe1ec0","path":"topics/K04-instantaneous-centres/SSOT.md"},P="docs/k2-f1-r3c/r1/",D="docs/k2-f1-r3c/r1/residual-acceptance/";
const show=(c,p)=>execFileSync('git',['show',c+':'+p],{maxBuffer:16*1024*1024});
const raw=show(pin.commit,pin.path);
if(createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex')!==pin.blob)throw Error('SOURCE_BLOB');
const j=p=>JSON.parse(show(baseline,p).toString('utf8')),local=p=>JSON.parse(readFileSync(new URL('./'+p,import.meta.url),'utf8'));
const lines=raw.toString('utf8').split('\n'),gaps=j(P+'residual/migration-gap-claims.json'),cases=j(P+'residual/review-cases.json'),records=Array.from({length:8},(_,i)=>j(P+'residual/review-records-'+String(i+1).padStart(2,'0')+'.json')).flat(),history=['01','02','03'].flatMap(n=>j(P+'residual/migration-history-'+n+'.json')),old=j('docs/k2-f1-r3c/semantic/K04.json'),follow=j(P+'final-audit/INDEPENDENT-FOLLOWUP-OVERLAY.json'),manifest=JSON.parse(show(manifestCommit,D+'CONTEXT-REVIEW.json').toString('utf8')),expected=local('RESULTS.json');
if(JSON.stringify(manifest)!==JSON.stringify(local('CONTEXT-REVIEW.json')))throw Error('MANIFEST_CHANGED');
const input=[lines,gaps,records,cases,history,old,follow,manifest],actual=verify(...input),tests=runTests(input,mutations,verify);
if(JSON.stringify({...actual,negativeControls:tests})!==JSON.stringify(expected)||tests.some(t=>!t.pass))throw Error('REPLAY_MISMATCH');
console.log(JSON.stringify({node:process.version,baseline,summary:actual.summary,negativeControls:tests.length,disposition:actual.disposition},null,2));
