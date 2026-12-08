import {rat,ra,rn,rs,rm,rd,cmp,eq,fmt,exact,interval,idiv} from '../reference-primitives.mjs';
const Q=exact,Z=rat(0n),one=rat(1n),abs=x=>cmp(x,Z)<0?rn(x):x;
function qualifyContracts(lines,reference,rows,previous,problem,revision){
 const covered=new Set([...previous,...Object.keys(reference.output),...problem.targets.map(x=>x.id),...revision.dispositions.map(x=>x.id)]),remaining=rows.filter(x=>!covered.has(x.id)),results=[],tests=[],byId=new Map(remaining.map(x=>[x.id,x]));
 const assert=(id,p)=>{tests.push({id,pass:!!p});if(!p)throw Error(id)};
 function proof(id,line,method,detail){const key="K04.contract."+id;if(!byId.has(key)||byId.get(key).source.start!==line)throw Error("source map "+key);results.push({id:key,sourceLine:line,method,detail,disposition:"reference-contract-check-only; native/faculty approval not established"})}
 const n=(c,k)=>Q(reference.output["K04.fixture."+c+"."+k].value);
 // Numeric thresholds and rules are source transcription, not replacement specification.
 assert("source.graphical",lines[163].includes("0.005 m/s")&&lines[163].includes("0.06 m/s")&&lines[163].includes(".0144148021")&&lines[163].includes(".0214634146"));
 const ex=Q(".004"),ey=ex;
 for(const [c,token] of [["F01",".0144148021"],["F02",".0214634146"]]){const x=n(c,"lever.Q-minus-O"),y=n(c,"lever.Q-minus-D"),r=abs(rd(x,y)),b=rd(ra(ex,rm(r,ey)),rs(abs(y),ey)),delta=abs(rs(b,Q(token)));assert(c+".ratio-rounding",cmp(delta,Q(".00000000005"))<=0);assert(c+".denom-safe",cmp(abs(y),ey)>0);
  // Exhaustive corners of the independent rectangle; all exact rationals.
  for(const sx of [-1n,1n])for(const sy of [-1n,1n]){let test=rd(ra(x,rm(rat(sx),ex)),ra(y,rm(rat(sy),ey)));assert(c+".ratio-corner."+sx+"."+sy,cmp(abs(rs(test,rd(x,y))),b)<=0)}
  results.push({id:"K04.contract.rubric.ratio-display",sourceLine:164,fixture:c,method:"Exact quotient perturbation and all four rectangle corners",detail:{bound:fmt(b),sourceToken:token,withDisplayAllowance:fmt(ra(b,Q(".00005")))},disposition:"reference-contract-check-only"});
 }
 // Distinct display quantization half steps, converted to SI.
 const velocityHalf=Q(".0000005"),ratioHalf=Q(".00005"),coordHalf=Q(".000005");
 for(const [k,a,unit,display] of [["numeric-vel",velocityHalf,"m/s or rad/s","six decimals"],["numeric-ratio",ratioHalf,"1","four decimals"],["numeric-coord",coordHalf,"m","two decimal mm"]]){assert(k+".positive",cmp(a,Z)>0);proof("rubric."+k,164,"Exact half-display-step; add scientific budget separately",{halfStep:fmt(a),unit,display})}
 // A drawing coordinate is physical SI after explicit scale; no CSS-pixel equivalence.
 for(const [ratio,attach,line,place] of [[1n,".0005",".001",".002"],[2n,".001",".002",".004"],[5n,".0025",".005",".010"]]){const s=rat(ratio,1000n);assert("scale."+ratio+".attach",eq(rm(s,Q(".5")),Q(attach)));assert("scale."+ratio+".line",eq(s,Q(line)));assert("scale."+ratio+".place",eq(rm(s,Q("2")),Q(place)))}
 proof("rubric.scale",164,"Exact SI conversion at all three authored scales",{physicalMPerDrawingMM:[".001",".002",".005"],analyticTolerance:"unchanged"});
 proof("drawing.default-scale",162,"2 physical mm per drawing mm",{metresPerDrawingMM:"1/500"});proof("drawing.alternate-scale",162,"1:1 and 1:5",{metresPerDrawingMM:["1/1000","1/200"]});
 const comp=rm(Q(".005"),Q(".25")),err2=rm(rat(2n),rm(comp,comp));assert("quantization.component",eq(comp,Q(".00125")));assert("quantization.square",eq(err2,Q(".000003125")));
 proof("drawing.velocity-scale",162,"Exact velocity scale; separate from space scale",{metresPerSecondPerDrawingMM:"1/200",componentHalfGrid:fmt(comp),euclideanErrorSquared:fmt(err2)});
 proof("rubric.velocity-component",164,"Source declares separate learner component limit",{limit:"0.005",unit:"m/s",notModelTolerance:true});
 assert("velocity-low-speed-boundary",cmp(rd(err2,rm(Q(".06"),Q(".06"))),Q(".001"))<0);proof("rubric.low-speed",164,"Squared quantization bound at declared floor; angle tolerance itself not certified here",{floor:"0.06",unit:"m/s",angleRule:"independent 2 degree test above floor; no angle grade below floor"});
 // Exact admission predicates: synthetic algebra only; no owner proof assumed.
 assert("source.owner",lines[91].includes("singleton zero")&&lines[91].includes("No numeric epsilon converted to physical zero"));
 function zeroState(lo,hi,proof){const [l,h]=interval(lo,hi);if(proof){if(!eq(l,Z)||!eq(h,Z))throw Error("inconsistent zero certificate");return "zero"}return cmp(l,Z)>0||cmp(h,Z)<0?"nonzero":"unresolved"}
 for(const [id,lo,hi,cert,e] of [["exact","0","0",true,"zero"],["rounded","0","0",false,"unresolved"],["positive","1e-30","2e-30",false,"nonzero"],["negative","-2e-30","-1e-30",false,"nonzero"],["overlap","-1e-8","1e-8",false,"unresolved"]])assert("zero."+id,zeroState(lo,hi,cert)===e);
 let rejected=false;try{zeroState("-1","1",true)}catch{rejected=true}assert("zero.invalid-cert",rejected);
 for(const [k,detail] of [["zero-proof","Certified singleton zero only"],["nonzero-proof","Strict interval sign exclusion"],["unresolved","Zero overlap without certified exact proof"],["no-epsilon-zero","Arbitrarily small nonzero sign-excluding interval remains nonzero"]])proof("conditioning."+k,92,"Synthetic exact interval predicates",{rule:detail});
 const intervalX=idiv(interval(".29999999",".30000001"),interval("1.99999999","2.00000001")),centre=Q(".15"),budget=ra(Q("1e-9"),rm(Q("1e-8"),centre));assert("finite-withheld",cmp(rs(intervalX[1],centre),budget)>0);proof("conditioning.finite-withheld",92,"Nonzero w enclosure, but coordinate error exceeds proposed budget",{bounds:intervalX.map(fmt),budget:fmt(budget),class:"finite",coordinate:"withheld"});
 let bad=false;try{idiv(interval("1","2"),interval("-1e-9","1e-9"))}catch{bad=true}assert("prediction-denominator-reject",bad);proof("conditioning.prediction-withhold",92,"Reject zero-containing denominator in exact interval division",{denominator:["-1e-9","1e-9"]});
 for(const [id,atol,unit] of [["coord","1e-9","m"],["vel","1e-10","m/s"],["rate","1e-10","rad/s"],["ratio","1e-9","1"]])proof("conditioning."+id+"-atol",94,"Source-transcribed proposed numerical budget (not independently admitted)",{atol,unit});
 proof("conditioning.rtol",94,"Source-transcribed relative tolerance",{rtol:"1e-8"});
 assert("deferred.caps",361+16+1===378&&721+16+1===738);
 proof("sampling.coarse-cap",98,"Integer bound",{base:361,eventMax:16,cursor:1,total:378});proof("sampling.fine-cap",98,"Integer bound",{base:721,eventMax:16,cursor:1,total:738});
 const done=new Set(results.map(x=>x.id));
 const outstanding=remaining.filter(r=>!done.has(r.id)).map(r=>({id:r.id,type:r.type,source:r.source,expected:r.expected,disposition:"OPEN",reason:r.id.includes(".activity.")?"Independent full pedagogical atom/actual learner behaviour reconciliation required":r.id.includes(".protection.")?"Independent exposure/assessment contract and native evidence required":"Full contract predicate/semantic identity and applicable native/owner evidence required"}));
 return {scope:"Selected contract arithmetic and fail-closed reference predicates only; source requirements are not certified by transcription.",results,tests,remainingBefore:remaining.length,distinctTouched:done.size,remainingAfter:outstanding.length,outstanding};
}
export {qualifyContracts};
