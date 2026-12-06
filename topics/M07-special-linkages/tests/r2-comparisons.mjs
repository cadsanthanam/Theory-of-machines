// R2 guided comparison persistence: no new independent scoring, no live-view
// value used as evidence. Both original observation IDs and records survive.
export async function comparisonChecks(m,w){
 let assertions=0;const failures=[];
 const check=(ok,label)=>{assertions++;if(!ok)failures.push(label);};
 const reject=async(fn,label)=>{let failed=false;try{await fn();}catch{failed=true;}check(failed,label);};
 const copy=x=>JSON.parse(JSON.stringify(x));
 const uuid=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');let seq=0;
 const make=(kind,data)=>({id:uuid(++seq),topic:'Special linkages',kind,created:new Date(1760000000000+seq*1000).toISOString(),note:'Compare sampled deviations and travel, not continuous extrema.',data});
 const commit='b'.repeat(40),build='R2 comparison checks';
 async function observation(activity,index,id){
  const a=w.activities.find(x=>x.id===activity),t=a.targets[index],run=await m.createSpecialRun(m.snapshot(t.case.parameters));
  return make('observation',w.observationData(a.id,index,'Prediction', {run,cursorSI:t.case.q,query:m.query(run,t.case.q)},t.equalComparison,commit,build,id));
 }
 const w1=await observation('M07-A001',0,uuid(900)),w2=await observation('M07-A001',1,uuid(900)),w3=await observation('M07-A001',2,uuid(900)),w4=await observation('M07-A001',3,uuid(900));
 const p1=await observation('M07-A002',0,uuid(901)),p2=await observation('M07-A002',1,uuid(901));
 const other=await observation('M07-A001',3,uuid(999));
 const saved=[w1,w2,w3,w4,p1,p2,other];
 const a=await w.restoreActivity(saved,'M07-A001',uuid(900));check(a.count===4&&a.records[3].id===w4.id,'exact investigation selection');
 check((await w.restoreActivity(saved,'M07-A001',uuid(999))).count===0,'isolated incomplete investigation');
 const records=[];
 for(const [kind,first,second] of [['watt-window',w1,w4],['watt-peaucellier',w1,p2]]){
  const record=make('note',await w.comparisonData(kind,first,second,commit,build));records.push(record);
  const view=await w.inspectNotebookRecord(record);
  check(!view.historical&&view.summary==='Saved path comparison','current comparison');
  check(view.rows.some(r=>r[1]===first.id)&&view.rows.some(r=>r[1]===second.id),'source IDs shown');
  check(view.csvText.includes(first.id)&&view.csvText.includes(second.id),'CSV links both records');
  check(view.correctQuestion===undefined,'no assessment credit');
  const imported=w.parseBackup(w.backupParts([record])[0]);check(imported.length===1,'self-contained partial backup');
  const restored=await w.inspectNotebookRecord(imported[0]);check(JSON.stringify(view)===JSON.stringify(restored),'comparison replay from partial backup');
  const altered=copy(record);altered.data.sources[0].data.scientific.run.result.data.grids[0].E.valueSI+=.001;
  await reject(()=>w.inspectNotebookRecord(altered),'reject altered source metric');
  const wrong=copy(record);wrong.data.sourceRecordIds[0]=uuid(444);await reject(()=>w.inspectNotebookRecord(wrong),'reject source identity mismatch');
 }
 await reject(()=>w.comparisonData('watt-window',w1,other,commit,build),'reject mixed investigations');
 await reject(()=>w.comparisonData('watt-peaucellier',w1,p1,commit,build),'reject wrong comparison cursor');
 await reject(()=>w.comparisonData('watt-window',w1,w1,commit,build),'reject duplicated source observation');
 await reject(()=>w.comparisonData('watt-peaucellier',records[0],p2,commit,build),'reject nested comparison');
 return {assertions,comparisons:records.length,failures};
}
