// Test-only proposed algorithm edge checks, not production model.
import {readFileSync} from 'node:fs';
function edgeReference(){
 const pi=Math.PI,tau=2*pi,rad=pi/180;
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const norm=t=>t===tau?0:t;
 function domain(g,a,b,c){
  const low=Math.abs(b-c),high=b+c,min=Math.abs(g-a),max=g+a;
  const F=t=>t===min?0:t===max?pi:2*Math.asin(Math.sqrt((t*t-min*min)/(4*g*a)));
  const alpha=low<=min?0:F(low),beta=high>=max?pi:F(high),events=[];
  for(const [x,kind] of [[low,low===0?"coincident":"inner-tangent"],[high,"outer-tangent"]])if(x>=min&&x<=max){const t=F(x);events.push({t,kind});if(t!==0&&t!==pi)events.push({t:tau-t,kind})}
  return {alpha,beta,events:events.sort((x,y)=>x.t-y.t)};
 }
 function point(L,theta,branch){
  const [g,a,b,c]=L,{alpha,beta,events}=domain(...L),t=norm(theta),r=Math.min(t,tau-t),lo=Math.abs(b-c),hi=b+c,min=Math.abs(g-a),max=g+a;
  if(t===0&&g===a&&b!==c)return {status:"infeasible"};
  const event=events.find(e=>e.t===t);
  if(!event&&!(t>=alpha&&t<=beta||t>=tau-beta&&t<=tau-alpha))return {status:"infeasible"};
  if(event?.kind==="coincident")return {status:"underdetermined"};
  if(!event&&events.some(e=>Math.min(Math.abs(t-e.t),tau-Math.abs(t-e.t))<=1e-10))return {status:"singular"};
  // Stable half-angle distance, mm, using reflected angle.
  const dx=g-a+2*a*Math.sin(r/2)**2,dy=t===0||t===pi?0:-(t<=pi?1:-1)*a*Math.sin(r);
  const d=Math.hypot(g-a,2*Math.sqrt(g*a)*Math.sin(r/2));
  if(!event&&d<=1e-9)return {status:"singular"};
  const A=[g-dx,-dy];let x,h;
  if(event){x=event.kind==="outer-tangent"||b>=c?b:-b;h=0}
  else{
   // Use distance-squared differences before the distance rounds to a tangent.
   // cos difference identity; at extrema use sin half-angle of the gap.
   const lower=lo<=min?min*min-lo*lo+4*g*a*Math.sin(r/2)**2:4*g*a*Math.sin((r+alpha)/2)*Math.sin((r-alpha)/2);
   const upper=hi>=max?hi*hi-max*max+4*g*a*Math.sin((pi-r)/2)**2:4*g*a*Math.sin((beta+r)/2)*Math.sin((beta-r)/2);
   assert(lower>0&&upper>0,"strict interior factor");
   x=((b-c)*(b+c)+d*d)/(2*d);h=Math.sqrt(lower*upper)/(2*d);
  }
  const B=[A[0]+x*dx/d-branch*h*dy/d,A[1]+x*dy/d+branch*h*dx/d],res=Math.max(Math.abs(Math.hypot(...A)-a),Math.abs(Math.hypot(B[0]-A[0],B[1]-A[1])-b),Math.abs(Math.hypot(B[0]-g,B[1])-c))/1000;
  const cross=Math.abs((B[0]-A[0])*B[1]-(B[1]-A[1])*(B[0]-g)),dot=(B[0]-A[0])*(B[0]-g)+(B[1]-A[1])*B[1];
  assert(res<=Math.max(...L)/1000*1e-9,"closure");
  return {status:event?"event-limited":"valid",B_m:B.map(x=>x/1000),muRad:event?(event.kind==="outer-tangent"?pi:0):Math.atan2(cross,dot),heightM:h/1000,residualM:res};
 }
 const records=[];let maxResidualM=0;
 function test(name,L,t,status){
  for(const branch of [-1,1]){const p=point(L,t,branch);assert(p.status===status,name+" "+p.status+" expected "+status);maxResidualM=Math.max(maxResidualM,p.residualM??0);records.push({name,rolesMm:L,thetaRad:t,branch,expectedStatus:status,result:p})}
 }
 const E=[70,30,50,40],beta=domain(...E).beta, I=[50,50,40,30],alpha=domain(...I).alpha;
 for(const [name,L,t,dir] of [["outer",E,beta,-1],["inner",I,alpha,1],["reflected outer",E,tau-beta,1],["reflected inner",I,tau-alpha,-1]]){
  test(name+" event",L,t,"event-limited");test(name+" outside",L,t-dir*1e-9,"infeasible");test(name+" guard",L,t+dir*5e-11,"singular");test(name+" near interior",L,t+dir*1e-9,"valid");
 }
 for(const [L,t,name] of [[[50,20,50,20],0,"parallelogram zero"],[[50,20,50,20],pi,"parallelogram pi"],[[50,20,40,30],pi,"change point pi"]]){
  test(name,L,t,"event-limited");test(name+" near right",L,t+1e-9,"valid");test(name+" near left",L,t===0?tau-1e-9:t-1e-9,"valid");
 }
 const C=[60,60,40,40];test("coincident",C,0,"underdetermined");test("coincident seam",C,tau,"underdetermined");test("coincident near guard",C,5e-11,"singular");test("coincident near valid",C,1e-9,"valid");test("unequal coincidence",I,0,"infeasible");
 // Demonstrate failure of naïve subtraction when the distance rounds to its extreme.
 const t=pi-1e-9, naiveD=Math.hypot(50-20,2*Math.sqrt(50*20)*Math.sin(t/2)),stable=point([50,20,50,20],t,1);
 assert(naiveD===70&&stable.heightM>0,"cancellation counterexample");
 // Independent simple hand values for new practice and design comparison.
 function bearing(L,t,sign=1,u=.5,v=0){const [g,a,b,c]=L,A=[a*Math.cos(t),a*Math.sin(t)],dx=g-A[0],dy=-A[1],d=Math.hypot(dx,dy),phi=Math.atan2(dy,dx)+sign*Math.acos((b*b+d*d-c*c)/(2*b*d)),B=[A[0]+b*Math.cos(phi),A[1]+b*Math.sin(phi)],mu=Math.acos((b*b+c*c-d*d)/(2*b*c));return {A,B,P:[A[0]+u*(B[0]-A[0])-v*(B[1]-A[1]),A[1]+u*(B[1]-A[1])+v*(B[0]-A[0])],muDeg:mu/rad}}
 const practice={P004:bearing([60,20,50,50],0,1,.5,0),P006:{betaDeg:domain(80,40,50,40).beta/rad},A004:{muAt0:bearing([55,25,60,40],0).muDeg,muAt180:bearing([55,25,60,40],pi).muDeg},R05betaDeg:beta/rad,R04alphaDeg:domain(40,55,25,60).alpha/rad,R04betaDeg:domain(40,55,25,60).beta/rad};
 // Grid refinement: exact query values at common coordinates and all event positions.
 let gridComparisons=0,gridCases=0;const gridSizes=[];
 for(const L of [[55,25,60,40],E,I,[50,20,50,20],C]){
  const dm=domain(...L);let previous=null;const sizes=[];
  for(const step of [1,.5,.25]){
   const points=Array.from({length:Math.round(360/step)+1},(_,i)=>i*step*rad);
   for(const e of dm.events){const k=points.findIndex(t=>Math.abs(t-e.t)<=1e-12);if(k>=0)points[k]=e.t;else points.push(e.t)}
   const sorted=[...new Set(points)].sort((a,b)=>a-b);
   const vals=sorted.map(t=>point(L,t,1));for(const e of dm.events)assert(sorted.includes(e.t),"missing event");
   if(previous){for(const t of previous.points){const index=sorted.indexOf(t);assert(index>=0,"shared coordinate");const a=previous.vals[previous.points.indexOf(t)],b=vals[index];assert(JSON.stringify(a)===JSON.stringify(b),"common query difference");gridComparisons++}}
   previous={points:sorted,vals};sizes.push(sorted.length);
  }gridCases++;gridSizes.push({rolesMm:L,sizes});
 }
 return {executedChecks:{edgeQueries:records.length,maxResidualM,gridCases,gridComparisons,gridSizes},cancellationExample:{rolesMm:[50,20,50,20],thetaRad:t,roundedDistanceMm:naiveD,stableHeightM:stable.heightM},records,practice};
}
const result=edgeReference();
if(process.argv.includes('--check')){const expected=JSON.parse(readFileSync(new URL('./edge-results.json',import.meta.url),'utf8'));function cmp(a,b){if(typeof a==='number'&&typeof b==='number'){if(Math.abs(a-b)>1e-12+1e-9*Math.abs(b))throw Error('numeric mismatch');return}if(a&&b&&typeof a==='object'&&typeof b==='object'){if(JSON.stringify(Object.keys(a))!==JSON.stringify(Object.keys(b)))throw Error('keys mismatch');for(const k of Object.keys(a))cmp(a[k],b[k]);return}if(a!==b)throw Error('mismatch')}cmp(result,expected);console.log('edge checks passed',result.executedChecks)}else console.log(JSON.stringify(result,null,2));
