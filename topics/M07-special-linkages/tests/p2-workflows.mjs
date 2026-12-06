// Shared native/isolated P2-R learner and evidence checks. Expected responses
// are extracted from pinned independent fixtures, never the model under test.
export async function workflows(m,w,j){
 let assertions=0,problemCount=0,activityCount=0,observations=0,attempts=0;const failures=[];
 const check=(p,label)=>{assertions++;if(!p)failures.push(label);};
 const reject=async(fn,label)=>{let bad=false;try{await fn();}catch{bad=true;}check(bad,label);};
 const fixtures=new Map([...j.records,...j.additionalActivityCases].map(f=>[f.caseId,f]));
 const uuid=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');let seq=0;
 const record=(kind,data)=>({id:uuid(++seq),topic:'Special linkages',kind,created:new Date(1760000000000+seq*1000).toISOString(),note:'Test observation',data});
 const commit='a'.repeat(40),build='P2 test';
 check(w.problems.length===12,'12 problems');check(w.activities.length===4,'4 activities');check(w.content.length===54,'54 runtime blocks');
 const getValue=(o,key)=>{if(Object.hasOwn(o,key))return o[key];const [a,b]=key.split('.');return o[a]?.[b==='x'?0:1];};
 for(const p of w.problems){problemCount++;const f=fixtures.get(p.caseId),run=await m.createSpecialRun(m.snapshot(p.case.parameters)),capture={run,cursorSI:p.case.q,query:m.query(run,p.case.q)};
  check(capture.query.status==='valid',p.id+' exact pose');
  const values=p.fields.map(field=>String(getValue(f.expectedOutputsSI,field.key)/field.toSI)).concat(p.choices.map(c=>c.correct));
  const grade=w.grade(p,values,run,p.case.q);check(grade.kind==='correct'&&grade.formative,p.id+' correct formative');
  check(w.grade(p,[],run,p.case.q).kind==='incomplete',p.id+' incomplete');
  check(w.grade(p,values,run,p.case.q+0.0001).kind==='blocked',p.id+' stale cursor');
  if(p.kind!=='worked'){const wrong=values.slice();wrong[0]=String(Number(wrong[0])+1e6);check(w.grade(p,wrong,run,p.case.q).kind==='incorrect',p.id+' incorrect response');
   const a=record('attempt',w.attemptData(p.id,values,capture,commit,build,true));attempts++;
   const view=await w.inspectNotebookRecord(a);check(view.summary==='Correct formative response'&&!view.historical&&view.correctQuestion===undefined,p.id+' regraded formative');
   await reject(()=>w.inspectNotebookRecord({...a,data:{...a.data,correct:false}}),p.id+' tampered grade');
  }
 }
 for(const [ai,a] of w.activities.entries()){activityCount++;const records=[],id=uuid(900+ai);const session=new w.SpecialSession(a.targets[0].case);
  for(const [i,target] of a.targets.entries()){
   await session.open(target.case);const cap=session.capture(target.diagnosticOnly);check(w.targetMatches(target,cap,target.equalComparison),a.id+' step '+i);
   const data=w.observationData(a.id,i,'Test prediction',cap,target.equalComparison,commit,build,id),r=record('observation',data);records.push(r);observations++;
   const view=await w.inspectNotebookRecord(r);check(!view.historical,a.id+' revalidated observation '+i);
   const restored=await w.restoreActivity(records,a.id);check(restored.count===i+1&&restored.investigationId===id,a.id+' restore '+i);
   if(target.diagnosticOnly){await reject(async()=>session.capture(),a.id+' diagnostic-only');check(!cap.query.data,a.id+' no diagnostic pose');check(typeof view.csvText==='string'&&!view.csvText.includes('"sample",'),a.id+' diagnostic-only CSV');}
  }
  const parsed=w.parseBackup(w.backupParts(records)[0]);check(parsed.length===records.length,a.id+' backup round-trip');
  check((await w.restoreActivity(parsed,a.id)).count===a.targets.length,a.id+' restore imported');
  if(records.length>1){const mixed=[records[0],{...records[1],data:{...records[1].data,investigationId:uuid(999)}}];check((await w.restoreActivity(mixed,a.id)).count===1,a.id+' no mixed investigations');}
  const tampered={...records[0],data:{...records[0].data,caseId:'forged'}};await reject(()=>w.inspectNotebookRecord(tampered),a.id+' forged case');
  const historic={...records[0],data:{...records[0].data,appCommit:'edbb9d10eb42bdf9088ac4d7bfe2877aab2150a5'}};check((await w.inspectNotebookRecord(historic)).historical,a.id+' read-only prior build');
  session.stop();
 }
 const session=new w.SpecialSession(w.defaults.W);await session.start();const runId=session.getSnapshot().run.runId;session.setCursor(10*m.DEG);check(session.getSnapshot().run.runId===runId,'W cursor identity');session.invalidate();await reject(async()=>session.capture(),'stale capture');await session.reset();check(session.capture().query.status==='valid','W reset');session.stop();
 return {assertions,problemCount,activityCount,observations,attempts,failures};
}
