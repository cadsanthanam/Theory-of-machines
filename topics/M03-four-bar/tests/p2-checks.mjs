// Independent checks shared by native Vitest and the explicitly isolated runner.
// Expected answers come from the pinned fixtures; the Watt oracle uses triangle bearings.
export async function fixtureChecks(api,fixtures){
 const {fourBarSnapshot,createFourBarRun,fourBarModel,latticeMargins,coordinate}=api;
 const results={current:[],historical:[],assertions:0,maxPointErrorM:0,maxAngleErrorRad:0,maxResidualM:0};
 function ok(condition,where){results.assertions++;if(!condition)throw Error(where);}
 function near(a,b,where,atol=1e-10,rtol=1e-8){ok(Number.isFinite(a)&&Math.abs(a-b)<=atol+rtol*Math.abs(b),where+' '+a+' != '+b);}
 function comparePose(q,e,id,params){
   ok(q.status===e.status,id+' query status');
   if(!['valid','event-limited'].includes(q.status)){ok(q.data===undefined,id+' no failure pose');if(e.reason)ok(q.diagnostics.some(d=>d.code===e.reason),id+' reason');return;}
   for(const k of ['O','D','A','B','P'])if(e[k])for(let j=0;j<2;j++){near(q.data[k][j],e[k][j],id+' '+k);results.maxPointErrorM=Math.max(results.maxPointErrorM,Math.abs(q.data[k][j]-e[k][j]));}
   for(const k of ['phiRad','psiRad','muRad','signedMuRad','acuteMuRad'])if(typeof e[k]==='number'){
     const diff=k==='phiRad'||k==='psiRad'||k==='signedMuRad'?Math.atan2(Math.sin(q.data[k]-e[k]),Math.cos(q.data[k]-e[k])):q.data[k]-e[k];
     ok(Math.abs(diff)<=1e-9+1e-8*Math.abs(e[k]),id+' '+k);results.maxAngleErrorRad=Math.max(results.maxAngleErrorRad,Math.abs(diff));
   }
   ok(q.data.phiRad>=-Math.PI&&q.data.phiRad<Math.PI&&q.data.psiRad>=-Math.PI&&q.data.psiRad<Math.PI,id+' canonical range');
   if(q.status==='valid'){ok(Math.sign(q.data.signedMuRad)===params.branch&&q.data.muRad>0&&q.data.muRad<Math.PI,id+' regular signed angle');near(Math.abs(q.data.signedMuRad),q.data.muRad,id+' signed magnitude',1e-9);}
   else ok(q.data.signedMuRad===q.data.muRad&&[0,Math.PI].includes(q.data.muRad),id+' tangent canonical angle');
   ok(q.data.closureResidualM<=1e-9*Math.max(...params.lengthsSI),id+' closure residual');
   results.maxResidualM=Math.max(results.maxResidualM,q.data.closureResidualM);
 }
 for(const f of fixtures.currentCases){
  const run=await createFourBarRun(f.snapshot),e=f.expected,id=f.id,p=run.input.parametersSI;
  ok(run.result.status===e.runStatus,id+' run status');const margins=latticeMargins(p);
  near(margins.closureMarginSI,e.closureMarginSI,id+' closure margin',0,0);
  if(e.runStatus==='infeasible'){ok(run.result.data===undefined,id+' no invalid geometry');ok(margins.grashofMarginSI===null,id+' no Grashof for nonclosure');results.current.push({id,status:run.result.status});continue;}
  const d=run.result.data,g=e.geometricDomain;
  ok(d.classification===e.classification,id+' class');
  near(d.grashofMarginSI,e.grashofMarginSI,id+' G',0,0);
  for(const [k,v] of Object.entries(e.roles))near(d.roles[k],v,id+' role '+k,0,0);
  for(const [k,v] of Object.entries(e.jointIndices))ok(d.jointIndices[k]===v,id+' joint '+k);
  for(const k of ['alphaRad','betaRad'])near(d.domain[k],g[k],id+' domain '+k,1e-9);
  for(const k of ['fullAngularCoverage','geometricFullRotation','uninterruptedRotation','seamAdjacent','seamRegular'])ok(d.domain[k]===g[k],id+' '+k);
  for(const [k,v] of Object.entries(g.oppositeInput))ok(d.oppositeInput[k]===v,id+' other '+k);
  ok(d.domain.candidateIntervals.length===g.candidateIntervals.length,id+' candidate count');
  g.candidateIntervals.forEach((pair,i)=>pair.forEach((v,j)=>near(d.domain.candidateIntervals[i][j],v,id+' interval',1e-9)));
  ok(d.domain.events.length===g.events.length,id+' event count');
  g.events.forEach((event,i)=>{const actual=d.domain.events[i];near(actual.thetaRad,event.thetaRad,id+' event angle',1e-9);for(const k of ['kind','feasibleBefore','feasibleAfter'])ok(actual[k]===event[k],id+' event '+k);});
  const t=f.coordinate.kind==='coordinate'?f.coordinate.thetaRad:coordinate(run,{kind:'event',eventKind:f.coordinate.eventKind,selection:f.coordinate.selection});
  const q=fourBarModel.query(run,t);comparePose(q,e.query,id,p);
  results.current.push({id,runStatus:run.result.status,queryStatus:q.status});
 }
 for(const f of fixtures.historical.records){
  const e=f.expected,id=f.id;
  if(e.runStatus==='invalid-input'){ok(!fourBarModel.validate(f.input).ok,id+' invalid');results.historical.push({id,status:'invalid-input'});continue;}
  const run=await createFourBarRun(fourBarSnapshot(f.input));ok(run.result.status===e.runStatus,id+' run');
  if(e.runStatus==='infeasible'){ok(run.result.data===undefined,id+' no pose');ok(run.result.diagnostics[0].code===(e.classification==='degenerate'?'M03_DEGENERATE':'M03_CLOSURE'),id+' closure reason');results.historical.push({id,status:run.result.status});continue;}
  const d=run.result.data;ok(d.classification===e.classification,id+' class');
  ['gSI','aSI','bSI','cSI'].forEach((k,i)=>near(d.roles[k],e.rolesSI[i],id+' role',0,0));
  near(d.domain.alphaRad,e.domain.alpha,id+' alpha',1e-9);near(d.domain.betaRad,e.domain.beta,id+' beta',1e-9);
  ok(d.domain.events.length===e.domain.events.length,id+' event inventory');
  e.domain.events.forEach((v,i)=>{near(d.domain.events[i].thetaRad,v.theta,id+' event',1e-9);ok(d.domain.events[i].kind===v.kind,id+' event kind');});
  const t=e.query.status==='event-limited'&&f.thetaRad!==0&&f.thetaRad!==Math.PI?coordinate(run,{kind:'event',eventKind:e.domain.events.find(v=>Math.abs(v.theta-f.thetaRad)<1e-8).kind,selection:'first-half'}):f.thetaRad;
  const q=fourBarModel.query(run,t);comparePose(q,e.query,id,f.input);results.historical.push({id,runStatus:run.result.status,queryStatus:q.status});
 }
 ok(results.current.length===61&&results.historical.length===24,'inventory');
 return results;
}

