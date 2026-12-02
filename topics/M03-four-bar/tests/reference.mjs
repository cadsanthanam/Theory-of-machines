// Test-only oracle; generated from the exact function executed during increment 2.
// Node: node topics/M03-four-bar/tests/reference.mjs --check
import {readFileSync} from "node:fs";
function buildReference(){
 const pi=Math.PI,tau=2*pi,rad=pi/180,clamp=x=>Math.max(-1,Math.min(1,x));
 const check=(x,m)=>{if(!x)throw Error(m)},near=(x,y,t,m)=>check(Math.abs(x-y)<=t,m+": "+x+" / "+y);
 const roles=(L,f,i)=>[L[f],L[i],L[(f+2)%4],L[(f+4-((i-f+4)%4===1?1:-1))%4]];
 function classify(L,f){if(L.length!==4||L.some(x=>!Number.isInteger(x)||x<10||x>300))return "invalid-input";const [s,p,q,l]=[...L].sort((a,b)=>a-b);if(l>=s+p+q)return l===s+p+q?"degenerate":"infeasible";if(s+l===p+q)return "change-point";if(s+l>p+q)return "non-Grashof";return ["double-crank","crank-rocker","double-rocker","crank-rocker"][(L.indexOf(s)-f+4)%4]}
 // Independent reference: cosine law for domain and bearing plus triangle angle for pose.
 function domain(g,a,b,c){
  const lo=Math.abs(b-c),hi=b+c,min=Math.abs(g-a),max=g+a;
  const alpha=lo<=min?0:Math.acos(clamp((g*g+a*a-lo*lo)/(2*g*a))),beta=hi>=max?pi:Math.acos(clamp((g*g+a*a-hi*hi)/(2*g*a)));
  const events=[];for(const [v,kind] of [[lo,lo===0?"coincident":"inner-tangent"],[hi,"outer-tangent"]]){if(v<min||v>max)continue;const theta=Math.acos(clamp((g*g+a*a-v*v)/(2*g*a)));events.push({theta,kind});if(theta!==0&&theta!==pi)events.push({theta:tau-theta,kind})}events.sort((x,y)=>x.theta-y.theta);
  const intervals=alpha===0&&beta===pi?[[0,tau]]:alpha===0?[[0,beta],[tau-beta,tau]]:beta===pi?[[alpha,tau-alpha]]:[[alpha,beta],[tau-beta,tau-alpha]];
  return {alpha,beta,intervals,events};
 }
 function pose(g,a,b,c,theta,branch,u=.5,v=0){
  const A=[a*Math.cos(theta),a*Math.sin(theta)],dx=g-A[0],dy=-A[1],d=Math.hypot(dx,dy),tol=1e-9;
  if(d<tol)return {status:b===c?"underdetermined":"infeasible"};
  if(d<Math.abs(b-c)-tol||d>b+c+tol)return {status:"infeasible"};
  const tangent=Math.abs(d-Math.abs(b-c))<=tol||Math.abs(d-b-c)<=tol;
  const phi=Math.atan2(dy,dx)+branch*(tangent?(Math.abs(d-b-c)<=tol||b>=c?0:pi):Math.acos(clamp((b*b+d*d-c*c)/(2*b*d))));
  const B=[A[0]+b*Math.cos(phi),A[1]+b*Math.sin(phi)],AB=[B[0]-A[0],B[1]-A[1]],DB=[B[0]-g,B[1]];
  const mu=Math.atan2(Math.abs(AB[0]*DB[1]-AB[1]*DB[0]),AB[0]*DB[0]+AB[1]*DB[1]),P=[A[0]+u*AB[0]-v*AB[1],A[1]+u*AB[1]+v*AB[0]];
  return {status:tangent?"event-limited":"valid",A,B,P,muRad:mu,acuteMuRad:Math.min(mu,pi-mu),closureResidualM:Math.max(Math.abs(Math.hypot(...AB)-b),Math.abs(Math.hypot(...DB)-c))/1000};
 }
 const cases=[
 [[55,25,60,40],0,1,60,1,"crank-rocker","valid"],
 [[100,20,30,40],0,1,0,1,"infeasible","infeasible"],
 [[90,20,30,40],0,1,0,1,"degenerate","infeasible"],
 [[50,20,40,30],0,1,180,1,"change-point","event-limited"],
 [[70,30,50,40],0,1,90,1,"non-Grashof","valid"],
 [[50,20,50,40],0,1,0,1,"crank-rocker","valid",.5,.25],
 [[50,20,50,40],0,1,0,-1,"crank-rocker","valid",.5,.25],
 [[55,25,60,40],1,2,90,1,"double-crank","valid"],
 [[55,25,60,40],2,1,60,1,"crank-rocker","valid"],
 [[55,25,60,40],3,0,90,1,"double-rocker","valid"],
 [[55,25,60,40],0,3,0,1,"crank-rocker","infeasible"],
 [[60,60,40,40],0,1,0,1,"change-point","underdetermined"],
 [[50,50,40,30],0,1,0,1,"crank-rocker","infeasible"],
 [[80,40,30,20],0,1,180,1,"non-Grashof","infeasible"],
 [[50,20,50,20],0,1,0,1,"change-point","event-limited"],
 [[50,20,50,20],0,1,180,-1,"change-point","event-limited"],
 [[9,20,50,40],0,1,0,1,"invalid-input","invalid-input"],
 [[70,30,50,40],0,1,180,1,"non-Grashof","infeasible"],
 [[40,30,20,30],0,1,0,1,"change-point","event-limited"],
 [[40,30,30,20],0,1,0,1,"change-point","event-limited"],
 [[70,30,50,40],0,1,"beta",1,"non-Grashof","event-limited"],
 [[50,50,40,30],0,1,"alpha",-1,"crank-rocker","event-limited"],
 [[50,20,50,40],0,1,360,1,"crank-rocker","valid",.5,.25],
 [[55,25,60,40],0,1,90,1,"crank-rocker","valid",0,0]
 ];
 const fixtures=cases.map(([L,f,i,deg,branch,cls,status,u=.5,v=0],n)=>{
  const id="M03-V"+String(n+1).padStart(3,"0"),classification=classify(L,f);check(classification===cls,id+" classification "+classification);
  const input={lengthsSI:L.map(x=>x/1000),groundIndex:f+1,inputIndex:i+1,branch,couplerU:u,couplerV:v};
  if(["infeasible","degenerate","invalid-input"].includes(cls))return {id,input,thetaRad:deg*rad,expected:{classification,runStatus:status}};
  const R=roles(L,f,i),dm=domain(...R),theta=typeof deg==="string"?dm[deg]:deg*rad,p=pose(...R,theta,branch,u,v);check(p.status===status,id+" query "+p.status);
  const query={status:p.status};if(p.A)Object.assign(query,{A:p.A.map(x=>x/1000),B:p.B.map(x=>x/1000),P:p.P.map(x=>x/1000),muRad:p.muRad,acuteMuRad:p.acuteMuRad,closureResidualM:p.closureResidualM});
  return {id,input,thetaRad:theta,expected:{classification,runStatus:dm.events.length?"event-limited":"valid",rolesSI:R.map(x=>x/1000),domain:dm,query}};
 });
 const q=n=>fixtures[n-1].expected.query;
 near(q(6).B[0],.05,1e-12,"right triangle Bx");near(q(6).B[1],.04,1e-12,"right triangle By");near(q(6).muRad,Math.acos(.8),1e-12,"right triangle mu");near(q(7).B[1],-.04,1e-12,"reflection");near(q(23).B[1],q(6).B[1],1e-12,"periodicity");near(q(24).P[0],q(24).A[0],1e-12,"P=A x");near(q(24).P[1],q(24).A[1],1e-12,"P=A y");
 let seed=20261202,admissibleChains=0,domainComparisons=0,interiorPoseComparisons=0,maxClosureM=0,maxDifferenceM=0,maxAngleDifferenceRad=0;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let n=0;n<300;n++){
  const L=Array.from({length:4},()=>10+Math.floor(rng()*291));if(["infeasible","degenerate"].includes(classify(L,0)))continue;admissibleChains++;
  for(let f=0;f<4;f++)for(const i of [(f+1)%4,(f+3)%4]){
   const [g,a,b,c]=roles(L,f,i),dm=domain(g,a,b,c),min=Math.abs(g-a),max=g+a,lo=Math.abs(b-c),hi=b+c;
   const alpha=lo<=min?0:2*Math.asin(Math.sqrt((lo*lo-min*min)/(4*g*a))),beta=hi>=max?pi:2*Math.asin(Math.sqrt((hi*hi-min*min)/(4*g*a)));
   near(alpha,dm.alpha,1e-12,"alpha");near(beta,dm.beta,1e-12,"beta");domainComparisons++;
   for(const theta of [alpha+.2*(beta-alpha),alpha+.5*(beta-alpha),alpha+.8*(beta-alpha)])for(const branch of [-1,1]){
    const ref=pose(g,a,b,c,theta,branch);check(ref.status==="valid","interior valid");
    const A=[a*Math.cos(theta),a*Math.sin(theta)],dx=g-A[0],dy=-A[1],d=Math.hypot(dx,dy);
    const x=(b*b-c*c+d*d)/(2*d),h=Math.sqrt(Math.max(0,b*b-x*x)),B=[A[0]+x*dx/d-branch*h*dy/d,A[1]+x*dy/d+branch*h*dx/d],mu=Math.acos(clamp((b*b+c*c-d*d)/(2*b*c)));
    const delta=Math.hypot(B[0]-ref.B[0],B[1]-ref.B[1])/1000,err=Math.abs(mu-ref.muRad);
    check(delta<=1e-9,"coordinate agreement");check(ref.closureResidualM<=1e-9*Math.max(g,a,b,c)/1000,"closure");check(err<=1e-8,"angle agreement");
    maxDifferenceM=Math.max(maxDifferenceM,delta);maxClosureM=Math.max(maxClosureM,ref.closureResidualM);maxAngleDifferenceRad=Math.max(maxAngleDifferenceRad,err);interiorPoseComparisons++;
   }
  }
 }
 return {schemaVersion:1,modelId:"M03-planar-four-bar-exact",modelVersion:"1.0.0-draft",conventionId:"planar-ccw-x-right-y-up",note:"Independent cosine-law and bearing reference; SI fixture outputs. Domain events at 0 also apply at 2pi. No production code tested.",fixtures,checks:{seed:20261202,randomChainsAttempted:300,admissibleChains,domainComparisons,interiorPoseComparisons,maxClosureM,maxDifferenceM,maxAngleDifferenceRad}};
}
const result=buildReference();
if(process.argv.includes("--check")){
 const expected=JSON.parse(readFileSync(new URL("./fixtures.json",import.meta.url),"utf8"));
 function compare(a,b,path="root"){
  if(typeof a==="number"&&typeof b==="number"){if(Math.abs(a-b)>1e-12+1e-10*Math.abs(b))throw Error(path+" numerical mismatch");return;}
  if(a&&b&&typeof a==="object"&&typeof b==="object"){if(JSON.stringify(Object.keys(a))!==JSON.stringify(Object.keys(b)))throw Error(path+" keys");for(const k of Object.keys(a))compare(a[k],b[k],path+"."+k);return;}
  if(a!==b)throw Error(path+" mismatch");
 }
 compare(result,expected);console.log("Reference fixture check passed",result.checks);
}else console.log(JSON.stringify(result,null,2));
