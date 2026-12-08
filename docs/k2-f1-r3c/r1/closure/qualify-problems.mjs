import {rat,ra,rn,rs,rm,rd,cmp,eq,fmt,exact} from '../reference-primitives.mjs';
const Q=exact,Z=rat(0n),one=rat(1n),vzero=a=>a.every(x=>eq(x,Z)),dot=(a,b)=>ra(rm(a[0],b[0]),rm(a[1],b[1])),sub=(a,b)=>a.map((x,i)=>rs(x,b[i])),add=(a,b)=>a.map((x,i)=>ra(x,b[i])),J=a=>[rn(a[1]),a[0]],scale=(a,k)=>a.map(x=>rm(x,k));
const scopes=[["P001",127,"F01","worked"],["P002",129,"F02","unseen-practice"],["P003",131,"F03/F04/F06","worked"],["P004",133,"F10/F05","unseen-practice"],["P005",135,"F08/F07","worked"],["P006",137,"F09","unseen-practice"],["P007",145,"F11","protected-transfer"],["P008",146,"F11","protected-transfer"],["P009",147,"F11/F12","protected-transfer"],["P010",148,"F13/F14/F15/F16","protected-classification"]];
// Authored answer targets are separately transcribed from §3.3/3.4, not from the register.
const numbers=[
["P001.F01","I13-x:.0972,I13-y:.1296,I24-x:-.066,I24-y:0,ratio:11/56,w4:11/28,vA-x:-.080,vA-y:.060,lever-x:-.0672,lever-y:-.0896,Jlever-x:.0896,Jlever-y:-.0672,w3:-25/28,vB-x:-.0353571428571,vB-y:-.0471428571429,speed:.0589285714"],
["P002.F02","I13-x:0,I13-y:.2266666667,I24-x:-.080,I24-y:0,ratio:.32,w4:.96,vA-x:-.180,vA-y:0,w3:-1.08,vB-x:-.1152,vB-y:-.0864"],
["P003.F03","I13-direction-x:.6,I13-direction-y:.8,I24-direction-x:1,I24-direction-y:0,w3:0,w4:2,vA-x:-.080,vA-y:.060,vB-x:-.080,vB-y:.060"],
["P003.F04","normal-x:0,normal-y:1"],["P004.F10","normal-x:0,normal-y:1,velocity-x:-.400,velocity-y:0"],
["P005.F08","I-x:.150,I-y:0,speed:.300"],["P005.F07","w3:-1,w4:0,I13-x:.090,I13-y:.120,I24-x:0,I24-y:0"],
["P006.F09","u-x:0,u-y:-.200,w:2,I-x:.100,I-y:0,v-x:-.100,v-y:0,abs2-x:.100,abs2-y:.100,abs3-x:.100,abs3-y:.100"],
["P008.F11","I13-x:0,I13-y:-.2266666667,I24-x:-.080,I24-y:0"],
["P009.F11","ratio:.32,w3:1.08,w4:-.96,vB-x:-.1152,vB-y:.0864"],["P009.F12","w:-2,I-x:.100,I-y:0,v-x:.100,v-y:0"],
["P010.F13","direction-x:1,direction-y:0"],["P010.F16","x:-25,y:0"]];
const classRules=[
["P003.F03.I13-class","pair.13.class","infinite-direction"],["P003.F03.I24-class","pair.24.class","infinite-direction"],["P003.F04.translation-class","relative.class","infinite-direction"],["P003.F06.stop-nonunique","relative.class","nonunique-zero-twist"],["P004.F05.coincident-class","construction.13.class","coincident-underdetermined"],["P005.F07.I14-class","pair.14.class","nonunique-zero-twist"],["P010.F13.class","relative.class","infinite-direction"],["P010.F14.class","relative.class","nonunique-zero-twist"],["P010.F15.construction-class","construction.class","coincident-underdetermined"],["P010.F16.class","construction.class","intersect-finite"]];
const rounded={"P001.F01.vB-x":13,"P001.F01.vB-y":13,"P001.F01.speed":10,"P002.F02.I13-y":10,"P008.F11.I13-y":10};
function qualification(sourceLines,reference,rows){
 const out=[],tests=[],seen=new Set(),map=new Map(rows.filter(x=>x.id.startsWith("K04.assessment.")).map(x=>[x.id.slice(15),x])),o=reference.output;
 const check=(id,condition)=>{tests.push({id,pass:!!condition});if(!condition)throw Error(id)};
 const val=(c,k)=>{const x=o["K04.fixture."+c+"."+k];if(!x)throw Error("missing independent reference "+c+"."+k);return x};
 const n=(c,k)=>Q(val(c,k).value),v=(c,k)=>["x","y"].map(a=>n(c,k+"."+a)),cat=(c,k)=>val(c,k).value;
 const put=(id,kind,detail)=>{if(seen.has(id)||!map.has(id))throw Error("duplicate or missing "+id);seen.add(id);const row=map.get(id),scope=scopes.find(x=>x[0]===id.split(".")[0]);check(id+".source",row.source.start===scope[1]&&sourceLines[scope[1]-1].includes("K04-"+scope[0]));out.push({id:row.id,sourceLine:scope[1],kind,...detail,gradeStatus:"blocked-pending-faculty-and-applicable-native-qualification"})};
 function numericalKey(c,k){
 let m=k.match(/^I(13|24)-(x|y|direction-[xy])$/);if(m)return "pair."+m[1]+"."+(m[2].startsWith("direction")?m[2].replace("-","."):"I."+m[2]);
 m=k.match(/^w([34])$/);if(m)return "absolute."+m[1]+".w";
 m=k.match(/^v([AB])-([xy])$/);if(m)return "velocity."+m[1]+"."+m[2];
 m=k.match(/^abs([23])-([xy])$/);if(m)return "absolute-at-centre."+(m[1]==="2"?"i":"j")+"."+m[2];
 if(k==="ratio")return "ratio.w4-over-w2";if(k==="w")return "relative.w";if(k==="speed"&&c==="F08")return "relative.speed";if(k==="x"||k==="y")return "intersection."+k;
 m=k.match(/^(u|v|velocity|I|normal|direction|lever)-([xy])$/);if(m)return m[1]==="lever"?"lever.A-minus-I13."+m[2]:"relative."+({velocity:"v",normal:"direction"}[m[1]]||m[1])+"."+m[2];
 return null;
 }
 for(const [prefix,tokens] of numbers)for(const token of tokens.split(",")){
  const [k,source]=token.split(":"),id=prefix+"."+k,c=prefix.split(".")[1],fk=numericalKey(c,k),row=map.get(id);let value,unit,method;
  if(fk){const x=val(c,fk);value=Q(x.value);unit=x.unit;method="independent static fixture "+c+"."+fk}
  else if(c==="F01"&&k.startsWith("Jlever-")){value=J(v(c,"lever.A-minus-I13"))[k.endsWith("x")?0:1];unit="m";method="exact ninety degree rotation of independent lever arm"}
  else if(c==="F01"&&k==="speed"){value=rm(n(c,"absolute.4.w"),Q(".15"));unit="m/s";check(id+".speed-square",eq(rm(value,value),dot(v(c,"velocity.B"),v(c,"velocity.B"))));method="rocker angular rate times exact rocker length; cross-check squared vector speed"}
  else throw Error(id+" unmapped numeric");
  const target=Q(source),digits=rounded[id],delta=digits===undefined?Z:rat(1n,2n*10n**BigInt(digits)),error=rs(value,target);
  check(id+".source-answer",cmp(error,rn(delta))>=0&&cmp(error,delta)<=0);
  check(id+".register-exact",row.expected.kind==="quantity"&&row.expected.unit===unit&&eq(Q(row.expected.value),value));
  put(id,"numerical",{sourceToken:source,referenceValue:fmt(value),unit,absoluteError:fmt(cmp(error,Z)<0?rn(error):error),comparison:digits===undefined?"exact-rational":"source-rounding-only",sourceRoundingHalfLastPlace:fmt(delta),method});
 }
 for(const [id,key,expected] of classRules){const c=id.split(".")[1],actual=cat(c,key);check(id+".class",actual===expected&&map.get(id).expected.kind==="classification"&&map.get(id).expected.value===expected);put(id,"classification",{expected,reference:actual,method:"independently derived fixture "+c+"."+key})}
 const pairs=["12","13","14","23","24","34"],anchors={"12":"O","23":"A","34":"B","14":"D"},triplePairs={"123":["12","23"],"134":["14","34"],"124":["12","14"],"234":["23","34"]};
 for(const [p,c] of [["P001","F01"],["P002","F02"],["P007","F11"]])for(const [pair,point] of Object.entries(anchors)){
  check(p+"."+pair+".anchor",["x","y"].every(k=>!!val(c,"pair."+pair+".anchor."+k)));put(p+"."+c+".anchor"+pair,"structural-answer-rule",{pair,point,method:"topology map plus independently calculated anchor coordinates",coordinates:v(c,"pair."+pair+".anchor").map(fmt)})
 }
 put("P001.F01.pair-labels","set-answer-rule",{expected:pairs,rule:"Require set equality with six entries; canonicalize orientation only, reject reversed duplicates"});check("pair-combinatorics",pairs.length===4*3/2&&new Set(pairs).size===6);
 for(const pair of pairs)put("P007.F11.pair"+pair,"set-answer-rule",{expected:pair,rule:"All six required as a single set; one element alone is insufficient"});
 const OA=v("F01","pair.23.anchor"),DBa=v("F01","pair.14.anchor"),DBb=v("F01","pair.34.anchor");
 check("OA-slope",eq(rd(OA[1],OA[0]),Q("4/3")));check("DB-slope",eq(rd(rs(DBb[1],DBa[1]),rs(DBb[0],DBa[0])),Q("-3/4")));
 put("P001.F01.line-OA","symbolic-proof",{equation:"y=(4/3)x",method:"exact rise/run from O,A"});put("P001.F01.line-DB","symbolic-proof",{equation:"y=-(3/4)(x-.270)",method:"exact rise/run from D,B"});
 const Qp=v("F01","pair.24.I"),u2=v("F01","absolute.2.u"),u4=v("F01","absolute.4.u"),w2=n("F01","absolute.2.w"),w4=n("F01","absolute.4.w"),V2=add(u2,scale(J(Qp),w2)),V4=add(u4,scale(J(Qp),w4));
 check("common-Q-velocity",vzero(sub(V2,V4))&&!vzero(V2)&&Object.keys(anchors).every(p=>!vzero(sub(v("F01","pair."+p+".anchor"),Qp))));
 put("P001.F01.common-Q-velocity","concept-proof",{expected:"Equal nonzero absolute velocity at Q; Q not a physical pin",commonVelocity:V2.map(fmt),unit:"m/s"});
 check("F01-sign",cmp(n("F01","absolute.3.w"),Z)<0&&cmp(w4,Z)>0);put("P001.F01.rotation-sense","concept-proof",{expected:"coupler CW, output CCW"});
 put("P001.F01.instantaneous-not-acceleration","concept-source-rule",{expected:"Moving IC is not a fixed acceleration pivot",method:"source §2.4, requires explanatory response; no native grade"});
 for(const [id,c] of [["P002.F02.outside-pivot-sign","F02"],["P009.F11.directed-sign","F11"]]){let a=n(c,"lever.Q-minus-O"),b=n(c,"lever.Q-minus-D");check(id+".sign",cmp(a,Z)<0&&cmp(b,Z)<0&&cmp(rd(a,b),Z)>0);put(id,"concept-proof",{directedDistances:[fmt(a),fmt(b)],unit:"m",expected:"Both directed distances negative; ratio positive"})}
 check("F03-equal-rate",eq(n("F03","pair.24.w"),Z)&&!vzero(v("F03","pair.24.u")));put("P003.F03.equal-rate-different-field","concept-proof",{expected:"Equal angular rates can coexist with nonzero relative translation",relativeU:v("F03","pair.24.u").map(fmt),unit:"m/s"});
 check("F10-normal",zeroDot(v("F10","relative.direction"),v("F10","relative.u")));function zeroDot(a,b){return eq(dot(a,b),Z)}
 put("P004.F10.unoriented-direction","concept-proof",{expected:"Either sign of y-axis normal; physical translation leftward"});
 check("F05-coincidence",cat("F05","construction.13.class")==="coincident-underdetermined");put("P004.F05.additional-constraint","concept-proof",{expected:"Every point on the coincident line is a geometric candidate; need independent information"});
 check("F08-down",eq(n("F08","relative.v.x"),Z)&&cmp(n("F08","relative.v.y"),Z)<0);put("P005.F08.downward","concept-proof",{expected:"Relative velocity at O is downward"});
 check("F07-anchor",cat("F07","pair.14.class")==="nonunique-zero-twist"&&vzero(v("F07","pair.14.u"))&&eq(n("F07","pair.14.w"),Z));put("P005.F07.D-structural-anchor","concept-proof",{expected:"Structural D anchor remains but pair 14 has no unique current IC"});
 check("F07-zero-B",vzero(v("F07","velocity.B")));put("P005.F07.B-zero-direction","concept-proof",{expected:"Zero speed; direction undefined"});
 check("swap",vzero(add(v("F09","relative.v"),v("F12","relative.v")))&&eq(ra(n("F09","relative.w"),n("F12","relative.w")),Z)&&vzero(sub(v("F09","relative.I"),v("F12","relative.I"))));put("P006.F09.swapped-reference","concept-proof",{expected:"Reverse signed relative field and angular rate; centre unchanged"});
 for(const [tri,ps] of Object.entries(triplePairs)){
  const pair=tri==="123"||tri==="134"?"13":"24",a=v("F11","pair."+ps[0]+".anchor"),b=v("F11","pair."+ps[1]+".anchor"),c=v("F11","pair."+pair+".I"),ab=sub(b,a),ac=sub(c,a);
  check("F11-"+tri+"-incidence",!vzero(ab)&&eq(rs(rm(ab[0],ac[1]),rm(ab[1],ac[0])),Z));
  put("P008.F11.line"+tri,"construction-answer-rule",{triple:tri,requiredAnchors:ps,unknownPair:pair,referencePoints:[a.map(fmt),b.map(fmt)],rule:"Actual learner line and correct triple association required; either endpoint order accepted"})
 }
 check("F11-independent",["13","24"].every(p=>!eq(n("F11","construction."+p+".det"),Z)));
 put("P008.F11.actual-history","native-grading-requirement",{rule:"Require two distinct independent lines and actual intersection history for each pair; typed centre alone insufficient",verification:"Mathematical reference geometry verified; native action history and grade not executed"});
 put("P009.F12.reference-frame","concept-source-rule",{expected:"2 relative to 3 at common O in world axes; not absolute velocity",method:"F12 reversed source field and §2.2"});
 check("F13-normal",zeroDot(v("F13","relative.u"),v("F13","relative.direction"))&&!vzero(v("F13","relative.u")));put("P010.F13.explanation","concept-proof",{expected:"Nonzero pure vertical translation, infinite horizontal normal"});
 check("F14-zero",vzero(v("F14","relative.u"))&&eq(n("F14","relative.w"),Z));put("P010.F14.explanation","concept-proof",{expected:"Equal moving fields imply zero relative twist, no unique centre"});
 check("F15-geometry",cat("F15","construction.class")==="coincident-underdetermined"&&cat("F15","physical-twist-applicability")==="not-applicable");put("P010.F15.explanation","concept-proof",{expected:"Coincident vertical lines underdetermine geometry; no physical twist inferred"});
 check("F16-finite",eq(n("F16","intersection.x"),Q("-25"))&&cat("F16","construction.class")==="intersect-finite");put("P010.F16.exact-algebra-not-drawing","native-grading-requirement",{expected:"Exact line algebra; no far-offsheet graphical placement grade",verification:"Exact intersection verified; grading not executed"});
 if(seen.size!==map.size)throw Error("unreconciled "+JSON.stringify([...map.keys()].filter(x=>!seen.has(x))));
 return {scope:"All existing problem answer-rule identities; not native grade/faculty approval or full independent semantic completeness.",problems:scopes.map(([id,line,cases,role])=>({id,line,cases,role,targets:out.filter(r=>r.id.startsWith("K04.assessment."+id+".")).length})),targets:out.sort((a,b)=>a.id.localeCompare(b.id)),tests};
}
export {qualification};
