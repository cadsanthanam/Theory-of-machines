// P2-R reference replay; independent reference data and triangle-bearing oracle.
// Native Vitest and standalone isolated harness call this same test function.
export async function replay(m,j){
 const stats={assertions:0,cases:0,fields:0,wattWindows:0,wattRows:0,peaucellierGrids:0,eventSides:0,stress:0,nearestGuards:0,tinyAngles:0,diagnosticExtraRows:[],failures:[],maxAbs:{m:0,rad:0,'1':0,'m²':0,'m/rad':0}};
 const check=(ok,label)=>{stats.assertions++;if(!ok)stats.failures.push(label);};
 const close=(a,b,unit,label)=>{const atol=unit==='rad'||unit==='1'?1e-9:unit==='m²'?1e-12:1e-10;check(typeof a==='number'&&Number.isFinite(a)&&Math.abs(a-b)<=atol+1e-8*Math.abs(b),label+': '+a+' vs '+b);if(Number.isFinite(a))stats.maxAbs[unit]=Math.max(stats.maxAbs[unit]??0,Math.abs(a-b));};
 const cache=new Map(),run=async(p)=>{const k=JSON.stringify(p);if(!cache.has(k))cache.set(k,await m.createSpecialRun(m.snapshot(p)));return cache.get(k);};
 const coordinate=(p,k)=>p.anchors[k]??p.vectors[k];
 const values=(p,k)=>p.quantities[k]?.valueSI;
 const unit=(p,k)=>p.quantities[k]?.unitSI??'m';
 const vector=(a,b,u,l)=>{check(Array.isArray(a)&&a.length===b.length,l+' shape');if(Array.isArray(a))b.forEach((v,i)=>close(a[i],v,u,l+'['+i+']'));};
 for(const f of [...j.records,...j.additionalActivityCases]){
  const R=await run(f.snapshot.parametersSI),p=m.query(R,f.queryRad);stats.cases++;
  check(R.result.status===f.expectedRunStatus,f.caseId+' run '+R.result.status+' / '+f.expectedRunStatus);
  check(p.status===f.expectedQueryStatus,f.caseId+' query '+p.status+' / '+f.expectedQueryStatus);
  if(!p.data||!['valid','event-limited'].includes(p.status)){
   check(!p.data,f.caseId+' no moving data');
   if(R.result.data){for(const [key,n] of Object.entries(f.expectedOutputsSI)){if(n===null)continue;if(key==='O'||key==='C')vector(key==='O'?[0,0]:[R.result.data.effective.c,0],n,'m',f.caseId+' '+key);else if(key==='xRef'||key==='k')close(R.result.data.effective[key],n,key==='k'?'m²':'m',f.caseId+' '+key);else check(false,f.caseId+' unhandled diagnostic '+key);}}
   continue;
  }
  const d=p.data;
  for(const [k,n] of Object.entries(f.expectedOutputsSI)){
   stats.fields++;const label=f.caseId+' '+k;
   if(k==='wheelCentresM'){for(const [name,v] of Object.entries(n))vector(d.anchors[name],v,'m',label+' '+name);continue;}
   if(k==='radii'||k==='intercepts'){const a=d[k];if(n===null)check(a.length===(k==='radii'?4:2)&&a.every(x=>x.valueSI===null),label+' missing');else vector(a.map(x=>x.valueSI),n,'m',label);continue;}
   if(k==='incidence'){if(n===null)check(['leftIncidence','rightIncidence'].every(key=>d.quantities[key]?.valueSI===null),label+' missing');else vector([values(d,'leftIncidence'),values(d,'rightIncidence')],n,'1',label);continue;}
   if(k==='I'&&n===null){check(!d.anchors.I&&values(d,'I.x')===null,label+' missing');continue;}
   if(Array.isArray(n)){vector(coordinate(d,k),n,k==='u'||k==='n'?'1':'m',label);continue;}
   check(Object.hasOwn(d.quantities,k),label+' present');if(n===null)check(values(d,k)===null,label+' missing');else close(values(d,k),n,unit(d,k),label);
  }
 }
 // Independent triangle bearing, not the production owner intersection.
 for(const f of j.referenceSweeps.watt){
  const {rockerSI:a,shape,halfWindowRad:H}=f,p={rockerSI:a,shape,halfWindowRad:H},R=await run(p);stats.wattWindows++;
  if(R.result.status!=='valid'){check(false,'W invalid '+JSON.stringify(p));continue;}
  const g=a*(shape==='W1'?1.2:1.6),b=a*(shape==='W1'?1.6:1.2),theta0=Math.atan2(b,g),u=[-b/(2*a),g/(2*a)],n=[g/(2*a),b/(2*a)];
  for(const [i,ref] of f.grids.entries()){
   const rows=m.sampleRun(R,[1,.5,.25][i]),grid=R.result.data.grids[i];check(rows.length===ref.count,'W count');check(grid.regularCount===ref.count,'W regular count');
   const ss=[],ee=[];
   for(const row of rows){stats.wattRows++;const th=theta0+row.q,A=[a*Math.cos(th),a*Math.sin(th)],D=[g,0],d=Math.hypot(D[0]-A[0],D[1]-A[1]),phi=Math.atan2(-A[1],g-A[0])-Math.acos((d*d+b*b-a*a)/(2*d*b)),B=[A[0]+b*Math.cos(phi),A[1]+b*Math.sin(phi)],P=[(A[0]+B[0])/2,(A[1]+B[1])/2],s=u[0]*(P[0]-g/2)+u[1]*P[1],e=n[0]*(P[0]-g/2)+n[1]*P[1];
    check(row.result.status==='valid','W regular');if(row.result.status!=='valid')continue;
    vector(row.result.data.anchors.A,A,'m','W A');vector(row.result.data.anchors.B,B,'m','W B');vector(row.result.data.anchors.P,P,'m','W P');close(values(row.result.data,'s'),s,'m','W s');close(values(row.result.data,'e'),e,'m','W e');ss.push(s);ee.push(Math.abs(e));
   }
   close(grid.E.valueSI,ref.E,'m','W E historical');close(grid.S.valueSI,ref.S,'m','W S historical');close(grid.relativeError.valueSI,ref.relativeError,'1','W E/S historical');close(grid.E.valueSI,Math.max(...ee),'m','W E oracle');close(grid.S.valueSI,Math.max(...ss)-Math.min(...ss),'m','W S oracle');
  }
 }
 // Independent exact union rule, plus comparison of historical regular metrics.
 for(const f of j.referenceSweeps.peaucellier){
  const R=await run({crankSI:f.crankSI}),mm=Math.round(f.crankSI*1000);
  if(mm===60){check(R.result.status==='infeasible','P60 infeasible');check(m.sampleRun(R).length===0,'P60 no admitted samples');continue;}
  if(!R.result.data){check(false,'P domain '+mm);continue;}
  const A=mm>120?2*Math.acos(120/mm):0,B=mm<85?2*Math.acos(60/mm):Math.PI/2,events=mm<85?[-B,B]:mm===120?[0]:mm>120?[-A,A]:[];
  const G=1e-10,regular=mm<85?[[-B+G,B-G]]:mm<120?[[-Math.PI/2,Math.PI/2]]:[[-Math.PI/2,-A-G],[A+G,Math.PI/2]];
  for(const [i,ref] of f.grids.entries()){stats.peaucellierGrids++;const step=[1,.5,.25][i],rad=Math.PI/180,base=Array.from({length:180/step+1},(_,k)=>(-90+k*step)*rad).filter(q=>!events.some(e=>Math.abs(q-e)<=1e-12));
   const coords=[...new Set([...base,...events.flatMap(e=>[e,e-G,e+G]),...regular.map(([a,b])=>a+(b-a)/2)])].sort((a,b)=>a-b);
   const rows=m.sampleRun(R,step),g=R.result.data.grids[i];
   check(rows.length===coords.length,'P exact union '+mm+' '+step);check(rows.every((r,k)=>r.q===coords[k]),'P coordinates '+mm+' '+step);check(g.regularCount===ref.regularRows,'P regular count '+mm+' '+step);close(g.S.valueSI,ref.S,'m','P span '+mm+' '+step);
   ref.segmentSpansM.forEach((x,k)=>close(g.segmentSpans[k]?.valueSI,x,'m','P segment span'));
   if(rows.length!==ref.totalRows)stats.diagnosticExtraRows.push({mm,step,reference:ref.totalRows,actual:rows.length});
   check(g.E.status==='valid'&&g.E.valueSI<=1e-10,'P line residual');
  }
 }
 for(const e of j.adversarialReference.eventSideCases){stats.eventSides++;const R=await run({crankSI:e.cm/1000}),p=m.query(R,e.requestedRad);check(p.status===e.referenceStatus,'event '+e.cm+' '+e.requestedRad+' '+p.status+' / '+e.referenceStatus);}
 for(const e of j.adversarialReference.selectedCoordinateCases){stats.stress++;const p=m.query(await run({crankSI:e.cm/1000}),e.qRad);check(p.status==='valid','stress status '+e.id);if(p.status==='valid'){close(values(p.data,'h'),Number(e.highPrecision90Digit.h),'m',e.id+' h');close(values(p.data,'separation'),Number(e.highPrecision90Digit.sep),'m',e.id+' separation');check(values(p.data,'h')>0&&values(p.data,'separation')>0,e.id+' positivity');}}
 for(const row of j.adversarialReference.nearestGuard.rows){stats.nearestGuards++;const [mm,q,,,h,sep]=row,p=m.query(await run({crankSI:mm/1000}),q);check(p.status==='valid','nearest '+mm+' '+q);if(p.status==='valid'){close(values(p.data,'h'),h,'m','nearest h');close(values(p.data,'separation'),sep,'m','nearest sep');check(values(p.data,'h')>0&&values(p.data,'separation')>0,'nearest positive');}}
 for(const f of j.adversarialReference.toggleNearAlignment){stats.tinyAngles++;const p=m.query(await run({linkSI:.1}),f.qRad);check(p.status===(f.ratio===null?'event-limited':'valid'),'toggle status');if(p.data){for(const [key,n] of Object.entries(f.geometry))close(values(p.data,key==='dx'?'xPrime':key==='dy'?'yPrime':key),n,key==='dx'||key==='dy'?'m/rad':'m','toggle geometry');if(f.ratio===null)check(values(p.data,'signedRatio')===null,'toggle null');else close(values(p.data,'signedRatio'),f.ratio,'1','toggle ratio');}}
 for(const f of j.adversarialReference.steeringNearZero){stats.tinyAngles++;const p=m.query(await run({trackSI:1.5,wheelbaseSI:3,turnSide:'left'}),f.qRad);check(p.status==='valid','steering tiny status');if(p.data){close(values(p.data,'outerRad'),f.outerRad,'rad','tiny outer');if(f.qRad>0&&f.stableDifferenceRad===0)check(values(p.data,'differenceRad')===null,'underflow null');else close(values(p.data,'differenceRad'),f.stableDifferenceRad,'rad','tiny difference');for(const [key,n] of [['R',f.R],['gap',f.mismatch]])if(n===null)check(values(p.data,key)===null,'tiny null '+key);else close(values(p.data,key),n,'m','tiny '+key);}}
 return stats;
}
