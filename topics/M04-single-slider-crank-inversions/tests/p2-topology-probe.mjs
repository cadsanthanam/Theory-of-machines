export function runTopology(api,fixture){
 const failures=[],rows=[];let checks=0;
 const check=(name,key,actual,expected)=>{checks++;if(actual!==expected)failures.push({name,key,actual:actual??null,expected});};
 for(const [name,[r,l,e],,, ,intervals,events] of fixture.intervalReference.rows){
  const input=api.snapshot({mode:'frame',r,l,e,branch:1}),run={input,runId:'reference',result:api.model.solve(input)},d=run.result.data;
  check(name,'status',run.result.status,intervals.length===0?'infeasible':events.length?'event-limited':'valid');
  if(!intervals.length)continue;
  if(!d){failures.push({name,key:'missing domain'});continue;}
  check(name,'interval count',d.intervals.length,intervals.length);
  for(let i=0;i<intervals.length;i++){const row=d.intervals[i];if(!row)continue;check(name,'min '+i,row.minSI,Number(intervals[i][0]));check(name,'max '+i,row.maxSI,Number(intervals[i][1]));check(name,'closed min '+i,row.includeMin,true);check(name,'closed max '+i,row.includeMax,true);}
  const roots=d.events.filter(x=>x.kinds.includes('branch-meeting'));
  check(name,'event count',roots.length,events.length);
  for(let i=0;i<events.length;i++){const [,alias,,kind]=events[i],ev=roots[i];if(!ev)continue;check(name,'alias '+i,ev.qRad,alias);check(name,'event class '+i,ev.branchType,kind);const o=api.model.query(run,ev.qRad);check(name,'event query '+i,o.status,'valid');check(name,'event discriminant '+i,o.data?.D,0);}
  rows.push({name,status:run.result.status,intervals:d.intervals,events:roots.map(x=>({qRad:x.qRad,branchType:x.branchType}))});
 }
 return {checks,failures,rows};
}
