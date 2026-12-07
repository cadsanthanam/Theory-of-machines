import {useState} from 'react';
import {useLocation,useNavigate} from 'react-router-dom';
import type {SectionId} from '../../src/shared/catalogue';
import {Button} from '../../src/shared/ui/Button';
import {addRecord,downloadText} from '../../src/shared/review-notebook';
import {lesson,figureUrls} from './lesson';
import type {Activity,Block,Problem,Variant} from './lesson';
import {presets,practicePresets} from './presets';
import {Drawing,Workbench} from './Workbench';
import type {CheckedConstruction} from './Workbench';
import {activityCases,assessmentCases,captureConstruction,checkClassification,checkPivotAssessment,checkPractice,classificationOptions,CONTENT_VERSION,diagnoseCase,diagnosisOptions,familyOptions,recordBase,staticCsv,TOPIC_TITLE,validateActivity,validateCapture,inspectNotebookRecord} from './evidence';
import {LEARNING_ATTEMPT_NOT_SAVED,topicLearningKey,useLearningGuard,usePersistedAssistance} from '../../src/shared/use-learning-history';
import type {Capture,StaticActivity,VariantId} from './evidence';
import {beginConstruction} from './construction';
import type {Construction} from './construction';
import {fitDrawing} from './drawing-frame';
import {caseQuery,readCaseQuery} from './case-link';
import {dyadSnapshot} from './model';
import type {DyadSnapshot,ModelId} from './model';
import {canonicalJson} from '../../src/shared/scientific-run';
import {backupParts} from '../../src/shared/notebook-codec';
import type {ReviewRecord} from '../../src/shared/notebook-codec';
import './lesson.css';

function Blocks({blocks}:{blocks:readonly Block[]}){
 return <>{blocks.map((b,i)=>{const key=b.source.join('-')+'-'+i;
 switch(b.kind){
  case 'heading':return <h3 key={key}>{b.text}</h3>;
  case 'paragraph':return <p key={key}>{b.text}</p>;
  case 'math':return <p className="m08-math" key={key}>{b.text}</p>;
  case 'figure':return <figure key={key}><img src={figureUrls[b.file]} alt={b.alt}/><figcaption>{b.alt}</figcaption></figure>;
  case 'list':{const Tag=b.ordered?'ol':'ul';return <Tag key={key}>{b.items.map((x,j)=><li key={j}>{x}</li>)}</Tag>;}
  case 'table':return <div className="m08-table" key={key}><table><thead><tr>{b.rows[0]?.map((x,j)=><th key={j} scope="col">{x}</th>)}</tr></thead><tbody>{b.rows.slice(1).map((row,j)=><tr key={j}>{row.map((x,k)=><td key={k}>{x}</td>)}</tr>)}</tbody></table></div>;
 }} )}</>;
}
const m08Key=(id:string,variant='primary')=>topicLearningKey('M08',CONTENT_VERSION,id,variant);
const Conditional=()=> <p className="m08-notice">Supplementary paper-based study. Interactive four-bar guidance and continuous-motion verification are not available. No assessment credit is awarded for this study.</p>;
function Reveal({itemId,blocks,label='Show explanation'}:{itemId:string;blocks:readonly Block[];label?:string}){const [show,setShow]=useState(false);const guard=useLearningGuard('M08:reveal:'+itemId);return <><Button disabled={guard.busy} aria-expanded={show} onClick={()=>{if(show)setShow(false);else void guard.expose(m08Key(itemId),'solution',()=>setShow(true));}}>{show?'Hide explanation':label}</Button>{guard.error&&<p role="alert">{guard.error}</p>}{show&&<Blocks blocks={blocks}/>}</>;}
function Choice({label,options,value,onChange}:{label:string;options:readonly string[];value:string;onChange:(v:string)=>void}){return <label>{label}<select aria-label={label} value={value} onChange={e=>onChange(e.target.value)}><option value="">Choose…</option>{options.map(v=><option key={v}>{v}</option>)}</select></label>;}
function TextFields({labels,values,onChange}:{labels:readonly string[];values:readonly string[];onChange:(i:number,v:string)=>void}){return <>{labels.map((label,i)=><label key={label}>{label}<input inputMode="decimal" value={values[i]??''} onChange={e=>onChange(i,e.target.value)}/></label>)}</>;}
const capture=(c:CheckedConstruction)=>captureConstruction(c.run,c.construction,c.measurements);
const updateAt=<T,>(old:readonly T[],i:number,v:T)=>old.map((x,k)=>i===k?v:x);
const msg=(e:unknown)=>e instanceof Error?e.message:'Unable to complete the check.';
const format=(n:number)=>String(Number((n*1000).toPrecision(9)));


