import {rat,ra,rn,rs,rm,rd,cmp,eq,fmt,exact,rank} from '../reference-primitives.mjs';
const Z=rat(0n),one=rat(1n),Q=exact,add=(a,b)=>a.map((x,i)=>ra(x,b[i])),sub=(a,b)=>a.map((x,i)=>rs(x,b[i])),scale=(a,k)=>a.map(x=>rm(x,k)),J=a=>[rn(a[1]),a[0]],dot=(a,b)=>ra(rm(a[0],b[0]),rm(a[1],b[1])),cross=(a,b)=>rs(rm(a[0],b[1]),rm(a[1],b[0])),zero=a=>eq(a,Z),vzero=a=>a.every(zero);
const rootInt=n=>{if(n<0n)throw Error("negative root");if(n<2n)return n;let x=1n<<BigInt(Math.ceil(n.toString(2).length/2));for(;;){let y=(x+n/x)/2n;if(y>=x)return x;x=y}};
function root(q){let a=rootInt(q[0]),b=rootInt(q[1]);return a*a===q[0]&&b*b===q[1]?rat(a,b):null}
const unit=a=>{const n=root(dot(a,a));if(!n||zero(n))return null;let b=scale(a,rd(one,n));if(cmp(b.find(x=>!zero(x)),Z)<0)b=scale(b,rn(one));return b};
function field(u,w,p){return add(u,scale(J(p),w))}
function classify(u,w){if(!zero(w))return {class:"finite-unique",I:scale(J(u),rd(one,w))};if(vzero(u))return {class:"nonunique-zero-twist"};return {class:"infinite-direction",direction:unit(J(u))}}
function line(a,b,L){const p=scale(a,rd(one,L)),q=scale(b,rd(one,L)),n=J(sub(q,p));if(vzero(n))throw Error("undefined line");const normal=unit(n),raw=[...n,rn(dot(n,p))];return {raw,normalized:normal?[...normal,rn(dot(normal,p))]:null}}
function intersection(l,m,L){const [a,b,c]=l.raw,[d,e,f]=m.raw,h=[rs(rm(b,f),rm(c,e)),rs(rm(c,d),rm(a,f)),rs(rm(a,e),rm(b,d))];if(!zero(h[2]))return {class:"intersect-finite",I:scale(h.slice(0,2),rd(L,h[2]))};if(vzero(h))return {class:"coincident-underdetermined"};return {class:"parallel-distinct",direction:unit(h.slice(0,2))}}
function lineResidual(l,p,L){return ra(dot(l.raw.slice(0,2),scale(p,rd(one,L))),l.raw[2])}
// Independent transcription of pinned source givens; no expected or actual inventory record is used to calculate reference outputs.
const four=[
["F01",182,[".03",".04"],[".15",".09"],".27","2",[".27",".05",".13",".15"]],
["F02",183,["0",".06"],[".08",".12"],".17","3",[".17",".06",".10",".15"]],
["F03",184,[".03",".04"],[".15",".04"],".12","2",[".12",".05",".12",".05"]],
["F05",186,[".04","0"],[".10","0"],".15","2",[".15",".04",".06",".05"]],
["F07",188,[".03",".04"],[".09",".12"],".18","2",[".18",".05",".10",".15"]],
["F11",192,["0","-.06"],[".08","-.12"],".17","-3",[".17",".06",".10",".15"]],
["V01",198,[".03",".04"],[".15",".09"],".27","-2",[".27",".05",".13",".15"]],
["V02",199,[".03","-.04"],[".15","-.09"],".27","-2",[".27",".05",".13",".15"]],
["V03",200,[".03",".04"],[".15",".09"],".27","0",[".27",".05",".13",".15"]]
];
const fields=[
["F04",185,["0","0","0"],[".3","0","0"],[".05",".02"]],
["F06",187,["0","0","0"],["0","0","0"],[".05",".02"]],
["F08",189,["0","0","0"],["0","-.3","2"],["0","0"]],
["F09",190,[".1","0","1"],[".1","-.2","3"],[".1",".05"]],
["F10",191,["0","0","0"],["-.4","0","0"],[".05",".02"]],
["F12",193,[".1","-.2","3"],[".1","0","1"],[".1",".05"]],
["F13",194,["0","0","0"],["0",".25","0"],[".02",".05"]],
["F14",195,[".12","-.08","4"],[".12","-.08","4"],[".05",".02"]]
];
const lineFixtures=[["F15",196,[[".04","0"],[".04",".06"],[".04",".02"],[".04",".09"]]],["F16",197,[["0","0"],[".1","0"],["0",".05"],[".5",".051"]]],...["0",".001","1e-8","-.001"].map((e,i)=>[["V04.zero","V04.eps001","V04.eps1e8","V04.neg001"][i],i===3?209:201,[["0","0"],["1","0"],["0",".1"],["1",fmt(ra(Q(".1"),Q(e)))]]])];
function calculate(sourceLines){
 const output={},checks=[],blocked=[],givens={};
 const record=(id,key,value,unit,method)=>{const name="K04.fixture."+id+"."+key;if(Object.hasOwn(output,name))throw Error("duplicate "+name);output[name]={value:typeof value==="string"?value:fmt(value),unit,method}};
 const vec=(id,key,a,u,m)=>{if(a){record(id,key+".x",a[0],u,m);record(id,key+".y",a[1],u,m)}};
 const check=(id,condition)=>{checks.push({id,pass:!!condition});if(!condition)throw Error("invariant "+id)};
 const getSource=(id,l)=>{if(typeof sourceLines[l-1]!=="string"||(!sourceLines[l-1].startsWith("| "+id.split(".")[0]+" ")&&id!=="V04.neg001"))throw Error("source locator "+id)};
 function construct(id,key,l,m,L,labels){
  const method="independent exact cross products in normalized r/L frame; canonical unit normals only when rational";
  for(const [name,a] of [[labels[0],l],[labels[1],m]])if(a.normalized)for(let k=0;k<3;k++)record(id,key+"."+name+"."+"abc"[k],a.normalized[k],"1",method);
  const r=intersection(l,m,L);record(id,key+".class",r.class,"status",method);
  const n=l.raw.slice(0,2),v=m.raw.slice(0,2),det=cross(n,v),sin2=rd(rm(det,det),rm(dot(n,n),dot(v,v)));
  const sin=root(sin2);
  const detKey=key.startsWith("construction.")&&key!=="construction"?key+".det":"line.det",sinKey=key.startsWith("construction.")&&key!=="construction"?key+".abs-sin":"line.abs-sin";
  if(sin)record(id,sinKey,sin,"1",method);
  else blocked.push({id:"K04.fixture."+id+"."+sinKey,reason:"irrational exact sine; squared rational retained",squared:fmt(sin2)});
  if(l.normalized&&m.normalized)record(id,detKey,cross(l.normalized.slice(0,2),m.normalized.slice(0,2)),"1",method);
  if(r.I){vec(id,key+".intersection",r.I,"m",method);check(id+"."+key+".incidence",zero(lineResidual(l,r.I,L))&&zero(lineResidual(m,r.I,L)));}
  if(r.direction)vec(id,key+".direction",r.direction,"1",method);
  return r;
 }
 for(const [id,l,aa,bb,dx,ww,ll] of four){
  getSource(id,l);givens[id]={sourceLine:l,A:aa,B:bb,D:[dx,"0"],w2:ww,lengths:ll};
  const O=[Z,Z],A=aa.map(Q),B=bb.map(Q),D=[Q(dx),Z],w2=Q(ww),L=ll.map(Q).sort(cmp).at(-1),points=[O,A,B,D],arms=[sub(D,O),sub(A,O),sub(B,A),sub(B,D)],r=arms[2],t=arms[3],vA=scale(J(A),w2),a=J(r),b=scale(J(t),rn(one)),rhs=scale(vA,rn(one)),det=cross(a,b);
  const method="exact differentiated loop closure from source coordinates, then subtract absolute origin fields";
  check(id+".squared-lengths",arms.every((x,k)=>eq(dot(x,x),rm(Q(ll[k]),Q(ll[k])))));
  record(id,"pair.count","6","count","four choose two");
  const direct={"12":0,"23":1,"34":2,"14":3};
  for(const [pair,i] of Object.entries(direct))vec(id,"pair."+pair+".anchor",points[i],"m","source structural anchor");
  if(zero(det)){
   const mat=[a,b].map(x=>x.map(fmt)),matrix=[[mat[0][0],mat[1][0]],[mat[0][1],mat[1][1]]],aug=matrix.map((x,i)=>[...x,fmt(rhs[i])]);
   record(id,"rank.coefficient",String(rank(matrix)),"count",method);record(id,"rank.augmented",String(rank(aug)),"count",method);
   check(id+".rank-compatible",rank(matrix)===1&&rank(aug)===1);
   for(const [k,x,y] of [[1,Z,rd(rhs[1],b[1])],[2,rd(rhs[1],a[1]),Z]]){record(id,"rank.witness"+k+".w3",x,"rad/s",method);record(id,"rank.witness"+k+".w4",y,"rad/s",method);check(id+".witness"+k,vzero(sub(add(scale(a,x),scale(b,y)),rhs)))}
   record(id,"rank.class","compatible-nonunique","status",method);record(id,"closure.margin",rs(ll.map(Q).sort(cmp).slice(0,3).reduce(ra,Z),L),"m",method);
   for(const k of ["1","2"]){record(id,"absolute."+k+".w",k==="1"?Z:w2,"rad/s",method);vec(id,"absolute."+k+".u",O,"m/s",method)}
   blocked.push({id:"K04.fixture.F05.pair.12.class",reason:"Source withholds all current twist-based IC claims; known ground/input field is mathematically finite but not a permitted current output. Separate policy from physical classification."});
  }else{
   const w3=rd(cross(rhs,b),det),w4=rd(cross(a,rhs),det),vB=scale(J(t),w4),w=[Z,w2,w3,w4],u=[O,O,sub(vA,scale(J(A),w3)),scale(J(D),rn(w4))];
   check(id+".closure",vzero(sub(add(vA,scale(J(r),w3)),vB)));
   for(let i=0;i<4;i++){record(id,"absolute."+(i+1)+".w",w[i],"rad/s",method);vec(id,"absolute."+(i+1)+".u",u[i],"m/s",method)}
   const centres={};
   for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){let k=""+(i+1)+(j+1),du=sub(u[j],u[i]),dw=rs(w[j],w[i]),r=classify(du,dw);centres[k]=r;record(id,"pair."+k+".w",dw,"rad/s",method);vec(id,"pair."+k+".u",du,"m/s",method);record(id,"pair."+k+".class",r.class,"status",method);if(r.I){vec(id,"pair."+k+".I",r.I,"m",method);const residual=field(du,dw,r.I);vec(id,"pair."+k+".residual",residual,"m/s",method);check(id+".pair."+k+".residual",vzero(residual))}if(r.direction)vec(id,"pair."+k+".direction",r.direction,"1",method)}
   vec(id,"velocity.A",vA,"m/s",method);vec(id,"velocity.B",vB,"m/s",method);vec(id,"velocity.closure",sub(add(vA,scale(J(r),w3)),vB),"m/s",method);
   for(const [k,point] of [["12",O],["23",A],["34",B],["14",D]]){let i=+k[0]-1,j=+k[1]-1;check(id+".pin."+k,vzero(sub(field(u[j],w[j],point),field(u[i],w[i],point))))}
   for(const triple of [[0,1,2],[0,1,3],[0,2,3],[1,2,3]]){
    const [i,j,k]=triple,H=(x,y)=>[...J(sub(u[y],u[x])),rm(L,rs(w[y],w[x]))],h=[H(i,j),H(j,k),H(k,i)];check(id+".kennedy."+triple.map(x=>x+1).join(""),vzero(h[0].map((x,n)=>ra(ra(x,h[1][n]),h[2][n]))));
   }
   if(zero(w2)){record(id,"ratio.applicability","not-applicable","status",method);blocked.push({id:"K04.fixture."+id+".construction",reason:"All pair twists zero; ordinary Kennedy constraints not applicable; remove spurious numeric line requirements"});}
   else{
    const C=centres["13"],P=centres["24"],s=C.I?sub(A,C.I):null;
    if(P.I){const x=rs(P.I[0],O[0]),y=rs(P.I[0],D[0]);record(id,"lever.Q-minus-O",x,"m","signed lever arm");record(id,"lever.Q-minus-D",y,"m","signed lever arm");const ratio=rd(x,y);record(id,"ratio.w4-over-w2",ratio,"1","IC lever ratio");record(id,"prediction.w4",rm(w2,ratio),"rad/s","IC lever ratio");check(id+".prediction.w4",eq(rm(w2,ratio),w4))}
    else if(P.class==="infinite-direction"){record(id,"ratio.w4-over-w2",one,"1","equal angular rates for nonzero relative translation");record(id,"prediction.w4",w2,"rad/s","equal angular rates");check(id+".prediction.w4",eq(w2,w4))}
    if(s){vec(id,"lever.A-minus-I13",s,"m","IC lever");const pred=rd(dot(J(s),vA),dot(s,s)),vv=scale(J(sub(B,C.I)),pred);record(id,"prediction.w3",pred,"rad/s","IC projection");vec(id,"prediction.vB",vv,"m/s","IC projection");check(id+".prediction.w3",eq(pred,w3));check(id+".prediction.vB",vzero(sub(vv,vB)))}
    else if(C.class==="infinite-direction"){record(id,"prediction.w3",Z,"rad/s","uniform translation");vec(id,"prediction.vB",vA,"m/s","uniform translation");check(id+".prediction.vB",vzero(sub(vA,vB)))}
   }
  }
  if(id!=="V03"){const R1=construct(id,"construction.13",line(O,A,L),line(D,B,L),L,["line.123","line.134"]),R2=construct(id,"construction.24",line(O,D,L),line(A,B,L),L,["line.124","line.234"]);
   for(const [k,r] of [["13",R1],["24",R2]]){const f=output["K04.fixture."+id+".pair."+k+".I.x"];if(f&&r.I){check(id+".independent-intersection."+k,eq(Q(f.value),r.I[0])&&eq(Q(output["K04.fixture."+id+".pair."+k+".I.y"].value),r.I[1]))}}
  }
 }
 for(const [id,l,ii,jj,rr] of fields){getSource(id,l);givens[id]={sourceLine:l,i:ii,j:jj,r:rr};const i=ii.map(Q),j=jj.map(Q),r=rr.map(Q),u=sub(j.slice(0,2),i.slice(0,2)),w=rs(j[2],i[2]),c=classify(u,w),method="exact relative rigid-body field from source givens";vec(id,"relative.u",u,"m/s",method);record(id,"relative.w",w,"rad/s",method);const v=field(u,w,r);vec(id,"relative.v",v,"m/s",method);record(id,"relative.class",c.class,"status",method);if(c.I){vec(id,"relative.I",c.I,"m",method);vec(id,"relative.centre-residual",field(u,w,c.I),"m/s",method);check(id+".centre",vzero(field(u,w,c.I)));if(id==="F09"||id==="F12"){vec(id,"absolute-at-centre.i",field(i.slice(0,2),i[2],c.I),"m/s",method);vec(id,"absolute-at-centre.j",field(j.slice(0,2),j[2],c.I),"m/s",method)}}if(c.direction){vec(id,"relative.direction",c.direction,"1",method);check(id+".direction",zero(dot(u,c.direction))&&eq(dot(c.direction,c.direction),one))}if(id==="F08")record(id,"relative.speed",root(dot(v,v)),"m/s",method)}
 for(const [id,l,pts] of lineFixtures){getSource(id,l);givens[id]={sourceLine:l,points:pts};const [a,b,c,d]=pts.map(x=>x.map(Q));const L=one,l1=line(a,b,L),l2=line(c,d,L),method="exact geometric line intersection; no physical pair twist";const r=construct(id,"construction",l1,l2,L,["first","second"]);
  for(const n of ["first","second"])for(const k of ["a","b","c"]){const old="K04.fixture."+id+".construction."+n+"."+k;if(output[old]){output["K04.fixture."+id+".line."+n+"."+k]=output[old];delete output[old]}}
  if(r.I){for(const k of ["x","y"]){const old="K04.fixture."+id+".construction.intersection."+k;output["K04.fixture."+id+".intersection."+k]=output[old];delete output[old]}record(id,"incidence.first",lineResidual(l1,r.I,L),"1",method);record(id,"incidence.second",lineResidual(l2,r.I,L),"1",method)}
  if(r.direction){for(const k of ["x","y"]){const old="K04.fixture."+id+".construction.direction."+k;output["K04.fixture."+id+".intersection.direction."+k]=output[old];delete output[old]}}
  record(id,"physical-twist-applicability","not-applicable","status",method)
 }
 return {output,checks,blocked,givens};
}
function reconcile(rows,ref){
 const comparisons=[],proposals=[],conflicts=[],unmapped=[];
 for(const r of rows){const x=ref.output[r.id];if(!x)continue;const e=r.expected;
  if(e.kind==="reference-required"){if(e.unit!==x.unit)conflicts.push({id:r.id,reason:"unit mismatch",expected:e.unit,actual:x.unit});else proposals.push({id:r.id,reference:x,disposition:"independent derived reference candidate; not source-expectation approval"});continue}
  if(!["quantity","classification"].includes(e.kind))continue;
  if(e.kind==="quantity"&&e.unit!==x.unit||e.kind==="classification"&&x.unit!=="status"){conflicts.push({id:r.id,reason:"unit/category mismatch",expected:e,actual:x});continue}
  if(r.comparison.mode==="rounded-budget-blocked"){unmapped.push({id:r.id,reason:"rounding policy not approved"});continue}
  let pass=e.kind==="quantity"?eq(Q(e.value),Q(x.value)):e.value===x.value;
  const v={id:r.id,sourceCandidate:e.value,reference:x,pass};comparisons.push(v);if(!pass)conflicts.push(v)
 }
 return {comparisons,proposals,conflicts,unmapped,referenceWithoutInventory:Object.keys(ref.output).filter(id=>!rows.some(r=>r.id===id))};
}
export {calculate,reconcile};
