// Independent pinned-data comparison. Never use candidate results as expected values.
// The same helper runs from Vitest and the explicitly labelled isolated probe.
export function runReferences(api,fixture,include=()=>true){
 const cache=new Map(),failures=[],records=[],counts={fields:0,status:0,policy:0,unavailableRunFields:0,conditional:0,adjacent:0,unadmittedPolicyDeferred:0};
 const runFor=p=>{const key=JSON.stringify(p);if(!cache.has(key)){const input=api.snapshot(p);cache.set(key,{input,result:api.model.solve(input),runId:'isolated-reference-only'});}return cache.get(key);};
 const check=(id,key,ok,actual,expected)=>{counts.fields++;if(!ok)failures.push({id,key,actual:actual??null,expected:expected??null});};
 const status=(id,key,actual,expected)=>{counts.status++;if(actual!==expected)failures.push({id,key,actual,expected});};
 const near=(id,key,actual,expected,atol=1e-10,angle=false)=>{
  if(Array.isArray(expected)){if(!Array.isArray(actual)||actual.length!==expected.length){check(id,key,false,actual,expected);return;}expected.forEach((v,i)=>near(id,key+'.'+i,actual[i],v,atol,angle));return;}
  if(expected===null){check(id,key,actual===null||actual===undefined,actual,null);return;}
  const error=typeof actual==='number'?angle?Math.abs(Math.atan2(Math.sin(actual-expected),Math.cos(actual-expected))):Math.abs(actual-expected):Infinity;
  check(id,key,typeof actual==='number'&&Number.isFinite(actual)&&error<=atol+1e-8*Math.abs(expected),actual,expected);
 };
 function policy(g,r,id){
  counts.policy++;
  const v=r.rawInput;
  if(g==='F20'){
   const map={mode:'mode',r_m:'r',l_m:'l',e_m:'e',branch:'branch'},p={};
   for(const [k,x] of Object.entries(v))if(k!=='q_rad')p[map[k]??k]=x==='NaN'?NaN:x;
   status(id,'validation',api.model.validate(p).ok?'valid':'invalid-input',r.queryStatus);return;
  }
  const input=api.snapshot(api.home());
  if(r.id==='F21-unadmitted-run'){counts.unadmittedPolicyDeferred++;return;}
  if(r.id==='F21-nonfinite-cursor'||r.id==='F21-cursor-outside'){status(id,'query',api.model.query(runFor(api.home()),v.q_rad==='NaN'?NaN:v.q_rad).status,r.queryStatus);return;}
  let raw;
  switch(r.id){
   case 'F21-unknown-snapshot-field':raw={...input,unexpected:1};break;
   case 'F21-nonempty-solver-config':raw={...input,solverConfig:{unknown:1}};break;
   case 'F21-wrong-topic':raw={...input,topicId:'M99'};break;
   case 'F21-recognized-unimplemented-version':raw={...input,modelVersion:'99.0.0'};break;
   case 'F21-missing-snapshot':raw=null;break;
   case 'F21-nonfinite-nested':raw={...input,solverConfig:{nested:{value:Infinity}}};break;
   case 'F21-forbidden-combination':raw={...input,parametersSI:{...api.home(),mode:'rod',branch:-1}};break;
   default:throw Error('Unmapped policy '+r.id);
  }
  let result='valid';try{api.validateSnapshot(raw);}catch(e){result=e.status??'invalid-input';}status(id,'snapshot',result,r.queryStatus);
 }
 const list=[...Object.entries(fixture.groups).flatMap(([g,v])=>v.records.map((r,i)=>({g,r,i}))),...Object.entries(fixture.extraCases).flatMap(([g,v])=>v.map((r,i)=>({g,r,i})))];
 const started=Date.now();
 for(const {g,r,i} of list){
  if(!include(g,r,i))continue;const id=g+'/'+r.id+'/'+i,prior=failures.length;
  if(r.policyOnly){policy(g,r,id);records.push({id,policy:true,passed:failures.length===prior,deferred:r.id==='F21-unadmitted-run'});continue;}
  const v=r.inputs,p={mode:v.mode,r:v.r_m,l:v.l_m,e:v.e_m,branch:v.branch},run=runFor(p);
  if(r.runStatus)status(id,'run',run.result.status,r.runStatus);
  if(run.result.status!=='valid'&&run.result.status!=='event-limited'){
   status(id,'failed-run',run.result.status,r.runStatus??r.queryStatus);
   status(id,'unadmitted-query',api.model.query(run,v.q_rad).status,'invalid-input');
   counts.unavailableRunFields+=Object.keys(r.expected??{}).length;
   records.push({id,runStatus:run.result.status,query:'not admitted',passed:failures.length===prior});continue;
  }
  const d=run.result.data,e=r.expected??{};let q=v.q_rad,ev=null;
  if(g==='F06')ev=d.events.filter(x=>x.kinds.includes('branch-meeting'))[r.eventIndex-1];
  if(g==='F23')ev=d.events.filter(x=>x.kinds.includes('guide-extremum'))[0];
  if(g==='F24'||g==='F30'||g==='A002-extrema'){
   const isMin=g==='F30'?r.id.endsWith('outer'):r.id.endsWith('inner');
   ev=d.events.find(x=>x.kinds.includes(isMin?'stroke-min':'stroke-max'));
  }
  if(g==='F06'||g==='F23'||g==='F24'||g==='F30'||g==='A002-extrema'){
   check(id,'symbolic-event',!!ev,ev?.id??null,'event exists');if(ev){q=ev.qRad;near(id,'event-angle',q,v.q_rad,1e-10,true);if(g==='F06')check(id,'exact-alias',q===v.q_rad,q,v.q_rad);}
  }
  const o=api.model.query(run,q),pose=o.data;
  if(r.queryStatus.startsWith('valid only if')){counts.conditional++;check(id,'conditional-status',['valid','nonconverged'].includes(o.status),o.status,r.queryStatus);}
  else status(id,'query',o.status,r.queryStatus);
  if(r.eventKind){const event=d.events.find(x=>x.qRad===q),kind=r.eventKind==='coincident-anchors'?'orientation-underdetermined':r.eventKind;check(id,'event-kind',event?.kinds.includes(kind)===true,event?.kinds??null,kind);}
  if(ev)check(id,'event-id',pose?.eventId===ev.id,pose?.eventId,ev.id);
  if(o.status==='valid'){check(id,'closure',typeof pose.normalizedClosure==='number'&&pose.normalizedClosure<=1e-9,pose.normalizedClosure,'<=1e-9');check(id,'branch',pose.branch===p.branch,pose.branch,p.branch);check(id,'ground',pose.groundId===({frame:'L1',crank:'L2',rod:'L3',slider:'L4'}[p.mode]),pose.groundId,p.mode);}
  const names={s_m:'s',O_m:'O',A_m:'A',B_m:'B',F_m:'F',theta_rad:'theta',D_m2:'D',p_m:'p',h_m:'h',x_m:'x',guideAngle_rad:'theta1',alpha_rad:'theta1'};
  for(const [key,raw] of Object.entries(e)){
   const expected=raw&&typeof raw==='object'&&'value'in raw?raw.value:raw;
   if(key==='ordinaryNeighborRows'){
    for(const [neighbor,exactD] of expected){if(neighbor===q)continue;const adj=api.model.query(run,neighbor),D=adj.data?.D,refD=Number(exactD);
     counts.adjacent++;status(id,'adjacent-status '+neighbor,adj.status,refD>0?'valid':'infeasible');check(id,'adjacent-sign '+neighbor,typeof D==='number'&&Math.sign(D)===Math.sign(refD),D,refD);near(id,'adjacent-D '+neighbor,D,refD,1e-12);
    }continue;
   }
   if(key==='normalizedClosure'){if(expected===null)near(id,key,pose?.normalizedClosure,null);else check(id,key,typeof pose?.normalizedClosure==='number'&&pose.normalizedClosure<=1e-9,pose?.normalizedClosure,'<=1e-9');continue;}
   if(key==='stroke_m'||key==='swing_rad'||key==='minS_m'||key==='maxS_m'){near(id,key,d[{stroke_m:'stroke',swing_rad:'swing',minS_m:'minS',maxS_m:'maxS'}[key]],expected,1e-10,key==='swing_rad');continue;}
   if(key==='ground'){check(id,key,pose?.groundId===expected,pose?.groundId,expected);continue;}
   if(key==='B_stationary'){const fixed=d.rows.filter(x=>x.outcome.status==='valid').every(x=>JSON.stringify(x.outcome.data.B)===JSON.stringify(pose?.B));check(id,key,fixed===expected,fixed,expected);continue;}
   if(key==='numericD'){near(id,key,pose?.D,null,1e-12);continue;}
   if(key==='D_exact_decimal_m2'||key==='p_abs_exact_decimal_m'||key==='s_exact_decimal_m'||key==='geometricStatus'){
    // Below-representable values are checked through the exact policy/status, not coerced to 0.
    check(id,key,o.status==='nonconverged'||o.status==='infeasible',o.status,r.queryStatus);continue;
   }
   if(key in names){const name=names[key],actual=name==='theta1'?pose?.theta?.[0]:pose?.[name];
    if(o.status==='nonconverged'&&r.queryStatus.startsWith('valid only if'))continue;
    near(id,key,actual,expected,key==='D_m2'?1e-12:1e-10,key==='theta_rad'||name==='theta1');continue;
   }
   check(id,'unmapped '+key,false,null,expected);
  }
  records.push({id,runStatus:run.result.status,queryStatus:o.status,qRad:q,eventId:pose?.eventId??null,passed:failures.length===prior});
 }
 return {records:records.length,runCount:cache.size,counts,elapsedMs:Date.now()-started,failures,rows:records};
}
// Compare 110-digit decimal references with exact dyadic interval endpoints and
// binary64 returned error bounds. The oracle's last digit is not a formal interval;
// a conservative 1e-105 decimal margin is used for these order-of-magnitude inputs.
function decimal(s){
 const m=String(s).match(/^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i);if(!m)throw Error('Invalid decimal '+s);
 const digits=m[2]+(m[3]??''),exp=Number(m[4]??0)-(m[3]?.length??0),n=BigInt(digits)*(m[1]?-1n:1n);
 return exp>=0?[n*10n**BigInt(exp),1n]:[n,10n**BigInt(-exp)];
}
function dyadic(x){
 const b=new DataView(new ArrayBuffer(8));b.setFloat64(0,x,false);const v=b.getBigUint64(0,false),e=Number((v>>52n)&2047n),f=v&((1n<<52n)-1n),n=(v>>63n?-1n:1n)*(e===0?f:(1n<<52n)+f),shift=e===0?-1074:e-1075;
 return shift>=0?[n<<BigInt(shift),1n]:[n,1n<<BigInt(-shift)];
}
const le=(a,b)=>a[0]*b[1]<=b[0]*a[1];
const add=(a,b)=>[a[0]*b[1]+b[0]*a[1],a[1]*b[1]];
const neg=a=>[-a[0],a[1]];
export function runHighPrecision(api,reference){
 const cache=new Map(),failures=[],eventRows=[],poseRows=[];let fields=0,enclosures=0,aliases=0,bounds=0;const started=Date.now();
 const runFor=p=>{const key=JSON.stringify(p);if(!cache.has(key)){const input=api.snapshot(p);cache.set(key,{input,result:api.model.solve(input),runId:'hp-reference-only'});}return cache.get(key);};
 const margin=decimal('1e-105');
 for(const [i,v] of reference.poses.entries()){
  const run=runFor(v.p),o=api.model.query(run,v.q);if(o.status!=='valid'){failures.push({pose:i,status:o.status});continue;}
  let checked=0;
  for(const [key,raw] of Object.entries(v.expected)){
   const values=Array.isArray(raw)?raw:[raw],actual=Array.isArray(raw)?o.data[key]:[o.data[key]];
   for(let j=0;j<values.length;j++){
    const e=values[j],x=actual?.[j],k=Array.isArray(raw)?key==='theta'?'theta'+(j+1):key+'.'+['x','y'][j]:key,err=o.data.errorBounds[k];
    fields++;checked++;
    if(typeof x!=='number'||typeof err!=='number'||!Number.isFinite(x)||!Number.isFinite(err)){failures.push({pose:i,key:k,issue:'missing quantity or error bound'});continue;}
    const exact=decimal(e),center=dyadic(x),radius=add(dyadic(err),margin);bounds++;
    if(!le(add(center,neg(radius)),exact)||!le(exact,add(center,radius)))failures.push({pose:i,key:k,issue:'reference outside reported error bound',actual:x,error:err,reference:e});
    const tol=key==='D'?1e-12:1e-10;
    if(Math.abs(x-Number(e))>tol+1e-8*Math.abs(Number(e)))failures.push({pose:i,key:k,issue:'model tolerance'});
   }
  }
  poseRows.push({pose:i,mode:v.p.mode,branch:v.p.branch,qRad:v.q,checked,status:o.status});
 }
 for(const [i,v] of reference.events.entries()){
  const run=runFor(v.p);if(run.result.status!=='valid'&&run.result.status!=='event-limited'){failures.push({eventSet:i,status:run.result.status});continue;}
  const ev=run.result.data.events.filter(e=>v.kind==='stroke'?e.kinds.some(k=>k.startsWith('stroke-')):e.kinds.includes(v.kind));
  if(ev.length!==v.angles.length){failures.push({eventSet:i,expectedCount:v.angles.length,actualCount:ev.length});continue;}
  for(let j=0;j<ev.length;j++){
   const e=ev[j],expected=decimal(v.angles[j]),d=1n<<BigInt(e.angleEnclosure.fractionBits),lo=[BigInt(e.angleEnclosure.loNumerator),d],hi=[BigInt(e.angleEnclosure.hiNumerator),d];enclosures++;aliases++;
   const enclosed=le(lo,add(expected,neg(margin)))&&le(add(expected,margin),hi),alias=e.qRad===Number(v.angles[j]);
   if(!enclosed||!alias)failures.push({eventSet:i,index:j,enclosed,alias,actual:e.qRad,reference:v.angles[j]});
   eventRows.push({eventSet:i,index:j,id:e.id,qRad:e.qRad,enclosed,alias});
  }
 }
 return {poseCases:reference.poses.length,fields,bounds,eventEnclosures:enclosures,aliases,runCount:cache.size,elapsedMs:Date.now()-started,failures,poseRows,eventRows};
}