export async function wattChecks(api){
 const {fourBarSnapshot,createFourBarRun,fourBarModel,contains,degree}=api;
 const result={geometries:0,poses:0,windows:[],assertions:0,maxPointErrorM:0,maxClosureM:0,maxSampleMetricErrorM:0,maxRefinementM:0};
 const ok=(c,m)=>{result.assertions++;if(!c)throw Error(m);};
 const near=(x,y,m)=>{ok(Math.abs(x-y)<=1e-10+1e-8*Math.abs(y),m+' '+x+' != '+y);result.maxPointErrorM=Math.max(result.maxPointErrorM,Math.abs(x-y));};
 for(let mm=80;mm<=120;mm+=5)for(const shape of ['W1','W2']){
  const a=mm/1000,g=(shape==='W1'?6:8)*mm/5/1000,b=(shape==='W1'?8:6)*mm/5/1000;
  const params={lengthsSI:[g,a,b,a],groundIndex:1,inputIndex:2,branch:-1,couplerU:.5,couplerV:0};
  const run=await createFourBarRun(fourBarSnapshot(params));ok(['valid','event-limited'].includes(run.result.status),'Watt owner admitted');
  const theta0=Math.atan2(b,g),u=[-b/(2*a),g/(2*a)],n=[g/(2*a),b/(2*a)],p0=[g/2,0],domain=run.result.data.domain;
  const component=domain.regularIntervals.find(i=>contains(i,theta0-20*degree)&&contains(i,theta0+20*degree));ok(!!component,'whole Watt window regular');
  const rows=[];
  for(let i=-80;i<=80;i++){
   const qDeg=i/4,theta=theta0+qDeg*degree,query=fourBarModel.query(run,theta);ok(query.status==='valid','Watt regular query');
   const d=query.data, A=[a*Math.cos(theta),a*Math.sin(theta)],distance=Math.hypot(g-A[0],A[1]),phi=Math.atan2(-A[1],g-A[0])-Math.acos((distance*distance+b*b-a*a)/(2*distance*b)),B=[A[0]+b*Math.cos(phi),A[1]+b*Math.sin(phi)],P=[(A[0]+B[0])/2,(A[1]+B[1])/2];
   for(const [k,v] of Object.entries({A,B,P}))for(let j=0;j<2;j++)near(d[k][j],v[j],shape+' '+mm+' '+qDeg+' '+k);
   ok(d.closureResidualM<=1e-9*Math.max(a,b,g),'Watt closure');result.maxClosureM=Math.max(result.maxClosureM,d.closureResidualM);
   const project=(p,axis)=>axis[0]*(p[0]-p0[0])+axis[1]*(p[1]-p0[1]);
   const s=project(d.P,u),e=project(d.P,n),rs=project(P,u),re=project(P,n);near(s,rs,'Watt projected travel');near(e,re,'Watt path error');
   rows.push({i,s,e,rs,re});result.poses++;
  }
  for(const h of [5,10,15,20]){
   const metrics=[];
   for(const step of [1,.5,.25]){
    const selected=rows.filter(x=>Math.abs(x.i)<=4*h&&x.i%(4*step)===0);
    ok(selected.length===2*h/step+1,'Watt grid count');
    const E=Math.max(...selected.map(x=>Math.abs(x.e))),S=Math.max(...selected.map(x=>x.s))-Math.min(...selected.map(x=>x.s)),Er=Math.max(...selected.map(x=>Math.abs(x.re))),Sr=Math.max(...selected.map(x=>x.rs))-Math.min(...selected.map(x=>x.rs));
    near(E,Er,'sampled E');near(S,Sr,'sampled S');ok(S>0,'positive travel');
    result.maxSampleMetricErrorM=Math.max(result.maxSampleMetricErrorM,Math.abs(E-Er),Math.abs(S-Sr));
    metrics.push({step,rows:selected.length,E,S,normalized:E/S});
   }
   for(const m of metrics.slice(0,-1))for(const k of ['E','S']){const difference=Math.abs(m[k]-metrics[2][k]);ok(difference<=1e-5,'Watt refinement');result.maxRefinementM=Math.max(result.maxRefinementM,difference);}
   result.windows.push({shape,rockerMm:mm,halfWindowDeg:h,metrics});
  }result.geometries++;
 }
 return result;
}

