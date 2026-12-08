
function build(pin,lines,pilot){
 const cases={},rows=[],U={"m":"L","m/s":"L/T","rad/s":"A/T","1":"1","count":"1","rad":"A","deg":"A","drawing-mm":"D","status":"classification"};
 const src=(l,end=l)=>({...pin,start:l,end});
 const c=(id,l,kind,givens,branch="not-applicable",coordinate="static-no-query",inheritance=[],event="not-applicable")=>{
  const frame=kind==="lines"?"world geometric lines, no physical twist":kind==="field"?"common spatial origin O; j relative to i, world components":kind==="bar"?"O origin; +x right, +y up, CCW; roles 1/2/3/4":"explicit policy or owner query";
  cases[id]={id,kind,source:src(l),givens:Object.fromEntries(Object.entries(givens).map(([k,[value,unit]])=>[k,{value,unit,dimension:U[unit]}])),branch,coordinate,frame,event,applicability:kind==="owner"?"blocked-future-owner":kind==="lines"?"geometric-only":kind==="policy"?"draft-contract":"authored-static",inheritance};
 };
 c("policy",28,"policy",{});
 const O=["0","0"],g1=[O,[".03",".04"],[".15",".09"],[".27","0"]],g2=[O,["0",".06"],[".08",".12"],[".17","0"]];
 const l1=[".27",".05",".13",".15"],l2=[".17",".06",".10",".15"];
 const bars=[
 ["F01",182,g1,l1,"2","positive","atan2(4,3)",[],[".0972",".1296"],["-.066","0"],"-25/28","11/28",["-.08",".06"],["-495/14000","-330/7000"],"11/56","1","5/13"],
 ["F02",183,g2,l2,"3","positive","pi/2",["F01 fixed roles"],["0","17/75"],["-.08","0"],"-1.08",".96",["-.18","0"],["-.1152","-.0864"],".32",".6",".6"],
 ["F03",184,[O,[".03",".04"],[".15",".04"],[".12","0"]],[".12",".05",".12",".05"],"2","positive","atan2(4,3)",[],null,null,"0","2",["-.08",".06"],["-.08",".06"],"1","0","0"],
 ["F05",186,[O,[".04","0"],[".10","0"],[".15","0"]],[".15",".04",".06",".05"],"2","undetermined","collinear static; no owner event",[],null,null,null,null,null,null,null,"0","0"],
 ["F07",188,[O,[".03",".04"],[".09",".12"],[".18","0"]],[".18",".05",".10",".15"],"2","positive","atan2(4,3)",[],[".09",".12"],["0","0"],"-1","0",["-.08",".06"],["0","0"],"0",".96",".8"],
 ["F11",192,[O,["0","-.06"],[".08","-.12"],g2[3]],l2,"-3","negative","3pi/2",["F02 reflection"],["0","-17/75"],["-.08","0"],"1.08","-.96",["-.18","0"],["-.1152",".0864"],".32",".6",".6"],
 ["V01",198,g1,l1,"-2","positive","atan2(4,3)",["F01 reversal"],[".0972",".1296"],["-.066","0"],"25/28","-11/28",[".08","-.06"],["495/14000","330/7000"],"11/56","1","5/13"],
 ["V02",199,[O,[".03","-.04"],[".15","-.09"],g1[3]],l1,"-2","negative","2pi-atan2(4,3)",["F01 reflection"],[".0972","-.1296"],["-.066","0"],"25/28","-11/28",["-.08","-.06"],["-495/14000","330/7000"],"11/56","1","5/13"],
 ["V03",200,g1,l1,"0","positive","atan2(4,3)",["F01 stopped"],null,null,"0","0",O,O,null,null,null]
 ];
 function add(id,caseId,kind,value,unit=null,opts={}){
  const cc=cases[caseId];if(!cc)throw Error("no case "+caseId);
  const l=opts.line||cc.source.start, end=opts.end||l;
  const expected=kind==="quantity"?{kind,value,unit,dimension:U[unit]}:kind==="reference-required"?{kind,unit,dimension:U[unit],reason:value}:{kind,value};
  const type=opts.type||(kind==="reference-required"?"quantity":kind==="predicate"?"behaviour":kind);
  const r={id:"K04."+id,topic:"K04",type,source:src(l,end),givensRef:caseId,semantics:{frame:cc.frame,branch:cc.branch,coordinate:cc.coordinate,event:cc.event,applicability:cc.applicability},expected,
  sourceExpectation:{role:"source-expectation",kind:opts.provenance||"derived-from-authored-givens",meaning:opts.meaning||id,inheritance:opts.inherited?cc.inheritance:[]},
  referenceResult:{role:"independent-calculation",status:"pending",evidence:null},comparison:{mode:kind==="quantity"?(opts.rounded?"rounded-budget-blocked":"exact-rational"):kind==="classification"?"exact-category":kind==="reference-required"?"unresolved":kind==="symbolic"?"symbolic-proof":"predicate",absolute:kind==="quantity"&&!opts.rounded?"0":null,unit,justification:kind==="quantity"?(opts.rounded?"Explicit rounded-source precision budget must be independently established":"Exact static rational or exact authored value; no learner tolerance"):"Independent proof or specific behavioural verification"},
  evidence:{method:kind==="quantity"?"source-bound independent calculation":kind==="classification"?"exact classification predicate":"independent derivation or applicable native behaviour",required:["source readback","independent verification"]},statuses:{mathematical:kind==="reference-required"||opts.rounded?"blocked":"pending",native:"not-executed",specification:"draft",faculty:"blocked",sourceRights:"blocked"},blockingDependencies:["faculty-approval","source-rights-review",...(cc.kind==="owner"?["M03/K01 certified owner contract"]:[])],unresolved:kind==="reference-required"?[value]:opts.rounded?["Independent rounding budget required"]:[],migration:[]};
  rows.push(r);return r;
 }
 const q=(id,k,v,u,opts={})=>add("fixture."+id+"."+k,id,v===undefined?"reference-required":"quantity",v===undefined?"Independent exact or certified reference target not established":v,u,opts);
 const v=(id,k,xy,u,opts={})=>["x","y"].forEach((z,i)=>q(id,k+"."+z,xy?.[i],u,opts));
 const cl=(id,k,value,opts={})=>add("fixture."+id+"."+k,id,"classification",value,null,opts);
 const pr=(id,k,value,type="behaviour",opts={})=>add("fixture."+id+"."+k,id,"predicate",value,null,{...opts,type});
 const sy=(id,k,value,opts={})=>add("fixture."+id+"."+k,id,"symbolic",value,null,opts);
 const pex={provenance:"explicit"}, inherited={provenance:"inherited",inherited:true};
 for(const [id,l,points,lengths,w2,branch,theta,inh,I13,I24,w3,w4,vA,vB,ratio,s13,s24] of bars){
  const givens={w2:[w2,"rad/s"],groundIndex:["1","count"],inputIndex:["2","count"]};
  for(const [i,k] of ["O","A","B","D"].entries())for(const [j,z] of ["x","y"].entries())givens[k+"."+z]=[points[i][j],"m"];
  for(const [i,k] of ["g","a","b","c"].entries())givens[k]=[lengths[i],"m"];
  if(id!=="F05"){givens.couplerU=[".5","1"];givens.couplerV=["0","1"]}
  c(id,l,"bar",givens,branch,theta,inh,id==="F05"?"singular static rank-one; not certified owner event":"static-no-owner-event");
  const stop=id==="V03",sing=id==="F05",targets=inh.length?inherited:pex;
  q(id,"pair.count","6","count");
  for(const k of ["g","a","b","c"])sy(id,"closure."+k,"Exact squared point distance equals "+k+" squared");
  for(const k of ["1","2","3","4"]){
   if(sing&&["3","4"].includes(k)){cl(id,"absolute."+k+".validity","unresolved");continue}
   q(id,"absolute."+k+".w",k==="1"?"0":k==="2"?w2:k==="3"?w3:w4,"rad/s",targets);
   v(id,"absolute."+k+".u",k==="1"||k==="2"||stop?O:undefined,"m/s");
  }
  const direct={"12":0,"23":1,"34":2,"14":3};
  for(const p of ["12","13","14","23","24","34"]){
   if(Object.hasOwn(direct,p)){v(id,"pair."+p+".anchor",points[direct[p]],"m",targets);sy(id,"pair."+p+".anchor-condition","Pin equality is structural; does not prove unique current centre")}
   const cat=sing?"unresolved":stop?"nonunique-zero-twist":id==="F03"&&["13","24"].includes(p)?"infinite-direction":id==="F07"&&p==="14"?"nonunique-zero-twist":"finite-unique";
   cl(id,"pair."+p+".class",cat,targets);
   if(sing){pr(id,"pair."+p+".withhold","No uniquely determined current twist or IC");continue}
   q(id,"pair."+p+".w",stop?"0":undefined,"rad/s");v(id,"pair."+p+".u",stop?O:undefined,"m/s");sy(id,"pair."+p+".w-relation","w_"+p[1]+" minus w_"+p[0]);
   if(cat==="finite-unique"){v(id,"pair."+p+".I",Object.hasOwn(direct,p)?points[direct[p]]:p==="13"?I13:I24,"m",targets);v(id,"pair."+p+".residual",O,"m/s")}
   if(cat==="infinite-direction"){v(id,"pair."+p+".direction",p==="13"?[".6",".8"]:["1","0"],"1",pex);pr(id,"pair."+p+".no-finite-xy","Infinite direction has no finite coordinates")}
   if(cat==="nonunique-zero-twist")pr(id,"pair."+p+".no-unique-coordinate","No unique centre or direction");
  }
  for(const p of ["13","24"]){
   const triples=p==="13"?["123","134"]:["124","234"];
   for(const tri of triples){pr(id,"construction."+p+".triple."+tri,"Independently justified constraint for triple "+tri,"construction");for(const k of ["a","b","c"])q(id,"construction."+p+".line."+tri+"."+k,undefined,"1")}
   const cat=sing?"coincident-underdetermined":stop?"not-applicable":id==="F03"?"parallel-distinct":"intersect-finite";
   cl(id,"construction."+p+".class",cat);
   if(!stop){q(id,"construction."+p+".det",sing||id==="F03"?"0":undefined,"1");q(id,"construction."+p+".abs-sin",p==="13"?s13:s24,"1",targets)}
   if(id==="F07")sy(id,"construction."+p+".anchor-proof","Nonunique I14 cannot justify ordinary Kennedy line; prove joint-equality locus");
   if(cat==="intersect-finite")v(id,"construction."+p+".intersection",p==="13"?I13:I24,"m",targets);
   if(cat==="parallel-distinct")v(id,"construction."+p+".direction",p==="13"?[".6",".8"]:["1","0"],"1",pex);
  }
  if(sing){
   q(id,"rank.coefficient","1","count",pex);q(id,"rank.augmented","1","count",pex);cl(id,"rank.class","compatible-nonunique",pex);
   q(id,"rank.witness1.w3","0","rad/s",pex);q(id,"rank.witness1.w4","-1.6","rad/s",pex);q(id,"rank.witness2.w3","-4/3","rad/s",pex);q(id,"rank.witness2.w4","0","rad/s",pex);q(id,"closure.margin","0","m",pex);pr(id,"owner.admission","Static degenerate outside owner live domain");
  }else{
   v(id,"velocity.A",vA,"m/s",targets);v(id,"velocity.B",vB,"m/s",targets);v(id,"velocity.closure",O,"m/s",pex);
   if(stop)cl(id,"ratio.applicability","not-applicable",pex);else{q(id,"ratio.w4-over-w2",ratio,"1",targets);q(id,"prediction.w3",w3,"rad/s",targets);q(id,"prediction.w4",w4,"rad/s",targets);v(id,"prediction.vB",vB,"m/s",targets)}
   if(!stop&&id!=="F03"){v(id,"lever.A-minus-I13",id==="F01"?["-.0672","-.0896"]:undefined,"m");q(id,"lever.Q-minus-O",I24[0],"m");q(id,"lever.Q-minus-D",id==="F01"||id==="V01"||id==="V02"?"-.336":id==="F02"||id==="F11"?"-.25":"-.18","m");}
  }
 }
 const fields=[
 ["F04",185,["0","0","0"],[".3","0","0"],[".05",".02"],[".3","0"],"0",[".3","0"],"infinite-direction",null,["0","1"],[]],
 ["F06",187,["0","0","0"],["0","0","0"],[".05",".02"],O,"0",O,"nonunique-zero-twist",null,null,["F04 guide and r"]],
 ["F08",189,["0","0","0"],["0","-.3","2"],O,["0","-.3"],"2",["0","-.3"],"finite-unique",[".15","0"],null,[]],
 ["F09",190,[".1","0","1"],[".1","-.2","3"],[".1",".05"],["0","-.2"],"2",["-.1","0"],"finite-unique",[".1","0"],null,[]],
 ["F10",191,["0","0","0"],["-.4","0","0"],[".05",".02"],["-.4","0"],"0",["-.4","0"],"infinite-direction",null,["0","1"],["F04 guide and r"]],
 ["F12",193,[".1","-.2","3"],[".1","0","1"],[".1",".05"],["0",".2"],"-2",[".1","0"],"finite-unique",[".1","0"],null,["F09 swapped reference"]],
 ["F13",194,["0","0","0"],["0",".25","0"],[".02",".05"],["0",".25"],"0",["0",".25"],"infinite-direction",null,["1","0"],[]],
 ["F14",195,[".12","-.08","4"],[".12","-.08","4"],[".05",".02"],O,"0",O,"nonunique-zero-twist",null,null,[]]
 ];
 for(const [id,l,i,j,r,u,w,vr,cat,I,d,inh] of fields){
  const givens={};for(const [k,a] of [["i",i],["j",j]]){givens[k+".u.x"]=[a[0],"m/s"];givens[k+".u.y"]=[a[1],"m/s"];givens[k+".w"]=[a[2],"rad/s"]}givens["r.x"]=[r[0],"m"];givens["r.y"]=[r[1],"m"];
  c(id,l,"field",givens,"not-applicable","static-no-query",inh);
  if(id==="F12")cases[id].frame="2 relative to 3; world components at common O";
  else if(["F09","F14"].includes(id))cases[id].frame="3 relative to 2; world components at common O";
  else if(id==="F08")cases[id].frame="Prescribed relative field at O; reference body unspecified";
  else cases[id].frame="2 relative to ground 1; fixed "+(id==="F13"?"vertical":"horizontal")+" guide";
  v(id,"relative.u",u,"m/s",pex);q(id,"relative.w",w,"rad/s",pex);v(id,"relative.v",vr,"m/s",pex);cl(id,"relative.class",cat,pex);
  if(I){v(id,"relative.I",I,"m",pex);v(id,"relative.centre-residual",O,"m/s")}
  if(d){v(id,"relative.direction",d,"1",pex);sy(id,"relative.direction.sign","d and -d equivalent");pr(id,"relative.no-finite-xy","No finite coordinate")}
  if(cat==="nonunique-zero-twist")pr(id,"relative.no-unique-coordinate","All points zero relative velocity, no unique direction or coordinate");
  if(id==="F08")q(id,"relative.speed",".3","m/s",pex);
  if(["F09","F12"].includes(id))for(const k of ["i","j"])v(id,"absolute-at-centre."+k,[".1",".1"],"m/s",id==="F12"?inherited:pex);
 }
 const lineCases=[["F15",196,[[".04","0"],[".04",".06"],[".04",".02"],[".04",".09"]],"coincident-underdetermined",null,"0",null],["F16",197,[O,[".1","0"],["0",".05"],[".5",".051"]],"intersect-finite",["-25","0"],".001999996",null],["V04.zero",201,[O,["1","0"],["0",".1"],["1",".1"]],"parallel-distinct",null,"0","0"],["V04.eps001",201,[O,["1","0"],["0",".1"],["1",".101"]],"intersect-finite",["-100","0"],".0009999995",".001"],["V04.eps1e8",201,[O,["1","0"],["0",".1"],["1",".10000001"]],"intersect-finite",["-1e7","0"],"1e-8","1e-8"],["V04.neg001",209,[O,["1","0"],["0",".1"],["1",".099"]],"intersect-finite",["100","0"],undefined,"-.001"]];
 for(const [id,l,pts,cat,I,sin,eps] of lineCases){
  const givens={};for(const [i,k] of ["p","q","r","s"].entries())for(const [j,z] of ["x","y"].entries())givens[k+"."+z]=[pts[i][j],"m"];if(eps!==null)givens.epsilon=[eps,"1"];
  c(id,l,"lines",givens);
  cl(id,"construction.class",cat,pex);for(const k of ["first","second"])for(const z of ["a","b","c"])q(id,"line."+k+"."+z,undefined,"1");q(id,"line.det",I?undefined:"0","1");
  q(id,"line.abs-sin",sin,"1",{...pex,rounded:!!I&&sin!==undefined});
  if(I){v(id,"intersection",I,"m",pex);q(id,"incidence.first","0","1");q(id,"incidence.second","0","1")}
  if(cat==="parallel-distinct")v(id,"intersection.direction",["1","0"],"1",pex);
  cl(id,"physical-twist-applicability","not-applicable",pex);pr(id,"graphical-placement","No finite placement grade for geometric-only distant/parallel/coincident case","grading",pex);
 }
 const owners=[
 ["V05.range",202,"lengths",".009,.05,.13,.15","m","invalid-input"],["V05.grid",202,"g",".2705","m","invalid-input"],["V05.nonfinite",202,"cursor","NaN","rad","invalid-input"],["V05.branch",202,"branch","0","count","invalid-input"],["V05.nonclosing",202,"lengths",".300,.01,.01,.01","m","infeasible"],["V05.missing-owner",202,"owner","missing","status","unsupported"],["V05.cursor-identity",202,"cursorIdentity","incorrect","status","invalid-input"],
 ["V06.tangency",203,"event","exact tangency","status",null],["V06.coincident",203,"event","coincident-circle","status",null],["V06.near-event",203,"event","near-event","status",null],["V06.adjacent-before",203,"coordinate","next represented before","status",null],["V06.adjacent-after",203,"coordinate","next represented after","status",null]];
 for(const [id,l,k,val,unit,status] of owners){const givens=id.startsWith("V06")?{}:Object.fromEntries(Object.entries(cases.F01.givens).filter(([k])=>!/^([OABD])\.[xy]$/.test(k)).map(([k,x])=>[k,[x.value,x.unit]]));if(k==="lengths"){for(const [i,key] of ["g","a","b","c"].entries())givens[key]=[val.split(",")[i],"m"];}else givens[k]=[val,unit];c(id,l,"owner",givens,id.startsWith("V06")?"both branches independently; unresolved certified inputs":k==="branch"?"invalid branch 0":"positive","Exact owner query required; not certified",id.startsWith("V06")?["No concrete owner-certified fixture; do not inherit F01 geometry"]:["F01 live inputs; explicit override; no inherited static pose"],id.startsWith("V06")?val:"invalid/boundary case");if(status)cl(id,"status",status,pex);else{const r=pr(id,"status","Preserve actual owner status; exact certified fixture inputs not supplied","classification",pex);r.statuses.mathematical="blocked";r.unresolved=["Concrete owner-certified event/branch/coordinates unavailable"]}pr(id,"withhold","No fabricated centre when owner derivative unavailable");}
 q("V05.nonclosing","closure.margin","-.270","m",pex);
 // Individual general contracts, not automatic text tokenization. Each entry names a separately testable claim.
 const policy=[
 [9,"scope.prerequisites","governance","Approved prerequisites/refresher required"],[9,"scope.no-live-slider","governance","M04/K02 not dependencies; static translation only"],[22,"scope.source-ledger","governance","Private ledger reconciliation and visual coverage blocked"],[24,"scope.rights","governance","Reference review, rights, faculty approval pending"],
 [30,"model.J","symbolic","J(x,y)=(-y,x)"],[30,"model.cross","symbolic","cross(a,b)=ax by-ay bx"],[30,"model.world","behaviour","SI x right y up CCW; renderer only inverts y"],[32,"model.owner-pose","governance","M03 sole position owner"],[32,"model.owner-velocity","governance","K01 sole four-bar velocity owner"],
 [36,"twist.point-field","symbolic","v_i(r)=v_i(p_i)+w_i J(r-p_i)"],[36,"twist.origin","symbolic","u_i=v_i(p_i)-w_i Jp_i"],[38,"twist.relative-u","symbolic","u_ji=u_j-u_i"],[38,"twist.relative-w","symbolic","w_ji=w_j-w_i"],[38,"twist.relative-v","symbolic","v_ji=u_ji+w_ji Jr"],[40,"twist.common-point","symbolic","Both velocities at same spatial location"],[40,"twist.swap","symbolic","Swapping reference negates relative field, preserves unordered centre"],[42,"twist.finite","symbolic","I=J u/w for nonzero w"],[42,"twist.residual","symbolic","u+w JI=0"],[42,"twist.velocity","symbolic","v=w J(r-I)"],[42,"twist.speed","symbolic","speed=abs(w)*distance"],[42,"twist.zero-direction","behaviour","Zero vector direction not applicable"],[42,"twist.translation","symbolic","Exact w=0, nonzero u: infinite direction normal to u"],[42,"twist.nonunique","symbolic","Exact zero u and w: no unique centre"],[42,"twist.unavailable","behaviour","Owner invalid/unresolved twist never substituted with zero or infinity"],
 [46,"kennedy.pair-count","symbolic","n(n-1)/2 unordered pairs"],[46,"kennedy.pin","symbolic","Structural joint equality plus nonzero rate required for unique IC"],[48,"kennedy.H","symbolic","H=(J u/V,L w/V)"],[48,"kennedy.finite","symbolic","r=L*(Hx/Hw,Hy/Hw)"],[48,"kennedy.zero-H","symbolic","Zero H is not projective point"],[48,"kennedy.telescope","symbolic","H_ij+H_jk+H_ki=0"],[48,"kennedy.det","symbolic","Defined triple centre determinant zero"],[50,"kennedy.line","symbolic","l=p cross q for distinct points"],[50,"kennedy.normalize","symbolic","Unit normal and canonical first nonzero sign"],[50,"kennedy.coincident-points","construction","Reject undefined line through coincident points"],[50,"kennedy.intersection","symbolic","h=l cross m"],[50,"kennedy.parallel","symbolic","Zero h_w, nonzero xy => parallel distinct"],[50,"kennedy.coincidence","symbolic","Zero h and valid lines => underdetermined"],[52,"kennedy.geometry-not-twist","symbolic","Geometric intersection not physical centre without proof"],[52,"kennedy.nonunique-anchor","construction","Separate joint-equality locus proof when anchor pair nonunique"],
 [56,"predict.ratio","symbolic","w4/w2=(Qx-Ox)/(Qx-Dx)"],[56,"predict.ratio-denominator","behaviour","Q=D or w2=0 prevents geometric ratio"],[56,"predict.w3","symbolic","w3=dot(Js,vA)/dot(s,s)"],[56,"predict.vB3","symbolic","vB3=w3 J(B-C)"],[56,"predict.vB4","symbolic","vB4=w4 J(B-D)"],[56,"predict.zero-arm","behaviour","Zero lever cannot determine angular rate"],[56,"predict.infinite-ratio","symbolic","I24 at infinity plus proven translation gives equal angular rates"],[56,"predict.no-acceleration","behaviour","IC not permanent acceleration pivot"],
 [60,"static.immutable","behaviour","Immutable F01-F16 cases; no arbitrary input"],[60,"static.no-query","behaviour","No fake static cursor/playback or conceptual run"],[64,"live.lengths","behaviour","Each length .010-.300 m on 1 mm lattice"],[66,"live.branch","behaviour","Branch +/-1 only, no automatic switch"],[68,"live.rate","behaviour","-10..10 rad/s on .5 lattice, K01 subset"],[69,"live.cursor","behaviour","Exact external cursor, no rounding"],[74,"live.owner-identity","behaviour","Recompute and verify both immutable owner snapshots and queries"],[74,"live.input-reject","behaviour","Unknown metadata/grid/version/branch rejected"],[74,"live.no-override","behaviour","Inherit K01 outcome without fallback"],[90,"conditioning.L","symbolic","L=max lengths or 1 m static line"],[90,"conditioning.V","symbolic","V=max(point speed,L max abs(w),.001 m/s)"],[90,"conditioning.pin-residual","symbolic","normalized pin residual <=1e-9"],[90,"conditioning.twist-residual","symbolic","velocity residual <=1e-10+1e-8 V"],[92,"conditioning.enclosures","governance","Certified owner coordinate and twist enclosures required"],[92,"conditioning.zero-proof","symbolic","Exact zero requires certified proof"],[92,"conditioning.nonzero-proof","symbolic","Interval excluding zero proves nonzero"],[92,"conditioning.unresolved","behaviour","Zero overlap without proof unresolved"],[92,"conditioning.finite-withheld","behaviour","Finite class retained when coordinate bound insufficient"],[92,"conditioning.no-epsilon-zero","behaviour","Warning thresholds never physical zero classifier"],[92,"conditioning.prediction-withhold","behaviour","Withhold prediction for uncertain/small denominator"],[94,"conditioning.sigma","symbolic","sigma=sqrt(1 plus/minus abs(dot normals))"],[94,"conditioning.kappa","symbolic","kappa=(1+abs(dot))/abs(det)"],[94,"conditioning.line-warning","grading","abs(det)<1e-3 excludes finite drawing grade"],[94,"conditioning.bound","symbolic","B*(E_b+R+E_A norm(qhat))/(1-B E_A) requires positive denominator"],[94,"conditioning.coord-atol","symbolic","1e-9 m"],[94,"conditioning.vel-atol","symbolic","1e-10 m/s"],[94,"conditioning.rate-atol","symbolic","1e-10 rad/s"],[94,"conditioning.ratio-atol","symbolic","1e-9 dimensionless"],[94,"conditioning.rtol","symbolic","1e-8"],[94,"conditioning.direction","symbolic","abs(cross)<=1e-8, unit norm <=1e-9 error"],[94,"conditioning.budgets","governance","Reference/model/learner budgets separate"],[96,"algorithm.pairs","behaviour","At most six pair records and four triple determinants"],[96,"algorithm.intersections","behaviour","At most four lines and two intersections"],[96,"algorithm.no-solver","behaviour","No duplicate pose/velocity solver"],[96,"algorithm.no-snap","behaviour","No nearest-point or cross-gap recovery"],[98,"sampling.point-only","behaviour","Only explicit manual exact-point requests"],[98,"sampling.seam","behaviour","0 and 2pi distinct query coordinates absent certified equivalence"],[98,"sampling.coarse-cap","behaviour","Deferred 378 maximum"],[98,"sampling.fine-cap","behaviour","Deferred 738 maximum"],[98,"sampling.cap-failure","behaviour","Unsupported, no truncated current result"],
 [158,"ui.equal-aspect","behaviour","Equal-aspect 2D; no WebGL"],[158,"ui.offscreen","behaviour","Exact offscreen xy retained; no clipped substitute"],[158,"ui.infinity","behaviour","Direction indicator, no finite dot"],[158,"ui.zero","behaviour","Zero vector dot plus direction N/A"],
 [162,"drawing.default-scale","grading","2 physical mm per drawing mm"],[162,"drawing.alternate-scale","grading","1:1 or 1:5 explicitly"],[162,"drawing.point-resolution","grading","0.5 drawing mm"],[162,"drawing.direction-resolution","grading","0.5 deg"],[162,"drawing.velocity-scale","grading",".005 m/s per drawing mm"],[162,"drawing.numeric-entry","grading","0.1 physical mm or 0.1 deg; same rubric"],[162,"drawing.anchor","construction","Select named given anchors"],[162,"drawing.line123","construction","I12-I23"],[162,"drawing.line134","construction","I14-I34"],[162,"drawing.line124","construction","I12-I14"],[162,"drawing.line234","construction","I23-I34"],[162,"drawing.I13","construction","Select own two lines, estimate and label I13"],[162,"drawing.I24","construction","Select own two lines, estimate and label I24"],[162,"drawing.no-auto","assessment-exposure","No automatic truth or missing line"],[162,"drawing.snap-own","construction","After check snap only to learner intersection"],[162,"drawing.snap-pin","construction","Given pin snap within .5 drawing mm"],[162,"drawing.parallel","construction","Direction, no endpoint"],[162,"drawing.coincident","construction","Underdetermined"],[162,"drawing.zero","construction","Nonunique plus explanation"],[162,"drawing.invalid-line","construction","Coincident anchors rejected"],
 [164,"rubric.labels","grading","Correct pair labels and triple association"],[164,"rubric.independence","grading","Two distinct independent constraints"],[164,"rubric.endpoint","grading","Attachment <=.5 drawing mm"],[164,"rubric.line-distance","grading","Anchor incidence <=1 drawing mm"],[164,"rubric.line-angle","grading","Unoriented line angle <=1 deg"],[164,"rubric.placement","grading","Intersection distance <=2 drawing mm"],[164,"rubric.line-residual","grading","Both line residuals <=1 drawing mm"],[164,"rubric.scale","grading","Convert graphical tolerances by scale; analytic fixed"],[164,"rubric.parallel","grading","No inaccessible/near-parallel finite grade"],[164,"rubric.infinite-direction","grading","Direction <=1 deg modulo 180"],[164,"rubric.directed-length","grading","2 drawing mm times physical scale"],[164,"rubric.velocity-component","grading",".005 m/s"],[164,"rubric.velocity-angle","grading","<=2 deg at speed >=.06 m/s"],[164,"rubric.low-speed","grading","Below .06 grade components/signed sense"],[164,"rubric.angle-independent","grading","Direction independent criterion"],[164,"rubric.ratio-bound","symbolic","(ex+abs(x/y)*ey)/(abs(y)-ey) if abs(y)>ey"],[164,"rubric.ratio-display","grading","Add .00005"],[164,"rubric.numeric-vel","grading","6 decimals plus scientific budget"],[164,"rubric.numeric-ratio","grading","4 decimals plus scientific budget"],[164,"rubric.numeric-coord","grading","2 decimal mm plus scientific budget"],[164,"rubric.sign","grading","Sign unless exact zero or genuine overlap"],[164,"rubric.history","grading","Actual construction history plus numeric/interpretive answer"],
 [166,"tools.keyboard","construction","Keyboard selection and numeric equivalent"],[166,"tools.confirm","construction","Explicit confirm; Escape cancels"],[166,"tools.undo","construction","50-action construction undo cap"],[166,"tools.reset","construction","Reset does not erase exposure"],[166,"tools.param-undo","behaviour","Separate 30 committed parameter cases"],[166,"tools.screen-reader","behaviour","Announce committed state, not pointer stream"],
 [170,"evidence.identity","behaviour","Canonical JSON SHA-256; static no cursor/grid"],[170,"evidence.owners","behaviour","Exact owner snapshots/runs/commit/blob/query"],[170,"evidence.single-query","behaviour","No renderer/export/assessment physics recalculation"],[170,"evidence.edit","behaviour","Edit request identity; stale grade/export blocked"],[170,"evidence.cancel","behaviour","Cancel pending work and discard late response"],[172,"evidence.capture","behaviour","Distinct attempt/observation IDs, no overwrite"],[172,"evidence.history","behaviour","Actual anchor/line/intersection/action/scale data"],[172,"evidence.save","behaviour","Explicit save, failure visible, work usable"],[172,"evidence.migrate","behaviour","Transactional migration; unsupported history ungraded"],[172,"evidence.storage","behaviour","10 MiB notebook cap"],[172,"evidence.privacy","governance","No personal data"],[172,"evidence.json","behaviour","Full SI precision and validity/provenance"],[172,"evidence.csv","behaviour","Undefined blank plus reason; no NaN/Infinity"],[172,"evidence.csv-security","behaviour","UTF-8 quoting and spreadsheet injection protection"],[172,"evidence.print","behaviour","No certified grade"],[172,"evidence.import","behaviour","<=5 MiB, strict schema, re-solve, don't trust imported score"],[172,"evidence.case-link","behaviour","<=2048 encoded chars, no PII"],[172,"evidence.no-leak","assessment-exposure","No protected answers in export/print"],[172,"evidence.local-mastery","assessment-exposure","Local eligible attempt and intact exposure required"],
 [224,"gate.phaseB","governance","No Phase B without explicit scope acceptance"],[228,"gate.T0","governance","Private intake and rights blocked"],[229,"gate.T1","governance","Formal science approval blocked"],[230,"gate.faculty","governance","Faculty/science/rights/syllabus blocked"],[231,"gate.T2","governance","No runtime integration"],[232,"gate.T3","governance","Browser, performance, accessibility, export not executed"],[233,"gate.T4","governance","No promotion or release"]
 ];
 for(const [l,id,type,value] of policy)add("contract."+id,"policy",type==="symbolic"?"symbolic":"predicate",value,null,{line:l,type,provenance:"explicit"});
 const problems=[
 ["P001","F01",127,"pair-labels;anchor12;anchor23;anchor34;anchor14;line-OA;line-DB;I13-x;I13-y;I24-x;I24-y;ratio;w4;vA-x;vA-y;lever-x;lever-y;Jlever-x;Jlever-y;w3;vB-x;vB-y;speed;common-Q-velocity;rotation-sense;instantaneous-not-acceleration"],
 ["P002","F02",129,"anchor12;anchor23;anchor34;anchor14;I13-x;I13-y;I24-x;I24-y;ratio;w4;vA-x;vA-y;w3;vB-x;vB-y;outside-pivot-sign"],
 ["P003","F03",131,"I13-class;I13-direction-x;I13-direction-y;I24-class;I24-direction-x;I24-direction-y;w3;w4;vA-x;vA-y;vB-x;vB-y;equal-rate-different-field"],["P003","F04",131,"translation-class;normal-x;normal-y"],["P003","F06",131,"stop-nonunique"],
 ["P004","F10",133,"normal-x;normal-y;velocity-x;velocity-y;unoriented-direction"],["P004","F05",133,"coincident-class;additional-constraint"],
 ["P005","F08",135,"I-x;I-y;speed;downward"],["P005","F07",135,"w3;w4;I13-x;I13-y;I24-x;I24-y;I14-class;D-structural-anchor;B-zero-direction"],
 ["P006","F09",137,"u-x;u-y;w;I-x;I-y;v-x;v-y;abs2-x;abs2-y;abs3-x;abs3-y;swapped-reference"],
 ["P007","F11",145,"pair12;pair13;pair14;pair23;pair24;pair34;anchor12;anchor23;anchor34;anchor14"],
 ["P008","F11",146,"line123;line134;line124;line234;I13-x;I13-y;I24-x;I24-y;actual-history"],
 ["P009","F11",147,"ratio;w3;w4;vB-x;vB-y;directed-sign"],["P009","F12",147,"w;I-x;I-y;v-x;v-y;reference-frame"],
 ["P010","F13",148,"class;direction-x;direction-y;explanation"],["P010","F14",148,"class;explanation"],["P010","F15",148,"construction-class;explanation"],["P010","F16",148,"class;x;y;exact-algebra-not-drawing"]];
 // Semantic target names are individually authored; refer to fixture target IDs for matching calculations. Unresolved assessment-to-quantity mapping is explicitly blocked, not graded.
 for(const [id,c,l,keys] of problems)for(const k of keys.split(";")){
  const r=add("assessment."+id+"."+c+"."+k,c,"predicate","Independently verify authored target "+k+" against exact case "+c,null,{type:"grading",line:l,provenance:"explicit",meaning:k});
  r.statuses.mathematical="blocked";r.unresolved=["Exact target/fixture cross-reference and independently reconciled answer rule pending",...(["P007","P008","P009"].includes(id)?["Transfer invariant answers not new independent mastery"]:[])];
 }
 const activities=[["A001","F01",116,"select-frame;four-anchors;six-pairs;feedback-repeat;feedback-frame;save-observation;five-link-transfer"],["A002","F01",117,"predict-I13;line123;line134;place-I13;line124;line234;place-I24;record-coordinates;grade-independence;grade-centre;feedback-triple;offsheet-transfer"],["A002","F03",117,"predict-parallel;explain-infinity"],["A002","F05",117,"predict-coincident;explain-information-lost"],["A003","F01",118,"unaided-check;predict-sense;directed-lengths;ratio;predict-B;submit-w3;submit-w4;submit-vB-x;submit-vB-y;compare-reference;instantaneous-explanation;sign-feedback;frame-feedback"],["A003","F02",118,"unseen-practice"],["A004","F04",119,"predict-motion;classify-infinite;explain-direction"],["A004","F06",119,"predict-zero;classify-nonunique;explain-ambiguity"],["A004","F07",119,"stationary-link;anchor-not-centre"],["A004","F08",119,"finite-centre;signed-velocity"],["A004","F09",119,"moving-pair;absolute-vs-relative"]];
 for(const [id,c,l,keys] of activities)for(const k of keys.split(";"))add("activity."+id+"."+c+"."+k,c,"predicate",k.replaceAll("-"," "),null,{type:"grading",line:l,provenance:"explicit"});
 const protectedRules=["F11-F16 immutable reserved cases","F11 P007-P009 collect all responses before answer feedback","F11 atomic group submission","F11 early reveal assists whole group","F02 exposed invariants not new mastery","F09 exposed invariant centre not new mastery","No generated variants","No independent mastery without reviewed reserve","Monotonic exposure by topic family variant target version","Reset undo navigation scale import cannot erase exposure","Protect aliases and identical givens from routes Explore Solve links","Protect saved runs export print","Imported responses practice-only","Conservative OR exposure merge","Missing local ledger blocks independence","No auto-submit on edit","Hints disclosing target count assisted","Prediction alone never mastery","No target in SVG DOM accessible table caption tooltip or live region","Givens remain accessible"];
 const ruleIds=["immutable","collect-all","atomic-submit","group-assisted","F02-invariant","F09-invariant","no-generated","reviewed-reserve","monotonic-key","no-erasure","route-protection","export-protection","import-practice","import-union","ledger-required","no-auto-submit","hint-assisted","prediction-not-grade","no-visible-leak","given-access"];
 protectedRules.forEach((x,i)=>add("protection."+ruleIds[i],"policy","predicate",x,null,{type:"assessment-exposure",line:i<8?141:150,provenance:"explicit"}));

 // Source answer targets linked to authored fixture quantities, not new independent calculations.
 const fixtureKey=k=>{
  let m=k.match(/^I(13|24)-(x|y|class|direction-[xy])$/);
  if(m)return "pair."+m[1]+"."+(m[2]==="class"?"class":m[2].startsWith("direction")?m[2].replace("-","."):"I."+m[2]);
  m=k.match(/^w([34])$/);if(m)return "absolute."+m[1]+".w";
  m=k.match(/^v([AB])-([xy])$/);if(m)return "velocity."+m[1]+"."+m[2];
  m=k.match(/^abs([23])-([xy])$/);if(m)return "absolute-at-centre."+(m[1]==="2"?"i":"j")+"."+m[2];
  if(k==="ratio")return "ratio.w4-over-w2";
  if(k==="w")return "relative.w";
  if(k==="translation-class"||k==="stop-nonunique")return "relative.class";
  if(k==="I14-class")return "pair.14.class";
  if(k==="coincident-class")return "construction.13.class";
  if(k==="construction-class")return "construction.class";
  if(k==="class")return null;
  if(k==="x"||k==="y")return "intersection."+k;
  m=k.match(/^(u|v|velocity|I|normal|direction|lever)-([xy])$/);
  if(m)return m[1]==="lever"?"lever.A-minus-I13."+m[2]:"relative."+({velocity:"v",normal:"direction"}[m[1]]||m[1])+"."+m[2];
  return null;
 };
 const explicitPred={
 "pair-labels":"Exactly the six unordered pairs 12,13,14,23,24,34, no duplicate reversals",
 "anchor12":"Structural pin O for pair 12","anchor23":"Structural pin A for pair 23","anchor34":"Structural pin B for pair 34","anchor14":"Structural pin D for pair 14",
 "common-Q-velocity":"The two absolute velocities at Q agree and are nonzero; Q is not a physical joint",
 "rotation-sense":"Output CCW; coupler CW","instantaneous-not-acceleration":"Do not infer acceleration from instantaneous centre",
 "outside-pivot-sign":"Directed lever arms have the same sign; positive ratio, Q outside pivot interval",
 "equal-rate-different-field":"Equal angular rates do not imply equal linear fields; relative uniform translation can remain",
 "unoriented-direction":"Guide normal y is unoriented; both signs equivalent",
 "additional-constraint":"Coincident lines require additional independent constraint; every point on line is a candidate",
 "downward":"Signed relative velocity at O is downward",
 "D-structural-anchor":"D remains an anchor, not a unique current I14",
 "B-zero-direction":"Zero velocity at B has no direction",
 "swapped-reference":"Reverse relative velocity and angular rate, preserve IC",
 "line123":"Construct line from I12 and I23","line134":"Construct line from I14 and I34","line124":"Construct line from I12 and I14","line234":"Construct line from I23 and I34",
 "actual-history":"Require actual independent line construction and intersections, not typed centres alone",
 "directed-sign":"Explain signed ratio using directed distances","reference-frame":"F12 velocity of 2 relative to 3, world components at common O",
 "exact-algebra-not-drawing":"Assess exact line algebra, not distant graphical placement"};
 for(const r of rows.filter(r=>r.id.startsWith("K04.assessment."))){
  const k=r.id.split(".").at(-1),id=r.givensRef;
  let f=fixtureKey(k);
  if(k==="class")f=id==="F16"?"construction.class":"relative.class";
  if(k==="speed"&&id==="F08")f="relative.speed";
  const target=f&&rows.find(x=>x.id==="K04.fixture."+id+"."+f);
  if(target&&target.expected.kind!=="reference-required"){
   r.expected=JSON.parse(JSON.stringify(target.expected));r.comparison=JSON.parse(JSON.stringify(target.comparison));
   r.sourceExpectation.meaning=k+"; authored fixture cross-reference "+target.id;
   r.unresolved[0]="Independently reconcile assessment rule and source answer precision with "+target.id+"; no independent grade";
   if((id==="F01"&&["vB-x","vB-y"].includes(k))||(k==="I13-y"&&["F02","F11"].includes(id))){r.comparison={mode:"rounded-budget-blocked",absolute:null,unit:r.expected.unit,justification:"Source assessment decimal display requires independently justified rounding budget"};}
  }else if(explicitPred[k]||/^pair\d\d$/.test(k)){
   r.expected.value=explicitPred[k]||"Include unordered pair "+k.slice(4);
  }else if(id==="F01"&&["Jlever-x","Jlever-y","speed"].includes(k)){
   r.expected={kind:"quantity",value:{"Jlever-x":".0896","Jlever-y":"-.0672",speed:"33/560"}[k],unit:k==="speed"?"m/s":"m",dimension:k==="speed"?"L/T":"L"};
   r.comparison={mode:k==="speed"?"rounded-budget-blocked":"exact-rational",absolute:k==="speed"?null:"0",unit:r.expected.unit,justification:k==="speed"?"Source rounded speed .0589285714 requires independent display budget":"Exact authored source component"};
  }else if(id==="F01"&&["line-OA","line-DB"].includes(k)){r.expected={kind:"symbolic",value:k==="line-OA"?"y=(4/3)x":"y=-(3/4)(x-.270)"};r.comparison={mode:"symbolic-proof",absolute:null,unit:null,justification:"Exact source relation; independent proof pending"};}
  else if(k==="explanation"){r.expected.value={F13:"Nonzero pure translation gives infinite horizontal normal",F14:"Equal absolute fields give zero relative twist, nonunique",F15:"Coincident vertical lines give underdetermined geometric construction; no twist classification",F16:"Nonzero line determinant gives finite geometric intersection, not infinity; physical IC not established"}[id];}
 }

 const map={"F08.I.x":"fixture.F08.relative.I.x","F08.I.y":"fixture.F08.relative.I.y","F08.class":"fixture.F08.relative.class","F09.I.x":"fixture.F09.relative.I.x","F09.w32":"fixture.F09.relative.w","F12.w23":"fixture.F12.relative.w","F14.class":"fixture.F14.relative.class","F15.construction":"fixture.F15.construction.class","F16.x":"fixture.F16.intersection.x","F16.y":"fixture.F16.intersection.y","F16.class":"fixture.F16.construction.class","V04.zero.class":"fixture.V04.zero.construction.class","V04.eps001.x":"fixture.V04.eps001.intersection.x","V04.eps1e8.x":"fixture.V04.eps1e8.intersection.x"};
 for(const x of pilot.baseline){const r=rows.find(r=>r.id==="K04."+map[x.id.slice(4)]);if(!r||!x.pass)throw Error("pilot mapping");r.statuses.mathematical="representative-reference-pass";r.referenceResult={role:"independent-calculation",status:"executed-representative",evidence:{id:x.id,error:x.error,path:"reference-pilot-results.json"}}}
 const crosswalk=Object.fromEntries(lines.map((t,i)=>[String(i+1),{kind:!t.trim()?"blank":/^#/.test(t)?"heading":/^\|[- :|]+\|$/.test(t)?"table-separator":"content",ids:rows.filter(r=>r.source.start<=i+1&&i+1<=r.source.end).map(r=>r.id)}]));
 return {cases,rows,crosswalk};
}

export {build};
