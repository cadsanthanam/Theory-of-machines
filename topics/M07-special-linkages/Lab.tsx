import {useEffect,useLayoutEffect,useMemo,useState,useSyncExternalStore} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import type {SectionId} from '../../src/shared/catalogue';
import {Button} from '../../src/shared/ui/Button';
import {Workspace,Metrics,Metric} from '../../src/shared/ui/Workspace';
import {Playback} from '../../src/shared/ui/Playback';
import {addRecord,downloadText,listRecords} from '../../src/shared/review-notebook';
import {canonicalJson} from '../../src/shared/scientific-run';
import {activities,content,figures,problems} from './lesson';
import type {Block,Problem} from './lesson-types';
import {DEG,modeOf,query,sampleRun,snapshot} from './model';
import type {Mode,Parameters,Pose,SpecialRun} from './model';
import {admitted,buildRun,defaults,SpecialSession} from './session';
import type {Case} from './session';
import {LatestRunAdmission} from '../../src/shared/run-admission';
import type {Domain} from './model';
import {CONTENT_VERSION,grade,targetMatches} from './learning';
import type {Check} from './learning';
import {LEARNING_ATTEMPT_NOT_SAVED,LEARNING_STORAGE_BLOCKED,topicLearningKey,useLearningGuard,usePersistedAssistance} from '../../src/shared/use-learning-history';
import {recordExposure} from '../../src/shared/learning-history-store';
import {attemptData,observationData,runCSV,restoreActivity,comparisonData} from './evidence';
import {Mechanism,Plot,SampleTable,format} from './Figures';
import './lesson.css';
const names:Record<Mode,string>={W:'Watt linkage',P:'Peaucellier–Lipkin linkage',T:'Knee toggle',S:'Ideal Ackermann steering'};
const modes:Mode[]=['W','P','T','S'];
function Reading({id,role='learner'}:{id:string;role?:'learner'|'reveal-only'}){
 const block=content.find(b=>b.id===id&&b.role===role);if(!block)return null;
 return <div className="m07-reading">{block.blocks.map((b,i)=><ReadBlock key={i} block={b}/>)}</div>;
}
function ReadBlock({block:b}:{block:Block}){
 switch(b.kind){
  case 'heading':return b.level===2?<h2>{b.text}</h2>:b.level===3?<h3>{b.text}</h3>:<h4>{b.text}</h4>;
  case 'paragraph':return <p>{b.text}</p>;
  case 'equation':return <p className="m07-equation">{b.text}</p>;
  case 'list':return b.ordered?<ol>{b.items.map((x,i)=><li key={i}>{x}</li>)}</ol>:<ul>{b.items.map((x,i)=><li key={i}>{x}</li>)}</ul>;
  case 'table':return <div className="m07-scroll" tabIndex={0} aria-label="Table"><table><thead><tr>{b.headers.map((x,i)=><th key={i} scope="col">{x}</th>)}</tr></thead><tbody>{b.rows.map((r,i)=><tr key={i}>{r.map((x,j)=><td key={j}>{x}</td>)}</tr>)}</tbody></table></div>;
  case 'figure':return <figure className="m07-static"><img src={figures[b.file]} alt={b.alt} loading="lazy"/><figcaption>{b.alt}</figcaption></figure>;
 }
}
type ProblemDraft={values:string[];hint:number;revealed:boolean};
const m07Key=(id:string,variant='primary')=>topicLearningKey('M07',CONTENT_VERSION,id,variant);
function ProblemCard({problem,onCase,onAssistance,assisted,draft,onDraft}:{problem:Problem;onCase:(c:Case)=>void;onAssistance:()=>void;assisted:boolean;draft:ProblemDraft;onDraft:(d:ProblemDraft)=>void}){
 const {values,hint,revealed}=draft;
 const [run,setRun]=useState<SpecialRun|null>(null),[feedback,setFeedback]=useState<Check|null>(null),[saveMessage,setSaveMessage]=useState(''),[pending,setPending]=useState(true);
 const guard=useLearningGuard('M07:problem:'+problem.id);
 const key=m07Key(problem.id,problem.variant);
 useEffect(()=>{const a=new LatestRunAdmission<Parameters,Domain>();setPending(true);void a.request(snapshot(problem.case.parameters),buildRun).then(r=>{if(r.kind==='admitted'){setRun(r.run);setPending(false);}else if(r.kind==='failed'){setPending(false);setSaveMessage(r.message);}});return ()=>a.cancel();},[problem]);
 const hints=content.find(b=>b.id===problem.hintsBlock&&b.role==='reveal-only')?.blocks.flatMap(b=>b.kind==='list'?b.items:[])??[];
 const update=(i:number,value:string)=>{onDraft({...draft,values:values.map((v,j)=>j===i?value:v)});setFeedback(null);};
 const check=async()=>{
  if(guard.busy||pending)return;
  await guard.run(async isCurrent=>{
   const checked=grade(problem,values,run,problem.case.q);
   if(!isCurrent())return;
   setFeedback(checked);
   if((checked.kind==='correct'||checked.kind==='incorrect')&&run){
    const savedHist=await guard.attempt(key,checked.kind==='correct');
    if(!isCurrent())return;
    try{
     const capture={run,cursorSI:problem.case.q,query:query(run,problem.case.q)};
     await addRecord({topic:'Special linkages',kind:'attempt',note:checked.kind==='correct'?'Correct formative response':'Formative response needs another try',data:attemptData(problem.id,values,capture,__TOMM_BUILD_INFO__.commit,__TOMM_BUILD_INFO__.buildId,true)});
     if(isCurrent())setSaveMessage(savedHist?'Formative response saved.':'Formative response saved in notebook. '+LEARNING_ATTEMPT_NOT_SAVED);
    }catch{
     if(isCurrent())setSaveMessage('The response is shown here, but could not be saved.'+(savedHist?'':' '+LEARNING_ATTEMPT_NOT_SAVED));
    }
   }
  });
 };
 const blocked=pending||!run||!admitted(run.result);
 return <article className="panel m07-problem"><Reading id={problem.questionBlock}/>{pending?<p role="status">Preparing the exact case…</p>:blocked&&<p role="status">Live geometry and numerical checking for this case are not available. You can still study the worked method.</p>}
 {problem.kind!=='worked'&&<><p className="muted">Practice feedback only. No independent mastery credit is recorded in this candidate.</p><div className="m07-answer-fields">{problem.fields.map((field,i)=><label key={field.key}>{field.label} ({field.unit})<input type="number" step="any" disabled={guard.busy} value={values[i]} onChange={e=>update(i,e.target.value)}/></label>)}{problem.choices.map((choice,i)=><label key={choice.key}>{choice.label}<select aria-label={choice.label} disabled={guard.busy} value={values[problem.fields.length+i]} onChange={e=>update(problem.fields.length+i,e.target.value)}><option value="">Choose</option>{choice.options.map(x=><option key={x}>{x}</option>)}</select></label>)}</div><Button tone="primary" disabled={blocked||pending||guard.busy} onClick={()=>void check()}>Check response</Button><p role="status">{feedback?.message} {saveMessage}</p></>}
 <div className="actions"><Button disabled={guard.busy||hint>=hints.length} onClick={()=>void guard.expose(key,'hint',()=>{onAssistance();onDraft({...draft,hint:hint+1});})}>Show next hint</Button><Button onClick={()=>void guard.expose(key,'solution',()=>{onAssistance();onDraft({...draft,revealed:true});})} disabled={guard.busy||revealed}>Reveal solution</Button><Button disabled={blocked||guard.busy} onClick={()=>void guard.expose(key,'case',()=>{onAssistance();onCase(problem.case);})}>Open this case in Experiment</Button></div>
 {guard.error&&<p role="alert">{guard.error}</p>}
 {hint>0&&<ol>{hints.slice(0,hint).map((x,i)=><li key={i}>{x}</li>)}</ol>}{revealed&&<Reading id={problem.solutionBlock} role="reveal-only"/>}{assisted&&<p className="muted">This case has been opened with assistance.</p>}</article>;
}
function ParameterEditor({parameters,onCommit,onEdit}:{parameters:Parameters;onCommit:(p:Parameters)=>void;onEdit:()=>void}){
 const [values,setValues]=useState<Record<string,string>>(()=>Object.fromEntries(Object.entries(parameters).map(([k,v])=>[k,String(typeof v==='number'?(k==='halfWindowRad'?v/DEG:k==='trackSI'||k==='wheelbaseSI'?v:v*1000):v)])));
 const mode=modeOf(parameters),edit=(k:string,v:string)=>{onEdit();setValues(old=>({...old,[k]:v}));};
 const num=(key:string)=>values[key]?.trim()?Number(values[key]):NaN;
 const field=(key:string,label:string,min:number,max:number,step:number)=><label key={key}>{label}<input type="range" aria-label={label+' slider'} min={min} max={max} step={step} value={Number.isFinite(num(key))?num(key):min} onChange={e=>edit(key,e.target.value)}/><input type="number" aria-label={label} min={min} max={max} step={step} value={values[key]??''} onChange={e=>edit(key,e.target.value)}/></label>;
 return <form className="m07-parameters" onSubmit={e=>{e.preventDefault();const p:Parameters=mode==='W'?{rockerSI:num('rockerSI')/1000,shape:values.shape as 'W1'|'W2',halfWindowRad:num('halfWindowRad')*DEG}:mode==='P'?{crankSI:num('crankSI')/1000}:mode==='T'?{linkSI:num('linkSI')/1000}:{trackSI:num('trackSI'),wheelbaseSI:num('wheelbaseSI'),turnSide:values.turnSide as 'left'|'right'};onCommit(p);}}>
 {mode==='W'&&<>{field('rockerSI','Rocker length (mm)',80,120,5)}<label>Shape<select aria-label="Shape" value={values.shape} onChange={e=>edit('shape',e.target.value)}><option>W1</option><option>W2</option></select></label><label>Half-window (degrees)<select aria-label="Half-window (degrees)" value={values.halfWindowRad} onChange={e=>edit('halfWindowRad',e.target.value)}>{[5,10,15,20].map(x=><option key={x}>{x}</option>)}</select></label></>}
 {mode==='P'&&<>{field('crankSI','Crank radius (mm)',60,130,1)}<p>Fixed links: 150 mm and 90 mm.</p></>}{mode==='T'&&field('linkSI','Equal link length (mm)',50,150,5)}
 {mode==='S'&&<>{field('trackSI','Track width (m)',.8,2,.1)}{field('wheelbaseSI','Wheelbase (m)',2,4,.1)}<label>Turn side<select aria-label="Turn side" value={values.turnSide} onChange={e=>edit('turnSide',e.target.value)}><option value="left">Left</option><option value="right">Right</option></select></label></>}
 <Button tone="primary" type="submit">Apply settings</Button></form>;
}
function QuantityTable({pose}:{pose:Pose}){return <div className="m07-scroll" tabIndex={0} aria-label="Current geometry and results"><table><thead><tr><th>Quantity</th><th>Value (SI)</th><th>Unit / applicability</th></tr></thead><tbody>{Object.entries(pose.quantities).map(([key,n])=><tr key={key}><th scope="row">{key}</th><td>{n.valueSI===null?'Not defined':n.valueSI.toPrecision(8)}</td><td>{n.status==='valid'?n.unitSI:n.reason}</td></tr>)}{Object.entries(pose.anchors).map(([key,p])=><tr key={key}><th scope="row">{key}</th><td>{p.map(x=>x.toPrecision(8)).join(', ')}</td><td>m</td></tr>)}{pose.radii.map((n,i)=><tr key={'r'+i}><th scope="row">{['Inner rear radius','Outer rear radius','Inner front radius','Outer front radius'][i]}</th><td>{n.valueSI===null?'Not defined':n.valueSI.toPrecision(8)}</td><td>{n.status==='valid'?'m':n.reason}</td></tr>)}{pose.intercepts.map((n,i)=><tr key={'i'+i}><th scope="row">{i===0?'Left equal-angle intercept':'Right equal-angle intercept'}</th><td>{n.valueSI===null?'Not defined':n.valueSI.toPrecision(8)}</td><td>{n.status==='valid'?'m':n.reason}</td></tr>)}</tbody></table></div>;}
function Experiment({session,guided,setGuided,activityIndex,setActivityIndex}:{session:SpecialSession;guided:boolean;setGuided:(b:boolean)=>void;activityIndex:number;setActivityIndex:(i:number)=>void}){
 const state=useSyncExternalStore(session.subscribe,session.getSnapshot,session.getSnapshot),mode=modeOf(state.current.parameters),activity=activities[activityIndex]!,[investigationId,setInvestigationId]=useState<string>(()=>crypto.randomUUID()),[prediction,setPrediction]=useState(''),[predicted,setPredicted]=useState(false),[observation,setObservation]=useState(''),[captured,setCaptured]=useState(0),[message,setMessage]=useState(''),[comparison,setComparison]=useState(false),[cursorDraft,setCursorDraft]=useState<string|null>(null),[editKey,setEditKey]=useState(0);
 const [saved,setSaved]=useState<Awaited<ReturnType<typeof restoreActivity>>|null>(null),[activeSaved,setActiveSaved]=useState<Awaited<ReturnType<typeof restoreActivity>>|null>(null),[wattComparison,setWattComparison]=useState<Awaited<ReturnType<typeof restoreActivity>>|null>(null),[comparisonExplanation,setComparisonExplanation]=useState('');
 useEffect(()=>{
  let active=true,generation=0;
  const refresh=()=>{const request=++generation;void listRecords().then(async records=>{
   const [restored,current,watt]=await Promise.all([restoreActivity(records,activity.id),restoreActivity(records,activity.id,investigationId),restoreActivity(records,'M07-A001')]);
   if(active&&request===generation){
    setSaved(restored);setActiveSaved(current);setWattComparison(watt);
    setCaptured(i=>Math.min(i,current.count));
   }
  }).catch(()=>{if(active&&request===generation){setActiveSaved(null);setWattComparison(null);setMessage('Notebook unavailable. Saved progress could not be restored.');}});};
  refresh();window.addEventListener('tomm-notebook-changed',refresh);
  return()=>{active=false;window.removeEventListener('tomm-notebook-changed',refresh);};
 },[activity.id,investigationId]);
 const visible=!guided||predicted,run=visible&&cursorDraft===null?state.run:null,result=run?state.result:null,pose=result&&(result.status==='valid'||result.status==='event-limited')?result.data:null,domain=visible&&state.run&&(state.run.result.status==='valid'||state.run.result.status==='event-limited')?state.run.result.data:null;
 const samples=useMemo(()=>run?sampleRun(run):[],[run]),target=activity.targets[captured];
 const resetDrafts=()=>{setCursorDraft(null);setComparison(false);setEditKey(x=>x+1);};
 const guard=useLearningGuard('M07:activity:'+activity.id+':'+investigationId);
 const key=m07Key(activity.id);
 const chooseActivity=(i:number)=>{if(guard.busy)return;if(observation.trim()&&!window.confirm('Discard the unsaved observation?'))return;session.pause();setSaved(null);setActiveSaved(null);setComparisonExplanation('');setInvestigationId(crypto.randomUUID());setActivityIndex(i);setPrediction('');setPredicted(false);setObservation('');setCaptured(0);setMessage('');resetDrafts();void session.open(activities[i]!.targets[0]!.case);};
 const changeMode=(m:Mode)=>{if(guard.busy)return;if(observation.trim()&&!window.confirm('Discard the unsaved observation?'))return;resetDrafts();void session.open(defaults[m]);};
 const save=async()=>{
  if(guard.busy||!target||!predicted||!observation.trim()||cursorDraft!==null)return;
  const res=await guard.run(async isCurrent=>{
   const capture=session.capture(target.diagnosticOnly);
   if(!targetMatches(target,capture,comparison))throw Error('Set the requested case and pause at the exact angle first.');
   const completesActivity=captured+1>=activity.targets.length;
   if(completesActivity)await recordExposure(key,'solution').catch(()=>{throw Error(LEARNING_STORAGE_BLOCKED);});
   if(!isCurrent())return;
   const data=observationData(activity.id,captured,prediction,capture,comparison,__TOMM_BUILD_INFO__.commit,__TOMM_BUILD_INFO__.buildId,investigationId);
   await addRecord({topic:'Special linkages',kind:'observation',note:observation.trim(),data});
   let histNote='';
   if(completesActivity){const ok=await guard.attempt(key,true);if(!ok)histNote=' '+LEARNING_ATTEMPT_NOT_SAVED;}
   if(!isCurrent())return;
   setCaptured(i=>i+1);setObservation('');setMessage('Observation saved.'+histNote);
  });
  if(res.current&&res.error)setMessage(res.error instanceof Error?res.error.message:'The observation could not be saved.');
 };
 const saveComparison=async()=>{
  if(guard.busy||!comparisonExplanation.trim()||cursorDraft!==null||!activeSaved||activeSaved.investigationId!==investigationId)return;
  const windows=activity.id==='M07-A001',first=windows?activeSaved.records[0]:wattComparison?.records[0],second=windows?activeSaved.records[3]:activeSaved.records[1];
  if(!first||!second||(windows?activeSaved.count!==4:wattComparison?.count!==4||activeSaved.count<2))return;
  const res=await guard.run(async isCurrent=>{
   const data=await comparisonData(windows?'watt-window':'watt-peaucellier',first,second,__TOMM_BUILD_INFO__.commit,__TOMM_BUILD_INFO__.buildId);
   if(!isCurrent())return;
   await addRecord({topic:'Special linkages',kind:'note',note:comparisonExplanation.trim(),data});
   const ok=await guard.attempt(key,true);
   if(!isCurrent())return;
   setComparisonExplanation('');setMessage('Comparison and its two source observations saved.'+(ok?'':' '+LEARNING_ATTEMPT_NOT_SAVED));
  });
  if(res.current&&res.error)setMessage(res.error instanceof Error?res.error.message:'Comparison could not be saved.');
 };
 const setAngle=(q:number)=>{setCursorDraft(null);session.setCursor(q);};
 const lo=domain?.requested.minSI??(mode==='P'?-Math.PI/2:mode==='T'?-60*DEG:0),hi=domain?.requested.maxSI??(mode==='P'?Math.PI/2:60*DEG);
 const metrics=pose?mode==='W'?[['Signed deviation',format(pose.quantities.e,'mm')+' mm'],['Tangent travel',format(pose.quantities.s,'mm')+' mm'],['Sampled maximum',format(pose.quantities.E,'mm')+' mm'],['Sampled span',format(pose.quantities.S,'mm')+' mm']]:mode==='P'?[['Tracing x',pose.anchors.Q?.[0]!==undefined?(pose.anchors.Q[0]*1000).toFixed(3)+' mm':'Not available'],['Tracing y',pose.anchors.Q?.[1]!==undefined?(pose.anchors.Q[1]*1000).toFixed(3)+' mm':'Not available'],['Line deviation',format(pose.quantities.e,'mm')]]:mode==='T'?[['Slider x',format(pose.quantities.x,'mm')+' mm'],['Knee y',format(pose.quantities.y,'mm')+' mm'],['Signed ratio',format(pose.quantities.signedRatio)],['Mechanical advantage',format(pose.quantities.MA)]]:[['Inner angle',format(pose.quantities.innerRad,'deg')+'°'],['Outer angle',format(pose.quantities.outerRad,'deg')+'°'],['Rear midpoint radius',format(pose.quantities.R,'m')]]:[];
 return <section className="m07-experiment"><div className="actions"><Button tone={guided?'primary':'secondary'} onClick={()=>{setGuided(true);chooseActivity(activityIndex);}}>Guided activity</Button><Button tone={!guided?'primary':'secondary'} onClick={()=>{setGuided(false);session.pause();}}>Explore</Button></div>
 {guided?<><label>Investigation<select aria-label="Investigation" value={activityIndex} disabled={guard.busy} onChange={e=>chooseActivity(Number(e.target.value))}>{activities.map((a,i)=><option value={i} key={a.id}>{a.title}</option>)}</select></label><Reading id={activity.block}/>{saved&&saved.count>captured&&<Button disabled={guard.busy} onClick={()=>{if(saved.investigationId){setInvestigationId(saved.investigationId);setActiveSaved(saved);}setPrediction(saved.prediction);setPredicted(true);setCaptured(saved.count);setObservation('');const next=activity.targets[saved.count];if(next){resetDrafts();setComparison(next.equalComparison);void session.open(next.case);}setMessage('Restored verified observations from your notebook.');}}>Resume {saved.count} saved observations</Button>}<label>Your prediction<textarea maxLength={2000} disabled={predicted||guard.busy} value={prediction} onChange={e=>setPrediction(e.target.value)}/></label><Button disabled={!prediction.trim()||predicted||guard.busy} onClick={()=>void guard.expose(key,'case',()=>setPredicted(true))}>Record prediction</Button>{guard.error&&<p role="alert">{guard.error}</p>}</>:<label>Mechanism<select aria-label="Mechanism" value={mode} onChange={e=>changeMode(e.target.value as Mode)}>{modes.map(m=><option key={m} value={m}>{names[m]}</option>)}</select></label>}
 {visible&&<Workspace layout="simulation-first" primary={<><Metrics>{metrics.map(([label,value])=><Metric key={label} label={label!}>{value}</Metric>)}</Metrics>{run?<Mechanism key={run.runId} run={run} result={result} comparison={comparison}/>:<p role="status">{cursorDraft!==null?'Apply the angle to view the new position.':state.message||'Preparing the mechanism.'}</p>}
 <Playback playing={state.playing} invalid={!domain||cursorDraft!==null||state.phase!=='admitted'||!admitted(result)} canUndo={state.history.length>0} onPlay={()=>state.playing?session.pause():session.play()} onBack={()=>session.step(-1)} onForward={()=>session.step(1)} onUndo={()=>{resetDrafts();void session.undo();}} onReset={()=>{resetDrafts();void session.reset();}}/>
 <div className="m07-direction"><label>Direction<select aria-label="Direction" value={state.direction} onChange={e=>session.setDirection(Number(e.target.value) as 1|-1)}><option value={1}>Increasing angle</option><option value={-1}>Decreasing angle</option></select></label><label>Display rate<select aria-label="Display rate" value={state.rate} onChange={e=>session.setRate(Number(e.target.value) as .25|.5|1|2)}>{[.25,.5,1,2].map(n=><option key={n} value={n}>{n}×</option>)}</select></label></div></>} inspector={<><h3>Settings</h3><ParameterEditor key={canonicalJson(state.current.parameters)+'-'+editKey} parameters={state.current.parameters} onEdit={()=>{setCursorDraft(null);session.invalidate();}} onCommit={p=>{setCursorDraft(null);setComparison(false);void session.commit({parameters:p,q:state.current.q});}}/>
 {domain&&<><label>Angle (degrees)<input type="range" min={lo/DEG} max={hi/DEG} step={1} value={state.current.q/DEG} onChange={e=>setAngle(Number(e.target.value)*DEG)}/></label><form onSubmit={e=>{e.preventDefault();const v=cursorDraft??String(state.current.q/DEG);if(v.trim()&&Number.isFinite(Number(v)))setAngle(Number(v)*DEG);else setMessage('Enter a finite angle.');}}><label>Exact angle (degrees)<input type="number" step="any" value={cursorDraft??String(state.current.q/DEG)} onChange={e=>{session.pause();setCursorDraft(e.target.value);}}/></label><Button type="submit">Apply angle</Button></form>{domain.events.map(e=><Button key={e.q} onClick={()=>setAngle(e.q)}>{e.kind==='tangent'?'Upper tangency':e.kind==='collapse'?'Collapse':e.kind==='alignment'?'Alignment':'Straight ahead'} ({(e.q/DEG).toFixed(3)}°)</Button>)}{mode==='S'&&<label><input type="checkbox" checked={comparison} onChange={e=>setComparison(e.target.checked)}/> Compare equal front angles</label>}</>}
 <p role="status">{state.message}</p></>} secondary={<>{pose&&<details><summary>Exact current quantities</summary><QuantityTable pose={pose}/></details>}{domain&&samples.length>0&&<section><h3>Sampled results</h3>{mode==='W'?<><Plot rows={samples} keys={['e']} title="Signed path deviation" unit="mm" cursor={state.current.q}/>{domain.grids.map(g=><p key={g.stepRad}>{g.stepRad/DEG}° grid: {g.regularCount}/{g.count} regular; E {format(g.E,'mm')} mm; S {format(g.S,'mm')} mm; E/S {format(g.relativeError)}.</p>)}{domain.samplingNotice&&<p role="status">Sampled maximum is not qualified at this resolution.</p>}</>:mode==='P'?<><Plot rows={samples} keys={['Q.x','Q.y']} title="Tracing point" unit="mm" cursor={state.current.q}/><Plot rows={samples} keys={['e']} title="Numerical transverse deviation" unit="mm" cursor={state.current.q}/>{domain.grids.map(g=><p key={g.stepRad}>{g.stepRad/DEG}° grid: {g.regularCount}/{g.count} regular samples; sampled envelope {format(g.S,'mm')} mm; segment spans {g.segmentSpans.map(s=>format(s,'mm')).join(', ')} mm.</p>)}{domain.samplingNotice&&<p>The sampled span changes with grid resolution; it is not a continuous usable-stroke certificate.</p>}</>:mode==='T'?<><Plot rows={samples} keys={['x','y']} title="Displacements" unit="mm" cursor={state.current.q}/><Plot rows={samples} keys={['signedRatio','MA']} title="Ideal force ratios" unit="1" cursor={state.current.q}/></>:<><Plot rows={samples} keys={['innerRad','outerRad']} title="Steering angles" unit="deg" cursor={state.current.q}/><Plot rows={samples} keys={['R']} title="Finite turning radius" unit="m" cursor={state.current.q}/></>}
 <SampleTable rows={samples} mode={mode}/><Button disabled={state.playing||cursorDraft!==null||!admitted(result)} onClick={()=>{if(run)downloadText(runCSV(run,state.current.q),'special-linkages.csv','text/csv');}}>Export sampled CSV</Button><Button disabled={state.playing||cursorDraft!==null||!admitted(result)} onClick={()=>{if(run&&result)downloadText(JSON.stringify({schemaVersion:1,topicId:'M07',contentVersion:CONTENT_VERSION,run,cursorSI:state.current.q,query:result,appCommit:__TOMM_BUILD_INFO__.commit,buildId:__TOMM_BUILD_INFO__.buildId,savedUTC:new Date().toISOString(),assumptions:'Ideal rigid planar geometry; sample step in run input.'},null,2),'special-linkages-metadata.json');}}>Export companion JSON</Button></section>}
 {guided&&<section className="panel"><h3>Observation</h3>{target?<><p>Next observation ({captured+1} of {activity.targets.length}): {target.label}</p><Button disabled={guard.busy} onClick={()=>{resetDrafts();setComparison(target.equalComparison);void session.open(target.case);}}>Load requested case</Button><label>What did you observe?<textarea maxLength={2000} value={observation} onChange={e=>setObservation(e.target.value)}/></label><Button disabled={guard.busy||!observation.trim()||!run||state.playing||cursorDraft!==null} onClick={()=>void save()}>Save observation</Button></>:<><p>All required observations have been recorded in this session.</p><Reading id={activity.feedback} role="reveal-only"/></>}{(activity.id==='M07-A001'||activity.id==='M07-A002')&&<><h4>{activity.id==='M07-A001'?'Compare the saved motion windows':'Compare the two saved paths'}</h4>{activeSaved?.investigationId===investigationId&&(activity.id==='M07-A001'?activeSaved.count===4:wattComparison?.count===4&&activeSaved.count>=2)?<><div className="m07-scroll" tabIndex={0} aria-label="Saved path comparison"><table><thead><tr><th>Saved case</th><th>Sampled E (mm)</th><th>Sampled S (mm)</th><th>E/S</th></tr></thead><tbody>{(activity.id==='M07-A001'?[activeSaved.captures[0],activeSaved.captures[3]]:[wattComparison?.captures[0],activeSaved.captures[1]]).map((cap,i)=>cap?.run.result.status==='valid'?<tr key={i}><th scope="row">{i===0?'Watt, 10°':activity.id==='M07-A001'?'Watt, 20°':'Peaucellier, 100 mm crank'}</th><td>{format(cap.run.result.data.grids[0]?.E,'mm')}</td><td>{format(cap.run.result.data.grids[0]?.S,'mm')}</td><td>{format(cap.run.result.data.grids[0]?.relativeError)}</td></tr>:null)}</tbody></table></div><p>Compare the recorded base 1° samples, not cursor displacement. The projected spans may differ.</p><label>Explain the comparison<textarea maxLength={2000} value={comparisonExplanation} onChange={e=>setComparisonExplanation(e.target.value)}/></label><Button disabled={guard.busy||!comparisonExplanation.trim()||cursorDraft!==null} onClick={()=>void saveComparison()}>Save comparison</Button></>:<p>{activity.id==='M07-A001'?'Record all four requested observations in this investigation.':'Complete the Watt investigation and record the regular Peaucellier centre observation in this investigation.'}</p>}</>}<p role="status">{message}</p></section>}</>}/>}
 </section>;
}
export default function Lab({section}:{section:SectionId}){
 const navigate=useNavigate(),[session]=useState(()=>new SpecialSession(defaults.W)),[guided,setGuided]=useState(true),[activity,setActivity]=useState(0),[concept,setConcept]=useState(0),[solveIndex,setSolveIndex]=useState(0),[question,setQuestion]=useState(0),[assisted,setAssisted]=useState<string[]>([]),[problemDrafts,setProblemDrafts]=useState<Record<string,ProblemDraft>>({});
 const history=usePersistedAssistance('M07',CONTENT_VERSION);
 const state=useSyncExternalStore(session.subscribe,session.getSnapshot,session.getSnapshot);
 useEffect(()=>{void session.start();return()=>session.stop();},[session]);useLayoutEffect(()=>{session.pause();},[section,session]);
 useEffect(()=>{const hide=()=>{if(document.hidden)session.pause();};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide);},[session]);
 useEffect(()=>{if(!state.playing||section!=='experiment')return;let last:number|null=null,frame=0;const animate=(now:number)=>{if(document.hidden){session.pause();return;}if(last!==null)session.tick((now-last)/1000);last=now;frame=requestAnimationFrame(animate);};frame=requestAnimationFrame(animate);return()=>cancelAnimationFrame(frame);},[state.playing,section,session]);
 const openCase=(c:Case)=>{setGuided(false);void session.open(c);navigate('/lab/M07/experiment');};
 const solve=problems.filter(p=>p.kind!=='assessment'),assessment=problems.filter(p=>p.kind==='assessment'),p=section==='solve'?solve[solveIndex]:section==='assessment'?assessment[question]:undefined;
 return <div className="m07-lesson" data-testid="lesson-content">
 {section==='intro'&&<><Reading id="M07-intro"/><div className="actions"><Link to="/lab/M07/concepts">Read the concepts</Link><Link to="/lab/M07/experiment">Start the experiment</Link></div></>}
 {section==='concepts'&&<><Reading id="M07-concepts"/><label>Mechanism<select aria-label="Mechanism" value={concept} onChange={e=>setConcept(Number(e.target.value))}>{modes.map((m,i)=><option key={m} value={i}>{names[m]}</option>)}</select></label><Reading id={['M07-W01','M07-E01','M07-T01','M07-S01'][concept]!}/></>}
 {section==='experiment'&&<Experiment session={session} guided={guided} setGuided={setGuided} activityIndex={activity} setActivityIndex={setActivity}/>}
 {(section==='solve'||section==='assessment')&&p&&<><Reading id={section==='solve'?'M07-solve':'M07-assessment'}/><label>{section==='solve'?'Example or practice':'Question'}<select aria-label={section==='solve'?'Example or practice':'Question'} value={section==='solve'?solveIndex:question} onChange={e=>section==='solve'?setSolveIndex(Number(e.target.value)):setQuestion(Number(e.target.value))}>{(section==='solve'?solve:assessment).map((q,i)=><option key={q.id} value={i}>{section==='solve'?(q.kind==='worked'?'Worked example ':'Practice ')+(Math.floor(i/2)+1):'Question '+(i+1)} — {names[modeOf(q.case.parameters)]}</option>)}</select></label><ProblemCard key={p.id} problem={p} onCase={openCase} assisted={assisted.includes(p.id)||history.hasExposure(p.id,p.variant)} draft={problemDrafts[p.id]??{values:Array(p.fields.length+p.choices.length).fill(''),hint:0,revealed:false}} onDraft={d=>setProblemDrafts(old=>({...old,[p.id]:d}))} onAssistance={()=>setAssisted(old=>old.includes(p.id)?old:[...old,p.id])}/></>}
 {section==='summary'&&<><Reading id="M07-summary"/><Button onClick={()=>window.print()}>Print summary</Button></>}
 </div>;
}