export async function sessionChecks(api){
 const {FourBarSession,LatestRunAdmission,fourBarSnapshot,createFourBarRun,fourBarModel,verifyFourBarRun,cases,degree,TAU,sampleRun,regularSegments,contains,revalidateObservation}=api;
 const checks=[];const ok=(v,m)=>{if(!v)throw Error(m);checks.push(m);};
 const admission=new LatestRunAdmission(),raw=fourBarSnapshot(cases.R01.parameters),a=await admission.request(raw,input=>createFourBarRun(input));
 ok(a.kind==='admitted','actual shared admission clone');
 ok(fourBarModel.query(a.run,60*degree).status==='invalid-input','unbranded clone rejected');
 ok(fourBarModel.query(await verifyFourBarRun(a.run),60*degree).status==='valid','owner revalidation restores admitted query');
 const s=new FourBarSession();
 ok(await s.apply(cases.R01,{entry:true}),'session applies R01');
 ok(s.get().query.status==='valid','session stores branded query');
 const first=s.apply(cases.R04),second=s.apply(cases.R05);ok(!(await first)&&await second,'obsolete async request rejected');
 ok(s.get().run.input.parametersSI.lengthsSI[0]===.07,'latest request wins');
 s.play();s.tick(100);ok(!s.get().playing&&s.get().query.status==='event-limited','large elapsed step stops at first event');
 const event=s.get().cursorRad;s.reverse();s.step(-1);ok(s.get().query.status==='valid'&&Math.abs(s.get().cursorRad-(event-degree))<=1e-15,'explicit reverse departure');
 const capture=s.capture();ok((await revalidateObservation(capture)).query.status==='valid','paused capture re-solved');
 s.play();let rejected=false;try{s.capture();}catch{rejected=true;}ok(rejected,'playing capture rejected');s.pause();
 s.editCursor();ok(s.get().query===null,'uncommitted angle masks current pose');s.scrub(NaN);ok(s.get().query===null,'invalid angle no stale pose');
 s.scrub(180*degree);ok(s.get().query.status==='infeasible'&&s.get().query.data===undefined,'unreachable query no geometry');
 ok(await s.reset(),'reset accepted');ok(s.get().cursorRad===60*degree&&s.get().run.input.parametersSI.lengthsSI[0]===.055,'reset entry identity');
 s.edit();ok(s.get().run===null&&s.get().query===null,'uncommitted length mask');
 const invalid={...cases.R01,parameters:{...cases.R01.parameters,lengthsSI:[.0555,.025,.06,.04]}};
 ok(!(await s.apply(invalid,{recover:true}))&&s.get().editing&&s.get().query===null,'off-grid edit fail closed');
 ok(await s.cancelEdit()&&s.get().query.status==='valid','cancel edit restores');
 ok(await s.apply(cases.R02),'second case committed');ok(await s.undo()&&s.get().run.input.parametersSI.groundIndex===1,'undo restores previous case');
 const pending=s.apply(cases.R04);s.cancelPending();ok(!(await pending)&&s.get().query===null,'cancelled request cannot update');
 ok(await s.apply(cases['R06-pi']),'internal event case');s.play();ok(!s.get().playing,'no automatic internal event crossing');
 ok(await s.apply(cases['R08-coincidence']),'coincident event case');ok(s.get().query.status==='underdetermined'&&s.get().query.data===undefined,'coincident event no geometry');
 ok(await s.apply(cases.R01),'regular case for seam');s.scrub(TAU);ok(s.get().cursorRad===TAU&&s.get().query.status==='valid','typed 360 retained');s.step(1);ok(s.get().query.status==='valid'&&Math.abs(s.get().cursorRad-degree)<=1e-15,'regular seam wraps');
 for(const id of ['R01','R04','R05','R07','R08']){
  await s.apply(cases[id]);const run=s.get().run,base=sampleRun(run,1),fine=sampleRun(run,.25);
  ok(base.length<=400&&fine.length<=1500,id+' sampling cap');ok(base[0].thetaRad===0&&base.at(-1).thetaRad===TAU,id+' both seam rows');
  for(const e of run.result.data.domain.events)ok(base.some(r=>r.thetaRad===e.thetaRad),id+' exact event row');
  for(const seg of regularSegments(base))ok(seg.every(r=>r.query.status==='valid'&&r.component===seg[0].component&&contains(run.result.data.domain.regularIntervals[r.component],r.thetaRad)),id+' segment confined to regular component');
  const byTheta=new Map(fine.map(r=>[r.thetaRad,r]));ok(base.every(r=>!byTheta.has(r.thetaRad)||JSON.stringify(r.query)===JSON.stringify(byTheta.get(r.thetaRad).query)),id+' common-coordinate query equality');
 }
 s.dispose();return {count:checks.length,checks};
}

