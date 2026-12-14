import {ReferenceRail} from './ReferenceRail';
import {CircleCheck,Clock} from 'lucide-react';
import {Button} from '../../src/shared/ui/Button';
import {Workspace,Metrics,Metric} from '../../src/shared/ui/Workspace';
import {Playback} from '../../src/shared/ui/Playback';
import {useEffect,useLayoutEffect,useRef,useState,useSyncExternalStore} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import type {SectionId} from '../../src/shared/catalogue';
import {addRecord,listRecords} from '../../src/shared/review-notebook';
import {JointSession} from './session';
import {metadata} from './topic';
import {checkAnswer,checkModelAnswer,matchesQuestion,matchesComparison,inspectNotebookRecord} from './evidence';
import type {JointEvidence} from './evidence';
import {home,joints,jointKeys,bound,angular,display,toSI,coordLabel} from './model';
import type {Joint,Coordinate,JointCase} from './model';
import {objectives,concepts,pairExamples,worked,practice,questions,activities,activityIds,questionIds} from './lesson';
import type {Exercise} from './lesson';
import {Assembly,PairTable,ContactFigure} from './Figures';
import JointVisualization from './JointVisualization';
import './lesson.css';
const topicTitle='Links, joints and constrained motion';
const fixed=(n:number,d=2)=>Math.abs(n)<.5*10**(-d)?(0).toFixed(d):n.toFixed(d);
function ExerciseCard({exercise,index,kind,onCase,checkPose,grade,onResult,savedValues,onValues}:{exercise:Exercise;index:number;kind:'Worked example'|'Practice'|'Question';onCase:(s:JointCase)=>void;checkPose?:()=>boolean;grade?:(values:string[])=>boolean;onResult?:(ok:boolean,values:string[])=>void;savedValues?:string[];onValues?:(values:string[])=>void}){
 const [localValues,setLocalValues]=useState<string[]>(()=>exercise.fields.map(()=>'')),[step,setStep]=useState(0),[result,setResult]=useState<'correct'|'incorrect'|'missing'|'pose'|null>(null);
 const values=savedValues??localValues;
 const update=(i:number,v:string)=>{const next=values.map((x,k)=>k===i?v:x);setLocalValues(next);onValues?.(next);setResult(null);};
 const check=()=>{if(values.some(v=>v.trim()==='')){setResult('missing');return;}if(checkPose&&!checkPose()){setResult('pose');return;}
 const ok=grade?grade(values):checkAnswer(exercise,values);
 setResult(ok?'correct':'incorrect');onResult?.(ok,values);};
 return <article className="panel exercise-card"><h3>{kind} {index+1}</h3><p>{exercise.prompt}</p>{exercise.fields.map((f,i)=><label key={f.label} className="joint-field">{f.label}{f.options?<select value={values[i]} onChange={e=>{update(i,e.target.value);}}><option value="">Choose an answer</option>{f.options.map(o=><option key={o}>{o}</option>)}</select>:<input type="number" step="any" value={values[i]} onChange={e=>{update(i,e.target.value);}}/>}</label>)}
 {kind!=='Worked example'&&<><Button tone="primary" onClick={check}>Check {kind==='Question'?'response':'answer'}</Button><p role="status" className="joint-feedback">{result==='correct'?'Correct. '+exercise.explanation:result==='incorrect'?'Not quite. Use the hint and try again.':result==='missing'?'Complete your response first.':result==='pose'?'Set the requested joint and motion in Experiment, pause, then return here.':''}</p></>}
 {kind==='Worked example'?<div className="solution-steps"><Button onClick={()=>setStep(x=>Math.min(x+1,2))} disabled={step===2}>{step===0?'Show first step':'Show result'}</Button>{step>=1&&<div className="solution-step"><h4>Principle</h4><p>{exercise.hint}</p></div>}{step>=2&&<div className="solution-step"><h4>Calculation and interpretation</h4><p>{exercise.explanation}</p></div>}</div>:kind==='Practice'&&result!==null&&result!=='missing'?<details><summary>Show solution</summary><p>{exercise.explanation}</p></details>:null}
 {kind==='Practice'||result==='incorrect'?<details><summary>Hint</summary><p>{exercise.hint}</p></details>:null}
 {exercise.case&&<button onClick={()=>onCase(exercise.case!)}>Try this case in Experiment</button>}
 {checkPose&&<Link to="/lab/M01/experiment">Open Experiment</Link>}</article>;
}
function CoordinateInput({joint,coordinate,value,onCommit,onInvalid}:{joint:Joint;coordinate:Coordinate;value:number;onCommit:(v:number)=>void;onInvalid:(invalid:boolean)=>void}){
 const max=display(coordinate,bound(joint,coordinate)),num=display(coordinate,value),[draft,setDraft]=useState<string|null>(null),[rangeDraft,setRangeDraft]=useState<number|null>(null);
 const dragging=useRef(false);
 const commit=()=>{if(draft===null)return;const n=Number(draft);if(draft.trim()&&Number.isFinite(n)&&Math.abs(n)<=max){onCommit(toSI(coordinate,n));setDraft(null);}else onInvalid(true);};
 const cancelRange=()=>{dragging.current=false;setRangeDraft(null);onInvalid(draft!==null);};
 return <div className="joint-coordinate"><label>{coordLabel[coordinate]} ({angular(coordinate)?'°':'mm'})<input type="range" min={-max} max={max} step={angular(coordinate)?1:.5} value={rangeDraft??num}
 onPointerDown={e=>{dragging.current=true;e.currentTarget.setPointerCapture(e.pointerId);onInvalid(true);}}
 onPointerUp={e=>{if(!dragging.current)return;dragging.current=false;setRangeDraft(null);setDraft(null);onCommit(toSI(coordinate,+e.currentTarget.value));}}
 onPointerCancel={cancelRange} onLostPointerCapture={()=>{if(dragging.current)cancelRange();}}
 onChange={e=>{const n=+e.target.value;if(dragging.current){setRangeDraft(n);onInvalid(true);}else{setDraft(null);onCommit(toSI(coordinate,n));}}}/></label><label className="joint-exact"><span className="sr-only">Exact {coordLabel[coordinate].toLowerCase()}</span><input type="number" min={-max} max={max} step="any" value={draft??fixed(num)} onChange={e=>{setDraft(e.target.value);onInvalid(true);}} onBlur={commit} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();commit();}else if(e.key==='Escape'){setDraft(null);onInvalid(false);}}}/></label></div>;
}
export default function Lab({section}:{section:SectionId}){
 const navigate=useNavigate(),[session]=useState(()=>new JointSession()),[activity,setActivity]=useState(0),[prediction,setPrediction]=useState(''),[submitted,setSubmitted]=useState(false),[observation,setObservation]=useState(''),[recordMessage,setRecordMessage]=useState(''),[activityFeedback,setActivityFeedback]=useState(''),[passed,setPassed]=useState<number[]>([]),[question,setQuestion]=useState(0),[answers,setAnswers]=useState<string[][]>(()=>questions.map(q=>q.fields.map(()=>''))),[comparisons,setComparisons]=useState<Partial<Record<Joint,JointEvidence>>>({}),[guided,setGuided]=useState(true);
 const observationRequest=useRef(0),editedAnswers=useRef(new Set<number>());
 const state=useSyncExternalStore(session.subscribe,session.getSnapshot,session.getSnapshot);
 const {settings:current,history,playing,playbackEpoch,invalid,query,editEpoch}=state;
 const p=query?.data,j=current.joint,valid=!!p&&!playing;
 const unavailable=state.phase==='failed'?'Joint motion unavailable. Reset or change the settings.':invalid.length?'Finish editing the value to view the current pose.':'Preparing joint motion…';
 const change=(next:JointCase)=>{void session.commit(next);};
 const captureComparison=()=>{const s=session.getSnapshot(),q=s.query?.data;if(!submitted||activity!==1||s.playing||!q||!matchesComparison(s.settings.joint,q))return;const c=session.capture();setComparisons(old=>({...old,[s.settings.joint]:c}));};
 const openCase=(next:JointCase)=>{change(next);navigate('/lab/M01/experiment');};
 useEffect(()=>{void session.start();return()=>session.stop();},[session]);
 useEffect(()=>{
  let disposed=false,generation=0;
  const refresh=async()=>{
   const request=++generation;
   try{
    const records=await listRecords(),correct=new Set<number>(),latest=new Map<number,string[]>();
    for(const record of records){
     if(disposed||request!==generation)return;
     if(record.kind!=='attempt'||record.topic!==topicTitle)continue;
     try{
      const presentation=await inspectNotebookRecord(record);
      if(presentation.historical)continue;
      const data=record.data as {question:number;response:string[]};
      const index=data.question-1;
      if(!latest.has(index))latest.set(index,[...data.response]);
      if(presentation.correctQuestion!==undefined)correct.add(presentation.correctQuestion-1);
     }catch{/* Invalid stored records never confer credit or restore responses. */}
    }
    if(disposed||request!==generation)return;
    setPassed([...correct].sort((a,b)=>a-b));
    setAnswers(old=>old.map((values,i)=>editedAnswers.current.has(i)?values:latest.get(i)??questions[i]!.fields.map(()=>'')));
   }catch{if(!disposed&&request===generation)setPassed([]);}
  };
  void refresh();const changed=()=>{void refresh();};window.addEventListener('tomm-notebook-changed',changed);
  return()=>{disposed=true;window.removeEventListener('tomm-notebook-changed',changed);};
 },[]);
 useLayoutEffect(()=>{session.pause();},[session,section]);
 useEffect(()=>{const hide=()=>{if(document.hidden)session.pause();};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide);},[session]);
 useEffect(()=>{
   if(!playing||section!=='experiment')return;
   let id=0,origin:number|null=null,cancelled=false;
   const currentPlay=()=>!cancelled&&session.getSnapshot().playing&&session.getSnapshot().playbackEpoch===playbackEpoch;
   const animate=(now:number)=>{
     if(!currentPlay())return;
     if(document.hidden){session.pause();return;}
     if(origin===null)origin=now;
     else session.tick(now-origin,playbackEpoch);
     if(currentPlay())id=requestAnimationFrame(animate);
   };
   id=requestAnimationFrame(animate);
   return()=>{cancelled=true;cancelAnimationFrame(id);};
 },[session,playing,playbackEpoch,section]);
 const poseMatch=(i:number)=>{const s=session.getSnapshot(),q=s.query?.data;return !s.playing&&!!q&&matchesQuestion(i,s.settings.joint,q);};
 const persistAttempt=(i:number,ok:boolean,values:string[])=>{if(i>=6&&!poseMatch(i))return;const scientific=i>=6?session.capture():undefined;void addRecord({topic:topicTitle,kind:'attempt',note:'Question '+(i+1)+': '+(ok?'Correct':'Try again'),data:{schemaVersion:3,topicId:metadata.id,problemId:questionIds[i]!,question:i+1,correct:ok,response:[...values],modelVersion:metadata.modelApiVersion,contentVersion:metadata.contentVersion,appCommit:__TOMM_BUILD_INFO__.commit,...(scientific?{scientific}:{})}}).then(()=>setRecordMessage('Response saved in your notebook.')).catch(()=>setRecordMessage('Notebook unavailable. Your response is still shown here.'));};
 const observationReady=valid&&!!p&&submitted&&observation.trim().length>0&&(activity===1?(['R','P','C'] as const).every(k=>!!comparisons[k]):activity===3?j==='H'&&Math.abs((p.effective.gRad??0)*180/Math.PI-135)<=.1:true);
 const saveObservation=()=>{if(!observationReady||!session.getSnapshot().query||session.getSnapshot().playing)return;const request=++observationRequest.current;const scientific=activity===3?session.capture():undefined;const note=observation.trim(),comparisonCaptures=activity===1?(['R','P','C'] as const).map(k=>comparisons[k]!):[];void addRecord({topic:topicTitle,kind:'observation',note,data:{schemaVersion:3,topicId:metadata.id,activityId:activityIds[activity]!,activity:activities[activity]!.title,prediction,...(scientific?{scientific}:{}),...(activity===1?{comparisons:comparisonCaptures}:{}),modelVersion:metadata.modelApiVersion,contentVersion:metadata.contentVersion,appCommit:__TOMM_BUILD_INFO__.commit}}).then(()=>{if(request!==observationRequest.current)return;setActivityFeedback((prediction===activities[activity]!.answer?'Your prediction was correct. ':'Compare your prediction with what you observed. ')+activities[activity]!.explanation);setRecordMessage('Observation saved in your notebook.');}).catch(()=>{if(request!==observationRequest.current)return;setActivityFeedback(activities[activity]!.explanation);setRecordMessage('Could not save to the notebook. Keep a copy of your observation.');});};
 const changeActivity=(i:number)=>{if(observation.trim()&&!activityFeedback&&!window.confirm('Discard the unsaved observation?'))return;observationRequest.current++;setComparisons({});setActivity(i);setPrediction('');setSubmitted(false);setObservation('');setActivityFeedback('');setRecordMessage('');};
 return <div className="joint-lesson" data-testid="lesson-content">
 {section==='intro'&&<><div className="lesson-intro"><section className="intro-reading"><h2>Where motion comes from</h2><p>A robot wrist rotates, its carriage slides along a rail, and a screw turns as it advances through a nut. The geometry of each connection decides how the moving body can move.</p><p>Before calculating speed or forces, identify the bodies that move together, the fixed frame and the permitted relative motions. Kinematics studies position, velocity and acceleration; dynamics relates motion to forces.</p><h3>Try this first</h3><p>Hold one hand still. Move the other along an imaginary axis, then twist it. Can you do either without the other? That is the difference between independent and coupled motion.</p><div className="actions"><Link className="primary-link" to="/lab/M01/experiment">Start experiment</Link><Link to="/lab/M01/concepts">Read the concepts</Link></div></section><aside className="intro-reference"><figure className="panel intro-figure"><h2>From a machine to a diagram</h2><Assembly/></figure><section className="intro-objectives"><h2>What you will learn</h2><ul>{objectives.map(x=><li key={x}><CircleCheck size={17} strokeWidth={1.75} aria-hidden="true"/><span>{x}</span></li>)}</ul><p className="muted flex items-center gap-2"><Clock size={16} aria-hidden="true"/>About 75 minutes for the topic</p></section></aside></div></>}
 {section==='concepts'&&<><div className="actions"><ReferenceRail section={section} restricted={false}/></div><div className="concept-flow">{concepts.map(([title,body])=><section className="panel" key={title}><h2>{title}</h2><p>{body}</p>{title==='Links and rigid groups'&&<Assembly/>}{title==='Contact and closure'&&<ContactFigure/>}</section>)}</div><section className="panel"><h2>Compare the six lower pairs</h2><PairTable/><div className="joint-pairs">{jointKeys.map(k=><article key={k}><h3>{joints[k].name}</h3><p>{joints[k].description}</p><p className="muted">{pairExamples[k]}</p><button onClick={()=>openCase(home(k))}>Explore {joints[k].name.toLowerCase()} joint</button></article>)}</div></section></>}
 {section==='experiment'&&<><div className="experiment-task"><div><strong>{guided?activities[activity]!.title:"Explore freely"}</strong><p className="joint-task">{guided?activities[activity]!.task:"Change one coordinate at a time to compare independent and coupled motion."}</p></div><div className="experiment-mode" role="group" aria-label="Experiment mode"><button aria-pressed={guided} onClick={()=>setGuided(true)}>Guided</button><button aria-pressed={!guided} onClick={()=>setGuided(false)}>Explore</button></div></div><Workspace primary={<section className="panel joint-main-stage"><div className="joint-heading"><h2>Joint motion</h2><span>{playing?'Playing':'Paused'}</span></div><Metrics><Metric label="Freedoms">{p?.f??'—'}</Metric><Metric label="Restraints">{p?.c??'—'}</Metric><Metric label="Axial travel"><span data-testid="axial-travel">{p?fixed(p.pM[2]*1000)+' mm':'—'}</span></Metric></Metrics><JointVisualization joint={j} p={p??null} unavailable={unavailable}/><Playback playing={playing} invalid={!p} canUndo={history.length>0} onPlay={()=>session.togglePlay()} onForward={()=>{void session.step(1);}} onBack={()=>{void session.step(-1);}} onUndo={()=>{void session.undo();}} onReset={()=>{void session.reset();}}/></section>} inspector={<section className="panel joint-parameters"><h2>Joint settings</h2><label className="joint-field">Joint type<select aria-label="Joint type" value={j} onChange={e=>change(home(e.target.value as Joint))}>{jointKeys.map(k=><option value={k} key={k}>{joints[k].name}</option>)}</select></label><p>{joints[j].description}</p>{joints[j].coords.length>1&&<label className="joint-field">Animated motion<select value={current.drive} onChange={e=>{void session.setDrive(e.target.value as Coordinate);}}>{joints[j].coords.map(k=><option key={k} value={k}>{coordLabel[k]}</option>)}</select></label>}{joints[j].coords.map(k=><CoordinateInput key={j+'-'+k+'-'+editEpoch} joint={j} coordinate={k} value={k===current.drive?current.q:current.fixedSI[k]!} onCommit={v=>{void session.editCoordinate(k,v);}} onInvalid={bad=>session.setInvalid(k,bad)}/>)}{j==='H'&&<p>Lead: 12 mm/revolution. Axial travel follows the rotation.</p>}<h3>Current position</h3><div data-testid="position">{!p?<p>{unavailable}</p>:<dl className="position-table">{p.pM.map((x,i)=><div key={i}><dt>{['x','y','z'][i]}</dt><dd>{fixed(x*1000)} mm</dd></div>)}</dl>}</div><details><summary>Orientation matrix</summary>{p&&<table className="joint-table"><tbody>{p.R.map((r,i)=><tr key={i}>{r.map((x,k)=><td key={k}>{fixed(x,4)}</td>)}</tr>)}</tbody></table>}</details><details className="joint-assumptions"><summary>Model assumptions</summary><p>Ideal rigid joints. The 2D projection and WebGL 3D view show illustrative geometry, not a contact simulation. Forces, friction and collisions are not calculated.</p></details><ReferenceRail section={section} restricted={guided&&!submitted}/></section>}/>{guided&&<section className="panel guided-panel"><h2>Guided activities</h2><label className="joint-field">Choose an activity<select value={activity} onChange={e=>changeActivity(+e.target.value)}>{activities.map((a,i)=><option key={a.title} value={i}>{a.title}</option>)}</select></label><p>{activities[activity]!.task}</p>{activity===0&&<Assembly quiz={!submitted}/>}{activity===2&&<ContactFigure/>}<label className="joint-field">Your prediction<select disabled={submitted} value={prediction} onChange={e=>setPrediction(e.target.value)}><option value="">Choose a prediction</option>{activities[activity]!.options.map(o=><option key={o}>{o}</option>)}</select></label><button disabled={!prediction||submitted} onClick={()=>{setComparisons({});setSubmitted(true);}}>Record prediction</button>{submitted&&<><label className="joint-field">What did you observe? Explain why.<textarea maxLength={2000} value={observation} onChange={e=>setObservation(e.target.value)} rows={3}/></label>{activity===1&&<div><p>Capture each joint at the stated setting, while paused.</p><ul>{(['R','P','C'] as const).map(k=><li key={k}>{joints[k].name}: {comparisons[k]?'Captured':'Not yet captured'}</li>)}</ul><button disabled={!valid||!p||!matchesComparison(j,p)} onClick={captureComparison}>Capture comparison pose</button></div>}{activity===3&&!observationReady&&<p className="muted">Set the screw to +135° and pause before saving.</p>}<Button tone="primary" disabled={!observationReady} onClick={saveObservation}>Save observation</Button> <button onClick={()=>changeActivity(activity)}>Try again</button><p role="status">{activityFeedback}</p></>}<p role="status">{recordMessage}</p><Link to="/notebook">Open notebook</Link></section>}</>}
 {section==='solve'&&<><h2>Worked examples and practice</h2><p>Study each worked example, then try its companion problem without looking at the solution.</p><div className="joint-cards">{worked.map((e,i)=><div key={i} className="joint-example-pair"><ExerciseCard exercise={e} index={i} kind="Worked example" onCase={openCase}/><ExerciseCard exercise={practice[i]!} index={i} kind="Practice" onCase={openCase}/></div>)}</div></>}
 {section==='assessment'&&<><h2>Check your understanding</h2><p>Try all eight questions. For the final two, set the requested joint in Experiment before answering. You can return and retry.</p><div className="assessment-layout"><div className="panel question-navigation"><h3>Question {question+1} of {questions.length}</h3><nav aria-label="Assessment questions" className="question-grid">{questions.map((_,i)=><Button key={i} aria-label={'Question '+(i+1)+(passed.includes(i)?', correct':'')} aria-current={question===i?'step':undefined} tone={question===i?'primary':'secondary'} onClick={()=>setQuestion(i)}>{i+1}{passed.includes(i)?' ✓':''}</Button>)}</nav><div className="actions"><Button disabled={question===0} onClick={()=>setQuestion(q=>q-1)}>Previous question</Button><Button disabled={question===questions.length-1} onClick={()=>setQuestion(q=>q+1)}>Next question</Button></div></div><ExerciseCard key={question} exercise={questions[question]!} index={question} kind="Question" savedValues={answers[question]!} onValues={values=>{editedAnswers.current.add(question);setAnswers(old=>old.map((v,i)=>i===question?values:v));}} onCase={openCase} {...(question>=6?{checkPose:()=>poseMatch(question)}:{})} grade={values=>checkModelAnswer(question,values,session.getSnapshot().query?.data)} onResult={(ok,values)=>persistAttempt(question,ok,values)}/></div><section className="learning-progress"><h2>Learning progress from saved responses</h2>{objectives.map((o,i)=><p key={o}>{o}: <strong>{Number(passed.includes(i*2))+Number(passed.includes(i*2+1))}/2 correct</strong></p>)}<p role="status">{recordMessage}</p><Link to="/notebook">Review saved responses</Link></section></>}
 {section==='summary'&&<section className="summary-reading"><h2>Key ideas and reference</h2><ul><li>Count rigid groups, including the frame. A chain may be open or closed.</li><li>Classify motion, nominal contact and closure separately.</li><li>For a single ideal spatial joint, f = 6 − c.</li><li>For a screw with positive lead, s = Lθ/(2π) in radians, or Lθ/360° in degrees.</li><li>State the geometry and load assumptions before classifying a real connection.</li></ul><PairTable/><p>Example: a 12 mm lead screw rotated −90° retracts by 3 mm. Its turn and travel are coupled.</p><h3>Glossary</h3><p><strong>Frame:</strong> reference body. <strong>Joint:</strong> a connection restricting relative motion. <strong>Freedom:</strong> independent coordinate. <strong>Lead:</strong> travel in one revolution. <strong>Closure:</strong> how contact is maintained.</p><button onClick={()=>window.print()}>Print reference</button> <Link to="/lab/M02/intro">Next: Mobility and mechanisms</Link></section>}
 </div>;
}
