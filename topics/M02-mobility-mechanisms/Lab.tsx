import {useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import type {SectionId} from '../../src/shared/catalogue';
import {Workspace} from '../../src/shared/ui/Workspace';
import {downloadText} from '../../src/shared/review-notebook';
import {immutableJson} from '../../src/shared/scientific-run';
import type {ReviewRecord,NotebookPresentation} from '../../src/shared/notebook-codec';
import {recordExposure,recordFormativeAttempt} from '../../src/shared/learning-history-store';
import {LEARNING_ATTEMPT_NOT_SAVED,LEARNING_STORAGE_BLOCKED,topicLearningKey,useLearningGuard,usePersistedAssistance} from '../../src/shared/use-learning-history';
import {findCase} from './catalogue';
import {activities,problems,reading,objectives,initialExplore,guidedNames,protectedCase,guidedReveal,predictionPrompts,contentVersion} from './lesson';
import type {Block,Problem} from './lesson';
import {checkFields,checkProblem,checkStar,completeResponse} from './answers';
import type {Response} from './answers';
import {CaseFigure,Blocks,Fields,StarFields,Ledger} from './Figures';
import {MobilitySession} from './session';
import {encodeCase,decodeCase} from './share';
import {predictionFields,validPrediction,validStarPrediction,validateCapture,saveExplore,saveExploreDiagnostic,saveGuided,saveDiagnostic,saveActivity,recordBackup,inspectNotebookRecord} from './evidence';
import type {Capture,DiagnosticCapture,StarResponse,StudyText} from './evidence';
import type {MobilityRun} from './run';
import './lesson.css';

const emptyStar=():StarResponse=>({anchor:'',edges:[]});
const commit=()=>__TOMM_BUILD_INFO__.commit;
const studyPath=(id:string)=>'/lab/M02/experiment?case='+encodeCase(id);
const cast=(v:unknown)=>v as Block[];
const emptyStudy=():StudyText=>({prediction:'',observation:'',conclusion:''});
const m02Key=(id:string,reserve?:boolean)=>topicLearningKey('M02',contentVersion,id,reserve?'reserve':'primary');
function StudyProblem({problem,values,setValues,exposed,studiedInVisit,persistedExposed,onExpose,onStudy}:{problem:Problem;values:Response;setValues:(v:Response)=>void;exposed:boolean;studiedInVisit:boolean;persistedExposed:boolean;onExpose:()=>void;onStudy:()=>Promise<boolean>}){
 const [hint,setHint]=useState(0),[steps,setSteps]=useState(0),[feedback,setFeedback]=useState<'correct'|'incorrect'|'missing'|null>(null),[attemptNote,setAttemptNote]=useState('');
 const worked=problem.kind==='worked-not-scored';
 const solution=problem.solution;
 const key=m02Key(problem.id,problem.reserve);
 const guard=useLearningGuard('M02:problem:'+problem.id);
 const reveal=()=>{
  if(guard.busy)return;
  if(!worked&&!exposed&&!window.confirm('Study the solution? This reveals the answer.'))return;
  void guard.expose(key,'solution',()=>{onExpose();setSteps(solution.length);});
 };
 const check=()=>{
  if(guard.busy)return;
  if(!completeResponse(problem.fields,values)){setFeedback('missing');setAttemptNote('');return;}
  void guard.run(async current=>{
   const correct=checkProblem(problem,values);
   const saved=await guard.attempt(key,correct);
   if(!current())return;
   setFeedback(correct?'correct':'incorrect');
   if(correct){
    try{
     await recordExposure(key,'solution');
     if(!current())return;
     onExpose();setSteps(solution.length);
     setAttemptNote(saved?'':LEARNING_ATTEMPT_NOT_SAVED);
    }catch{
     if(current())setAttemptNote(LEARNING_STORAGE_BLOCKED);
    }
   }else{
    setAttemptNote(saved?'':LEARNING_ATTEMPT_NOT_SAVED);
   }
  });
 };
 return <article className="m02-problem" data-problem-id={problem.id}><h3>{problem.title}</h3><p>{problem.question}</p><CaseFigure key={problem.caseId} caseId={problem.caseId} alt={problem.alt} fields={problem.fields} response={values} onChange={v=>{setValues(v);setFeedback(null);setAttemptNote('');}}/>
 {worked?<div className="m02-actions"><button onClick={()=>{if(steps>0)setSteps(v=>Math.min(v+1,solution.length));else void guard.expose(key,'solution',()=>setSteps(v=>Math.min(v+1,solution.length)));}} disabled={guard.busy||steps===solution.length}>Show next worked step</button></div>:<>
 <Fields caseId={problem.caseId} fields={problem.fields} value={values} onChange={v=>{setValues(v);setFeedback(null);setAttemptNote('');}}/>
 <p className="m02-caption">{studiedInVisit?'Answer studied in this visit. ':persistedExposed?'Prior study exposure recorded in this browser. ':' '}Study check only; independent completion is not recorded.</p>
 <div className="m02-actions"><button disabled={guard.busy} onClick={check}>Check response</button><button disabled={guard.busy||hint>=problem.hints.length} onClick={()=>void guard.expose(key,'hint',()=>setHint(h=>h+1))}>Hint</button><button disabled={guard.busy} onClick={()=>{guard.cancel();setValues({});setFeedback(null);setAttemptNote('');setSteps(0);}}>Retry</button><button disabled={guard.busy||exposed&&steps===solution.length} onClick={reveal}>Reveal solution</button></div>
 {hint>0&&problem.hints.slice(0,hint).map((h,i)=><div key={i} className="m02-hint"><Blocks blocks={h} role="prompt"/></div>)}
 <div role="status">{feedback==='missing'?'Complete each requested response first.':feedback==='correct'?(attemptNote===LEARNING_STORAGE_BLOCKED?'Correct reasoning. '+LEARNING_STORAGE_BLOCKED:'Correct reasoning. Study the solution below.'):feedback==='incorrect'?<Blocks blocks={problem.feedback} role="prompt"/>:null}{feedback!=='correct'&&attemptNote?` ${attemptNote}`:''}</div></>}
 {((worked&&steps>0)||(!worked&&exposed&&steps>0))&&<section aria-label="Solution"><h4>Solution</h4><Blocks blocks={solution.slice(0,steps)} role="solution"/></section>}
 {guard.error&&<p role="alert">{guard.error}</p>}
 <button disabled={guard.busy} onClick={()=>void onStudy()}>{worked||exposed?'Open exact arrangement in Experiment':'Study this case (reveals answer)'}</button></article>;
}
export default function Lab({section}:{section:SectionId}){
 const [session]=useState(()=>new MobilitySession()),state=useSyncExternalStore(session.subscribe,session.getSnapshot,session.getSnapshot);
 const [mode,setMode]=useState<'guided'|'explore'>('guided'),[activityId,setActivityId]=useState('M02-A001');
 const [allowedStudy,setAllowedStudy]=useState<string[]>([]),[exposed,setExposed]=useState<string[]>([]);
 const [answers,setAnswers]=useState<Record<string,Response>>({}),[question,setQuestion]=useState('M02-P009');
 const [prediction,setPrediction]=useState<Response>({}),[submitted,setSubmitted]=useState<Response|null>(null),[observation,setObservation]=useState<Response>({});
 const [star,setStar]=useState<StarResponse>(emptyStar),[predictedStar,setPredictedStar]=useState<StarResponse|null>(null),[observedStar,setObservedStar]=useState<StarResponse>(emptyStar);
 const [captures,setCaptures]=useState<Record<string,ReviewRecord>>({}),[diagnostic,setDiagnostic]=useState<ReviewRecord|null>(null);
 const [study,setStudy]=useState<StudyText>(emptyStudy),[diagnosticReason,setDiagnosticReason]=useState(''),[savedRecord,setSavedRecord]=useState<{record:ReviewRecord;view:NotebookPresentation}|null>(null);
 const [comparison,setComparison]=useState(''),[note,setNote]=useState(''),[message,setMessage]=useState(''),[savedActivities,setSavedActivities]=useState<string[]>([]),[savedCurrent,setSavedCurrent]=useState(false);
 const [shareLink,setShareLink]=useState('');
 const [baseline,setBaseline]=useState<MobilityRun|null>(null),[busy,setBusy]=useState(false),[pendingLink,setPendingLink]=useState<string|null>(null),[linkError,setLinkError]=useState('');
 const navigate=useNavigate(),location=useLocation(),processed=useRef(''),saving=useRef(false),captureScope=useRef(0);
 const studyGuard=useLearningGuard('M02:study');
 const guidedGuard=useLearningGuard('M02:guided:'+activityId+':'+state.caseId);
 const history=usePersistedAssistance('M02',contentVersion);
 const isExposed=(id:string,reserve?:boolean)=>exposed.includes(id)||history.hasExposure(id,reserve?'reserve':'primary','solution')||history.hasExposure(id,reserve?'reserve':'primary','case');
 async function displaySaved(record:ReviewRecord,scope:number){const view=await inspectNotebookRecord(record);if(scope===captureScope.current)setSavedRecord({record,view});}
 async function downloadSaved(record:ReviewRecord){try{downloadText(await recordBackup(record),'mobility-observation.json');}catch{setMessage('Unable to export this observation.');}}
 const activity=activities.find(a=>a.id===activityId)!;
 const allowed=mode==='guided'?activity.cases:[...new Set([...initialExplore,...allowedStudy])];
 const activeObservation=activity.observations.find(o=>o.caseId===state.caseId);
 const visible=!linkError&&!pendingLink&&(mode==='explore'||submitted!==null)&&state.phase!=='pending'&&state.phase!=='failed';
 const current=state.run?.result.status==='valid'?state.run.result.data:null;
 const caseId=state.caseId;
 useEffect(()=>{void session.start();return()=>session.stop();},[session]);
 function clearCurrent(){captureScope.current++;setShareLink('');setPrediction({});setSubmitted(null);setObservation({});setStar(emptyStar());setPredictedStar(null);setObservedStar(emptyStar());setNote('');setStudy(emptyStudy());setDiagnosticReason('');setSavedRecord(null);setMessage('');setSavedCurrent(false);}
 function confirmDiscard(){return savedCurrent||!Object.keys(prediction).length&&!submitted&&!note.trim()&&!Object.values(study).some(s=>s.trim())||window.confirm('Discard the unsaved response for this arrangement?');}
 function clearCaseLink(){if(location.search){processed.current='';navigate('/lab/M02/experiment',{replace:true});}}
 function selectCase(id:string,list:readonly string[]=allowed){if(busy||pendingLink||!confirmDiscard())return;clearCurrent();clearCaseLink();void session.select(id,list);}
 function changeActivity(id:string){const next=activities.find(a=>a.id===id);if(!next||busy||!confirmDiscard())return;setActivityId(id);setMode('guided');setBaseline(null);session.clearHistory();clearCurrent();clearCaseLink();void session.select(next.initial,next.cases);}
 function changeMode(next:'guided'|'explore'){if(mode===next||busy||!confirmDiscard())return;setMode(next);setBaseline(null);session.clearHistory();clearCurrent();clearCaseLink();void session.select(next==='guided'?activity.initial:'M02-F01',next==='guided'?activity.cases:[...initialExplore,...allowedStudy]);}
 function expose(id:string){setExposed(old=>old.includes(id)?old:[...old,id]);}
 async function openStudy(problem:Problem,confirmed=false):Promise<boolean>{
  if(busy||studyGuard.busy||!confirmDiscard())return false;
  if(!confirmed&&problem.kind!=='worked-not-scored'&&!isExposed(problem.id,problem.reserve)&&!window.confirm('Study this arrangement? The answer will be revealed.'))return false;
  return studyGuard.expose(m02Key(problem.id,problem.reserve),'case',()=>{
   expose(problem.id);setPendingLink(null);setLinkError('');
   setAllowedStudy(old=>old.includes(problem.caseId)?old:[...old,problem.caseId]);setMode('explore');clearCurrent();setBaseline(null);session.clearHistory();
   processed.current='?case='+encodeCase(problem.caseId);
   void session.select(problem.caseId,[...initialExplore,...allowedStudy,problem.caseId]);navigate(studyPath(problem.caseId));
  });
 }
 useEffect(()=>{
  if(section!=='experiment')return;
  const params=new URLSearchParams(location.search),encoded=params.get('case');
  if(!encoded&&!params.has('case')){processed.current='';setPendingLink(null);setLinkError('');return;}
  if(location.search===processed.current)return;
  try{
   if(params.getAll('case').length!==1||[...params.keys()].some(k=>k!=='case'))throw Error('Invalid case link.');
   const id=decodeCase(encoded),p=protectedCase(id);
   if(p){
    if(history.status==='pending')return;
    processed.current=location.search;
    if(history.status!=='ready'||!isExposed(p.id,p.reserve)){setPendingLink(id);return;}
   }else{
    processed.current=location.search;
   }
   if(!confirmDiscard()){processed.current='';navigate('/lab/M02/experiment',{replace:true});return;}
   setMode('explore');setPendingLink(null);setLinkError('');setAllowedStudy(old=>old.includes(id)?old:[...old,id]);clearCurrent();setBaseline(null);session.clearHistory();void session.select(id,[...initialExplore,id]);
  }catch{processed.current=location.search;setLinkError('This case link is not supported. Choose a listed arrangement.');setPendingLink(null);clearCurrent();setBaseline(null);void session.select('invalid',[]);}
 // Case link handling waits for initial learning-history hydration on protected cases and never bypasses confirmation on storage errors.
 },[section,location.search,session,history,exposed,confirmDiscard,navigate]);
 function revealShareLink(){if(!visible)return;const url=new URL(window.location.href);url.hash=studyPath(caseId);setShareLink(url.href);}
 async function submitPrediction(){
  if(guidedGuard.busy||!activeObservation||!validPrediction(activityId,caseId,prediction)||state.phase==='pending'||state.phase==='failed'){if(!guidedGuard.busy)setMessage('Complete the requested prediction first.');return;}
  if(activityId==='M02-A002'&&(typeof prediction.commonJoint!=='string'||!star.edges.length||!validStarPrediction(caseId,prediction.commonJoint,star))){setMessage('Choose a reference member and mark its connections.');return;}
  await guidedGuard.expose(m02Key(activityId),'case',()=>{
   setSubmitted(immutableJson(prediction));setPredictedStar(activityId==='M02-A002'?immutableJson(star):null);setObservation({});setObservedStar(emptyStar());setMessage('Prediction recorded. Inspect the result and enter your observation.');
  });
 }
 async function saveCurrent(){
  if(saving.current||busy||!visible)return;const scope=captureScope.current;saving.current=true;setBusy(true);
  try{
   if(mode==='explore'){if(protectedCase(caseId))throw Error('Protected study results cannot be recorded.');const record=state.run?await saveExplore(state.run,study,commit()):caseId==='M02-F15'&&state.phase==='diagnostic'?await saveExploreDiagnostic(study,diagnosticReason,commit()):null;if(!record)throw Error('Choose a valid arrangement or the listed guide diagnostic.');await displaySaved(record,scope);setSavedCurrent(true);setMessage('Observation saved.');return;}
   if(!submitted||!activeObservation)throw Error('Submit your prediction first.');
   if(activeObservation.diagnostic){
    if(state.phase!=='diagnostic'||state.diagnostic?.diagnostics[0]?.code!=='INCOMPATIBLE_GUIDES')throw Error('The current diagnostic is unavailable.');
    if(observation.reason!=='conflict')throw Error('Check whether both offsets can be satisfied together.');
    const c:DiagnosticCapture={caseId:'M02-F15',prediction:submitted,reason:'incompatible-offsets'};const record=await saveDiagnostic(c,commit());setDiagnostic(record);await displaySaved(record,scope);setSavedCurrent(true);setMessage('Diagnostic acknowledgement saved.');return;
   }
   if(!state.run||state.run.input.parametersSI.caseId!==caseId)throw Error('A current valid arrangement is required.');
   if(!checkFields(caseId,activeObservation.fields,observation,state.run.result.data??{}))throw Error('Review the ledger and correct your observation.');
   if(activityId==='M02-A002'&&(typeof observation.commonJoint!=='string'||!checkStar(caseId,observation.commonJoint,observedStar.anchor,observedStar.edges)))throw Error('Choose a reference member and mark one connection to each other member.');
   const capture:Capture=immutableJson({caseId,prediction:submitted,observation,run:state.run,...(activityId==='M02-A002'&&predictedStar?{predictionStar:predictedStar,observationStar:observedStar}:{})});
   if(!validateCapture(activityId,capture))throw Error('Review the required selections and observation.');
   const record=await saveGuided(activityId,capture,note,commit());const histSaved=await recordFormativeAttempt(m02Key(activityId),true).then(()=>true,()=>false);setCaptures(old=>({...old,[caseId]:record}));await displaySaved(record,scope);setSavedCurrent(true);setMessage(histSaved?'Observation saved.':'Observation saved in notebook. '+LEARNING_ATTEMPT_NOT_SAVED);
  }catch(error){setMessage(error instanceof Error?error.message:'Unable to save observation.');}finally{saving.current=false;setBusy(false);}
 }
 async function finishActivity(){if(saving.current||busy||guidedGuard.busy)return;const scope=captureScope.current;saving.current=true;setBusy(true);try{const records=activity.cases.flatMap(id=>id==='M02-F15'?(diagnostic?[diagnostic]:[]):captures[id]?[captures[id]!]:[]);await recordExposure(m02Key(activityId),'solution').catch(()=>{throw Error(LEARNING_STORAGE_BLOCKED);});const record=await saveActivity(activityId,records,activityId==='M02-A001'?comparison:'',commit());await displaySaved(record,scope);setSavedActivities(old=>old.includes(activityId)?old:[...old,activityId]);setMessage('Investigation completed and saved.');}catch(error){setMessage(error instanceof Error?error.message:'Unable to save investigation.');}finally{saving.current=false;setBusy(false);}}
 const problemView=(p:Problem)=><StudyProblem key={p.id} problem={p} values={answers[p.id]??{}} setValues={v=>setAnswers(old=>({...old,[p.id]:v}))} exposed={isExposed(p.id,p.reserve)} studiedInVisit={exposed.includes(p.id)} persistedExposed={history.hasExposure(p.id,p.reserve?'reserve':'primary')} onExpose={()=>expose(p.id)} onStudy={()=>openStudy(p)}/>;
 const assessment=problems.filter(p=>p.kind==='assessment'&&(!p.reserve||isExposed('M02-P'+String(Number(p.id.slice(-3))-4).padStart(3,'0'))||isExposed(p.id,true)));
 const q=assessment.find(p=>p.id===question)??assessment[0]!;
 const currentName=mode==='guided'?(guidedNames[caseId]??findCase(caseId)?.name):findCase(caseId)?.name;
 const observationFields=activeObservation?.diagnostic?[{key:'reason',label:'Explain the guide requirements',kind:'reason' as const,reason:'incompatible-offsets',options:[{id:'count-proves-assembly',text:'The count establishes a feasible assembly.'},{id:'conflict',text:'The same coordinate cannot satisfy two different required values.'}]}]:activeObservation?.fields??[];
 const activityComplete=activity.observations.filter(o=>!o.diagnostic).every(o=>captures[o.caseId])&&(!activity.observations.some(o=>o.diagnostic)||diagnostic!==null)&&(activityId!=='M02-A001'||comparison==='one-added');
 return <div className="m02-lab" data-testid="lesson-content">
 {section==='intro'&&<><Blocks blocks={cast(reading.intro)}/><Link className="primary-link" to="/lab/M02/experiment">Start investigation</Link></>}
 {section==='concepts'&&<>{reading.concepts.map(c=><section key={c.id} className="m02-reading">{c.id==='concepts/limits'?<><Blocks blocks={cast(c.blocks).filter(b=>b.kind!=='heading'||!b.text.startsWith('Optional advanced')) .slice(0,cast(c.blocks).findIndex(b=>b.kind==='heading'&&b.text.startsWith('Optional advanced')))}/><details><summary>Optional advanced explanation</summary><Blocks blocks={cast(c.blocks).slice(cast(c.blocks).findIndex(b=>b.kind==='heading'&&b.text.startsWith('Optional advanced')))}/></details></>:<Blocks blocks={cast(c.blocks)}/>}</section>)}</>}
 {section==='experiment'&&<><h2>Investigate mechanism mobility</h2><Blocks blocks={mode==='guided'?reading.experiment:reading.explore}/>
 {linkError&&<div><p role="alert">{linkError}</p><button onClick={()=>{setLinkError('');setMode('guided');clearCurrent();void session.select(activity.initial,activity.cases);navigate('/lab/M02/experiment');}}>Return to the starting arrangement</button></div>}{pendingLink&&<div><p>Study a reserved arrangement? Opening it reveals its answer.</p><button disabled={studyGuard.busy} onClick={()=>{const p=protectedCase(pendingLink);if(p)void openStudy(p,true);}}>Study this case (reveals answer)</button><button onClick={()=>{setPendingLink(null);navigate('/lab/M02/experiment');}}>Cancel</button>{studyGuard.error&&<p role="alert">{studyGuard.error}</p>}</div>}
 {!pendingLink&&<><div className="m02-actions"><button aria-pressed={mode==='guided'} disabled={busy} onClick={()=>changeMode('guided')}>Guided</button><button aria-pressed={mode==='explore'} disabled={busy} onClick={()=>changeMode('explore')}>Explore</button></div>
 {mode==='guided'&&<><label>Investigation<select aria-label="Investigation" value={activityId} disabled={busy} onChange={e=>changeActivity(e.target.value)}>{activities.map(a=><option key={a.id} value={a.id}>{a.title}</option>)}</select></label><p>{predictionPrompts[activity.id]}</p>{savedActivities.includes(activityId)&&<details><summary>Review investigation instructions</summary><Blocks blocks={activity.instructions} role="solution"/></details>}</>}
 <Workspace layout="calculation-first" primary={<>{!linkError&&!pendingLink&&state.phase!=='failed'&&state.phase!=='pending'&&<><h3>{currentName??'Arrangement'}</h3><CaseFigure key={caseId+(submitted?':observe':':predict')} caseId={caseId} fields={mode==='guided'&&activeObservation?(submitted?observationFields:predictionFields(activityId,caseId)):[]} response={submitted?observation:prediction} onChange={v=>{if(submitted){if(v.commonJoint!==observation.commonJoint)setObservedStar(emptyStar());setObservation(v);setSavedRecord(null);}else{if(v.commonJoint!==prediction.commonJoint)setStar(emptyStar());setPrediction(v);}setSavedCurrent(false);}} {...(visible&&current?{data:current}:{})} disabled={busy}/></>}
 {visible&&state.phase==='ready'&&current&&<Ledger caseId={caseId} data={current}/>}
 {visible&&state.phase==='diagnostic'&&state.diagnostic?.data&&<Ledger caseId={caseId} data={state.diagnostic.data} diagnostic/>}
 {state.phase==='failed'&&!linkError&&<p role="alert">{state.message}</p>}
 {state.phase==='pending'&&!pendingLink&&<p role="status">Preparing arrangement…</p>}
 {mode==='guided'&&!visible&&state.phase!=='failed'&&<p>Submit your prediction to view the mobility ledger.</p>}</>}
 inspector={<><label>Arrangement<select aria-label="Arrangement" value={caseId} disabled={busy} onChange={e=>selectCase(e.target.value)}>{allowed.map(id=><option key={id} value={id}>{mode==='guided'?guidedNames[id]??findCase(id)?.name:findCase(id)?.name}</option>)}</select></label>
 <div className="m02-actions"><button disabled={busy} onClick={()=>{if(confirmDiscard()){clearCurrent();clearCaseLink();void session.reset(mode==='guided'?activity.initial:'M02-F01',allowed);}}}>Reset</button><button disabled={busy||!state.history.length||!allowed.includes(state.history.at(-1)??'')} onClick={()=>{if(confirmDiscard()){clearCurrent();clearCaseLink();void session.undo(allowed);}}}>Undo</button></div>
 {!pendingLink&&!linkError&&mode==='guided'&&activeObservation&&state.phase!=='failed'&&(!submitted?<><h3>Prediction</h3><Fields caseId={caseId} fields={predictionFields(activityId,caseId)} value={prediction} onChange={v=>{if(v.commonJoint!==prediction.commonJoint)setStar(emptyStar());setPrediction(v);setSavedCurrent(false);}}/>
 {activityId==='M02-A002'&&<StarFields caseId={caseId} jointId={String(prediction.commonJoint??'')} anchor={star.anchor} edges={star.edges} onChange={(anchor,edges)=>{setStar({anchor,edges});setSavedCurrent(false);}}/>}
 <button disabled={busy||guidedGuard.busy||state.phase==='pending'} onClick={()=>void submitPrediction()}>Submit prediction</button>{guidedGuard.error&&<p role="alert">{guidedGuard.error}</p>}</>:<>
 <h3>Observation</h3><Fields caseId={caseId} fields={observationFields} value={observation} onChange={v=>{if(v.commonJoint!==observation.commonJoint)setObservedStar(emptyStar());setObservation(v);setSavedCurrent(false);setSavedRecord(null);}} disabled={busy}/>
 {activityId==='M02-A002'&&<StarFields caseId={caseId} jointId={String(observation.commonJoint??'')} anchor={observedStar.anchor} edges={observedStar.edges} onChange={(anchor,edges)=>{setObservedStar({anchor,edges});setSavedCurrent(false);setSavedRecord(null);}} disabled={busy}/>}
 {visible&&activityId==='M02-A004'&&<Blocks blocks={guidedReveal['M02-A004/'+caseId.slice(-3)+(activeObservation.diagnostic?'-diagnostic':'-observation')]??[]} role="solution"/>}
 </>)}
 {visible&&mode==='explore'&&!protectedCase(caseId)&&(state.run||caseId==='M02-F15'&&state.phase==='diagnostic')&&<fieldset disabled={busy} className="m02-fields"><legend>Record your investigation</legend>{(['prediction','observation','conclusion'] as const).map(key=><label key={key}>{key==='prediction'?'Prediction (if recorded before inspecting)':key==='observation'?'Observation':'Physical explanation'}<textarea maxLength={2000} value={study[key]} onChange={e=>{setStudy(old=>({...old,[key]:e.target.value}));setSavedCurrent(false);setSavedRecord(null);}}/></label>)}
 {caseId==='M02-F15'&&<label>Guide requirements<select aria-label="Guide requirements" value={diagnosticReason} onChange={e=>{setDiagnosticReason(e.target.value);setSavedCurrent(false);setSavedRecord(null);}}><option value="">Choose an explanation</option><option value="compatible">Both conditions can be met</option><option value="incompatible-offsets">The same coordinate cannot satisfy both required offsets</option></select></label>}
 <button onClick={()=>void saveCurrent()}>Save observation</button></fieldset>}
 {visible&&mode==='guided'&&activeObservation&&<><label>Optional observation note<textarea maxLength={2000} disabled={busy} value={note} onChange={e=>{setNote(e.target.value);setSavedCurrent(false);setSavedRecord(null);}}/></label><button disabled={busy||!state.run&&!activeObservation.diagnostic} onClick={()=>void saveCurrent()}>Save observation</button></>}
 {visible&&<><button disabled={busy} onClick={revealShareLink}>Share case link</button>{shareLink&&<label>Case link<input readOnly value={shareLink} onFocus={e=>e.target.select()}/></label>}</>}
 {visible&&state.run&&<button disabled={busy} onClick={()=>setBaseline(state.run)}>Capture comparison case</button>}
 </>}/>
 {visible&&baseline&&state.run&&state.run.result.status==='valid'&&baseline.result.status==='valid'&&<section><h3>Compare valid arrangements</h3><p>{findCase(baseline.input.parametersSI.caseId)?.name} and {currentName}</p><div className="m02-table-wrap"><table><thead><tr><th>Quantity</th><th>Earlier case</th><th>Current case</th></tr></thead><tbody>{(['n','j1','j2','Cnom','Mnom'] as const).map(k=><tr key={k}><th scope="row">{k}</th><td>{baseline.result.data?.[k]}</td><td>{current?.[k]}</td></tr>)}</tbody></table></div><button onClick={()=>setBaseline(null)}>Clear comparison</button></section>}
 {mode==='guided'&&<section><h3>Investigation observations</h3><p>{Object.keys(captures).filter(id=>activity.cases.includes(id)).length+(activityId==='M02-A004'&&diagnostic?1:0)} of {activity.cases.length} observations saved in this visit.</p>{activity.comparison&&activity.cases.every(id=>captures[id])&&<Fields caseId={caseId} fields={[activity.comparison]} value={{comparisonReason:comparison}} onChange={v=>setComparison(String(v.comparisonReason??''))} disabled={busy}/>}<button disabled={!activityComplete||busy||savedActivities.includes(activityId)} onClick={()=>void finishActivity()}>Complete investigation</button>{savedActivities.includes(activityId)&&<Blocks blocks={guidedReveal[activityId+(activityId==='M02-A004'?'/transfer':'/observation')]??[]} role="solution"/>}</section>}
 {visible&&savedRecord&&<section className="m02-print-record" aria-label="Saved formative observation"><h3>{savedRecord.view.summary}</h3><dl className="m02-record-rows">{savedRecord.view.rows.map(([key,value],i)=><div key={i}><dt>{key}</dt><dd>{value}</dd></div>)}</dl><div className="m02-actions"><button onClick={()=>void downloadSaved(savedRecord.record)}>Export observation backup</button>{savedRecord.view.csvText&&<button onClick={()=>downloadText(savedRecord.view.csvText!,'mobility-count.csv','text/csv')}>Export count CSV</button>}<button onClick={()=>window.print()}>Print observation</button></div></section>}
 {studyGuard.error&&section!=='experiment'&&<p role="alert">{studyGuard.error}</p>}
 <p role="status">{message}</p><Link to="/notebook">Review saved observations</Link></>}</>}
 {section==='solve'&&<><Blocks blocks={cast(reading.worked)}/>{problems.filter(p=>p.kind==='worked-not-scored').map(problemView)}<Blocks blocks={cast(reading.practice)}/>{problems.filter(p=>p.kind==='practice').map(problemView)}</>}
 {section==='assessment'&&<><Blocks blocks={reading.assessment}/>{assessment.some(p=>p.reserve)&&<Blocks blocks={reading.reserve}/>}<nav aria-label="Assessment questions" className="m02-actions">{assessment.map((p,i)=><button key={p.id} aria-current={q.id===p.id?'step':undefined} onClick={()=>setQuestion(p.id)}>{p.reserve?'Reserve '+(Number(p.id.slice(-3))-12):'Question '+(i+1)}</button>)}</nav>{problemView(q)}<p>Independent completion is not recorded in this study version. You can check your reasoning and use a reserve arrangement after studying a primary solution.</p></>}
 {section==='summary'&&<><Blocks blocks={cast(reading.summary)}/><h3>Learning objectives</h3><ul>{objectives.map(o=><li key={o.id}>{o.title}</li>)}</ul><button onClick={()=>window.print()}>Print reference</button><Link to="/lab/M03/intro">Next: Four-bar chain and inversions</Link></>}
 </div>;
}
