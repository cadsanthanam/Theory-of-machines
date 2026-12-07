// Reproduce from exact commit using node topics/M05-quick-return-mechanisms/tests/p2-isolated-reference.mjs (run from repository root).
import {readFileSync} from 'node:fs';
// P2-R isolated actual-source reference and evidence probe.
// This explicit syntax-erasure harness is not a locked TypeScript or browser test.
export async function execute(src,d){
 const fixture=JSON.parse(src[d+'draft/fixtures.json']);
 const cut=(s,a,b)=>s.slice(s.indexOf(a),b?s.indexOf(b):undefined);
 const strip=s=>s.replace(/^export /gm,'');
 function change(s,table){for(const [a,b] of table){if(!s.includes(a))throw Error('Missing erasure: '+a);s=s.replace(a,b)}return s}
 const fn=(names)=>names.map(([name,args,out])=>[name+'('+args+')'+out,name+'('+args.split(',').map(x=>x.split(':')[0].trim()).join(',')+')']);
 const nn=s=>s.replace(/(?<=[\w\])])!(?=[.,)\];:}])/g,'').replace(/ as const/g,'');
 let m=strip(cut(src[d+'model.ts'],'export const TAU=','export function modelFor'));
 m=change(m,[
  ['exact(v:unknown, keys:readonly string[]): v is Record<string,unknown>','exact(v,keys)'],
  ['bounds(mode:Mode):Record<Field,readonly [number,number]>','bounds(mode)'],
  ...fn([['readParameters','mode:Mode,raw:unknown',':Parameters'],['snapshot','mode:Mode,p:Parameters',':Snapshot<Parameters>'],['readSnapshot','mode:Mode,raw:unknown',':Snapshot<Parameters>'],['fail','status:Failure,code:string,message:string,fields:string[]',':Failed'],['slack','a:number,b:number',':number'],['less','a:number,b:number',':boolean'],['gt','a:number,b:number',':boolean'],['cosine','d:number,r:number',':number'],['number','valueSI:number,unitSI:string',':ValidNumber'],['undefinedStroke','unitSI:string',':Numeric'],['solve','mode:Mode,raw:unknown',':Outcome<Cycle>'],['phaseAt','data:Cycle,theta:number',':Phase'],['query','mode:Mode,run:MechanismRun,theta:number',':Outcome<Pose>'],['targetDimension','mode:Mode,p:Parameters,Q:number',':Outcome<Snapshot<Parameters>>'],['designAccept','run:MechanismRun,mode:Mode,required:Partial<Parameters>,target:number,tolerance:number',':boolean']]),
  ["guard(mode:Mode,p:Parameters):{status:'valid';data:Reach;diagnostics:Diagnostic[]}|Failed","guard(mode,p)"],
  ['grid(thetaMin:number|null,thetaMax:number|null,intervals=360):number[]','grid(thetaMin,thetaMax,intervals=360)'],
  ['const O:Point=[0,0],C:Point=','const O=[0,0],C='],['p[k as Field]','p[k]']
 ]);
 const model=new Function(m+';return {solve,query,snapshot,readSnapshot,grid,phaseAt,targetDimension,designAccept,TAU,STEP}')();
 let shared=strip(cut(src['src/shared/scientific-run.ts'],'export function canonicalJson','export async function snapshotIdentity'));
 shared=change(shared,[['canonicalJson(value:unknown):string','canonicalJson(value)'],['new Set<object>()','new Set()'],['visit(v:unknown):string','visit(v)'],['const parts:string[]=[]','const parts=[]'],['const parts:string[]=[]','const parts=[]'],['getOwnPropertyDescriptor(v,key)!','getOwnPropertyDescriptor(v,key)'],['immutableJson<T>(value:T):T','immutableJson(value)'],['const copy:unknown=','const copy='],['freeze(v:unknown):void','freeze(v)'],['return copy as T','return copy']]);
 const {canonicalJson,immutableJson}=new Function(shared+';return {canonicalJson,immutableJson}')();
 // Identity shim: canonical input string, not actual SHA-256. Actual Web Crypto was checked in prior evidence.
 const buildRun=async input=>immutableJson({input,runId:canonicalJson(input),result:model.solve(input.modelId,input)});
 const lesson=src[d+'lesson.ts'];
 function arrayBetween(s,a,b){const x=cut(s,a,b);return JSON.parse(x.slice(x.indexOf('=[')+1).trim().replace(/;$/,''))}
 const problems=arrayBetween(lesson,'export const problems:','export const activities:'),activities=arrayBetween(lesson,'export const activities:','export const figureUrls:');
 const caseSpecs=arrayBetween(src[d+'cases.ts'],'export const caseSpecs:','export function getCase');
 const getCase=id=>{const c=caseSpecs.find(x=>x.id===id);if(!c)throw Error(id);return c};
 const contentVersion=lesson.match(/export const contentVersion='([^']+)'/)[1];
 let l=strip(cut(src[d+'learning.ts'],'const numeric=')).replace(/^interface ActivityStep .*$/gm,'');
 l=change(l,[
  ['(key:string,label:string,unit:string,expected:number|null,tolerance:number):AnswerField=>','(key,label,unit,expected,tolerance)=>'],
  ['(key:string,label:string,options:readonly string[],expected:string):AnswerField=>','(key,label,options,expected)=>'],
  ['(v:number|null)=>','(v)=>'],['(v:number|null)=>','(v)=>'],['(prefix:string,label:string)=>','(prefix,label)=>'],
  ...fn([['decimal','text:string',':number|null'],['fieldsComplete','fields:readonly AnswerField[],answers:Answers',''],['fieldsCorrect','fields:readonly AnswerField[],answers:Answers',''],['cycleFor','id:string',':Cycle'],['topologyFields','prefix:string,label:string,mode:Mode',':AnswerField[]'],['fixedDesign','mode:Mode,target:2|2.5',':Partial<Parameters>'],['designInput','mode:Mode,target:2.5,value:number',':Parameters'],['matchesCase','c:Capture,id:string',''],['checkGroup','group:readonly Capture[]|undefined,step:ActivityStep,design:boolean',''],['cycleOf','group:readonly Capture[]|undefined',':Cycle|null'],['activityFields','id:string,captures:Captures',':AnswerField[]'],['checked','complete:boolean,correct:boolean,help:Assistance',':Check'],['checkActivity','id:string,answers:Answers,captures:Captures,predictions:Answers,observation:string,help:Assistance',':Check'],['checkProblem','id:string,answers:Answers,captures:Captures,help:Assistance',':Check']]),
  ['timingFields(prefix:string,label:string,c:Cycle,includeExtrema=false,includeRatio=true,includeAngles=true):AnswerField[]','timingFields(prefix,label,c,includeExtrema=false,includeRatio=true,includeAngles=true)'],
  ['const activitySteps:Readonly<Record<string,readonly ActivityStep[]>>=','const activitySteps='],
  ['validGroup(group:readonly Capture[]|undefined):group is readonly Capture[]','validGroup(group)'],
  ["requiredCoordinates(c:Capture,policy:'reversals'|'quarters'):number[]","requiredCoordinates(c,policy)"],
  ['problemFields(id:string,captures:Captures={}):AnswerField[]','problemFields(id,captures={})']
 ]);
 l=nn(l);
 const learn=new Function('canonicalJson','getCase','solve','snapshot','query','designAccept','TAU','problems','activities',l+';return {checkProblem,checkActivity,problemFields,activityFields,activitySteps,requiredCoordinates,fixedDesign}')(canonicalJson,getCase,model.solve,model.snapshot,model.query,model.designAccept,model.TAU,problems,activities);
 let codec=strip(cut(src['src/shared/notebook-codec.ts'],'export const NOTEBOOK_CAP','export interface SpatialEvidenceDiagram'));
 codec=change(codec,[
  ['(value:string)=>new TextEncoder().encode(value).length','(value)=>encodeURIComponent(value).replace(/%[0-9A-F]{2}/g,"x").length'],
  ['(v:unknown):v is Record<string,unknown>','(v)'],['(v:unknown,keys:readonly string[]):v is Record<string,unknown>','(v,keys)'],
  ['bounded(v:unknown,depth=0,count={n:0}):void','bounded(v,depth=0,count={n:0})'],
  ...fn([['validateRecord','raw:unknown',':ReviewRecord'],['validateRecordSet','raw:unknown',':ReviewRecord[]'],['parseBackup','text:string',':ReviewRecord[]'],['backupParts','raw:readonly ReviewRecord[]',':string[]']]),
  [' as unknown as ReviewRecord',''],['new Set<string>()','new Set()'],['const raw:unknown=','const raw='],['(records:readonly ReviewRecord[])=>','(records)=>'],['parts:string[]=[]','parts=[]'],['chunk:string[]=[]','chunk=[]'],
  ['mergeRecords(existing:unknown,incoming:unknown):{records:ReviewRecord[];added:number}','mergeRecords(existing,incoming)'],['csv(rows:readonly (readonly (string|number)[])[]):string','csv(rows)']
 ]);
 const c=new Function('canonicalJson','immutableJson',codec+';return {csv,exact,plain,validateRecord,utf8Size,parseBackup,backupParts,mergeRecords}')(canonicalJson,immutableJson);
 let e=strip(cut(src[d+'evidence.ts'],'export const topicTitle'));
 e=change(e,[
  ...fn([['recordProvenance','appCommit:string,buildId:string',''],['revalidateCapture','raw:unknown',':Promise<Capture>'],['strings','raw:unknown',':Answers'],['assistance','raw:unknown',':Assistance'],['captureGroups','raw:unknown',':Promise<Captures>'],['sampleCsv','run:MechanismRun',':string'],['scientificExport','c:Capture,appCommit:string,buildId:string',''],['parseRunExport','text:string',':Promise<Capture>'],['attemptData','id:string,answers:Answers,captures:Captures,help:Assistance,appCommit:string,buildId:string',''],['observationData','id:string,answers:Answers,captures:Captures,predictions:Answers,observation:string,help:Assistance,appCommit:string,buildId:string',''],['poseRows','p:Pose',':[string,string][]'],['cycleRows','c:Capture',':[string,string][]'],['poseDiagram','c:Capture,label:string',':PlanarEvidenceDiagram|null'],['inspectNotebookRecord','raw:ReviewRecord',':Promise<NotebookPresentation>'],['freeObservationData','c:Capture,appCommit:string,buildId:string','']]),
  ['(a:unknown,b:unknown)=>','(a,b)=>'],['assert(ok:unknown,message:string):asserts ok','assert(ok,message)'],["near(a:unknown,b:unknown,path=''):boolean","near(a,b,path='')"],
  ['.filter((x):x is PlanarEvidenceDiagram=>x!==null)','.filter(x=>x!==null)'],
  [' as Answers',''],[' as Assistance',''],['const out:Record<string,Capture[]>={}','const out={}'],['const rows:(string|number)[][]=','const rows='],['const raw:unknown=','const raw='],['const rows:[string,string][]=[]','const rows=[]']
 ]).replace(/ as Mode/g,'').replace(/ as const/g,'').replace(/ as \[string,string\]/g,'');
 const ev=new Function('canonicalJson','immutableJson','csv','exact','plain','validateRecord','utf8Size','query','readSnapshot','buildRun','checkProblem','checkActivity','problemFields','activityFields','contentVersion','problems','activities','modeName',e+';return {attemptData,observationData,freeObservationData,inspectNotebookRecord,revalidateCapture,sampleCsv,scientificExport,parseRunExport,topicTitle}')(canonicalJson,immutableJson,c.csv,c.exact,c.plain,c.validateRecord,c.utf8Size,model.query,model.readSnapshot,buildRun,learn.checkProblem,learn.checkActivity,learn.problemFields,learn.activityFields,contentVersion,problems,activities,mode=>mode==='M05-CSL'?'Crank and slotted lever':'Whitworth');
 const result={method:'Explicit TS syntax erasure of fetched source; actual canonical JSON/immutable and notebook codec; canonical string identity shim and equivalent UTF-8 length substitute. No Web Crypto, full compiler, Vitest, browser or IndexedDB.',counts:{},failures:[],caseResults:[],learning:[]};let kind='science';
 function check(ok,label,actual,expected){result.counts[kind]=(result.counts[kind]??0)+1;if(!ok)result.failures.push({label,actual,expected})}
 const unwrap=x=>x&&typeof x==='object'&&'valueSI'in x?x.valueSI:x;
 const tol=fixture.scientificTolerances;
 function cmp(actual,expected,key,label){actual=unwrap(actual);if(Array.isArray(expected)){check(Array.isArray(actual)&&actual.length===expected.length,label,actual,expected);if(Array.isArray(actual))expected.forEach((x,i)=>cmp(actual[i],x,key,label+'['+i+']'));return}
  if(typeof expected!=='number'){check((actual??null)===expected,label,actual,expected);return}
  if(key==='normalizedClosure'){check(typeof actual==='number'&&actual>=0&&actual<=tol.normalizedClosure.atol,label,actual,tol.normalizedClosure.atol);return}
  const t=tol[/theta|Angle/.test(key)?'angle':/Velocity/.test(key)?'speed':/Time|period|elapsed/.test(key)?'time':/ratio|^k$/.test(key)?'ratio':'length'];
  const diff=key==='slotAngle'?Math.abs(Math.atan2(Math.sin(actual-expected),Math.cos(actual-expected))):Math.abs(actual-expected);
  check(typeof actual==='number'&&Number.isFinite(actual)&&diff<=t.atol+t.rtol*Math.abs(expected),label,actual,expected)
 }
 function independent(p,mode,t){
  const cy=mode==='M05-CSL'?p.d:-p.d,bx=p.r*Math.cos(t),by=cy+p.r*Math.sin(t);
  const bisect=(lo,hi,fn)=>{for(let i=0;i<80;i++){const mid=(lo+hi)/2;if(fn(mid)>0)hi=mid;else lo=mid}return (lo+hi)/2};
  const a=bisect(0,2*p.L/Math.hypot(bx,by),z=>(z*bx)**2+(z*by)**2-p.L**2)*(mode==='M05-CSL'?1:-1),px=a*bx,py=a*by,h=mode==='M05-CSL'?p.L:0;
  const dx=bisect(0,p.rodLength,z=>z*z+(h-py)**2-p.rodLength**2);return {B:[bx,by],P:[px,py],R:[px+dx,h]}
 }
 const runs=new Map();let gridQueries=0,oracleQueries=0,maxClosure=0,maxOracleError=0;
 for(const row of fixture.cases){
  const before=result.failures.length,mode=row.snapshot.modelId,run=await buildRun(row.snapshot);runs.set(row.id,run);
  check(canonicalJson(getCase(row.id).parameters)===canonicalJson(row.snapshot.parametersSI),row.id+' case input identity',getCase(row.id).parameters,row.snapshot.parametersSI);
  check(run.result.status==='valid',row.id+' status',run.result.status,'valid');if(run.result.status!=='valid')continue;
  const data=run.result.data;for(const [k,v] of Object.entries(row.expected))cmp(data[k],v,k,row.id+' '+k);
  for(const ref of row.queries){
   const t=ref.phase==='reversal-min'&&ref.theta!==model.TAU?data.thetaMin.valueSI:ref.phase==='reversal-max'?data.thetaMax.valueSI:ref.theta;
   const q=model.query(mode,run,t);check(q.status==='valid',row.id+' query',q.status,'valid');if(q.status!=='valid')continue;
   for(const [k,v] of Object.entries(ref))cmp(q.data[k],v,k,row.id+' '+k+' @'+ref.theta);
   const oracle=independent(row.snapshot.parametersSI,mode,ref.theta);oracleQueries++;
   for(const k of ['B','P','R'])for(let i=0;i<2;i++){maxOracleError=Math.max(maxOracleError,Math.abs(q.data[k][i]-oracle[k][i]));cmp(q.data[k][i],oracle[k][i],k,row.id+' oracle '+k+i)}
   check(q.data.slotAngle.valueSI>=-Math.PI&&q.data.slotAngle.valueSI<Math.PI,row.id+' canonical bearing',q.data.slotAngle.valueSI,'[-pi,pi)')
  }
  for(const n of [360,720,1440]){
   const g=model.grid(data.thetaMin?.valueSI??null,data.thetaMax?.valueSI??null,n);let lo=Infinity,hi=-Infinity,previous;
   check(g[0]===0&&g.at(-1)===model.TAU&&g.length>=n+1&&g.length<=n+3,row.id+' grid size',g.length,n+1);
   for(const ev of data.events)check(g.includes(ev.coordinateSI),row.id+' exact event inserted',ev.coordinateSI,true);
   for(const t of g){const q=model.query(mode,run,t);gridQueries++;check(q.status==='valid',row.id+' grid query',q.status,'valid');if(q.status!=='valid')continue;const x=q.data.ramX.valueSI;lo=Math.min(lo,x);hi=Math.max(hi,x);maxClosure=Math.max(maxClosure,q.data.normalizedClosure.valueSI);check(q.data.normalizedClosure.valueSI<=tol.normalizedClosure.atol,row.id+' closure',q.data.normalizedClosure.valueSI,tol.normalizedClosure.atol);
    if(previous){const phase=model.phaseAt(data,(t+previous.t)/2);check(t>previous.t&&(phase==='cutting'?x-previous.x<=1e-10:phase==='returning'?previous.x-x<=1e-10:Math.abs(x-previous.x)<=1e-10),row.id+' monotonic grid',x-previous.x,phase)}previous={t,x}
   }cmp(hi-lo,data.stroke.valueSI,'stroke',row.id+' refined stroke '+n)
  }
  const a=model.query(mode,run,0).data,b=model.query(mode,run,model.TAU).data;check(Math.abs(a.ramX.valueSI-b.ramX.valueSI)<=tol.seam.atol,row.id+' seam',b.ramX.valueSI-a.ramX.valueSI,0);cmp(b.elapsed,data.period.valueSI,'period',row.id+' seam time');
  for(const ev of data.events){check(model.query(mode,run,ev.coordinateSI).data.phase===ev.kind,row.id+' exact phase',ev.coordinateSI,ev.kind);for(const t of [ev.coordinateSI-1e-13,ev.coordinateSI+1e-13])if(t>=0&&t<=model.TAU)check(!model.query(mode,run,t).data.phase.startsWith('reversal'),row.id+' adjacent phase',t,'not reversal')}
  result.caseResults.push({id:row.id,stroke:data.stroke.valueSI,ratio:data.ratio.valueSI,failures:result.failures.length-before})
 }
 kind='admission';
 for(const row of [...fixture.admissionCases,...fixture.reachBoundaryCases]){const actual=model.solve(row.snapshot.modelId,row.snapshot).status;check(actual===row.expectedStatus,row.id,actual,row.expectedStatus)}
 for(const row of fixture.nonFiniteAndSchemaCases.scalarRecords){const p=JSON.parse(row.inputRepresentation);if(row.id==='NaN')p.r=NaN;if(row.id==='Infinity')p.omega=Infinity;const actual=model.solve('M05-CSL',{...fixture.nonFiniteAndSchemaCases.baseSnapshot,parametersSI:p}).status;check(actual===row.expected,row.id,actual,row.expected)}
 for(const row of fixture.nonFiniteAndSchemaCases.metadataRecords){const actual=model.solve('M05-CSL',{...row.input,parametersSI:fixture.nonFiniteAndSchemaCases.baseSnapshot.parametersSI}).status;check(actual===row.expected,row.id,actual,row.expected)}
 for(const row of fixture.queryRangeCases.records){const t=row.inputType==='number'?Number(row.inputRepresentation):row.inputType==='string'?row.inputRepresentation:null,actual=model.query('M05-CSL',runs.get('F-C1'),t).status;check(actual===row.expected,'query '+row.inputRepresentation,actual,row.expected)}
 kind='properties';
 for(const row of fixture.designAcceptance){const r=runs.get(row.id);cmp(r.result.data.ratio,row.actualQ,'ratio',row.id);check(model.designAccept(r,r.input.modelId,{},row.target,row.tolerance)===row.accepted,row.id,'design decision',row.accepted)}
 const b=runs.get('F-C1'),fast=runs.get('F-C1N'),larger=runs.get('F-C1R');
 for(const t of [0,.3,1,2,4,model.TAU])cmp(model.query('M05-CSL',fast,t).data.R,model.query('M05-CSL',b,t).data.R,'R','F-P1 speed');
 cmp(fast.result.data.cutTime,b.result.data.cutTime.valueSI/2,'cutTime','F-P1 time');cmp(larger.result.data.stroke,.2,'stroke','F-P1 radius');
 for(const [a,b] of [['F-C1','F-Cscale'],['F-W1','F-Wscale']])for(const t of [0,.5,2,4,model.TAU]){const ra=runs.get(a),rb=runs.get(b);for(const k of ['O','C','B','P','R'])cmp(model.query(rb.input.modelId,rb,t).data[k],model.query(ra.input.modelId,ra,t).data[k].map(x=>1.5*x),k,'F-P2 scale')}
 for(const [a,b] of [['F-C4','F-C4typed'],['F-W4','F-W4typed']]){const ra=runs.get(a),rb=runs.get(b);check(canonicalJson(ra.input)!==canonicalJson(rb.input),'F-P4 distinct',a,b);check(Math.abs(rb.result.data.ratio.valueSI-1.8)<=.01,'F-P4 typed',rb.result.data.ratio.valueSI,1.8)}
 const v=fixture.timingCase.inputs,tc=v.cutAngle/v.omega,tr=v.returnAngle/v.omega;for(const [k,x] of Object.entries({period:tc+tr,ratio:tc/tr,cutTime:tc,returnTime:tr,meanCutVelocity:-v.stroke/tc,meanReturnVelocity:v.stroke/tr}))cmp(x,fixture.timingCase.expected[k],k,'F-T1');
 kind='learning/evidence';
 const noHelp={hints:0,revealed:false,fixedCaseExposed:false},commit='a'.repeat(40),build='b'.repeat(64);
 const answer=fields=>Object.fromEntries(fields.map(f=>[f.key,String(f.expected)]));
 const capture=(id,t=0)=>{const run=runs.get(id),q=model.query(run.input.modelId,run,t);return {run,pose:q.data,cursorSI:t}};
 const record=(kind,data)=>({id:'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',created:'2026-12-05T00:00:00.000Z',topic:ev.topicTitle,kind,note:'Test observation',data});
 async function rejects(fn,label){let rejected=false;try{await fn()}catch{rejected=true}check(rejected,label,rejected,true)}
 for(const p of problems.filter(x=>x.kind!=='worked')){
  const before=result.failures.length,caps=p.id==='M05-P009'?{csl:[capture('F-C5typed')],wh:[capture('F-W5typed')]}:{},fields=learn.problemFields(p.id,caps),yes=answer(fields);
  for(const help of [noHelp,{...noHelp,hints:1},{...noHelp,revealed:true},{...noHelp,fixedCaseExposed:true}]){
   const g=learn.checkProblem(p.id,yes,caps,help);check(g.complete&&g.correct&&!g.independent,p.id+' formative',g,'correct, not independent');
   if(p.kind==='assessment'){const data=ev.attemptData(p.id,yes,caps,help,commit,build),rec=record('attempt',data),restored=c.parseBackup(c.backupParts([rec])[0])[0],presentation=await ev.inspectNotebookRecord(restored);
    check(!('correctQuestion'in presentation),p.id+' no credit',presentation.correctQuestion,undefined);
    await rejects(()=>ev.inspectNotebookRecord(record('attempt',{...data,independent:true})),p.id+' tampered independent');
    await rejects(()=>ev.inspectNotebookRecord(record('attempt',{...data,correct:false})),p.id+' tampered correctness');
    check(c.mergeRecords([rec],[rec]).added===0,p.id+' duplicate backup',0,0);
    await rejects(()=>c.mergeRecords([rec],[record('attempt',{...data,correct:false})]),p.id+' conflicting merge')
   }
  }
  check(!learn.checkProblem(p.id,{},caps,noHelp).complete,p.id+' missing response',false,false);check(!learn.checkProblem(p.id,{...yes,[fields[0].key]:'invalid'},caps,noHelp).correct,p.id+' wrong response',false,false);
  if(p.id==='M05-P009'){for(const id of ['F-P009outsideC','F-P009outsideW']){const key=id.endsWith('C')?'csl':'wh';check(!learn.checkProblem(p.id,yes,{...caps,[key]:[capture(id)]},noHelp).correct,p.id+' outside '+id,false,false)}
   const a=caps.csl[0];check(!learn.checkProblem(p.id,yes,{...caps,csl:[{...a,pose:{...a.pose,ramX:{...a.pose.ramX,valueSI:9}}}]},noHelp).correct,p.id+' fabricated pose',false,false)
  }
  result.learning.push({id:p.id,fields:fields.map(f=>f.key),failures:result.failures.length-before})
 }
 for(const a of activities){const before=result.failures.length,caps={},predictions={};for(const step of learn.activitySteps[a.id]){const id=step.required??(step.mode==='M05-CSL'?'F-C2':'F-W2'),initial=capture(id);caps[step.key]=learn.requiredCoordinates(initial,step.capture).map(t=>capture(id,t));predictions[step.key]='My prediction'}
  const fields=learn.activityFields(a.id,caps),yes=answer(fields),note='Compared travel and time.',grade=learn.checkActivity(a.id,yes,caps,predictions,note,noHelp);
  check(grade.complete&&grade.correct&&!grade.independent,a.id+' formative',grade,'correct');
  check(!learn.checkActivity(a.id,yes,{},predictions,note,noHelp).complete,a.id+' missing captures',false,false);
  check(!learn.checkActivity(a.id,yes,caps,{},note,noHelp).complete,a.id+' missing prediction',false,false);
  const data=ev.observationData(a.id,yes,caps,predictions,note,noHelp,commit,build),rec=record('observation',data),p=await ev.inspectNotebookRecord(c.parseBackup(c.backupParts([rec])[0])[0]);
  check(!('correctQuestion'in p),a.id+' no credit',p.correctQuestion,undefined);await rejects(()=>ev.inspectNotebookRecord(record('observation',{...data,independent:true})),a.id+' tampered independent');
  result.learning.push({id:a.id,fields:fields.map(f=>f.key),failures:result.failures.length-before})
 }
 const cap=capture('F-W1',model.TAU),raw=ev.scientificExport(cap,commit,build),restored=await ev.parseRunExport(JSON.stringify(raw));
 check(restored.cursorSI===model.TAU,'run seam restore',restored.cursorSI,model.TAU);
 await rejects(()=>ev.revalidateCapture({...cap,pose:{...cap.pose,ramX:{...cap.pose.ramX,valueSI:9}}}),'corrupt pose');
 await rejects(()=>ev.revalidateCapture({...cap,run:{...cap.run,runId:'forged'}}),'corrupt identity');
 await rejects(()=>ev.parseRunExport(JSON.stringify({...raw,contentVersion:'invalid'})),'invalid content version');
 const csv=ev.sampleCsv(cap.run).trim().split('\r\n');check(Number(csv[1].split(',')[0])===0&&Number(csv.at(-1).split(',')[0])===model.TAU,'CSV seam',csv.length,'exact endpoints');

 // Independent assessment keys from the pinned fixture fields, not from the grading implementation.
 kind='key audit';
 const rowsById=new Map(fixture.cases.map(x=>[x.id,x]));
 function fieldCheck(fields,key,expected,tolerance){const f=fields.find(x=>x.key===key);check(!!f&&typeof f.expected===typeof expected&&(typeof expected==='number'?Math.abs(f.expected-expected)<=tolerance:f.expected===expected),'field '+key,f?.expected,expected)}
 function timingKeys(fields,prefix,id,extrema=false,ratio=true,angles=true){
  const e=rowsById.get(id).expected;
  fieldCheck(fields,prefix+'stroke',1000*e.stroke,1e-7);
  fieldCheck(fields,prefix+'cutTime',e.cutTime,1e-10);fieldCheck(fields,prefix+'returnTime',e.returnTime,1e-10);
  if(extrema){fieldCheck(fields,prefix+'min',1000*e.ramMin,1e-7);fieldCheck(fields,prefix+'max',1000*e.ramMax,1e-7)}
  if(ratio)fieldCheck(fields,prefix+'ratio',e.ratio,1e-9);
  if(angles){fieldCheck(fields,prefix+'cutAngle',e.cutAngle*180/Math.PI,1e-7);fieldCheck(fields,prefix+'returnAngle',e.returnAngle*180/Math.PI,1e-7)}
 }
 timingKeys(learn.problemFields('M05-P002'),'','F-C3');
 timingKeys(learn.problemFields('M05-P004'),'','F-W3',true,false);
 const p6=learn.problemFields('M05-P006');fieldCheck(p6,'r',1000*rowsById.get('F-C4').snapshot.parametersSI.r,1e-7);fieldCheck(p6,'d',1000*rowsById.get('F-W4').snapshot.parametersSI.d,1e-7);timingKeys(p6,'c-','F-C4',false,false,false);timingKeys(p6,'w-','F-W4',false,false,false);
 const p7=learn.problemFields('M05-P007');for(const prefix of ['first-','second-']){
  for(const [key,v] of Object.entries({centre:'C',pivot:'O',block:'B',pin:'P',ram:'R',crank:'CB',slot:'Strip through O, B and P',rod:'PR',reason:'B slides; OP stays fixed'}))fieldCheck(p7,prefix+key,v,0);
  fieldCheck(p7,prefix+'inside',prefix==='first-'?'Outside driver circle':'Inside driver circle',0);fieldCheck(p7,prefix+'motion',prefix==='first-'?'Rocks between limits':'Turns continuously',0);fieldCheck(p7,prefix+'event',prefix==='first-'?'OB tangent to driver circle':'OP horizontal',0)
 }
 const p8=learn.problemFields('M05-P008');for(const [key,v] of Object.entries({sum:360,q:11/7,tc:11/12,tr:7/12,vc:-3/25,vr:33/175}))fieldCheck(p8,key,v,1e-10);timingKeys(p8,'c-','F-A008C');timingKeys(p8,'w-','F-A008W');
 const p9=learn.problemFields('M05-P009',{csl:[capture('F-C5typed')],wh:[capture('F-W5typed')]});fieldCheck(p9,'c-stroke',rowsById.get('F-C5typed').expected.stroke*1000,1e-7);fieldCheck(p9,'w-stroke',rowsById.get('F-W5typed').expected.stroke*1000,1e-7);
 const a2=learn.activityFields('M05-A002',{});for(const step of learn.activitySteps['M05-A002']){
  const prefix=step.key+'-',e=rowsById.get(step.required).expected,omega=rowsById.get(step.required).snapshot.parametersSI.omega;timingKeys(a2,prefix,step.required,true);for(const [key,v] of Object.entries({thetaMin:e.thetaMin*180/Math.PI,thetaMax:e.thetaMax*180/Math.PI,tMin:e.thetaMin/omega,tMax:e.thetaMax/omega,period:e.period,cutSpeed:Math.abs(e.meanCutVelocity),returnSpeed:Math.abs(e.meanReturnVelocity)}))fieldCheck(a2,prefix+key,v,1e-7)
 }
 const a3=learn.activityFields('M05-A003',{csl:[capture('F-C2')],wh:[capture('F-W2')]});for(const [prefix,id,key] of [['csl-','F-C2','r'],['wh-','F-W2','d']]){const r=rowsById.get(id);fieldCheck(a3,prefix+'dimension',r.snapshot.parametersSI[key]*1000,1e-7);timingKeys(a3,prefix,id,false,true,false)}
 // Exercise actual session and latest-admission class with only identity and AbortController substitutes.
 kind='session';
 let admission=strip(cut(src['src/shared/run-admission.ts'],'export class LatestRunAdmission')).replaceAll('private ','');
 admission=change(admission,[['class LatestRunAdmission<P,O>','class LatestRunAdmission'],['active:AbortController|null=','active='],['cancel():void','cancel()'],['request(snapshot:Snapshot<P>,build:RunBuilder<P,O>):Promise<Admission<P,O>>','request(snapshot,build)']]);
 const AbortShim=class{constructor(){this.signal={aborted:false}}abort(){this.signal.aborted=true}};
 const snapshotIdentity=async input=>canonicalJson(input);
 const LatestRunAdmission=new Function('canonicalJson','immutableJson','snapshotIdentity','AbortController',admission+';return LatestRunAdmission')(canonicalJson,immutableJson,snapshotIdentity,AbortShim);
 let session=strip(cut(src[d+'run.ts'],'export const defaults=')).replace(/^type Saved=.*$/gm,'').replace(/^type SessionState=.*$/gm,'').replaceAll('private ','');
 session=change(session,[['(mode:Mode):Parameters=>','(mode)=>'],['modeOf(s:Snapshot<Parameters>):Mode','modeOf(s)'],['buildRun(input:Snapshot<Parameters>):Promise<MechanismRun>','buildRun(input)'],['state:SessionState;','state;'],['history:Saved[]=[]','history=[]'],['lastAdmitted:Saved|null=null','lastAdmitted=null'],['new Set<()=>void>()','new Set()'],['new LatestRunAdmission<Parameters,Cycle>()','new LatestRunAdmission()'],["constructor(initial:Mode='M05-CSL')","constructor(initial='M05-CSL')"],['subscribe=(listener:()=>void)=>','subscribe=(listener)=>'],['publish(patch:Partial<SessionState>)','publish(patch)'],['let input:Snapshot<Parameters>;','let input;'],['invalidate(message:string)','invalidate(message)'],['commit(mode:Mode,parameters:Parameters,cursor=this.state.cursor,remember=true)','commit(mode,parameters,cursor=this.state.cursor,remember=true)'],['switchMode(mode:Mode)','switchMode(mode)'],['setRate(rate:number)','setRate(rate)'],['seek(cursor:number)','seek(cursor)'],['step(direction:-1|1)','step(direction)'],['tick(seconds:number)','tick(seconds)']]);
 const createRun=async(raw,validate,solve)=>{const input=immutableJson(validate(immutableJson(raw))),runId=await snapshotIdentity(input),result=immutableJson(solve(input));return Object.freeze({runId,input,result})};
 const {QuickReturnSession,defaults}=new Function('createRun','canonicalJson','immutableJson','LatestRunAdmission','readSnapshot','solve','query','snapshot','TAU','STEP',session+';return {QuickReturnSession,defaults}')(createRun,canonicalJson,immutableJson,LatestRunAdmission,model.readSnapshot,model.solve,model.query,model.snapshot,model.TAU,model.STEP);
 const s=new QuickReturnSession();await s.start();const first=s.capture();
 s.seek(model.TAU);check(s.capture().run.runId===first.run.runId&&s.capture().cursorSI===model.TAU,'cursor identity',s.capture().cursorSI,model.TAU);
 s.togglePlay();await rejects(()=>s.capture(),'playing capture rejected');s.pause();
 const p=s.commit('M05-WH',defaults('M05-WH')),bad=s.commit('M05-CSL',{...defaults('M05-CSL'),r:.3});await Promise.all([p,bad]);check(s.getSnapshot().status==='invalid','obsolete valid request cannot replace latest invalid',s.getSnapshot().status,'invalid');await rejects(()=>s.capture(),'invalid capture');
 await s.commit('M05-WH',defaults('M05-WH'),model.TAU);const good=s.capture();s.togglePlay();s.tick(Number.MAX_VALUE);s.pause();check(Number.isFinite(s.capture().cursorSI)&&s.capture().run.runId===good.run.runId,'large finite elapsed safe',s.capture().cursorSI,'finite');
 s.invalidate('Editing');await rejects(()=>s.capture(),'edit invalidation');s.stop();await rejects(()=>s.capture(),'stopped capture');
 return {...result,validCases:fixture.cases.length,referenceQueries:oracleQueries,gridQueries,maxClosure,maxOracleError}

}
const d="topics/M05-quick-return-mechanisms/";
const paths=["topics/M05-quick-return-mechanisms/model.ts","topics/M05-quick-return-mechanisms/learning.ts","topics/M05-quick-return-mechanisms/evidence.ts","topics/M05-quick-return-mechanisms/lesson.ts","topics/M05-quick-return-mechanisms/cases.ts","topics/M05-quick-return-mechanisms/draft/fixtures.json","src/shared/scientific-run.ts","src/shared/notebook-codec.ts","topics/M05-quick-return-mechanisms/run.ts","src/shared/run-admission.ts"];
const src=Object.fromEntries(paths.map(p=>[p,readFileSync(p,'utf8')]));
const result=await execute(src,d);console.log(JSON.stringify(result,null,2));if(result.failures.length)process.exitCode=1;
