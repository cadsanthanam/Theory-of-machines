// Node >= 18; run from checkout: node docs/k2-f1-r3c/r1/final-audit/verify-targeted.mjs
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
const targeted=function targeted(lines,migration){
 // Independent exact integer/rational checks, not the prior four-bar solver.
 const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a||1n};
 const R=(a,b=1n)=>{a=BigInt(a);b=BigInt(b);if(!b)throw Error("denominator");if(b<0n){a=-a;b=-b}let d=gcd(a,b);return[a/d,b/d]},A=(a,b)=>R(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),N=a=>[-a[0],a[1]],S=(a,b)=>A(a,N(b)),M=(a,b)=>R(a[0]*b[0],a[1]*b[1]),D=(a,b)=>R(a[0]*b[1],a[1]*b[0]),eq=(a,b)=>a[0]===b[0]&&a[1]===b[1],fmt=a=>a.join("/"),Z=R(0),J=a=>[N(a[1]),a[0]],dot=(a,b)=>A(M(a[0],b[0]),M(a[1],b[1])),cross=(a,b)=>[S(M(a[1],b[2]),M(a[2],b[1])),S(M(a[2],b[0]),M(a[0],b[2])),S(M(a[0],b[1]),M(a[1],b[0]))],p=(x,y)=>[R(x,1000),R(y,1000),R(1)],line=(a,b)=>cross(a,b);
 const proof={},checks=[];function chk(id,ok,detail){checks.push({id,pass:ok===true,detail});if(!ok)throw Error(id)}
 function at(ln,literal){chk("source."+ln+"."+literal,lines[ln-1].includes(literal),{line:ln,literal})}
 at(186,"h=0");at(186,"O=(0,0), A=(.04,0), B=(.10,0), D=(.15,0)");at(196,"first through (.04,0),(.04,.06); second through (.04,.02),(.04,.09)");at(196,"homogeneous cross product zero");at(201,"Input offset perturbation amplified by 1/eps.");at(209,"+100 m at s=−.001");at(192,"J R=−R J");at(185,"J u perpendicular to u");at(194,"exact perpendicularity");at(187,"All spatial points have zero relative velocity");at(195,"u32=0,w32=0,v32=0 everywhere");
 // Compute raw projective line cross products from independently transcribed exact millimetre coordinates.
 const O=p(0,0),AA=p(40,0),B=p(100,0),G=p(150,0);
 for(const [id,l,m] of [["F05.construction.13",line(O,AA),line(G,B)],["F05.construction.24",line(O,G),line(AA,B)],["F15.line",line(p(40,0),p(40,60)),line(p(40,20),p(40,90))]]){
  chk(id+".nonzero-lines",l.some(x=>x[0]!==0n)&&m.some(x=>x[0]!==0n),{l:l.map(fmt),m:m.map(fmt)});let h=cross(l,m);
  for(let [i,k] of ["x","y","w"].entries()){chk(id+".h."+k,eq(h[i],Z),fmt(h[i]));proof[id+".h."+k]={value:fmt(h[i]),unit:"homogeneous-zero",method:"exact cross product of nonzero raw lines; zero invariant under nonzero line normalization",sourceLine:id.startsWith("F05")?186:196};}
 }
 // Independent sensitivity derivation: x(b,eps)=-b/eps, signed slope dx/db=-1/eps.
 for(const [id,e] of [["eps001",R(1,1000)],["eps1e8",R(1,100000000)],["neg001",R(-1,1000)]]){
  let b=R(1,10),delta=R(1,10000),x=D(N(b),e),x2=D(N(A(b,delta)),e),gain=D(S(x2,x),delta),target=D(R(-1),e);
  chk("V04."+id+".gain",eq(gain,target),{x:fmt(x),shifted:fmt(x2),gain:fmt(gain)});
  proof["V04."+id+".offset-gain"]={value:fmt(gain),magnitude:fmt(gain[0]<0n?N(gain):gain),unit:"1",method:"exact shifted-line intersection difference quotient; x=-b/eps, dx/db=-1/eps",sourceLine:id==="neg001"?209:201};
 }
 for(const [id,u,ln] of [["F04",[R(3,10),Z],185],["F13",[Z,R(1,4)],194]]){
  let d=J(u);chk(id+".perpendicular",eq(dot(u,d),Z)&&d.some(x=>x[0]!==0n),{u:u.map(fmt),normal:d.map(fmt),dot:fmt(dot(u,d))});proof[id+".perpendicularity-proof"]={value:"0/1",unit:"m^2/s^2",method:"exact dot(u,Ju)=0 with nonzero prescribed u",sourceLine:ln};
 }
 for(const [id,ui,uj,wi,wj,ln] of [["F06",[Z,Z],[Z,Z],Z,Z,187],["F14",[R(12,100),R(-8,100)],[R(12,100),R(-8,100)],R(4),R(4),195]]){
  let u=uj.map((x,i)=>S(x,ui[i])),w=S(wj,wi);chk(id+".zero-field",u.every(x=>eq(x,Z))&&eq(w,Z),{u:u.map(fmt),w:fmt(w)});proof[id+".zero-field-proof"]={value:"u=0,w=0 ⇒ v(r)=0 for every spatial r",method:"exact relative-field subtraction, no numerical cutoff",sourceLine:ln};
 }
 const reflect=a=>[a[0],N(a[1])];for(let b of [[R(1),Z],[Z,R(1)]])chk("F11.reflection."+b.map(fmt).join(","),J(reflect(b)).every((x,i)=>eq(x,N(reflect(J(b))[i]))),{basis:b.map(fmt)});proof["F11.reflection-identity-proof"]={value:"J R=-R J",method:"exact linear-map equality on two independent basis vectors; R=diag(1,-1)",sourceLine:192};
 let targets=migration.summary.additionalReviewTargets.map(t=>{let caseId=t.group.split(".")[3],key=caseId+"."+t.target,entry=proof[key];if(entry)return{...t,id:"K04.review.residual."+key,disposition:"independent-static-proof-executed",reference:entry,source:{...migration.pin,start:entry.sourceLine,end:entry.sourceLine},native:"not-executed",approval:"pending"};if(t.target==="static-case-status")return{...t,id:"K04.review.residual."+key,disposition:"authored-static-validity-provenance-only",source:migration.compositeResultDispositions.find(c=>c.groups.some(g=>g.id===t.group)).source,meaning:"Authored static example stated valid; not evidence of native owner admission or whole-run acceptance.",native:"not-executed",approval:"pending"};if(t.target==="historical-execution-provenance")return{...t,id:"K04.review.residual."+key,disposition:"historical-report-only",source:migration.compositeResultDispositions.find(c=>c.groups.some(g=>g.id===t.group)).source,meaning:"Preserve prior source execution statement; no new execution credited from historical claim.",native:"not-executed",approval:"pending"};return{...t,id:"K04.review.residual."+key,disposition:"BLOCKED_SOURCE_INSUFFICIENT",source:{...migration.pin,start:203,end:203},meaning:"Concrete accepted M03/K01 event input, both branch identities, next-representable coordinates and owner outcomes absent; do not invent them.",native:"blocked",approval:"pending"}});
 chk("target-identity-unique",new Set(targets.map(t=>t.id)).size===targets.length,targets.length);
 chk("every-target-disposed",targets.length===31,targets.length);
 chk("all-executed-proofs-used",Object.keys(proof).every(k=>targets.some(t=>t.id==="K04.review.residual."+k)),Object.keys(proof).length);
 return {schema:"k04-targeted-final-review-v1",pin:migration.pin,scope:"Explicit missing migration target proofs and source/provenance dispositions; no exhaustive semantic or native closure.",checks,targets,summary:{targets:targets.length,proofs:Object.keys(proof).length,checks:checks.length,pass:checks.filter(x=>x.pass).length,byDisposition:targets.reduce((m,t)=>(m[t.disposition]=(m[t.disposition]??0)+1,m),{})}};
};
const pin={"commit":"accb3955e91e4459550c7617f7d2a3157b7712e9","blob":"c867729321f11b188468891e5747bce319fe1ec0","path":"topics/K04-instantaneous-centres/SSOT.md"};
const raw=execFileSync('git',['show',pin.commit+':'+pin.path]);
if(createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex')!==pin.blob)throw Error('source pin mismatch');
const migration=JSON.parse(readFileSync(new URL('./MIGRATION-DISPOSITION.json',import.meta.url),'utf8'));
const actual=targeted(raw.toString('utf8').split('\n'),migration);
const expected=JSON.parse(readFileSync(new URL('./TARGETED-RESULTS.json',import.meta.url),'utf8'));
if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error('targeted result mismatch');
console.log(JSON.stringify(actual.summary,null,2));
