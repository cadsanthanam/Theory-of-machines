// Test-only standalone owner qualification supplement, not a substitute for Vitest.
const assert=require('node:assert/strict');
const {resolve}=require('node:path');const {readFileSync}=require('node:fs');const {createHash}=require('node:crypto');
const compiled=resolve(process.argv[2]);
const {fourBarSnapshot,createFourBarRun,fourBarModel,verifyFourBarRun}=require(resolve(compiled,'model.js'));
const {TAU}=require(resolve(compiled,'domain.js'));
function project(f){
  const current=f.currentCases.map(x=>{const p=x.snapshot.parametersSI,e=x.expected;return [x.id,p.lengthsSI,p.groundIndex,p.inputIndex,p.branch,p.couplerU,p.couplerV,x.coordinate.kind==='coordinate'?x.coordinate.thetaRad:[x.coordinate.eventKind,x.coordinate.selection],e.runStatus,e.classification??null,e.query?.status??null];});
  const historical=f.historical.records.map(x=>{const p=x.input,e=x.expected;return [x.id,p.lengthsSI,p.groundIndex,p.inputIndex,p.branch,p.couplerU,p.couplerV,e.query?.status==='event-limited'&&x.thetaRad!==0&&x.thetaRad!==Math.PI?[e.domain.events.find(y=>Math.abs(y.theta-x.thetaRad)<1e-8).kind,'first-half']:x.thetaRad,e.runStatus,e.classification,e.query?.status??null];});
  return {current,historical};
}
const projection=process.argv[3]?JSON.parse(readFileSync(process.argv[3],'utf8')):project(JSON.parse(readFileSync(resolve(__dirname,'../draft/fixtures.json'),'utf8')));
assert.equal(createHash('sha256').update(JSON.stringify(projection)).digest('hex'),'51a4dbab2c0b50df18e44036e6edab316e84a29d7e27bb23b84b54daeeff48a8');