function Comparison({captures,labels}:{captures:readonly Capture[];labels:readonly string[]}){
 if(captures.length<2)return null;
 const items=captures.map(c=>({parameters:c.input.parametersSI,construction:c.construction}));
 const f=fitDrawing(items),aligned=items.every(x=>canonicalJson(x.parameters.pointsSI)===canonicalJson(items[0]!.parameters.pointsSI));
 return <section><h3>Compare checked constructions</h3><p>{aligned?'Same required positions; one world coordinate scale.':'Required positions differ; compare the separate drawings at the same world scale.'} These diagrams show your constructed circles.</p><div className="m08-comparison">{items.map((v,i)=><section key={i}><h4>{labels[i]}</h4><Drawing p={v.parameters} c={v.construction} f={f}/><p>Centre (mm): {v.construction.center?.point.map(format).join(', ')}; radius (mm): {v.construction.circle?format(v.construction.circle.radiusM):'—'}</p></section>)}</div></section>;
}
function EvidenceSheet({cap,explanation}:{cap:Capture;explanation:string}){
 if(cap.result.status!=='valid')return null;
 const p=cap.input.parametersSI,d=cap.result.data;
 return <section className="m08-print-evidence" aria-label="Checked construction record"><h3>Static pivot construction record</h3><p>Objective: construct and measure a fixed pivot from required positions.</p><Drawing p={p} c={cap.construction} f={fitDrawing([{parameters:p,construction:cap.construction}])}/><table><caption>Required positions and checked distances (mm)</caption><thead><tr><th>Point</th><th>x</th><th>y</th><th>Measured distance</th></tr></thead><tbody>{p.pointsSI.map((pt,i)=><tr key={i}><th>X{i+1}</th><td>{format(pt[0])}</td><td>{format(pt[1])}</td><td>{format(cap.measurements.distancesSI[i]!)}</td></tr>)}</tbody></table>{'offsetSI'in p&&<p>Signed offset: {format(p.offsetSI)} mm</p>}<p>Calculated centre: {d.centerSI.map(format).join(', ')} mm; radius: {format(d.radiusSI)} mm; coefficient rank: {d.rank}.</p><p>Observation: {explanation||'No written observation.'}</p><p>Conclusion: checked static positional fit only, with ideal rigid links and pin joints. The scale bar gives coordinate units; this print is not physically calibrated.</p><p>Run: <span className="m08-break">{cap.runId}</span></p></section>;
}
function Explore({input,onDirty}:{input:DyadSnapshot;onDirty:(dirty:boolean)=>void}){
 const [current,setCurrent]=useState<Capture|null>(null),[a,setA]=useState<Capture|null>(null),[b,setB]=useState<Capture|null>(null),[link,setLink]=useState(''),[note,setNote]=useState(''),[status,setStatus]=useState(''),[busy,setBusy]=useState(false);
 const share=(snapshot:DyadSnapshot)=>{try{const href=window.location.href.split('#')[0]+'#/lab/M08/experiment'+caseQuery(snapshot);setLink(href);if(navigator.clipboard)void navigator.clipboard.writeText(href).then(()=>setStatus('Case link copied.')).catch(()=>setStatus('Select and copy the exact case link below.'));else setStatus('Select and copy the exact case link below.');}catch(err){setStatus(msg(err));}};
 const output=async(kind:'json'|'csv'|'save')=>{if(!current||!note.trim())return;setBusy(true);try{const checked=await validateCapture(current);const data={...recordBase({hints:0,revealed:true}),observationKind:'explore',capture:current,explanation:note};const record:ReviewRecord={id:crypto.randomUUID(),topic:TOPIC_TITLE,kind:'observation',created:new Date().toISOString(),note:'Static exploration observation',data};await inspectNotebookRecord(record);if(kind==='save'){await addRecord({topic:record.topic,kind:record.kind,note:record.note,data});setStatus('Observation saved in Notebook.');onDirty(false);}else if(kind==='json')downloadText(backupParts([record])[0]!,'m08-static-observation.json');else downloadText(staticCsv([checked],[]),'m08-static-points.csv','text/csv;charset=utf-8');}catch(err){setStatus(msg(err));}finally{setBusy(false);}};
 return <fieldset disabled={busy}><Workbench givens={{modelId:input.modelId as ModelId,parametersSI:input.parametersSI}} editable locked={busy} onShare={share} onDraft={()=>onDirty(true)} onChanged={()=>{setCurrent(null);setLink('');setStatus('');onDirty(true);}} onChecked={c=>setCurrent(capture(c))}/>
 {link&&<label>Exact input-only case link<input readOnly value={link} onFocus={e=>e.currentTarget.select()}/></label>}
 <div className="m08-actions"><Button disabled={!current||busy} onClick={()=>setA(current)}>Keep checked case A</Button><Button disabled={!current||busy} onClick={()=>setB(current)}>Keep checked case B</Button><Button onClick={()=>{setA(null);setB(null);}}>Clear comparison</Button></div>
 {a&&b&&<Comparison captures={[a,b]} labels={['Case A','Case B']}/>}
 {current&&<><label>Observation and conclusion<textarea maxLength={2000} value={note} onChange={e=>{setNote(e.target.value);onDirty(true);}}/></label><EvidenceSheet cap={current} explanation={note}/><div className="m08-actions"><Button disabled={busy||!note.trim()} onClick={()=>void output('save')}>Save observation</Button><Button disabled={busy||!note.trim()} onClick={()=>void output('json')}>Download observation JSON</Button><Button disabled={busy||!note.trim()} onClick={()=>void output('csv')}>Download point CSV</Button><Button disabled={busy||!note.trim()} onClick={()=>window.print()}>Print checked record</Button></div></>}<p role="status">{status}</p></fieldset>;
}

