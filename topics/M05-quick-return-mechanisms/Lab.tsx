import {useEffect,useLayoutEffect,useMemo,useRef,useState,useSyncExternalStore} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import type {SectionId} from '../../src/shared/catalogue';
import type {Numeric} from '../../src/shared/scientific-run';
import {canonicalJson} from '../../src/shared/scientific-run';
import {Button} from '../../src/shared/ui/Button';
import {Workspace} from '../../src/shared/ui/Workspace';
import {Playback} from '../../src/shared/ui/Playback';
import {addRecord,downloadText} from '../../src/shared/review-notebook';
import {recordExposure} from '../../src/shared/learning-history-store';
import {LEARNING_ATTEMPT_NOT_SAVED,topicLearningKey,useLearningGuard,usePersistedAssistance} from '../../src/shared/use-learning-history';
import type {LearningGuard} from '../../src/shared/use-learning-history';
import {QuickReturnSession,defaults} from './run';
import type {SessionState} from './run';
import {bounds,query,TAU,STEP,snapshot} from './model';
import type {Field,Mode,Parameters,MechanismRun} from './model';
import {getCase,modeName} from './cases';
import {activities,problems,conceptBlocks,contentVersion} from './lesson';
import type {Problem} from './lesson';
import {activitySteps,activityFields,problemFields,checkActivity,checkProblem,requiredCoordinates,matchesCase,designInput,fixedDesign,decimal} from './learning';
import type {AnswerField,Answers,Assistance,Captures,ActivityStep} from './learning';
import {attemptData,observationData,freeObservationData,sampleCsv,scientificExport,parseRunExport,topicTitle} from './evidence';
import {Content,Stage,DisplacementPlot,phaseLabel} from './Figures';
import './lesson.css';