const p=(L,g=1,i=2,branch=1,u=.5,v=0)=>({lengthsSI:L.map(x=>x/1000),groundIndex:g,inputIndex:i,branch,couplerU:u,couplerV:v});
const close=(a,b,atol=1e-10,rtol=1e-8)=>assert.ok(Math.abs(a-b)<=atol+rtol*Math.abs(b),`${a} versus ${b}`);
const result={runs:0,regular:0,tangent:0,guards:0,invalid:0,reflection:0,maxPointErrorM:0,maxAngleErrorRad:0,maxResidualM:0};
function pointOracle(params,role,theta){const {gSI:g,aSI:a,bSI:b,cSI:c}=role;const A=[a*Math.cos(theta),a*Math.sin(theta)],d=Math.hypot(g-A[0],A[1]);const direction=Math.atan2(-A[1],g-A[0]);const phi=direction+params.branch*Math.acos((b*b+d*d-c*c)/(2*b*d));const B=[A[0]+b*Math.cos(phi),A[1]+b*Math.sin(phi)],ab=[B[0]-A[0],B[1]-A[1]],P=[A[0]+params.couplerU*ab[0]-params.couplerV*ab[1],A[1]+params.couplerU*ab[1]+params.couplerV*ab[0]],mu=Math.acos((b*b+c*c-d*d)/(2*b*c));return {A,B,P,mu,phi:Math.atan2(ab[1],ab[0]),psi:Math.atan2(B[1],B[0]-g)};}
function compare(run,theta){const q=fourBarModel.query(run,theta);assert.equal(q.status,'valid',JSON.stringify({p:run.input.parametersSI,theta,q}));const d=q.data,ref=pointOracle(run.input.parametersSI,run.result.data.roles,theta);for(const k of ['A','B','P'])for(let j=0;j<2;j++){close(d[k][j],ref[k][j]);result.maxPointErrorM=Math.max(result.maxPointErrorM,Math.abs(d[k][j]-ref[k][j]));}for(const [k,refK] of [['muRad','mu'],['phiRad','phi'],['psiRad','psi']]){const e=Math.abs(Math.atan2(Math.sin(d[k]-ref[refK]),Math.cos(d[k]-ref[refK])));assert.ok(e<=1e-9+1e-8*Math.abs(ref[refK]));result.maxAngleErrorRad=Math.max(result.maxAngleErrorRad,e);}assert.ok(d.phiRad>=-Math.PI&&d.phiRad<Math.PI&&d.psiRad>=-Math.PI&&d.psiRad<Math.PI);assert.equal(Math.sign(d.signedMuRad),run.input.parametersSI.branch);assert.ok(d.closureResidualM<=1e-9*Math.max(...run.input.parametersSI.lengthsSI));result.maxResidualM=Math.max(result.maxResidualM,d.closureResidualM);result.regular++;return d;}
(async()=>{
const fixtureResults={current:[],historical:[]};
for(const family of ['current','historical'])for(const [id,lengthsSI,groundIndex,inputIndex,branch,couplerU,couplerV,selector,runStatus,classification,queryStatus] of projection[family]){
  const params={lengthsSI,groundIndex,inputIndex,branch,couplerU,couplerV};
  if(runStatus==='invalid-input'){assert.equal(fourBarModel.validate(params).ok,false,id);fixtureResults[family].push({id,runStatus,queryStatus:null});continue;}
  const run=await createFourBarRun(fourBarSnapshot(params));assert.equal(run.result.status,runStatus,id);
  if(runStatus==='infeasible'){assert.equal(run.result.data,undefined,id);fixtureResults[family].push({id,runStatus,queryStatus:null});continue;}
  assert.equal(run.result.data.classification,classification,id);
  const theta=Array.isArray(selector)?run.result.data.domain.events.find(e=>e.kind===selector[0]&&(selector[1]==='seam'?e.thetaRad===0:selector[1]==='pi'?e.thetaRad===Math.PI:e.thetaRad>0&&e.thetaRad<Math.PI)).thetaRad:selector;
  const q=fourBarModel.query(run,theta);assert.equal(q.status,queryStatus,id);
  if(queryStatus==='valid')compare(run,theta);
  else if(queryStatus==='event-limited'){assert.equal(q.data.signedMuRad,q.data.muRad);assert.ok(q.data.muRad===0||q.data.muRad===Math.PI);assert.ok(q.data.closureResidualM<=1e-9*Math.max(...lengthsSI));}
  else assert.equal(q.data,undefined,id);
  fixtureResults[family].push({id,runStatus,queryStatus,classification});
}
assert.equal(fixtureResults.current.length,61);assert.equal(fixtureResults.historical.length,24);
const identityRun=await createFourBarRun(fourBarSnapshot(p([55,25,60,40]))),copy=JSON.parse(JSON.stringify(identityRun));
assert.equal(fourBarModel.query(copy,0).status,'invalid-input');
assert.equal((await verifyFourBarRun(copy)).runId,identityRun.runId);
await assert.rejects(verifyFourBarRun({...copy,runId:'0'.repeat(64)}));
await assert.rejects(verifyFourBarRun({...copy,result:{...copy.result,data:{...copy.result.data,classification:'change-point'}}}));
assert.ok(Object.isFrozen(identityRun.input.parametersSI.lengthsSI)&&Object.isFrozen(identityRun.result.data.domain.regularIntervals));
let seed=20261205;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};for(let n=0;n<80;n++){const L=Array.from({length:4},()=>10+Math.floor(rng()*291));const sorted=[...L].sort((a,b)=>a-b);if(sorted[0]+sorted[1]+sorted[2]<=sorted[3])continue;for(let g=1;g<=4;g++)for(const i of [g%4+1,(g+2)%4+1])for(const branch of [-1,1]){const r=await createFourBarRun(fourBarSnapshot(p(L,g,i,branch,.5,.25)));assert.ok(['valid','event-limited'].includes(r.result.status),JSON.stringify({L,g,i,branch,result:r.result}));result.runs++;const {domain}=r.result.data;for(const int of domain.regularIntervals){const theta=int.startRad+.37*(int.endRad-int.startRad);compare(r,theta);}for(const e of domain.events){const q=fourBarModel.query(r,e.thetaRad);assert.equal(q.status,e.kind==='coincident'?'underdetermined':'event-limited');if(q.data){assert.equal(q.data.signedMuRad,e.kind==='outer-tangent'?Math.PI:0);assert.ok(q.data.psiRad<Math.PI);result.tangent++;}for(const t of [e.thetaRad-5e-11,e.thetaRad+5e-11])if(t>=0&&t<=TAU){const near=fourBarModel.query(r,t);assert.ok(['singular','infeasible','unsupported'].includes(near.status));result.guards++;}}}}
for(const L of [[10,10,10,10],[60,60,40,40],[50,20,50,20],[50,50,40,30],[50,20,40,30]])for(const branch of [-1,1]){const r=await createFourBarRun(fourBarSnapshot(p(L,1,2,branch)));assert.ok(['valid','event-limited'].includes(r.result.status),JSON.stringify({L,result:r.result}));result.runs++;for(const i of r.result.data.domain.regularIntervals){compare(r,(i.startRad+i.endRad)/2);for(const t of [i.startRad,i.endRad])assert.equal(fourBarModel.query(r,t).status,'valid',JSON.stringify({L,t,q:fourBarModel.query(r,t)}));}}
const base=p([55,25,60,40]);for(const bad of [{...base,lengthsSI:[.009,.025,.06,.04]},{...base,lengthsSI:[.0555,.025,.06,.04]},{...base,branch:0},{...base,inputIndex:3},{...base,couplerU:.51},{...base,extra:0},{...base,lengthsSI:[.055,,.06,.04]},{...base,lengthsSI:['.055',.025,.06,.04]}]){assert.equal(fourBarModel.validate(bad).ok,false);result.invalid++;}
const r=await createFourBarRun(fourBarSnapshot(p([50,20,50,40],1,2,1,.5,.25))),s=await createFourBarRun(fourBarSnapshot(p([50,20,50,40],1,2,-1,.5,-.25)));for(const t of [0,.2,.7,1.2,2.9]){const q=fourBarModel.query(r,t).data,z=fourBarModel.query(s,t===0?0:TAU-t).data;for(const k of ['A','B','P']){close(q[k][0],z[k][0]);close(q[k][1],-z[k][1]);}result.reflection++;}const q0=fourBarModel.query(r,0),qT=fourBarModel.query(r,TAU);assert.deepEqual(q0.data.B,qT.data.B);assert.deepEqual(q0.data.P,qT.data.P);console.log(JSON.stringify({fixtureResults,identityChecks:5,checks:result},null,2));})().catch(e=>{console.error(e);process.exitCode=1});
