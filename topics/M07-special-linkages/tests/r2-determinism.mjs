// R2: baseline-failing, independent identity/admission and history regression.
// Native and isolated runners use this same test; only the latter exposes a
// test-only memo-clear closure, never a production export.
export async function determinism(m,w,shared,options={}){
 const failures=[],cases=[];let assertions=0;
 const check=(ok,label)=>{assertions++;if(!ok)failures.push(label);};
 const equal=(a,b)=>shared.canonicalJson(a)===shared.canonicalJson(b);
 const copy=x=>JSON.parse(JSON.stringify(x));
 const reject=async(fn,label)=>{let failed=false;try{await fn();}catch{failed=true;}check(failed,label);};
 const params=Array.from({length:9},(_,i)=>80+i*5).flatMap(mm=>['W1','W2'].flatMap(shape=>[5,10,15,20].map(h=>({rockerSI:mm/1000,shape,halfWindowRad:h*m.DEG}))));
 const inputs=params.map(m.snapshot);
 // No createSpecialRun call precedes this direct synchronous S2 loop.
 const cold=inputs.map(input=>m.solve(input));
 for(let i=0;i<inputs.length;i++){
  check(cold[i].status==='valid','cold direct solve '+i);
  check(Object.isFrozen(cold[i]),'immutable outcome '+i);
 }
 const concurrent=await Promise.all(inputs.slice().reverse().concat(inputs).map(input=>m.createSpecialRun(input)));
 const runs=concurrent.slice(inputs.length);
 for(let i=0;i<inputs.length;i++){
  const run=runs[i],p=params[i],input=inputs[i];
  check(equal(cold[i],m.solve(input)),'warm outcome '+i);
  check(equal(run.result,cold[i]),'createSpecialRun outcome '+i);
  check(equal(run,concurrent[inputs.length-1-i]),'reordered concurrent '+i);
  check(run.runId===await shared.snapshotIdentity(input),'shared SHA identity '+i);
  check(Object.isFrozen(run)&&Object.isFrozen(run.input)&&Object.isFrozen(run.result),'immutable run '+i);
  if(run.result.status!=='valid')continue;
  const d=run.result.data,owner=d.owner.run,expected=shared.fourBarSnapshot({lengthsSI:[p.rockerSI*(p.shape==='W1'?1.2:1.6),p.rockerSI,p.rockerSI*(p.shape==='W1'?1.6:1.2),p.rockerSI],groundIndex:1,inputIndex:2,branch:-1,couplerU:.5,couplerV:0});
  check(d.owner.commit===m.WATT_OWNER.commit&&equal(owner.input,expected),'owner mapping '+i);
  check(owner.runId===await shared.snapshotIdentity(expected),'owner SHA '+i);
  check(Object.isFrozen(owner)&&Object.isFrozen(owner.result),'immutable owner '+i);
  const direct=await shared.createRun(input,m.validateSnapshot,m.solve);
  check(equal(run,direct),'direct shared createRun '+i);
  for(const q of [-p.halfWindowRad,0,p.halfWindowRad]){
   const point=m.query(run,q);check(point.status==='valid','exact endpoint/centre '+i+' '+q);
   check(equal(point,m.query(copy(run),q)),'serialized immutable replay '+i+' '+q);
   const cap=await w.revalidateCapture({run:copy(run),cursorSI:q,query:copy(point)});
   check(equal(cap.run,run)&&equal(cap.query,point),'re-solved capture '+i+' '+q);
  }
  const next=(x,dir)=>{const a=new Float64Array([x]),b=new BigUint64Array(a.buffer);b[0]+=BigInt(Math.sign(x)===dir?1:-1);return a[0];};
  for(const q of [next(-p.halfWindowRad,-1),next(p.halfWindowRad,1),NaN,Infinity])check(m.query(run,q).status==='invalid-input','out of window '+i+' '+q);
  const rows=m.sampleRun(run);check(rows[0]?.q===-p.halfWindowRad&&rows.at(-1)?.q===p.halfWindowRad&&rows.every(r=>r.result.status==='valid'),'exact sampled endpoints '+i);
  cases.push({i,runId:run.runId,ownerRunId:owner.runId,rows:rows.length});
 }
 const first=runs[0],q=params[0].halfWindowRad,original=m.query(first,q),samples=m.sampleRun(first);
 if(options.clearMemo){
  options.clearMemo();
  for(let i=0;i<inputs.length;i++)check(equal(m.solve(inputs[i]),cold[i]),'explicitly cleared memo solve '+i);
  options.clearMemo();
  check(equal(m.query(first,q),original),'previous run query after clear');
  options.clearMemo();
  check(equal(m.sampleRun(first),samples),'previous run sampling after clear');
 }
 if(options.fresh){
  const fresh=await options.fresh();
  for(let i=inputs.length-1;i>=0;i--){
   check(equal(fresh.solve(inputs[i]),cold[i]),'fresh reversed module solve '+i);
   check(equal(fresh.query(copy(runs[i]),params[i].halfWindowRad),m.query(runs[i],params[i].halfWindowRad)),'prior-module run '+i);
  }
  check(equal(fresh.sampleRun(copy(first)),samples),'fresh module sample replay');
 }
 if(options.prior){
  // Baseline once warmed produced legitimate immutable runs; compare bytes, not
  // redefined expected physics. This detects changes to historical evidence.
  for(let i=0;i<inputs.length;i++){
   const old=await options.prior.createSpecialRun(inputs[i]);
   check(equal(old,runs[i]),'previous P2 valid run compatibility '+i);
   check(equal(m.query(copy(old),params[i].halfWindowRad),m.query(runs[i],params[i].halfWindowRad)),'previous P2 query '+i);
  }
 }
 const mutations=[
  ['outer run identity',r=>r.runId='0'.repeat(64)],
  ['owner commit',r=>r.result.data.owner.commit='0'.repeat(40)],
  ['owner run identity',r=>r.result.data.owner.run.runId='0'.repeat(64)],
  ['owner model version',r=>r.result.data.owner.run.input.modelVersion='wrong'],
  ['owner length',r=>r.result.data.owner.run.input.parametersSI.lengthsSI[0]+=.001],
  ['owner branch',r=>r.result.data.owner.run.input.parametersSI.branch=1],
  ['owner domain',r=>r.result.data.owner.run.result.data.domain.regularIntervals[0].startRad+=.001],
  ['missing owner',r=>delete r.result.data.owner],
  ['effective tangent',r=>r.result.data.effective.theta0+=.001],
  ['grid metric',r=>r.result.data.grids[0].E.valueSI+=.001],
  ['requested domain',r=>r.result.data.requested.maxSI+=.001],
  ['unknown output',r=>r.result.data.extra=1],
  ['wrong owner from valid case',r=>r.result.data.owner=copy(runs[4].result.data.owner)]
 ];
 for(const [label,mutate] of mutations){
  const tampered=copy(first);mutate(tampered);
  check(m.query(tampered,q).status==='invalid-input','reject query '+label);
  check(m.sampleRun(tampered).length===0,'reject samples '+label);
  await reject(()=>w.revalidateCapture({run:tampered,cursorSI:q,query:original}),'reject imported '+label);
 }
 // A genuine M03 run brand must remain inaccessible to a JSON clone; its
 // public verifier restores the brand. M07 must not bypass this contract.
 const ownerCopy=copy(first.result.data.owner.run),theta=first.result.data.effective.theta0;
 check(shared.fourBarModel.query(ownerCopy,theta).status==='invalid-input','owner rejects unbranded clone');
 const branded=await shared.verifyFourBarRun(ownerCopy);
 check(shared.fourBarModel.query(branded,theta).status==='valid','genuine owner verification');
 const forged=copy(ownerCopy);forged.runId='0'.repeat(64);
 await reject(()=>shared.verifyFourBarRun(forged),'owner rejects forged digest');
 let unblock,entered;
 const gate=new Promise(resolve=>unblock=resolve),started=new Promise(resolve=>entered=resolve);
 const session=new w.SpecialSession({parameters:params[0],q:0},async(input,signal)=>{
  if(equal(input,inputs[0])){entered();await gate;check(signal.aborted,'obsolete request signal');}
  return m.createSpecialRun(input);
 });
 const obsolete=session.start();await started;
 await session.open({parameters:params.at(-1),q:params.at(-1).halfWindowRad});const current=session.getSnapshot();
 unblock();await obsolete;
 check(current.phase==='admitted'&&current.run.runId===runs.at(-1).runId,'latest request admitted');
 check(equal(session.getSnapshot(),current),'late obsolete request discarded');
 check(session.capture().query.status==='valid','latest capture valid');session.stop();
 return {assertions,failures,windows:cases.length,ownerGeometries:new Set(cases.map(x=>x.ownerRunId)).size,cases,adversarialMutations:mutations.length};
}