const NO_HELP:Assistance={hints:0,revealed:false,fixedCaseExposed:false};
const fields:readonly Field[]=['d','r','L','rodLength','omega'];
const labels:Record<Field,string>={d:'Pivot separation d',r:'Crank radius r',L:'Fixed output arm OP',rodLength:'Rod length PR',omega:'Driver speed N'};
const unit=(f:Field)=>f==='omega'?'rpm':'mm';
const display=(f:Field,n:number)=>f==='omega'?n/TAU*60:n*1000;
const si=(f:Field,s:string):number|null=>{
 const pattern=f==='omega'?/^[+]?(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/:/^[+]?(?:\d+(?:\.\d{0,3})?|\.\d{1,3})$/;
 if(!pattern.test(s.trim()))return null;
 const n=f==='omega'?(Number(s)/60)*TAU:Number(s.trim().replace(/^\+/,'')+'e-3');
 return Number.isFinite(n)?n:null;
};
const format=(q:Numeric,scale=1,digits=2)=>q.status==='valid'?(q.valueSI*scale).toFixed(digits):'Not defined';
type ProblemDraft={answers:Answers;help:Assistance;steps:number;checked:boolean;message:string};
type TaskDraft={answers:Answers;predictions:Answers;captures:Captures;parameters:Readonly<Record<string,Parameters>>;observation:string;help:Assistance;message:string;checked:boolean};
const freshProblem=():ProblemDraft=>({answers:{},help:NO_HELP,steps:0,checked:false,message:''});
const freshTask=():TaskDraft=>({answers:{},predictions:{},captures:{},parameters:{},observation:'',help:NO_HELP,message:'',checked:false});
const same=(a:unknown,b:unknown)=>canonicalJson(a)===canonicalJson(b);
function removeGroup(c:Captures,k:string):Captures{return Object.fromEntries(Object.entries(c).filter(([key])=>key!==k));}
function AnswerInputs({rules,values,onChange}:{rules:readonly AnswerField[];values:Answers;onChange:(key:string,value:string)=>void}){
 return <div className="m05-fields">{rules.map(f=><label key={f.key}>{f.label}{f.unit&&' ('+f.unit+')'}{f.options?<select aria-label={f.label+(f.unit?' ('+f.unit+')':'')} value={values[f.key]??''} onChange={e=>onChange(f.key,e.target.value)}><option value="">Choose an answer</option>{f.options.map(o=><option key={o}>{o}</option>)}</select>:<input inputMode="decimal" value={values[f.key]??''} onChange={e=>onChange(f.key,e.target.value)} placeholder="Enter value"/>}</label>)}</div>;
}
function ParameterField({field,state,disabled,onDraft,onCommit,onCancel}:{field:Field;state:SessionState;disabled:boolean;onDraft:()=>void;onCommit:(v:number)=>void;onCancel:()=>void}){
 const [draft,setDraft]=useState<string|null>(null),[range,setRange]=useState<number|null>(null),[error,setError]=useState('');
 const dragging=useRef(false),skipBlur=useRef(false),[lo,hi]=bounds(state.mode)[field],min=display(field,lo),max=display(field,hi),v=display(field,state.parameters[field]);
 const text=String(Number(v.toFixed(field==='omega'?2:3))),approx=si(field,text)!==state.parameters[field];
 const commit=(s:string)=>{const n=si(field,s);if(n===null||n<lo||n>hi){setError('Enter a value within the range and decimal precision.');return;}setDraft(null);setRange(null);setError('');onCommit(n);};
 const cancel=()=>{dragging.current=false;setDraft(null);setRange(null);setError('');onCancel();};
 return <div className="m05-fields">
  <label>{labels[field]} ({unit(field)})<input type="range" aria-label={labels[field]+' slider'} min={Math.round(min)} max={Math.round(max)} step="1" value={range??v} disabled={disabled}
   onPointerDown={e=>{dragging.current=true;e.currentTarget.setPointerCapture(e.pointerId);onDraft();}}
   onPointerUp={e=>{if(dragging.current){dragging.current=false;commit(e.currentTarget.value);}}}
   onPointerCancel={cancel} onLostPointerCapture={()=>{if(dragging.current)cancel();}}
   onChange={e=>{if(dragging.current){setRange(Number(e.target.value));onDraft();}else commit(e.target.value);}}/></label>
  <label><span>Exact {labels[field].toLowerCase()} ({unit(field)})</span><input aria-label={'Exact '+labels[field]} inputMode="decimal" value={draft??text} disabled={disabled} aria-invalid={!!error}
   onChange={e=>{setDraft(e.target.value);onDraft();setError('');}}
   onBlur={()=>{if(skipBlur.current){skipBlur.current=false;return;}if(draft!==null)commit(draft);}}
   onKeyDown={e=>{if(e.key==='Enter'&&draft!==null){e.preventDefault();commit(draft);}if(e.key==='Escape'){e.preventDefault();skipBlur.current=true;cancel();}}}/></label>
  <small>{min.toFixed(0)}–{max.toFixed(0)} {unit(field)} · fine entry {field==='omega'?'0.01':'0.001'}{approx&&draft===null?' · displayed approximately; exact SI retained':''}</small>
  {error&&<p role="alert">{error}</p>}{(draft!==null||range!==null)&&<Button onClick={cancel}>Cancel edit</Button>}
 </div>;
}
function RunMetrics({state}:{state:SessionState}){
 if(!state.run||state.run.result.status!=='valid'||!state.pose)return null;
 const d=state.run.result.data,p=state.pose;
 return <><dl className="m05-metrics">{[['Stroke (mm)',format(d.stroke,1000)],['Cutting (s)',format(d.cutTime,1,4)],['Return (s)',format(d.returnTime,1,4)],['Time ratio',format(d.ratio,1,3)]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
 {d.stationary&&<p>The crank radius is zero. The ram does not travel; cutting and return times are not defined. Only driver phase advances.</p>}
 {state.mode==='M05-WH'&&state.parameters.d===0&&<p>Both strokes take the same time.</p>}
 <p className="m05-current">{phaseLabel(p.phase)} · Ram x {format(p.ramX,1000)} mm · elapsed {format(p.elapsed,1,4)} s</p></>;
}
function Results({state,reference}:{state:SessionState;reference:MechanismRun|null}){
 if(!state.run||state.run.result.status!=='valid'||!state.pose)return null;
 const d=state.run.result.data,p=state.pose,ref=reference?.result.status==='valid'?reference.result.data:null;
 const referencePose=reference&&ref?query(reference.input.modelId as Mode,reference,p.theta.valueSI):null;
 const entries:[string,string,string?][]=[
 ['Minimum ram x (mm)',format(d.ramMin,1000),ref?format(ref.ramMin,1000):''],['Maximum ram x (mm)',format(d.ramMax,1000),ref?format(ref.ramMax,1000):''],
 ['Cutting angle (°)',format(d.cutAngle,180/Math.PI),ref?format(ref.cutAngle,180/Math.PI):''],['Return angle (°)',format(d.returnAngle,180/Math.PI),ref?format(ref.returnAngle,180/Math.PI):''],
 ['Cutting time (s)',format(d.cutTime,1,4),ref?format(ref.cutTime,1,4):''],['Return time (s)',format(d.returnTime,1,4),ref?format(ref.returnTime,1,4):''],
 ['Stroke (mm)',format(d.stroke,1000),ref?format(ref.stroke,1000):''],['Time ratio',format(d.ratio,1,3),ref?format(ref.ratio,1,3):''],
 ['Mean cutting velocity (m/s)',format(d.meanCutVelocity,1,4),ref?format(ref.meanCutVelocity,1,4):''],['Mean return velocity (m/s)',format(d.meanReturnVelocity,1,4),ref?format(ref.meanReturnVelocity,1,4):''],
 ['Nominal period (s)',format(d.period,1,4),ref?format(ref.period,1,4):''],['Current slot distance (mm)',format(p.slotDistance,1000)],['Current slot bearing (°)',format(p.slotAngle,180/Math.PI)],['Geometry ratio k',format(d.k,1,6)],['Guide height (mm)',format(d.h,1000)]];
 if(reference&&ref){
  const q=query(reference.input.modelId as Mode,reference,p.theta.valueSI);
  if(q.status==='valid')entries.push(['Ram x at same driver angle (mm)',format(p.ramX,1000),format(q.data.ramX,1000)],['Displacement at same angle (mm)',format(p.displacement,1000),format(q.data.displacement,1000)]);
  for(const f of fields)entries.push([labels[f]+' ('+unit(f)+')',String(display(f,state.parameters[f])),String(display(f,reference.input.parametersSI[f]))]);
 }
 return <div className="m05-table-scroll" tabIndex={0} aria-label="Scientific results table"><table><thead><tr><th scope="col">Quantity</th><th scope="col">{modeName(state.mode)} — current</th>{ref&&<th scope="col">{modeName(reference!.input.modelId as Mode)} — reference</th>}</tr></thead><tbody>{entries.map(([k,v,w])=><tr key={k}><th scope="row">{k}</th><td>{v}</td>{ref&&<td>{w??'—'}</td>}</tr>)}</tbody></table><details><summary>Full precision SI values</summary><table><thead><tr><th>Quantity (SI)</th><th>Current</th>{ref&&<th>Reference</th>}</tr></thead><tbody>{(['ramMin','ramMax','stroke','thetaMin','thetaMax','cutAngle','returnAngle','cutTime','returnTime','period','ratio','meanCutVelocity','meanReturnVelocity','slotDistanceMin','slotDistanceMax','h','k'] as const).map(key=>{const a=d[key],b=ref?.[key];return <tr key={key}><th scope="row">{key} ({a?.unitSI??'rad'})</th><td>{a?.status==='valid'?String(a.valueSI):'Not defined'}</td>{ref&&<td>{b?.status==='valid'?String(b.valueSI):'Not defined'}</td>}</tr>;})}<tr><th scope="row">Driver angle (rad)</th><td>{p.theta.valueSI}</td>{ref&&<td>{p.theta.valueSI}</td>}</tr><tr><th scope="row">Current elapsed (s)</th><td>{p.elapsed.valueSI}</td>{ref&&<td>{referencePose?.status==='valid'?String(referencePose.data.elapsed.valueSI):'—'}</td>}</tr></tbody></table></details></div>;
}
const m05Key=(id:string)=>topicLearningKey('M05',contentVersion,id,'primary');
function ProblemPanel({p,draft,captures,priorAssisted,update,onCase,onDesign,onCheck,saving}:{p:Problem;draft:ProblemDraft;captures:Captures;priorAssisted:boolean;update:(patch:Partial<ProblemDraft>)=>void;onCase:(id:string,problem:string)=>void;onDesign:()=>void;onCheck:(guard:LearningGuard)=>void;saving:boolean}){
 const isWorked=p.kind==='worked',visible=p.id==='M05-P009'?captures:{};
 const caseList=p.cases.filter(x=>!['F-T1','F-P009outsideC','F-P009outsideW','F-P009insideC'].includes(x));
 const guard=useLearningGuard('M05:problem:'+p.id);
 const key=m05Key(p.id);
 return <article className="m05-panel m05-problem" data-testid="m05-problem"><Content id={p.question}/>
 {priorAssisted&&<p className="muted">Prior study assistance recorded in this browser.</p>}
 {!isWorked&&<><AnswerInputs rules={problemFields(p.id,visible)} values={draft.answers} onChange={(k,v)=>update({answers:{...draft.answers,[k]:v},checked:false,message:''})}/>
 {p.id==='M05-P009'&&<><Button onClick={onDesign}>Open design experiment</Button><p>Rocking design: {captures.csl?.length?'recorded':'not recorded'} · Whitworth design: {captures.wh?.length?'recorded':'not recorded'}</p></>}
 <div className="m05-actions"><Button tone="primary" disabled={saving||guard.busy} onClick={()=>onCheck(guard)}>Check response</Button><Button disabled={saving} onClick={()=>{guard.cancel();update({answers:{},message:'',checked:false});}}>Retry</Button>{draft.help.hints<p.hints.length&&<Button disabled={saving||guard.busy} onClick={()=>void guard.expose(key,'hint',()=>update({help:{...draft.help,hints:draft.help.hints+1}}))}>Show next hint</Button>}<Button onClick={()=>void guard.expose(key,'solution',()=>update({help:{...draft.help,revealed:true}}))} disabled={saving||guard.busy||draft.help.revealed}>Reveal solution</Button></div>
 <p role="status" className="m05-feedback">{draft.message}</p>{guard.error&&<p role="alert">{guard.error}</p>}{p.hints.slice(0,draft.help.hints).map(id=><Content key={id} id={id}/>)}</>}
 {isWorked&&<Button onClick={()=>void guard.expose(key,'solution',()=>update({steps:Math.min(draft.steps+1,p.solutions.length)}))} disabled={guard.busy||draft.steps===p.solutions.length}>{draft.steps===0?'Show first step':'Show next step'}</Button>}
 {(isWorked?p.solutions.slice(0,draft.steps):draft.help.revealed?p.solutions:[]).map(id=><Content key={id} id={id}/>)}
 {(isWorked?draft.steps===p.solutions.length:draft.checked||draft.help.revealed)&&<div className="m05-actions">{caseList.map((id,i)=>{const spec=getCase(id);return <Button key={id} disabled={guard.busy} onClick={()=>void guard.expose(key,'case',()=>onCase(id,p.id))}>{modeName(spec.mode)} · {id.endsWith('typed')?'rounded entry':caseList.length>1?'exact case '+(i+1):'open exact case'}</Button>;})}</div>}
 </article>;
}
export default function Lab({section}:{section:SectionId}){
 const navigate=useNavigate(),[session]=useState(()=>new QuickReturnSession()),state=useSyncExternalStore(session.subscribe,session.getSnapshot,session.getSnapshot);
 const [view,setView]=useState<'guided'|'explore'|'design'>('guided'),[taskIndex,setTaskIndex]=useState(0),[stepIndex,setStepIndex]=useState(0);
 const [tasks,setTasks]=useState<Record<string,TaskDraft>>({}),[problemDrafts,setProblemDrafts]=useState<Record<string,ProblemDraft>>({}),[question,setQuestion]=useState(0),[solveIndex,setSolveIndex]=useState(0);
 const [prediction,setPrediction]=useState(''),[conceptPrediction,setConceptPrediction]=useState(''),[conceptRevealed,setConceptRevealed]=useState(false);
 const [designMode,setDesignMode]=useState<Mode>('M05-CSL'),[designParams,setDesignParams]=useState<Partial<Record<Mode,Parameters>>>({}),[designCaptures,setDesignCaptures]=useState<Captures>({}),[designText,setDesignText]=useState('');
 const [saving,setSaving]=useState(false),saveLock=useRef(false),mounted=useRef(true),exposedCases=useRef(new Set<string>());
 const [reference,setReference]=useState<MechanismRun|null>(null),[preset,setPreset]=useState<{mode:Mode;parameters:Parameters}|null>(null),[editing,setEditing]=useState<Field|null>(null),[angleDraft,setAngleDraft]=useState<string|null>(null),[note,setNote]=useState(''),[message,setMessage]=useState('');
 const active=activities[taskIndex]!,steps=activitySteps[active.id]!,step=steps[stepIndex]!,task=tasks[active.id]??freshTask(),predicted=Boolean(task.predictions[step.key]);
 const taskGuard=useLearningGuard('M05:task:'+active.id+':'+stepIndex);
 const conceptGuard=useLearningGuard('M05:concept:M05-C04-prediction');
 const history=usePersistedAssistance('M05',contentVersion);
 const guided=view==='guided',design=view==='design',unlocked=!guided||predicted,ready=state.status==='ready'&&!!state.pose&&state.run?.result.status==='valid',paused=ready&&!state.playing&&editing===null;
 const visibleRun=ready&&angleDraft===null&&state.run?.result.status==='valid'?state.run:null;
 const visiblePose=ready&&angleDraft===null?state.pose:null;
 const allowed:readonly Field[]=guided?step.editable:design?[designMode==='M05-CSL'?'r':'d'] as const:fields;
 const updateTask=(patch:Partial<TaskDraft>)=>setTasks(old=>({...old,[active.id]:{...(old[active.id]??freshTask()),...patch}}));
 const updateProblem=(id:string,patch:Partial<ProblemDraft>)=>setProblemDrafts(old=>({...old,[id]:{...(old[id]??freshProblem()),...patch}}));
 const load=(mode:Mode,p:Parameters,cursor=0)=>{setEditing(null);setAngleDraft(null);setMessage('');void session.commit(mode,p,cursor);};
 const startStep=(index:number,s:ActivityStep,activityId=active.id)=>{setStepIndex(index);setPrediction('');const c=getCase(s.start);load(c.mode,tasks[activityId]?.parameters[s.key]??c.parameters);};
 const chooseTask=(index:number)=>{setView('guided');setTaskIndex(index);setReference(null);const a=activities[index]!;startStep(0,activitySteps[a.id]![0]!,a.id);};
 const openExplore=()=>{setView('explore');setReference(null);setPreset(null);load(state.mode,defaults(state.mode));};
 const openCase=(id:string,problem:string)=>{const c=getCase(id),draft=problemDrafts[problem]??freshProblem();updateProblem(problem,{help:{...draft.help,fixedCaseExposed:true}});setView('explore');setPreset({mode:c.mode,parameters:c.parameters});setReference(null);load(c.mode,c.parameters);navigate('/lab/M05/experiment');};
 const beginDesign=(mode:Mode)=>{setView('design');setDesignMode(mode);setEditing(null);setReference(null);const p=designParams[mode];setDesignText(p?String(Number(display(mode==='M05-CSL'?'r':'d',p[mode==='M05-CSL'?'r':'d']).toFixed(3))):'');if(p)load(mode,p);else session.invalidate('Choose the missing dimension and commit your design.');};
 const openDesign=()=>{beginDesign(designMode);navigate('/lab/M05/experiment');};
 useEffect(()=>{mounted.current=true;void session.start();return()=>{mounted.current=false;session.stop();};},[session]);
 useLayoutEffect(()=>{session.pause();},[session,section]);
 useEffect(()=>{const hide=()=>{if(document.hidden)session.pause();};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide);},[session]);
 useEffect(()=>{if(!state.playing||section!=='experiment'||!unlocked)return;let raf=0,last:number|null=null;const frame=(now:number)=>{if(document.hidden){session.pause();return;}if(last!==null)session.tick(Math.max(0,(now-last)/1000));last=now;raf=requestAnimationFrame(frame);};raf=requestAnimationFrame(frame);return()=>cancelAnimationFrame(raf);},[session,state.playing,section,unlocked]);
 // Fixed assessment cases opened as ordinary exploration are assistance, not independent mastery.
 useEffect(()=>{if(section!=='experiment'||!unlocked||!visibleRun||view==='design')return;
   const run=visibleRun;
   const exposed=problems.filter(p=>p.kind==='assessment'&&p.id!=='M05-P009'&&p.cases.filter(x=>x!=='F-T1').some(id=>{const c=getCase(id);return same(run.input,snapshot(c.mode,c.parameters));}));
   if(exposed.length){
     for(const p of exposed){if(!exposedCases.current.has(p.id)){exposedCases.current.add(p.id);void recordExposure(m05Key(p.id),'case').catch(()=>{exposedCases.current.delete(p.id);});}}
     setProblemDrafts(old=>{let next=old;for(const p of exposed){const d=old[p.id]??freshProblem();if(!d.help.fixedCaseExposed)next={...next,[p.id]:{...d,help:{...d.help,fixedCaseExposed:true}}};}return next;});
   }
 },[visibleRun,section,unlocked,view]);
 const setParam=(f:Field,v:number)=>{const current=session.getSnapshot(),p={...current.parameters,[f]:v};setEditing(null);setAngleDraft(null);if(guided){updateTask({parameters:{...task.parameters,[step.key]:p},captures:same(p,current.parameters)?task.captures:removeGroup(task.captures,step.key),checked:false,message:''});}
  if(design){setDesignParams(old=>({...old,[designMode]:p}));setDesignCaptures(old=>removeGroup(old,designMode==='M05-CSL'?'csl':'wh'));updateProblem('M05-P009',{checked:false,message:''});}
  void session.commit(current.mode,p,current.cursor);
 };
 const edit=(f:Field)=>{setEditing(f);session.invalidate('Previous result — finish editing the dimensions to calculate a new result.');if(guided)updateTask({captures:removeGroup(task.captures,step.key),checked:false});if(design)setDesignCaptures(old=>removeGroup(old,designMode==='M05-CSL'?'csl':'wh'));};
 const cancelEdit=()=>{setEditing(null);const s=session.getSnapshot();void session.commit(s.mode,s.parameters,s.cursor,false);};
 const submitDesign=()=>{const key=designMode==='M05-CSL'?'r':'d',v=si(key,designText);if(v===null){session.invalidate('Enter the missing dimension in millimetres (up to three decimals).');return;}const p=designInput(designMode,2.5,v);setDesignParams(old=>({...old,[designMode]:p}));setDesignCaptures(old=>removeGroup(old,designMode==='M05-CSL'?'csl':'wh'));updateProblem('M05-P009',{checked:false,message:''});load(designMode,p);};
 const capture=()=>{try{if(angleDraft!==null||editing!==null)throw Error('Finish the current edit first.');const c=session.capture();if(guided){const required=requiredCoordinates(c,step.capture);if(!required.includes(c.cursorSI)){setMessage('Use the exact event or quarter-cycle button, then pause and capture.');return;}if(step.required&&!matchesCase(c,step.required)){setMessage('Set the requested dimensions and speed before recording.');return;}const old=task.captures[step.key]??[],group=old[0]?.run.runId===c.run.runId?old:[];if(group.some(x=>x.cursorSI===c.cursorSI)){setMessage('This exact position is already recorded.');return;}updateTask({captures:{...task.captures,[step.key]:[...group,c]},checked:false});setMessage('Paused observation recorded.');}
   else if(design){setDesignCaptures(old=>({...old,[designMode==='M05-CSL'?'csl':'wh']:[c]}));setMessage('Paused design recorded.');updateProblem('M05-P009',{checked:false,message:''});}
   else setMessage('Use Save observation to retain this paused case in the notebook.');
 }catch(e){setMessage(e instanceof Error?e.message:'Pause at a valid pose.');}};
 const saveFree=async()=>{if(saveLock.current)return;saveLock.current=true;setSaving(true);try{if(angleDraft!==null||editing!==null)throw Error('Finish the current edit first.');const c=session.capture();if(!note.trim())throw Error('Write an observation first.');await addRecord({topic:topicTitle,kind:'observation',note:note.trim(),data:freeObservationData(c,__TOMM_BUILD_INFO__.commit,__TOMM_BUILD_INFO__.buildId)});setMessage('Observation saved in the notebook.');}catch(e){setMessage(e instanceof Error?e.message:'Notebook unavailable.');}finally{saveLock.current=false;setSaving(false);}};
 const checkTask=async()=>{
  if(!paused||angleDraft!==null||!unlocked||taskGuard.busy){if(!taskGuard.busy)setMessage('Pause at a current valid position before checking.');return;}
  await taskGuard.run(async isCurrent=>{
   const g=checkActivity(active.id,task.answers,task.captures,task.predictions,task.observation,task.help);
   let noteMsg='';
   if(g.complete){const ok=await taskGuard.attempt(m05Key(active.id),g.correct);if(!ok)noteMsg=' '+LEARNING_ATTEMPT_NOT_SAVED;}
   if(!isCurrent())return;
   updateTask({checked:g.complete,message:g.message+noteMsg});
  });
 };
 const saveTask=async()=>{if(saveLock.current)return;saveLock.current=true;setSaving(true);try{if(!paused||angleDraft!==null||!unlocked)throw Error('Pause at a current valid position before saving.');const data=observationData(active.id,task.answers,task.captures,task.predictions,task.observation,task.help,__TOMM_BUILD_INFO__.commit,__TOMM_BUILD_INFO__.buildId);await addRecord({topic:topicTitle,kind:'observation',note:task.observation.trim(),data});if(mounted.current)setMessage('Investigation saved in the notebook.');}catch(e){if(mounted.current)setMessage(e instanceof Error?e.message:'Notebook unavailable.');}finally{saveLock.current=false;if(mounted.current)setSaving(false);}};
 const checkResponse=async(p:Problem,problemGuard:LearningGuard)=>{if(saveLock.current||problemGuard.busy)return;if(p.id==='M05-P009'&&(!paused||angleDraft!==null||view!=='design'||!designCaptures[designMode==='M05-CSL'?'csl':'wh']?.some(c=>c.run.runId===state.run?.runId&&c.cursorSI===state.cursor))){updateProblem(p.id,{checked:false,message:'Return to a valid paused design before checking.'});return;}const draft=problemDrafts[p.id]??freshProblem(),caps=p.id==='M05-P009'?designCaptures:{};
  await problemGuard.run(async isCurrent=>{
   const g=checkProblem(p.id,draft.answers,caps,draft.help);
   let histErr='';
   if(g.complete){const saved=await problemGuard.attempt(m05Key(p.id),g.correct);if(!isCurrent())return;if(!saved)histErr=' '+LEARNING_ATTEMPT_NOT_SAVED;}
   updateProblem(p.id,{checked:g.complete,message:g.message+(g.correct&&p.kind==='assessment'&&!g.independent?' Independent credit is unavailable; this is formative practice.':'')+histErr});
   if(g.complete&&p.kind==='assessment'&&!saveLock.current){saveLock.current=true;setSaving(true);try{await addRecord({topic:topicTitle,kind:'attempt',note:g.correct?'Correct response':'Response to review',data:attemptData(p.id,draft.answers,caps,draft.help,__TOMM_BUILD_INFO__.commit,__TOMM_BUILD_INFO__.buildId)});if(isCurrent()&&mounted.current)setMessage('Response saved in the notebook.');}catch{if(isCurrent()&&mounted.current)setMessage('Notebook unavailable. Your response remains visible here.');}finally{saveLock.current=false;if(mounted.current)setSaving(false);}}
  });
 };
 const reset=()=>{setEditing(null);setAngleDraft(null);if(guided){const c=getCase(step.start);updateTask({parameters:{...task.parameters,[step.key]:c.parameters},captures:removeGroup(task.captures,step.key),checked:false});load(c.mode,c.parameters);}
  else if(design){setDesignParams(old=>Object.fromEntries(Object.entries(old).filter(([k])=>k!==designMode)));setDesignCaptures(old=>removeGroup(old,designMode==='M05-CSL'?'csl':'wh'));setDesignText('');updateProblem('M05-P009',{checked:false,message:''});session.invalidate('Choose the missing dimension and commit your design.');}
  else load(preset?.mode??state.mode,preset?.parameters??defaults(state.mode));};
 const exportCurrent=(kind:'json'|'csv')=>{try{if(angleDraft!==null||editing!==null)throw Error('Finish the current edit first.');const c=session.capture();if(!unlocked)throw Error('Record a prediction first.');if(kind==='csv')downloadText(sampleCsv(c.run),'quick-return-'+c.run.runId.slice(0,12)+'-samples.csv','text/csv;charset=utf-8');else downloadText(JSON.stringify(scientificExport(c,__TOMM_BUILD_INFO__.commit,__TOMM_BUILD_INFO__.buildId),null,2),'quick-return-'+c.run.runId.slice(0,12)+'-run.json');}catch(e){setMessage(e instanceof Error?e.message:'Export unavailable.');}};
 const importContext=useRef({view,section});
 useLayoutEffect(()=>{importContext.current={view,section};},[view,section]);
 const importRun=async(file:File)=>{try{if(view!=='explore'||state.playing||editing!==null||angleDraft!==null)throw Error('Pause in Explore before restoring a saved run.');if(file.size>262144)throw Error('Run file exceeds 256 KiB.');const before=session.getSnapshot();const c=await parseRunExport(await file.text());if(session.getSnapshot()!==before||importContext.current.view!=='explore'||importContext.current.section!=='experiment')throw Error('The current case changed. Restore the file again.');const m=c.run.input.modelId as Mode;setPreset({mode:m,parameters:c.run.input.parametersSI});setReference(null);load(m,c.run.input.parametersSI,c.cursorSI);setMessage('Saved inputs restored; the current model will calculate the pose again.');}catch(e){setMessage(e instanceof Error?e.message:'Run import unavailable.');}};
 const seek=(theta:number)=>{setAngleDraft(null);setMessage('');session.seek(theta);};
 const angle=state.cursor/STEP,commitAngle=()=>{if(angleDraft===null)return;const n=decimal(angleDraft);if(!/^\d+(?:\.\d{0,2})?$/.test(angleDraft.trim())||n===null||n<0||n>360){setMessage('Enter a driver angle from 0° to 360°.');return;}seek(n===360?TAU:n*STEP);};
 const assessment=useMemo(()=>problems.filter(p=>p.kind==='assessment'),[]),solveProblems=useMemo(()=>problems.filter(p=>p.kind!=='assessment'),[]);
 const currentProblem=section==='assessment'?assessment[question]!:solveProblems[solveIndex]!;
 const currentDraft=problemDrafts[currentProblem.id]??freshProblem();
 const cycle=visibleRun?.result.status==='valid'?visibleRun.result.data:null;
 return <div className="m05" data-testid="lesson-content">
 {section==='intro'&&<><Content id="M05-I01"/><Link className="primary-link" to="/lab/M05/experiment">Start experiment</Link> <Link to="/lab/M05/concepts">Read concepts</Link></>}
 {section==='concepts'&&<>{conceptBlocks.map(id=><Content key={id} id={id} optional/>)}<Content id="M05-C04-prediction"/><label>Your prediction<textarea value={conceptPrediction} onChange={e=>setConceptPrediction(e.target.value)}/></label><Button disabled={!conceptPrediction.trim()||conceptGuard.busy||conceptRevealed} onClick={()=>void conceptGuard.expose(m05Key('M05-C04-prediction'),'solution',()=>setConceptRevealed(true))}>Check prediction</Button>{conceptGuard.error&&<p role="alert">{conceptGuard.error}</p>}{conceptRevealed&&<Content id="M05-C04-reveal"/>}<Content id="M05-C04-extension"/></>}
 {section==='summary'&&<><Content id="M05-SU01"/><Button onClick={()=>window.print()}>Print formula sheet</Button><p><Link to="/lab/M06/intro">Next: Double-slider crank inversions</Link></p></>}
 {(section==='solve'||section==='assessment')&&<><h2>{section==='solve'?'Worked examples and practice':'Assessment practice'}</h2>
 {section==='assessment'&&<><p role="note">Check your understanding. Responses are recorded as formative practice; independent mastery is not awarded.</p><Content id="M05-AS01"/></>}
 <div className="m05-actions" role="group" aria-label={section==='solve'?'Problem navigator':'Question navigator'}>{(section==='assessment'?assessment:solveProblems).map((p,i)=><Button key={p.id} onClick={()=>section==='assessment'?setQuestion(i):setSolveIndex(i)} tone={(section==='assessment'?question:solveIndex)===i?'primary':'quiet'}>{section==='assessment'?'Question '+(i+1):(p.kind==='worked'?'Worked ':'Practice ')+(Math.floor(i/2)+1)}</Button>)}</div>
 <ProblemPanel key={currentProblem.id} p={currentProblem} draft={currentDraft} captures={designCaptures} priorAssisted={history.hasExposure(currentProblem.id)} update={p=>updateProblem(currentProblem.id,p)} onCase={openCase} onDesign={openDesign} onCheck={guard=>void checkResponse(currentProblem,guard)} saving={saving}/><p role="status">{message}</p></>}
 {section==='experiment'&&<>
 <div className="m05-actions"><Button tone={guided?'primary':'quiet'} onClick={()=>chooseTask(taskIndex)}>Guided investigations</Button><Button tone={view==='explore'?'primary':'quiet'} onClick={openExplore}>Explore</Button>{design&&<Link to="/lab/M05/assessment">Return to design question</Link>}</div>
 {guided&&<><div className="m05-actions" role="group" aria-label="Investigation selection">{activities.map((a,i)=><Button key={a.id} tone={taskIndex===i?'primary':'quiet'} onClick={()=>chooseTask(i)}>Investigation {i+1}</Button>)}</div><details><summary>Investigation instructions</summary><Content id={active.question}/></details>
 <div className="m05-actions" role="group" aria-label="Investigation stages">{steps.map((s,i)=><Button key={s.key} tone={i===stepIndex?'primary':'quiet'} onClick={()=>startStep(i,s)}>{s.label}</Button>)}</div>
 <div className="m05-panel"><h3>{step.label}</h3>{!predicted?<><label>{step.prediction}<textarea value={prediction} onChange={e=>setPrediction(e.target.value)}/></label><Button tone="primary" disabled={!prediction.trim()||taskGuard.busy} onClick={()=>void taskGuard.expose(m05Key(active.id),'case',()=>{updateTask({predictions:{...task.predictions,[step.key]:prediction.trim()}});setPrediction('');})}>Record prediction</Button><p>Record a prediction to unlock measurements and motion controls.</p></>:<p>Prediction recorded: {task.predictions[step.key]}</p>}</div></>}
 {!guided&&<div className="m05-actions" role="group" aria-label="Mechanism selection">{(['M05-CSL','M05-WH'] as const).map(mode=><Button key={mode} tone={(design?designMode:state.mode)===mode?'primary':'quiet'} onClick={()=>design?beginDesign(mode):(setPreset(null),load(mode,defaults(mode)))}>{modeName(mode)}</Button>)}</div>}
 {design&&<div className="m05-panel"><h3>Design for a cutting/return ratio of 2.5</h3><p>Fixed dimensions: {Object.entries(fixedDesign(designMode,2.5)).map(([k,v])=>labels[k as Field]+' '+display(k as Field,v)+' '+unit(k as Field)).join(' · ')}</p><label>{designMode==='M05-CSL'?'Crank radius r (mm)':'Pivot separation d (mm)'}<input value={designText} inputMode="decimal" onChange={e=>{setDesignText(e.target.value);session.invalidate('Commit the chosen dimension before recording.');setDesignCaptures(old=>removeGroup(old,designMode==='M05-CSL'?'csl':'wh'));updateProblem('M05-P009',{checked:false,message:''});}}/></label><Button onClick={submitDesign}>Commit design</Button></div>}
 {unlocked&&visibleRun&&<RunMetrics state={state}/>}
 <Workspace primary={<>{visibleRun&&visiblePose?<Stage key={visibleRun.runId} run={visibleRun} pose={visiblePose} neutral={!unlocked}/>:<p role="status" className="m05-status">{angleDraft!==null?'Previous result — finish or cancel the driver-angle edit.':state.message||'Preparing motion…'}</p>}
 {unlocked&&<><Playback playing={state.playing} invalid={!ready||angleDraft!==null} canUndo={!guided&&!design&&state.historySize>0} onPlay={()=>session.togglePlay()} onBack={()=>session.step(-1)} onForward={()=>session.step(1)} onUndo={()=>{setEditing(null);setAngleDraft(null);void session.undo();}} onReset={reset}/>
 {ready&&<><label>Driver angle (°)<input type="range" aria-label="Driver angle slider" min="0" max="360" step="1" value={angle} onChange={e=>seek(Number(e.target.value)===360?TAU:Number(e.target.value)*STEP)}/></label><label>Exact driver angle (°)<input aria-label="Exact driver angle" inputMode="decimal" value={angleDraft??String(Number(angle.toFixed(2)))} onChange={e=>{session.pause();setAngleDraft(e.target.value);}} onBlur={commitAngle} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();commitAngle();}if(e.key==='Escape')setAngleDraft(null);}}/></label>
 <div className="m05-actions"><label>Display playback rate<select aria-label="Display playback rate" value={state.rate} onChange={e=>session.setRate(Number(e.target.value))}>{[.25,.5,1,2].map(x=><option key={x} value={x}>{x}×</option>)}</select></label>{[0,Math.PI/2,Math.PI,3*Math.PI/2,TAU].map((q,i)=><Button key={q} onClick={()=>seek(q)}>{90*i}°</Button>)}
 {cycle?.thetaMin&&<Button onClick={()=>seek(cycle.thetaMin!.valueSI)}>Minimum ram position</Button>}{cycle?.thetaMax&&<Button onClick={()=>seek(cycle.thetaMax!.valueSI)}>Maximum ram position</Button>}</div></>}</>}
 </>} inspector={<><h3>Mechanism parameters</h3>{!design&&fields.map(f=>allowed.includes(f)&&unlocked?<ParameterField key={f+'-'+state.editEpoch} field={f} state={state} disabled={editing!==null&&editing!==f} onDraft={()=>edit(f)} onCommit={v=>setParam(f,v)} onCancel={cancelEdit}/>:<p key={f}>{labels[f]}: {display(f,state.parameters[f]).toFixed(f==='omega'?2:3)} {unit(f)}</p>)}{design&&visibleRun&&<p>Selected dimension committed. Pause at a valid configuration to record the design.</p>}
 {cycle&&<p>Guide height h: {format(cycle.h,1000)} mm · right-hand rod assembly.</p>}
 {unlocked&&<><Button disabled={!paused||angleDraft!==null} onClick={()=>{if(state.run)setReference(state.run);}}>Set comparison reference</Button>{reference&&<Button onClick={()=>setReference(null)}>Clear comparison</Button>}</>}
 </>} secondary={unlocked&&visibleRun&&visiblePose?<><DisplacementPlot run={visibleRun} pose={visiblePose} reference={reference} onSeek={seek}/><Results state={state} reference={reference}/></>:undefined}/>
 {unlocked&&<div className="m05-panel"><h3>Record observations</h3>{(guided||design)&&<Button tone="primary" disabled={!paused||angleDraft!==null} onClick={capture}>Capture paused position</Button>}
 {guided&&<><p>{task.captures[step.key]?.length??0} positions captured for this stage.</p>{(task.captures[step.key]??[]).map(c=><p key={c.cursorSI}>θ {(c.cursorSI/STEP).toFixed(4)}° · t {c.pose.elapsed.valueSI.toFixed(4)} s · ram x {(1000*c.pose.ramX.valueSI).toFixed(2)} mm · {phaseLabel(c.pose.phase)}</p>)}
 <details><summary>Recorded investigations and comparison</summary><div className="m05-table-scroll" tabIndex={0}><table><thead><tr><th>Stage</th><th>Captured positions</th><th>Stroke (mm)</th><th>Cutting (s)</th><th>Return (s)</th><th>Ratio</th></tr></thead><tbody>{steps.map(s=>{const group=task.captures[s.key]??[],r=group[0]?.run;const d=r?.result.status==='valid'?r.result.data:null;return <tr key={s.key}><th scope="row">{s.label}{r&&<Button onClick={()=>setReference(r)}>Compare recorded case</Button>}</th><td>{group.length}</td><td>{d?format(d.stroke,1000):'—'}</td><td>{d?format(d.cutTime,1,4):'—'}</td><td>{d?format(d.returnTime,1,4):'—'}</td><td>{d?format(d.ratio,1,6):'—'}</td></tr>})}</tbody></table></div><p>Each row retains the actual captured run. A new dimension edit clears that stage's current captures.</p></details><details><summary>Complete investigation response</summary><AnswerInputs rules={activityFields(active.id,task.captures)} values={task.answers} onChange={(k,v)=>updateTask({answers:{...task.answers,[k]:v},checked:false,message:''})}/><label>Explain your observations<textarea maxLength={2000} value={task.observation} onChange={e=>updateTask({observation:e.target.value,checked:false})}/></label>
 <div className="m05-actions"><Button disabled={!paused||angleDraft!==null||taskGuard.busy} onClick={()=>void checkTask()}>Check investigation</Button><Button disabled={saving||taskGuard.busy||!task.checked||!paused||angleDraft!==null} onClick={()=>void saveTask()}>Save investigation</Button><Button disabled={taskGuard.busy||task.help.hints>=active.hints.length} onClick={()=>void taskGuard.expose(m05Key(active.id),'hint',()=>updateTask({help:{...task.help,hints:task.help.hints+1}}))}>Show next hint</Button><Button disabled={taskGuard.busy||task.help.revealed} onClick={()=>void taskGuard.expose(m05Key(active.id),'solution',()=>updateTask({help:{...task.help,revealed:true}}))}>Reveal explanation</Button></div><p role="status">{task.message}</p>{taskGuard.error&&<p role="alert">{taskGuard.error}</p>}{active.hints.slice(0,task.help.hints).map(id=><Content key={id} id={id}/>)}{task.help.revealed&&<Content id={active.feedback}/>} {active.id==='M05-A003'&&(task.checked||task.help.revealed)&&<div className="m05-actions">{['F-C2','F-W2'].map(id=>{const c=getCase(id);return <Button key={id} disabled={taskGuard.busy} onClick={()=>void taskGuard.expose(m05Key('M05-A003'),'case',()=>{updateTask({help:{...task.help,fixedCaseExposed:true}});setView('explore');setPreset({mode:c.mode,parameters:c.parameters});setReference(null);load(c.mode,c.parameters);})}>{modeName(c.mode)} — exact target case</Button>;})}</div>}</details></>}
 {design&&<div><p>Rocking design: {designCaptures.csl?.length?'recorded':'not recorded'} · Whitworth design: {designCaptures.wh?.length?'recorded':'not recorded'}</p>{(['csl','wh'] as const).map(key=>{const r=designCaptures[key]?.[0]?.run;if(!r||r.result.status!=='valid')return null;return <p key={key}>{modeName(r.input.modelId as Mode)}: {format(r.result.data.stroke,1000)} mm, Q = {format(r.result.data.ratio,1,6)} <Button onClick={()=>setReference(r)}>Compare recorded design</Button></p>})}</div>}
 {!guided&&!design&&<><label>Your observation<textarea value={note} maxLength={2000} onChange={e=>setNote(e.target.value)}/></label><Button disabled={saving||!paused||angleDraft!==null||!note.trim()} onClick={()=>void saveFree()}>Save observation</Button></>}
 <div className="m05-actions"><Button disabled={!paused||angleDraft!==null} onClick={()=>exportCurrent('json')}>Download run JSON</Button><Button disabled={!paused||angleDraft!==null} onClick={()=>exportCurrent('csv')}>Download samples CSV</Button><Button disabled={!paused||angleDraft!==null} onClick={()=>window.print()}>Print observation</Button></div><p>For a complete numerical record, keep the run JSON with its samples CSV; the JSON contains model version, exact inputs, build and run identity.</p><p role="status">{message}</p></div>}
 {unlocked&&visibleRun&&visiblePose&&paused&&<div className="m05-print-evidence"><h3>Recorded case</h3><p>Learning objective: {design?'Choose admissible dimensions for a specified time ratio.':guided?({'LO1':'Distinguish rocking from full rotation.','LO2':'Determine actual ram stroke and timing.','LO3':'Design for a required cutting/return time ratio.'}[active.objective]):'Investigate the relation between mechanism dimensions and motion.'}</p><p>Ideal rigid planar links; uniform positive driver speed; right-hand rod assembly. No force or clearance analysis.</p><p>{modeName(state.mode)} · SI snapshot · run {visibleRun.runId} · build {__TOMM_BUILD_INFO__.buildId} · commit {__TOMM_BUILD_INFO__.commit}</p><dl>{fields.map(f=><div key={f}><dt>{labels[f]} ({f==='omega'?'rad/s':'m'})</dt><dd>{String(visibleRun.input.parametersSI[f])}</dd></div>)}</dl><p>Driver angle: {visiblePose.theta.valueSI} rad; elapsed: {visiblePose.elapsed.valueSI} s.</p><p>Observation and conclusion: {guided?task.observation||'Not yet entered.':design?'Design capture; explanation is entered in the assessment response.':note||'Not yet entered.'}</p></div>}
 {view==='explore'&&<div className="m05-panel"><label>Restore saved run JSON<input type="file" accept=".json,application/json" onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)void importRun(f);}}/></label></div>}
 {view==='explore'&&<details><summary>Geometry limits and recovery</summary><Content id="M05-E01-explore"/></details>}
 </>}
 </div>;
}
