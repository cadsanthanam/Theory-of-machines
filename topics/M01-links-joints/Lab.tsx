import {ReferenceRail} from './ReferenceRail';
import {CircleCheck,Clock} from 'lucide-react';
import {Button} from '../../src/shared/ui/Button';
import {useEffect,useLayoutEffect,useState,useSyncExternalStore} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import type {SectionId} from '../../src/shared/catalogue';
import {addRecord} from '../../src/shared/review-notebook';
import {JointSession} from './session';
import {metadata} from './topic';
import {checkAnswer,checkModelAnswer,matchesQuestion} from './evidence';
import {home,joints,jointKeys} from './model';
import type {JointCase} from './model';
import {objectives,concepts,pairExamples,worked,practice,questions,questionIds} from './lesson';
import type {Exercise} from './lesson';
import {Assembly,PairTable,ContactFigure} from './Figures';
import {TryJoint} from './TryJoint';
import './lesson.css';
const topicTitle='Links, joints and constrained motion';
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
export default function Lab({section}:{section:SectionId}){
 const navigate=useNavigate(),[session]=useState(()=>new JointSession()),[recordMessage,setRecordMessage]=useState(''),[passed,setPassed]=useState<number[]>([]),[question,setQuestion]=useState(0),[answers,setAnswers]=useState<string[][]>(()=>questions.map(q=>q.fields.map(()=>'')));
 const state=useSyncExternalStore(session.subscribe,session.getSnapshot,session.getSnapshot);
 const {playing}=state;
 const change=(next:JointCase)=>{void session.commit(next);};
 const openCase=(next:JointCase)=>{change(next);navigate('/lab/M01/experiment');};
 useEffect(()=>{void session.start();return()=>session.stop();},[session]);
 useLayoutEffect(()=>{session.pause();},[session,section]);
 useEffect(()=>{const hide=()=>{if(document.hidden)session.pause();};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide);},[session]);
 useEffect(()=>{if(!playing||section!=='experiment')return;let id=0,last:number|null=null;
   const animate=(now:number)=>{if(document.hidden){session.pause();return;}if(last===null)last=now;else if(now-last>=40){session.tick();last=now;}id=requestAnimationFrame(animate);};
   id=requestAnimationFrame(animate);return()=>cancelAnimationFrame(id);
 },[session,playing,section]);
 const poseMatch=(i:number)=>{const s=session.getSnapshot(),q=s.query?.data;return !s.playing&&!!q&&matchesQuestion(i,s.settings.joint,q);};
 const persistAttempt=(i:number,ok:boolean,values:string[])=>{if(i>=6&&!poseMatch(i))return;const scientific=i>=6?session.capture():undefined;setPassed(old=>ok?[...new Set([...old,i])]:old);void addRecord({topic:topicTitle,kind:'attempt',note:'Question '+(i+1)+': '+(ok?'Correct':'Try again'),data:{schemaVersion:3,topicId:metadata.id,problemId:questionIds[i]!,question:i+1,correct:ok,response:[...values],modelVersion:metadata.modelApiVersion,contentVersion:metadata.contentVersion,appCommit:__TOMM_BUILD_INFO__.commit,...(scientific?{scientific}:{})}}).then(()=>setRecordMessage('Response saved in your notebook.')).catch(()=>setRecordMessage('Notebook unavailable. Your response is still shown here.'));};
 return <div className="joint-lesson" data-testid="lesson-content">
 {section==='intro'&&<><div className="lesson-intro"><section className="intro-reading"><h2>Where motion comes from</h2><p>A robot wrist rotates, its carriage slides along a rail, and a screw turns as it advances through a nut. The geometry of each connection decides how the moving body can move.</p><p>Before calculating speed or forces, identify the bodies that move together, the fixed frame and the permitted relative motions. Kinematics studies position, velocity and acceleration; dynamics relates motion to forces.</p><h3>Try this first</h3><p>Hold one hand still. Move the other along an imaginary axis, then twist it. Can you do either without the other? That is the difference between independent and coupled motion.</p><div className="actions"><Link className="primary-link" to="/lab/M01/experiment">Start experiment</Link><Link to="/lab/M01/concepts">Read the concepts</Link></div></section><aside className="intro-reference"><figure className="panel intro-figure"><h2>From a machine to a diagram</h2><Assembly/></figure><section className="intro-objectives"><h2>What you will learn</h2><ul>{objectives.map(x=><li key={x}><CircleCheck size={17} strokeWidth={1.75} aria-hidden="true"/><span>{x}</span></li>)}</ul><p className="muted flex items-center gap-2"><Clock size={16} aria-hidden="true"/>About 75 minutes for the topic</p></section></aside></div></>}
 {section==='concepts'&&<><div className="actions"><ReferenceRail section={section} restricted={false}/></div><div className="concept-flow">{concepts.map(([title,body])=><section className="panel" key={title}><h2>{title}</h2><p>{body}</p>{title==='Links and rigid groups'&&<Assembly/>}{title==='Contact and closure'&&<ContactFigure/>}</section>)}</div><section className="panel"><h2>Compare the six lower pairs</h2><PairTable/><div className="joint-pairs">{jointKeys.map(k=><article key={k}><h3>{joints[k].name}</h3><p>{joints[k].description}</p><p className="muted">{pairExamples[k]}</p><button onClick={()=>openCase(home(k))}>Explore {joints[k].name.toLowerCase()} joint</button></article>)}</div></section></>}
 {section==='experiment'&&<TryJoint session={session} state={state}/>}
 {section==='solve'&&<><h2>Worked examples and practice</h2><p>Study each worked example, then try its companion problem without looking at the solution.</p><div className="joint-cards">{worked.map((e,i)=><div key={i} className="joint-example-pair"><ExerciseCard exercise={e} index={i} kind="Worked example" onCase={openCase}/><ExerciseCard exercise={practice[i]!} index={i} kind="Practice" onCase={openCase}/></div>)}</div></>}
 {section==='assessment'&&<><h2>Check your understanding</h2><p>Try all eight questions. For the final two, set the requested joint in Experiment before answering. You can return and retry.</p><div className="assessment-layout"><div className="panel question-navigation"><h3>Question {question+1} of {questions.length}</h3><nav aria-label="Assessment questions" className="question-grid">{questions.map((_,i)=><Button key={i} aria-label={'Question '+(i+1)+(passed.includes(i)?', correct':'')} aria-current={question===i?'step':undefined} tone={question===i?'primary':'secondary'} onClick={()=>setQuestion(i)}>{i+1}{passed.includes(i)?' ✓':''}</Button>)}</nav><div className="actions"><Button disabled={question===0} onClick={()=>setQuestion(q=>q-1)}>Previous question</Button><Button disabled={question===questions.length-1} onClick={()=>setQuestion(q=>q+1)}>Next question</Button></div></div><ExerciseCard key={question} exercise={questions[question]!} index={question} kind="Question" savedValues={answers[question]!} onValues={values=>setAnswers(old=>old.map((v,i)=>i===question?values:v))} onCase={openCase} {...(question>=6?{checkPose:()=>poseMatch(question)}:{})} grade={values=>checkModelAnswer(question,values,session.getSnapshot().query?.data)} onResult={(ok,values)=>persistAttempt(question,ok,values)}/></div><section className="learning-progress"><h2>Learning progress in this visit</h2>{objectives.map((o,i)=><p key={o}>{o}: <strong>{Number(passed.includes(i*2))+Number(passed.includes(i*2+1))}/2 correct</strong></p>)}<p role="status">{recordMessage}</p><Link className="touch-link" to="/notebook">Review saved responses</Link></section></>}
 {section==='summary'&&<section className="summary-reading"><h2>Key ideas and reference</h2><ul><li>Count rigid groups, including the frame. A chain may be open or closed.</li><li>Classify motion, nominal contact and closure separately.</li><li>For a single ideal spatial joint, f = 6 − c.</li><li>For a screw with positive lead, s = Lθ/(2π) in radians, or Lθ/360° in degrees.</li><li>State the geometry and load assumptions before classifying a real connection.</li></ul><PairTable/><p>Example: a 12 mm lead screw rotated −90° retracts by 3 mm. Its turn and travel are coupled.</p><h3>Glossary</h3><p><strong>Frame:</strong> reference body. <strong>Joint:</strong> a connection restricting relative motion. <strong>Freedom:</strong> independent coordinate. <strong>Lead:</strong> travel in one revolution. <strong>Closure:</strong> how contact is maintained.</p><button onClick={()=>window.print()}>Print reference</button> <Link className="touch-link" to="/lab/M02/intro">Next: Mobility and mechanisms</Link></section>}
 </div>;
}