function StaticActivityView({activity}:{activity:Activity}){
 const id=activity.id as StaticActivity,one=id==='M08-A001',cases=activityCases[id];
 const [step,setStep]=useState(0),[predictions,setPredictions]=useState<string[]>(()=>cases.map(()=>'')),[caps,setCaps]=useState<(Capture|null)[]>(()=>Array.from({length:one?3:1},()=>null)),[drawings,setDrawings]=useState<(Construction|null)[]>(()=>Array.from({length:one?3:1},()=>null)),[diagnoses,setDiagnoses]=useState<string[]>(()=>Array.from({length:one?4:3},()=>'')),[explanation,setExplanation]=useState(''),[status,setStatus]=useState(''),[observed,setObserved]=useState<Record<number,Awaited<ReturnType<typeof diagnoseCase>>>>({}),[revealed,setRevealed]=useState(false);
 const guard=useLearningGuard('M08:activity:'+id);
 const key=m08Key(id);
 const predOptions=one?['Both positions remain on the circle; radius may change','One or both positions leave the circle','The radius is always unchanged']:diagnosisOptions;
 const caseLabels=one?['Offset +40 mm','Offset 0 mm','Offset −40 mm']:['Third point (0,80) mm','Third point (120,0) mm','Third point (60,0) mm','Third point (120,0.001) mm'];
 const current=cases[step]!,isConstruction=one||step===0,ready=predictions[step]!=='';
 const inspect=async()=>{const res=await guard.run(async isCurrent=>{const d=await diagnoseCase(current);if(!isCurrent())return;setObserved(old=>({...old,[step]:d}));setStatus('Comparison recorded. Choose the diagnosis and explain the reason.');});if(res.current&&res.error)setStatus(msg(res.error));};
 const save=async()=>{const res=await guard.run(async isCurrent=>{const observedCases=one?[]:cases.slice(1).map((_,i)=>observed[i+1]);const verified=await validateActivity(id,caps,predictions,diagnoses,explanation,observedCases);if(!isCurrent())return;if(!one&&Object.keys(observed).length!==3)throw Error('Inspect all three replacement positions before saving.');const savedHist=await guard.attempt(key,verified.correct);if(!isCurrent())return;await addRecord({topic:TOPIC_TITLE,kind:'observation',note:one?'Moving pin investigation':'Three-position investigation',data:{...recordBase({hints:0,revealed}),activityId:id,captures:caps,predictions,diagnoses,explanation,observed:observedCases}});if(isCurrent())setStatus((verified.correct?'Observation saved. Reasoning choices are correct.':'Observation saved. Revisit your reasoning choices.')+(savedHist?'':' '+LEARNING_ATTEMPT_NOT_SAVED));});if(res.current&&res.error)setStatus(msg(res.error));};
 return <section className="m08-card"><fieldset disabled={guard.busy}><Blocks blocks={activity.body}/><h3>Investigation steps</h3><div className="m08-actions">{caseLabels.map((v,i)=><Button key={v} aria-pressed={step===i} onClick={()=>{setStep(i);setStatus('');}}>{v}</Button>)}</div><Choice label="Predict before investigating" options={predOptions} value={predictions[step]!} onChange={v=>{setPredictions(old=>updateAt(old,step,v));if(isConstruction)setCaps(old=>updateAt(old,step,null));else setObserved(old=>{const next={...old};delete next[step];return next;});setStatus('');}}/>
 {ready&&isConstruction&&<Workbench key={current} givens={presets[current]!} guided locked={guard.busy} allowReveal={false} initialConstruction={drawings[step]??null} initialMeasurements={caps[step]?.measurements??null} onDraft={drawing=>setDrawings(old=>updateAt(old,step,drawing))} onChanged={()=>setCaps(old=>updateAt(old,step,null))} onChecked={c=>setCaps(old=>updateAt(old,step,capture(c)))}/>}
 {ready&&!isConstruction&&<><Drawing p={presets[current]!.parametersSI} c={beginConstruction(presets[current]!.parametersSI)} f={fitDrawing([{parameters:presets[current]!.parametersSI,construction:beginConstruction(presets[current]!.parametersSI)}])}/><table><caption>Required positions (mm)</caption><tbody>{presets[current]!.parametersSI.pointsSI.map((v,i)=><tr key={i}><th>X{i+1}</th><td>{v.map(format).join(', ')}</td></tr>)}</tbody></table><Button disabled={guard.busy} onClick={()=>void inspect()}>Inspect replacement</Button>{observed[step]&&<p role="status">{observed[step]?.status==='infeasible'?'No finite circle exists.':observed[step]?.status==='underdetermined'?'The positions do not determine a unique centre.':observed[step]?.status==='singular'?'The centre is numerically unreliable.':'No admitted reliable calculation.'}</p>}{observed[step]&&<p>Coefficient rank: {observed[step]!.rank??'—'}; augmented rank: {observed[step]!.augmentedRank??'—'}. {observed[step]!.diagnostics[0]?.message}</p>}<Choice label="Diagnosis and reason" options={diagnosisOptions} value={diagnoses[step-1]??''} onChange={v=>setDiagnoses(old=>updateAt(old,step-1,v))}/></>}
 <h3>Recorded constructions</h3><table><thead><tr><th>Case</th><th>Centre (mm)</th><th>Radius (mm)</th></tr></thead><tbody>{caps.map((c,i)=><tr key={i}><th>{caseLabels[i]}</th><td>{c?.construction.center?.point.map(format).join(', ')??'Not checked'}</td><td>{c?.construction.circle?format(c.construction.circle.radiusM):'—'}</td></tr>)}</tbody></table>
 {one&&caps.every(c=>c!==null)&&<Comparison captures={caps.filter((c):c is Capture=>c!==null)} labels={caseLabels}/>}
 {one&&<>{['Marker follows a curve','Input-output angular relation','Required plate position and orientation'].map((label,i)=><Choice key={label} label={label} options={classificationOptions} value={diagnoses[i]!} onChange={v=>setDiagnoses(old=>updateAt(old,i,v))}/>)}<Choice label="Can a path alone prescribe tool orientation?" options={['Yes','No']} value={diagnoses[3]!} onChange={v=>setDiagnoses(old=>updateAt(old,3,v))}/></>}
 {!one&&<Button onClick={()=>setStep(0)}>Restore starting positions</Button>}
 <label>Observation and explanation<textarea value={explanation} maxLength={2000} onChange={e=>setExplanation(e.target.value)}/></label><Button tone="primary" disabled={guard.busy||caps.some(c=>!c)||predictions.some(v=>!v)||diagnoses.some(v=>!v)||!explanation.trim()||(!one&&(step!==0||Object.keys(observed).length!==3))} onClick={()=>void save()}>Save investigation</Button>
 <Button onClick={()=>void guard.expose(key,'solution',()=>setRevealed(true))} disabled={guard.busy||(caps.every(c=>!c)&&Object.keys(observed).length===0)||revealed}>Show feedback</Button>{revealed&&<Blocks blocks={activity.feedback}/>}</fieldset>{guard.error&&<p role="alert">{guard.error}</p>}<p role="status">{status}</p></section>;
}
function ProblemView({problem,variant,priorAssisted,onExplore}:{problem:Problem;variant:Variant;priorAssisted:boolean;onExplore?:(id:string)=>void}){
 const [hints,setHints]=useState(0),[revealed,setRevealed]=useState(false),[values,setValues]=useState<string[]>(()=>Array.from({length:['M08-P002','M08-P004'].includes(problem.id)?4:3},()=>'')),[checked,setChecked]=useState<Capture|null>(null),[status,setStatus]=useState(''),[attempted,setAttempted]=useState(false);
 const variantId=variant.id||'primary',guard=useLearningGuard('M08:problem:'+problem.id+':'+variantId),key=m08Key(problem.id,variantId);
 const staticCase=!problem.conditional&&problem.activity===null?problem.fixtures[0]:null;
 const assess=async()=>{if(!checked)return;const res=await guard.run(async isCurrent=>{const correct=await checkPractice(problem.id,values,checked);if(!isCurrent())return;setAttempted(true);const savedHist=await guard.attempt(key,correct);if(!isCurrent())return;setStatus((correct?'Correct. Your numerical answer agrees with the checked construction.':'Review the coordinate signs, radius and required classification.')+(savedHist?'':' '+LEARNING_ATTEMPT_NOT_SAVED));});if(res.current&&res.error)setStatus(msg(res.error));};
 return <article className="m08-card"><fieldset disabled={guard.busy}>{problem.conditional&&<Conditional/>}{priorAssisted&&<p className="m08-notice">Prior study assistance recorded in this browser.</p>}<Blocks blocks={variant.question}/>{staticCase&&<><Workbench givens={presets[staticCase]!} locked={guard.busy} allowReveal={false} onChecked={c=>setChecked(capture(c))} onChanged={()=>{setChecked(null);setStatus('');}}/><TextFields labels={['Centre x (mm)','Centre y (mm)','Radius (mm)',...(problem.id==='M08-P004'?['Coefficient rank']:[])]} values={values} onChange={(i,v)=>{setValues(old=>updateAt(old,i,v));setStatus('');}}/>{problem.id==='M08-P002'&&<Choice label="Side of directed chord" options={['Left','Right','On chord']} value={values[3]!} onChange={v=>setValues(old=>updateAt(old,3,v))}/>}<Button tone="primary" disabled={!checked||guard.busy||values.some(v=>!v.trim())} onClick={()=>void assess()}>Check answer</Button>{(attempted||revealed)&&onExplore&&<><Button disabled={guard.busy} onClick={()=>void guard.expose(key,'case',()=>onExplore(staticCase))}>Open exact case in Experiment</Button>{problem.id==='M08-P003'&&<Button disabled={guard.busy} onClick={()=>void guard.expose(key,'case',()=>onExplore('V001'))}>Open metre-scale benchmark</Button>}</>}</>}
 <div className="m08-actions"><Button disabled={guard.busy||hints>=variant.hints.length} onClick={()=>void guard.expose(key,'hint',()=>setHints(h=>h+1))}>Next hint</Button><Button disabled={guard.busy} aria-expanded={revealed} onClick={()=>{if(revealed)setRevealed(false);else void guard.expose(key,'solution',()=>setRevealed(true));}}>{revealed?'Hide solution':'Show solution (practice)'}</Button></div>{variant.hints.slice(0,hints).map((b,i)=><section key={i}><h4>Hint {i+1}</h4><Blocks blocks={b}/></section>)}{revealed&&<Blocks blocks={variant.solution}/>}</fieldset>{guard.error&&<p role="alert">{guard.error}</p>}<p role="status">{status}</p></article>;
}
type AttemptDraft={responses:string[];captures:(Capture|null)[];drawings:(Construction|null)[];hints:number;revealed:boolean};
const newAttempt=(id:string):AttemptDraft=>({responses:Array.from({length:id==='M08-P009'?4:10},()=>''),captures:[null,null],drawings:[null,null],hints:0,revealed:false});
function Assessment({problem,variant,priorAssisted,draft,change}:{problem:Problem;variant:VariantId;priorAssisted:boolean;draft:AttemptDraft;change:(fn:(old:AttemptDraft)=>AttemptDraft)=>void}){
 const v=problem.variants.find(x=>x.id===variant)!;
 const concept=problem.id==='M08-P009',pivot=problem.id==='M08-P010';
 const {responses,captures,drawings,hints,revealed}=draft;
 const [status,setStatus]=useState('');
 const guard=useLearningGuard('M08:assess:'+problem.id+':'+variant),key=m08Key(problem.id,variant);
 const set=(i:number,val:string)=>{change(old=>({...old,responses:updateAt(old.responses,i,val)}));setStatus('');};
 const check=async()=>{
  const res=await guard.run(async isCurrent=>{
   const correct=concept?checkClassification(variant,responses):await checkPivotAssessment(variant,responses,captures);
   if(!isCurrent())return;
   const savedHist=await guard.attempt(key,correct);
   if(!isCurrent())return;
   const baseMsg=(correct?'Correct formative response.':'Not yet correct. Check your reasoning and numerical entries.')+(savedHist?'':' '+LEARNING_ATTEMPT_NOT_SAVED);
   if(pivot&&!revealed){setStatus(baseMsg+' Reveal the solution before saving result-bearing evidence.');return;}
   setStatus(baseMsg);
   await addRecord({topic:TOPIC_TITLE,kind:'attempt',note:'Formative response — '+(concept?'classify design requirements':'construct the pivot'),data:{...recordBase({hints,revealed}),problemId:problem.id,activityId:problem.activity,variant,response:responses,captures:concept?[]:captures}});
   if(isCurrent())setStatus(s=>s+' Saved in Notebook.');
  });
  if(res.current&&res.error)setStatus(s=>s?s+' '+msg(res.error):msg(res.error));
 };
 const caseLabels=variant==='primary'?['(180,10)','(20,10)','(180,10.001)']:['(−15,125)','(−15,5)','(−14.999,125)'];
 return <article className="m08-card"><fieldset disabled={guard.busy}>{problem.conditional?<Conditional/>:<p className="m08-notice">Formative practice. This version checks your work but cannot verify that a fixed answer was never seen; independent mastery credit is not awarded.</p>}{priorAssisted&&<p className="m08-notice">Prior study assistance recorded in this browser.</p>}<Blocks blocks={v.question}/>{concept&&<>{(variant==='primary'?['Tray pickup and delivery poses','Brake-lever angle relationship','Pen tip along an ellipse']:['Steering angle relationship','Sensor tip along a line','Part with specified locations and orientations']).map((label,i)=><Choice key={label} label={label} options={classificationOptions} value={responses[i]!} onChange={val=>set(i,val)}/>)}<Choice label="Do two positions determine a unique pivot? Choose the reason." options={familyOptions} value={responses[3]!} onChange={val=>set(3,val)}/></>}
 {pivot&&<>{assessmentCases[variant].slice(0,2).map((id,i)=><section key={id}><h3>{i===0?'Two-position construction':'Three-position construction'}</h3><Workbench givens={presets[id]!} locked={guard.busy} allowReveal={false} initialConstruction={drawings[i]??null} initialMeasurements={captures[i]?.measurements??null} onDraft={construction=>change(old=>({...old,drawings:updateAt(old.drawings,i,construction)}))} onChecked={c=>change(old=>({...old,captures:updateAt(old.captures,i,capture(c))}))} onChanged={()=>{change(old=>({...old,captures:updateAt(old.captures,i,null)}));setStatus('');}}/><TextFields labels={['Centre x (mm)','Centre y (mm)','Radius (mm)',...(i===1?['Coefficient rank']:[])]} values={responses.slice(i*3)} onChange={(j,val)=>set(i*3+j,val)}/></section>)}{caseLabels.map((label,i)=><Choice key={label} label={'Replacement third position '+label+' mm: diagnosis and reason'} options={diagnosisOptions} value={responses[7+i]!} onChange={val=>set(7+i,val)}/>)}</>}
 {(concept||pivot)&&<Button tone="primary" disabled={guard.busy||responses.some(v=>!v.trim())||(pivot&&captures.some(c=>!c))} onClick={()=>void check()}>{pivot&&revealed?'Check and save practice response':'Check response'}</Button>}
 <div className="m08-actions"><Button disabled={guard.busy||hints>=v.hints.length} onClick={()=>void guard.expose(key,'hint',()=>change(old=>({...old,hints:old.hints+1})))}>Next hint</Button><Button disabled={guard.busy||revealed} aria-expanded={revealed} onClick={()=>void guard.expose(key,'solution',()=>change(old=>({...old,revealed:true})))}>Reveal solution (practice)</Button></div>{v.hints.slice(0,hints).map((b,i)=><section key={i}><h4>Hint {i+1}</h4><Blocks blocks={b}/></section>)}{revealed&&<Blocks blocks={v.solution}/>}</fieldset>{guard.error&&<p role="alert">{guard.error}</p>}<p role="status">{status}</p></article>;
}
export default function Lab({section}:{section:SectionId}){
 const [experiment,setExperiment]=useState('guided'),[activity,setActivity]=useState(0),[problem,setProblem]=useState(0),[question,setQuestion]=useState(0),[variant,setVariant]=useState<VariantId>('primary'),[preset,setPreset]=useState<string>('V002');
 const [attempts,setAttempts]=useState<Record<string,AttemptDraft>>({});
 const history=usePersistedAssistance('M08',CONTENT_VERSION);
 const assessmentProblem=lesson.problems[question+8]!,attemptKey=assessmentProblem.id+':'+variant;
 const assessmentDraft=attempts[attemptKey]??newAttempt(assessmentProblem.id);
 const changeAttempt=(fn:(old:AttemptDraft)=>AttemptDraft)=>setAttempts(old=>({...old,[attemptKey]:fn(old[attemptKey]??newAttempt(assessmentProblem.id))}));
 const navigate=useNavigate(),location=useLocation();const [dirty,setDirty]=useState(false);
 let shared:DyadSnapshot|null=null,caseError='';if(section==='experiment'&&location.search){try{shared=readCaseQuery(location.search);}catch(err){caseError=msg(err);}}
 const exploring=experiment==='explore'||shared!==null||caseError!=='';
 const discard=()=>!dirty||window.confirm('Leave this exploration and discard unsaved work?');
 const openCase=(id:string)=>{if(!discard())return;setDirty(false);setPreset(id);setExperiment('explore');navigate('/lab/M08/experiment'+caseQuery(dyadSnapshot(presets[id]!.parametersSI,presets[id]!.modelId)));};
 const exploreInput=shared??dyadSnapshot(presets[preset]!.parametersSI,presets[preset]!.modelId);
 return <div className="m08-lab" data-topic="M08" data-testid="lesson-content"><h2 className="sr-only">{{intro:'Introduction',concepts:'Concepts',experiment:'Experiment',solve:'Worked examples and practice',assessment:'Assessment practice',summary:'Summary'}[section]}</h2><p className="m08-notice">Draft learning material — static pivot construction. Four-bar motion studies are supplementary.</p>
 {section==='intro'&&<Blocks blocks={lesson.sections.intro}/>}
 {section==='concepts'&&lesson.sections.concepts.map((b,i)=><section key={i}>{b.conditional&&<Conditional/>}<Blocks blocks={b.body}/>{b.feedback.length>0&&<Reveal itemId={'M08-concepts-'+i} blocks={b.feedback}/>}</section>)}
 {section==='experiment'&&<><div className="m08-actions"><Button aria-pressed={!exploring} onClick={()=>{if(discard()){setExperiment('guided');setDirty(false);navigate('/lab/M08/experiment');}}}>Guided activities</Button><Button aria-pressed={exploring} onClick={()=>setExperiment('explore')}>Explore</Button></div>{!exploring?<><label>Investigation<select aria-label="Investigation" value={activity} onChange={e=>setActivity(+e.target.value)}>{['Moving pin','Three required positions','Guide a plate (paper study)','Design limits (paper study)'].map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label>{activity<2?<StaticActivityView key={activity} activity={lesson.activities[activity]!}/>:<section key={activity}><Conditional/><Blocks blocks={lesson.activities[activity]!.body}/><Reveal itemId={lesson.activities[activity]!.id} blocks={lesson.activities[activity]!.feedback}/></section>}</>:<><label>Practice case<select aria-label="Practice case" value={shared||caseError?'shared':preset} onChange={e=>{if(discard()){setDirty(false);setPreset(e.target.value);navigate('/lab/M08/experiment');}}}>{(shared||caseError)&&<option value="shared" disabled>Exact linked case</option>}{practicePresets.map((id,i)=><option key={id} value={id}>{['Horizontal chord','Vertical chord','Three positions','Metre-scale benchmark','Translated positions'][i]}</option>)}</select></label>{caseError?<p role="alert">{caseError} Choose a practice case to continue.</p>:<Explore key={canonicalJson(exploreInput)} input={exploreInput} onDirty={setDirty}/>}</>}<details><summary>Construction tools and exploration guidance</summary><Blocks blocks={lesson.sections.tools}/></details></>}
 {section==='solve'&&<><label>Problem<select aria-label="Problem" value={problem} onChange={e=>setProblem(+e.target.value)}>{lesson.problems.slice(0,8).map((p,i)=><option key={p.id} value={i}>Problem {i+1}{p.conditional?' — paper study':''}</option>)}</select></label><ProblemView key={problem} problem={lesson.problems[problem]!} variant={lesson.problems[problem]!.variants[0]!} priorAssisted={history.hasExposure(lesson.problems[problem]!.id,lesson.problems[problem]!.variants[0]!.id||'primary')} onExplore={openCase}/></>}
 {section==='assessment'&&<><label>Question<select aria-label="Question" value={question} onChange={e=>{setQuestion(+e.target.value);setVariant('primary');}}>{['Classify requirements','Construct the pivot','Four-bar geometry (paper study)','Design limits (paper study)'].map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label><label>Question version<select aria-label="Question version" value={variant} onChange={e=>setVariant(e.target.value as VariantId)}><option value="primary">Main question</option><option value="reserve">Alternate question</option></select></label><Assessment key={question+'-'+variant} problem={assessmentProblem} variant={variant} priorAssisted={history.hasExposure(assessmentProblem.id,variant)} draft={assessmentDraft} change={changeAttempt}/></>}
 {section==='summary'&&<><Blocks blocks={lesson.sections.summary}/><Button onClick={()=>window.print()}>Print summary</Button></>}
 </div>;
}