export async function learningChecks(api,fixtures){
 const {cases,problems,activities,contentVersion,blocks,objectiveFor,fieldsFor,checkReasoning,checkAttempt,checkGuidedObservation,createFourBarRun,fourBarSnapshot,fourBarModel,coordinate,degree,observationRecord,attemptRecord,inspectNotebookRecord,verifiedExport}=api;
 const checks=[];const ok=(v,m)=>{if(!v)throw Error(m);checks.push(m);};
 let n=0;const uuid=()=>('00000000-0000-4000-8000-'+String(++n).padStart(12,'0'));
 const capture=async id=>{const c=cases[id],run=await createFourBarRun(fourBarSnapshot(c.parameters)),cursorRad=id==='A003-reverse'?coordinate(run,{kind:'event',eventKind:'outer-tangent',selection:'first-half'})-degree:coordinate(run,c.coordinate),query=['valid','event-limited'].includes(run.result.status)?fourBarModel.query(run,cursorRad):null;return {observationId:uuid(),run,cursorRad,query};};
 const rec=(kind,data)=>({id:uuid(),topic:'Four-bar chain and inversions',kind,created:'2026-12-05T00:00:00.000Z',note:'Test observation',data});
 ok(blocks.length===82&&new Set(blocks.map(b=>b.id)).size===82&&new Set(blocks.map(b=>b.section)).size===6,'all structured blocks and routes');
 ok(Object.keys(problems).length===10&&Object.keys(activities).length===4,'problem/activity inventory');
 ok(new Set(blocks.flatMap(b=>b.nodes.filter(x=>x.kind==='figure').map(x=>x.file))).size===14,'figure inventory');
 ok(await checkReasoning('M03-P002','primary',{C:'45',G:'5',class:'double-rocker'}),'P002 exact learner margins');
 const p4=fixtures.currentCases.find(x=>x.id==='P004').expected.query;
 ok(await checkReasoning('M03-P004','primary',{Bx:String(p4.B[0]*1000),By:String(p4.B[1]*1000),mu:String(p4.muRad/degree),Px:String(p4.P[0]*1000),Py:String(p4.P[1]*1000)}),'P004 numerical learner answer');
 ok(!await checkReasoning('M03-P004','primary',{Bx:'',By:'0',mu:'0',Px:'0',Py:'0'}),'P004 missing input rejected');
 ok(await checkReasoning('M03-P006','primary',{full:'No',limit:String(fixtures.currentCases.find(x=>x.id==='P006').expected.geometricDomain.betaRad/degree)}),'P006 limiting angle');
 for(const id of Object.keys(problems).slice(6))for(const variant of ['primary','alternate']){
  const e=fixtures.problems[id][variant],key=e.answer;let a={},ids=[];
  if(id.endsWith('007')){for(const k of ['fixed','frame','input','coupler','output'])a[k]=key[k].slice().sort().join('');a.pins=String(key.pinCount);a.mobility=String(key.mobility);}
  if(id.endsWith('008')){a={C:String(key.Cmm),G:String(key.Gmm),ground:String(key.ground)};key.subitems.forEach((x,i)=>{a['C'+(i+1)]=String(x.Cmm);a['G'+(i+1)]=x.Gmm===null?'':String(x.Gmm);a['class'+(i+1)]=x.class;});ids=[e.cases[1]];}
  if(id.endsWith('009')){a={reachable:'No',reason:key.reason,assembly:'Two circle intersections; no physical transition is demonstrated'};ids=e.cases;}
  if(id.endsWith('010')){a={changes:'No',inputCircle:key.inputCircle,outputCircle:key.outputCircle,reason:'Point is fixed at a different location on the same coupler',moment:String(key.largerMomentArmDeg)};ids=e.cases.slice(0,2);}
  ok(fieldsFor(id,variant).every(f=>Object.hasOwn(a,f.id)),id+' '+variant+' field mapping');
  const observations=await Promise.all(ids.map(capture));
  const attempt={attemptSchemaVersion:1,attemptId:uuid(),objectiveId:objectiveFor(id),problemId:id,taskId:problems[id].activity,variant,contentVersion,answers:a,observations,hints:0,revealed:false};
  const r=await checkAttempt(attempt);ok(r.correct&&r.credit==='formative-only',id+' '+variant+' exact reasoning and captures');
  const shown=await checkAttempt({...attempt,hints:1,revealed:true});ok(shown.correct&&shown.credit==='formative-only',id+' '+variant+' reveal cannot create independent credit');
  const wrong=await checkAttempt({...attempt,answers:{...a,[Object.keys(a)[0]]:''}});ok(!wrong.correct,id+' '+variant+' blank fails');
  if(ids.length)ok(!(await checkAttempt({...attempt,observations:[]})).correct,id+' '+variant+' missing capture fails');
  const view=await inspectNotebookRecord(rec('attempt',attemptRecord(attempt)));ok(view.correctQuestion===undefined&&view.rows.some(row=>row[0]==='Credit'),id+' '+variant+' import stays formative');
 }
 for(const [id,ids] of Object.entries(activities))for(const c of ids){const obs=await capture(c);ok(await checkGuidedObservation(id,c,obs),id+' '+c+' exact step');const record=rec('observation',observationRecord(obs,id,c,'Prediction','Explanation'));const v=await inspectNotebookRecord(record);ok(typeof v.summary==='string',id+' '+c+' re-solve evidence');}
 const o=await capture('R05'),exported=await verifiedExport(o,{commit:'test',release:'test'});ok(JSON.parse(exported.json).observation.run.runId===o.run.runId&&exported.csv.includes('signedMu_rad')&&exported.csv.includes('infeasible'),'JSON/CSV contains exact identity and gap rows');
 const tampered=JSON.parse(JSON.stringify(o));tampered.query.data.B[0]+=1;let rejected=false;try{await inspectNotebookRecord(rec('observation',observationRecord(tampered)));}catch{rejected=true;}ok(rejected,'tampered scientific observation rejected');
 return {count:checks.length,checks};
}
