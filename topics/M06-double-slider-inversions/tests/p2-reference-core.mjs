// Direct reference verifier for the exact B06 fixture document. No model-generated expectations.
// The caller supplies the compiled model and independent oracle. Query envelope is built
// from the real solve result without admission/hashing; S3 is tested separately in Node.
export function checkReference(model,oracle,data){
 const counts={},failures=[],max=[0,0,0],fdMax=[0,0],refinement=[],domains=[],frameResiduals=[];
 function check(group,id,ok){counts[group]=(counts[group]??0)+1;if(!ok)failures.push({group,id});}
 function near(group,id,a,b,at=1e-12,rt=1e-8){if(Array.isArray(b)){check(group,id+' length',Array.isArray(a)&&a.length===b.length);b.forEach((v,i)=>near(group,id+'/'+i,a?.[i],v,at,rt));}else if(b!==null&&typeof b==='object'){check(group,id+' keys',a!==null&&typeof a==='object'&&Object.keys(a).sort().join()===Object.keys(b).sort().join());Object.entries(b).forEach(([k,v])=>near(group,id+'/'+k,a?.[k],v,at,rt));}else check(group,id,typeof b==='number'?typeof a==='number'&&Number.isFinite(a)&&Math.abs(a-b)<=at+rt*Math.abs(b):a===b);}
 const ids={T:'m06-trammel',Y:'m06-yoke',O:'m06-oldham'},makeRun=raw=>({runId:'direct-query-no-admission',input:model.validateSnapshot(raw),result:model.solve(raw)});
 check('inventory','groups',new Set(data.cases.map(x=>x.group)).size===22);for(const [k,n] of Object.entries({cases:35,captures:21,zeroCases:6,domainCases:46,frameTransforms:219,refinement:18}))check('inventory',k,data[k].length===n);
 for(const x of [...data.cases,...data.captures,...data.zeroCases]){
  const run=makeRun(x.snapshot),r=model.query(run,x.query.thetaRad),p=run.input.parametersSI;
  check('fixture-status',x.id,run.result.status===x.status&&r.status===x.status);if(run.result.status!=='valid'||r.status!=='valid')continue;
  const q=r.data;for(const [k,v] of Object.entries(x.run))near('fixture-run',x.id+'/'+k,run.result.data.metrics[k],v,/period|Time|Speed/i.test(k)?1e-11:k==='maxAcceleration'?1e-10:1e-12);
  for(const [k,v] of Object.entries(x.query))if(k!=='rows')near('fixture-query',x.id+'/'+k,q[k],v,/acceleration/i.test(k)?1e-10:/velocity/i.test(k)?1e-11:1e-12);
  near('quantity-validity',x.id,{...run.result.data.quantityValidity,...q.quantityValidity},x.quantityValidity,0,0);
  const independent=oracle.oracle(p,x.query.thetaRad),fd=oracle.finiteDifference(p,x.query.thetaRad);
  for(let j=0;j<3;j++){near('fixture-rows',x.id+'/'+j,q.rows[j],x.query.rows[j],[1e-12,1e-11,1e-10][j]);near('independent-vector',x.id+'/'+j,q.rows[j],independent[j],[1e-12,1e-11,1e-10][j]);q.rows[j].forEach((v,i)=>max[j]=Math.max(max[j],Math.abs(v-independent[j][i])));}
  for(let j=0;j<2;j++){near('finite-difference',x.id+'/'+j,q.rows[j+1],fd[j],[2e-8,2e-7][j],0);q.rows[j+1].forEach((v,i)=>fdMax[j]=Math.max(fdMax[j],Math.abs(v-fd[j][i])));}
  if('e'in p){const [cx,cy,ss,tt]=q.rows[0],u=q.u,v=q.v,scale=p.e||1,limit=p.e?1e-9:1e-12;for(const residual of [Math.hypot(cx-ss*u[0],cy-ss*u[1])/scale,Math.hypot(cx-p.e-tt*v[0],cy-tt*v[1])/scale,Math.abs(Math.hypot(cx-p.e/2,cy)-p.e/2)/scale,Math.abs(u[0]*v[1]-u[1]*v[0]-1)])check('closure',x.id,residual<=limit);}else check('closure',x.id,oracle.closure(p,q.rows[0])<=1e-9);
 }
 const decode=v=>v!==null&&typeof v==='object'&&'nonJSONNumber'in v?(v.nonJSONNumber==='NaN'?NaN:Infinity):v!==null&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,decode(x)])):v;
 for(const [i,d] of data.domainCases.entries()){
  const m=d.metadata,extra=Object.fromEntries(Object.entries(m).filter(([k])=>!['topicId','version','schema','convention','config'].includes(k))),raw={topicId:m.topicId,modelId:ids[d.model]??d.model,modelVersion:m.version,schemaVersion:m.schema,conventionId:m.convention,parametersSI:decode(d.parameters),solverConfig:m.config,...extra};
  const r=model.solve(raw),status=r.status==='valid'?model.query(makeRun(raw),decode(d.theta)).status:r.status;
  check('domain',String(i),status===d.expected);domains.push({index:i,expected:d.expected,actual:status});
 }
 for(const x of data.frameTransforms){
  const L=x.lengthM,q=x.phaseRad,run=makeRun(model.snapshot(ids.T,{a:L,b:0,omega:0})),r=model.query(run,q);if(r.status!=='valid'){check('frame',L+'/'+q,false);continue;}
  const p=r.data.rows[0],A=p.slice(0,2),B=p.slice(2,4),v=A.map((z,i)=>z-B[i]),c=Math.cos(-r.data.bodyAngle_rad),s=Math.sin(-r.data.bodyAngle_rad),actual=[[-v[0],-v[1]],[v[1],-v[0]],[-A[0]*c+A[1]*s,-A[0]*s-A[1]*c]];
  near('frame',L+'/'+q,actual,x.expected);near('frame-oracle',L+'/'+q,p,oracle.oracle({a:L,b:0,omega:0},q)[0]);frameResiduals.push({lengthM:L,phaseRad:q,maxAbsM:Math.max(...actual.flatMap((row,i)=>row.map((z,j)=>Math.abs(z-x.expected[i][j]))))});
 }
 for(const x of data.refinement){
  const p={...x.p,omega:0},run=makeRun(model.snapshot(ids[x.k],p));const at=theta=>{const q=model.query(run,theta);if(q.status!=='valid')throw Error('Invalid refinement pose');return x.k==='T'?q.data.rows[0].slice(4):x.k==='Y'?q.data.rows[0].slice(0,1):q.data.rows[0].slice(0,2);};
  let maximum=0,midpoint=0;for(let i=0;i<x.N;i++){const a=at(model.tau*i/x.N),b=at(i+1===x.N?model.tau:model.tau*(i+1)/x.N);for(let j=1;j<16;j++){const t=j/16,z=at(model.tau*(i+t)/x.N),err=Math.hypot(...z.map((v,k)=>v-(a[k]*(1-t)+b[k]*t)));maximum=Math.max(maximum,err);if(j===8)midpoint=Math.max(midpoint,err);}}
  const amplitude='a'in p?Math.max(p.a,p.b):'r'in p?p.r:p.e/2,bound=model.interpolationBound(amplitude,x.k==='O'?2:1,0,0,x.N);
  near('refinement',x.k+'/'+x.N+'/midpoint',midpoint,x.midpointM);near('refinement',x.k+'/'+x.N+'/maximum',maximum,x.maxSampledChordM);near('refinement',x.k+'/'+x.N+'/bound',bound,x.rigorousBoundM);check('refinement',x.k+'/'+x.N+'/conservative',maximum<=bound+1e-12);
  refinement.push({model:x.k,parametersSI:p,intervals:x.N,midpointM:midpoint,maxSampledChordM:maximum,rigorousBoundM:bound});
 }
 for(const id of Object.values(ids)){const run=makeRun(model.snapshot(id)),samples=model.sampleRun(run);check('event-free-endpoints',id,run.result.data.events.length===0&&run.result.data.intervals.length===1&&run.result.data.intervals[0].includeMin&&run.result.data.intervals[0].includeMax&&samples.length===361&&samples[0].thetaRad===0&&samples.at(-1).thetaRad===model.tau);near('seam',id,samples[0].rows,samples.at(-1).rows,1e-10);}
 return {counts,failures,maxAbsVectorSI:max,maxAbsFiniteDifferenceSI:fdMax,domains,frameResiduals,refinement};
}
