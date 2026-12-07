import {useEffect,useMemo,useRef,useState,useSyncExternalStore} from 'react';
import type {ReactNode} from 'react';
import {canonicalJson,immutableJson} from '../../src/shared/scientific-run';
import type {SectionId} from '../../src/shared/catalogue';
import {Workspace} from '../../src/shared/ui/Workspace';
import {addRecord,downloadText} from '../../src/shared/review-notebook';
import {LEARNING_ATTEMPT_NOT_SAVED,topicLearningKey,useLearningGuard,usePersistedAssistance} from '../../src/shared/use-learning-history';
import type {LearningGuard} from '../../src/shared/use-learning-history';
import {blocks,cases,problems,activities,contentVersion} from './lesson';
import type {Case,Role} from './lesson';
import {FourBarSession,degree,good} from './session';
import type {SessionState} from './session';
import {fourBarModel,latticeMargins} from './model';
import type {FourBarParameters,FourBarRun} from './model';
import {TAU} from './domain';
import {sampleRun} from './sampling';
import {LessonNodes,Mechanism,TransmissionPlot,extent,unionExtent} from './Figures';
import {fieldsFor,checkReasoning,checkAttempt,checkGuidedObservation,revalidateObservation,objectiveFor} from './assessment';
import type {Answers,Variant,Observation,Attempt} from './assessment';
import {observationRecord,attemptRecord,verifiedExport} from './evidence';
import './lesson.css';
const topic='Four-bar chain and inversions';
const titleFor=(id:string)=>blocks.find(b=>b.id.startsWith(id+'.')&&b.role==='question')?.nodes.find(n=>n.kind==='heading');
const nameFor=(id:string)=>{const h=titleFor(id);return h?.kind==='heading'?h.text:'Investigation';};
const message=(state:SessionState)=>state.message||state.query?.diagnostics.map(x=>x.message).join(' ')||state.run?.result.diagnostics.map(x=>x.message).join(' ')||'Choose a configuration.';
const poseText=(p:readonly number[])=>p.map(x=>(x*1000).toFixed(2)).join(', ');
const angleText=(v:number)=>(v/degree).toFixed(2)+'°';
const caseFor=(id:string):Case=>{const c=cases[id];if(!c)throw Error('Case not found');return c;};
const entry=(s:FourBarSession,id:string)=>s.apply(caseFor(id),{entry:true});
function Blocks({section,role='learner',prefix}:{section?:SectionId;role?:Role;prefix?:string}){
  return <>{blocks.filter(b=>b.role===role&&(!section||b.section===section)&&(!prefix||b.id.startsWith(prefix))).map(b=><LessonNodes key={b.id} nodes={b.nodes}/>)}</>;
}
function variantMatch(id:string,variant?:Variant|undefined){return !id.includes('.primary.')&&!id.includes('.alternate.')||id.includes('.'+variant+'.');}
function itemNodes(id:string,variant:Variant|undefined,role:Role){
  const selected=blocks.filter(b=>b.id.startsWith(id+'.')&&b.role===role&&variantMatch(b.id,variant));
  return selected.flatMap(b=>b.nodes).flatMap(n=>n.kind==='paragraph'&&/^\d+\. /m.test(n.text)?n.text.split(/\n(?=\d+\. )/).map(text=>({kind:'paragraph' as const,text})):[n]);
}
function ItemBlocks({id,variant,role,limit}:{id:string;variant?:Variant|undefined;role:Role;limit?:number}){
  const nodes=itemNodes(id,variant,role);
  return <LessonNodes nodes={limit===undefined?nodes:nodes.slice(0,limit)}/>;
}
function Fields({id,variant,answers,onChange,disabled=false}:{id:string;variant:Variant;answers:Answers;onChange:(next:Answers)=>void;disabled?:boolean}){
  return <div className="m03-fields">{fieldsFor(id,variant).map(f=><label key={f.id}>{f.label}{f.options?<select aria-label={f.label} disabled={disabled} value={answers[f.id]??''} onChange={e=>onChange({...answers,[f.id]:e.target.value})}><option value="">Choose…</option>{f.options.map(x=><option key={x}>{x}</option>)}</select>:<input disabled={disabled} inputMode="decimal" value={answers[f.id]??''} onChange={e=>onChange({...answers,[f.id]:e.target.value})}/>}</label>)}</div>;
}
const learningIdentity=(id:string,variant:string)=>topicLearningKey('M03',contentVersion,id,variant);
function Reveals({id,variant,guard:sharedGuard,notify}:{id:string;variant?:Variant|undefined;guard?:LearningGuard;notify?:(kind:'hint'|'solution')=>void}){
  const [hint,setHint]=useState(0),[solution,setSolution]=useState(0);
  const localGuard=useLearningGuard('M03:reveals:'+id+':'+(variant??'primary'));
  const protect=sharedGuard??localGuard;
  const hints=itemNodes(id,variant,'hint').length;
  const solutions=itemNodes(id,variant,'solution').length;
  const v=variant??'primary';
  return <div className="m03-reveal">
    {hints>0&&<button type="button" onClick={()=>void protect.expose(learningIdentity(id,v),'hint',()=>{setHint(n=>n+1);notify?.('hint');})} disabled={protect.busy||hint>=hints}>Next hint</button>}
    {hint>0&&<div className="m03-revealed"><ItemBlocks id={id} variant={variant} role="hint" limit={hint}/></div>}
    {solutions>0&&<button type="button" disabled={protect.busy||solution>=solutions} onClick={()=>void protect.expose(learningIdentity(id,v),'solution',()=>{setSolution(n=>n+1);notify?.('solution');})}> {solution?'Next solution step':'Reveal solution step'} </button>}
    {solution>0&&<div className="m03-revealed"><ItemBlocks id={id} variant={variant} role="solution" limit={solution}/><ItemBlocks id={id} variant={variant} role="feedback"/></div>}
    {!sharedGuard&&protect.error&&<p role="alert">{protect.error}</p>}
  </div>;
}
const roleName=(i:number,p:FourBarParameters)=>i===p.groundIndex?'frame':i===p.inputIndex?'input':i===((p.groundIndex+1)%4+1)?'coupler':'output';
type ControlFocus='all'|'roles'|'lengths'|'branch'|'point'|'none';
function ParameterForm({session,state,focus='all'}:{session:FourBarSession;state:SessionState;focus?:ControlFocus}){
  const [lengths,setLengths]=useState<string[]>(state.parameters.lengthsSI.map(x=>String(Math.round(x*1000))));
  const [ground,setGround]=useState(state.parameters.groundIndex),[input,setInput]=useState(state.parameters.inputIndex),[branch,setBranch]=useState<1|-1>(state.parameters.branch),[u,setU]=useState(String(state.parameters.couplerU)),[v,setV]=useState(String(state.parameters.couplerV));
  useEffect(()=>{if(state.editing||state.pending)return;const p=state.parameters;setLengths(p.lengthsSI.map(x=>String(Math.round(x*1000))));setGround(p.groundIndex);setInput(p.inputIndex);setBranch(p.branch);setU(String(p.couplerU));setV(String(p.couplerV));},[state.parameters,state.editing,state.pending]);
  const neighbours=[ground%4+1,(ground+2)%4+1];
  const changeGround=(n:number)=>{session.edit();setGround(n);if(![n%4+1,(n+2)%4+1].includes(input)){const a=n%4+1,b=(n+2)%4+1;setInput(Number(lengths[a-1])<=Number(lengths[b-1])?a:b);}};
  const submit=()=>{const toNumber=(x:string)=>x.trim()===''?NaN:Number(x);void session.apply({parameters:{lengthsSI:lengths.map(x=>toNumber(x)/1000) as FourBarParameters['lengthsSI'],groundIndex:ground,inputIndex:input,branch,couplerU:toNumber(u),couplerV:toNumber(v)},coordinate:{kind:'angle',thetaRad:state.cursorRad}},{recover:true});};
  const show=(part:ControlFocus)=>focus==='all'||focus===part;
  const given=<p>Lengths {lengths.join(', ')} mm · fixed {ground}, driven {input} · Branch {branch===1?'+':'−'} · u={u}, v={v}</p>;
  if(focus==='none')return <section className="m03-controls"><h3>Link settings</h3>{given}</section>;
  return <form onSubmit={e=>{e.preventDefault();submit();}} className="m03-controls"><h3>Link settings</h3>{focus!=='all'&&given}
    <div className="m03-parameter-fields">{show('lengths')&&lengths.map((val,i)=><div key={i}><label>Link {i+1} length (mm) — {roleName(i+1,{...state.parameters,groundIndex:ground,inputIndex:input})}<input type="number" min={10} max={300} step={1} value={val} onChange={e=>{session.edit();setLengths(x=>x.map((a,k)=>k===i?e.target.value:a));}}/></label><input aria-label={'Link '+(i+1)+' length slider (mm)'} type="range" min={10} max={300} step={1} value={Number(val)||10} onChange={e=>{session.edit();setLengths(x=>x.map((a,k)=>k===i?e.target.value:a));}}/></div>)}
    {show('roles')&&<><label>Fixed link<select aria-label="Fixed link" value={ground} onChange={e=>changeGround(Number(e.target.value))}>{[1,2,3,4].map(n=><option key={n} value={n}>Link {n}</option>)}</select></label>
    <label>Driven link<select aria-label="Driven link" value={input} onChange={e=>{session.edit();setInput(Number(e.target.value));}}>{neighbours.map(n=><option key={n} value={n}>Link {n}</option>)}</select></label></>}
    {(show('branch')||show('roles'))&&<fieldset><legend>Assembly branch</legend><label><input type="radio" name="m03-branch" checked={branch===1} onChange={()=>{session.edit();setBranch(1);}}/>Branch +</label><label><input type="radio" name="m03-branch" checked={branch===-1} onChange={()=>{session.edit();setBranch(-1);}}/>Branch −</label></fieldset>}
    {show('point')&&<><label>Point u (coupler fraction)<input type="number" min={-1} max={2} step={.05} value={u} onChange={e=>{session.edit();setU(e.target.value);}}/></label><input type="range" aria-label="Point u slider" min={-1} max={2} step={.05} value={Number(u)||0} onChange={e=>{session.edit();setU(e.target.value);}}/>
    <label>Point v (perpendicular fraction)<input type="number" min={-1} max={1} step={.05} value={v} onChange={e=>{session.edit();setV(e.target.value);}}/></label><input type="range" aria-label="Point v slider" min={-1} max={1} step={.05} value={Number(v)||0} onChange={e=>{session.edit();setV(e.target.value);}}/></>}</div>
    <div className="m03-actions"><button type="submit" disabled={state.pending}>Apply settings</button><button type="button" disabled={!state.editing} onClick={()=>void session.cancelEdit()}>Cancel edits</button></div>
  </form>;
}
function Playback({session,state}:{session:FourBarSession;state:SessionState}){
  const [angle,setAngle]=useState(String(state.cursorRad/degree));
  useEffect(()=>{setAngle(String(state.cursorRad/degree));},[state.cursorRad]);
  const disabled=!state.run||state.pending||state.editing;
  const d=state.run&&(state.run.result.status==='valid'||state.run.result.status==='event-limited')?state.run.result.data.domain:null;
  const event=d?.events.find(e=>e.thetaRad===(state.cursorRad===TAU?0:state.cursorRad));
  const depart=event&&event.kind!=='coincident'&&event.feasibleBefore!==event.feasibleAfter?(event.feasibleAfter?1:-1):null;
  const playDisabled=disabled||!good(state.query)||state.query.status==='event-limited'&&depart!==state.direction;
  const enter=()=>session.scrub(angle.trim()===''?NaN:Number(angle)===360?TAU:Number(angle)*degree);
  return <div className="m03-play"><div className="m03-actions">
    <button disabled={state.playing?false:playDisabled} onClick={()=>state.playing?session.pause():session.play()}>{state.playing?'Pause':'Play'}</button>
    <button disabled={disabled} onClick={()=>session.reverse()}>{depart!==null?'Reverse into reachable range':'Reverse direction'}</button>
    <button disabled={disabled||!good(state.query)} onClick={()=>session.step(-1)}>−1°</button><button disabled={disabled||!good(state.query)} onClick={()=>session.step(1)}>+1°</button>
    <button onClick={()=>void session.undo()}>Undo case</button><button onClick={()=>void session.reset()}>Reset case</button>
    <label>Rate<select aria-label="Rate" value={state.rate} onChange={e=>session.setRate(Number(e.target.value))}>{[.25,.5,1,2].map(r=><option key={r} value={r}>{r}×</option>)}</select></label><span>{state.direction===1?'CCW':'CW'} · display time only</span></div>
    <label>Input angle (degrees)<input type="number" min={0} max={360} step={.1} value={angle} disabled={disabled} onChange={e=>{session.editCursor();setAngle(e.target.value);}} onBlur={enter} onKeyDown={e=>{if(e.key==='Enter'){enter();e.currentTarget.blur();}else if(e.key==='Escape'){setAngle(String(state.cursorRad/degree));session.scrub(state.cursorRad);}}}/></label>
    <input aria-label="Input angle slider" type="range" min={0} max={360} step={1} value={state.cursorRad/degree} disabled={disabled} onChange={e=>session.scrub(Number(e.target.value)===360?TAU:Number(e.target.value)*degree)}/>
    {d&&<div className="m03-actions" role="group" aria-label="Exact events">{d.events.map((e,i)=><button key={i} onClick={()=>session.scrub(e.thetaRad)}>{e.kind==='coincident'?'Coincident centres':e.kind==='inner-tangent'?'Inner limit':'Outer limit'} {angleText(e.thetaRad)}</button>)}</div>}
  </div>;
}
function snapshot(state:SessionState):Observation{
  if(!state.run||state.pending||state.editing||state.playing)throw Error('Pause at a current configuration.');
  if(state.run.result.status!=='valid'&&state.run.result.status!=='event-limited'&&state.run.result.status!=='infeasible')throw Error('This input is not an observation.');
  if(state.run.result.status!=='infeasible'&&!state.query)throw Error('No current query.');
  return immutableJson({observationId:crypto.randomUUID(),run:state.run,cursorRad:state.cursorRad,query:state.query});
}
function WorkspaceView({session,state,children,allowExport=true,focus='all'}:{session:FourBarSession;state:SessionState;children?:ReactNode;allowExport?:boolean;focus?:ControlFocus}){
  const run=state.run,q=good(state.query)?state.query.data:null;
  const validRun=run&&(run.result.status==='valid'||run.result.status==='event-limited')?run.result.data:null;
  const rows=useMemo(()=>run?sampleRun(run):[],[run]);
  const [zoom,setZoom]=useState(1),[circles,setCircles]=useState(false),[dimensions,setDimensions]=useState(true),[acute,setAcute]=useState(false),[page,setPage]=useState(0),[pin,setPin]=useState<{run:FourBarRun;cursor:number}|null>(null),[readout,setReadout]=useState(''),[notice,setNotice]=useState('');
  useEffect(()=>{setPage(0);setReadout('');},[run]);
  useEffect(()=>{setReadout('');},[state.cursorRad,state.editing,state.pending,state.query===null]);
  const pinRows=useMemo(()=>pin?sampleRun(pin.run):[],[pin]);
  const pinQuery=pin?fourBarModel.query(pin.run,state.cursorRad):null;
  const sameFrame=pin&&run&&pin.run.input.parametersSI.groundIndex===run.input.parametersSI.groundIndex&&pin.run.input.parametersSI.inputIndex===run.input.parametersSI.inputIndex;
  const bounds=run&&pin&&sameFrame?unionExtent(extent(run),extent(pin.run)):undefined;
  const disabled=!q||state.pending||state.editing||state.playing;
  const save=async()=>{try{const o=await revalidateObservation(snapshot(session.get()));if(!good(o.query))throw Error('Choose a valid position.');await addRecord({topic,kind:'observation',note:'Four-bar position observation',data:observationRecord(o)});setNotice('Observation saved.');}catch(e){setNotice(e instanceof Error?e.message:'Could not save.');}};
  const exportData=async()=>{try{const o=snapshot(session.get()),data=await verifiedExport(o,{commit:__TOMM_BUILD_INFO__.commit,release:__TOMM_BUILD_INFO__.buildId});downloadText(data.json,'four-bar-run.json');downloadText(data.csv,'four-bar-samples.csv','text/csv;charset=utf-8');setNotice('Run and samples exported.');}catch(e){setNotice(e instanceof Error?e.message:'Export unavailable.');}};
  return <><Workspace primary={<>
    {validRun&&<dl className="m03-metrics"><div><dt>Chain / inversion</dt><dd>{validRun.classification}</dd></div><div><dt>Input motion</dt><dd>{validRun.domain.uninterruptedRotation?'Full revolution':validRun.domain.fullAngularCoverage?'Full coverage with events':'Limited arc'}</dd></div><div><dt>Included angle μ</dt><dd>{q?angleText(q.muRad):'Not available'}</dd></div></dl>}
    <div className="m03-stage">{run&&q?<Mechanism run={run} query={q} rows={rows} zoom={zoom} {...(bounds?{bounds}:{})} circles={circles} dimensions={dimensions}/>:<p role="status">{message(state)}</p>}</div>
    <div className="m03-actions"><button onClick={()=>setZoom(1)}>Fit</button><button aria-label="Zoom in" onClick={()=>setZoom(x=>Math.min(3,x*1.25))}>+</button><button aria-label="Zoom out" onClick={()=>setZoom(x=>Math.max(.5,x/1.25))}>−</button><label><input type="checkbox" checked={circles} onChange={e=>setCircles(e.target.checked)}/>Circle construction</label><label><input type="checkbox" checked={dimensions} onChange={e=>setDimensions(e.target.checked)}/>Dimensions</label></div>
    <p className="m03-legend">Frame (dashed) · Input (solid) · Coupler (long dash) · Output (solid) · P (dot) · Sampled path (short dash)</p>
    <Playback session={session} state={state}/>
    <p role="status">{state.pending||state.editing||!q||state.message?message(state):state.query?.status==='event-limited'?'Exact event — automatic motion stops.':''}</p>
    {validRun&&<><label><input type="checkbox" checked={acute} onChange={e=>setAcute(e.target.checked)}/>Show acute equivalent (dashed)</label><TransmissionPlot rows={rows} cursor={state.cursorRad} query={q} acute={acute} {...(pin?{comparison:pinRows}:{})}/><p>Sampled at 1° with event and interval endpoints; separate regular components are not joined. Open circles mark unique tangent poses.</p></>}
    {children}</>} inspector={<>
      <ParameterForm session={session} state={state} focus={focus}/>
      {validRun&&<details><summary>Why this result?</summary><p>Closure margin: {validRun.closureMarginSI*1000} mm; Grashof margin: {validRun.grashofMarginSI*1000} mm.</p><p>Other adjacent input: Link {validRun.oppositeInput.inputIndex}; {validRun.oppositeInput.uninterruptedRotation?'regular full turn':'not a regular full turn'}.</p><p>Geometric ranges: {validRun.domain.candidateIntervals.map(([a,b])=>angleText(a)+' to '+angleText(b)).join('; ')}</p><p>{validRun.domain.seamRegular?'Regular connection at 0° / 360°.':'No regular seam connection.'}</p></details>}
      {run?.result.status==='infeasible'&&<p>Closure margin: {Math.round(latticeMargins(run.input.parametersSI).closureMarginSI*1000)} mm. No valid moving pose.</p>}
      {q&&<details><summary>Current position</summary><dl className="m03-data">{[['A (mm)',poseText(q.A)],['B (mm)',poseText(q.B)],['P (mm)',poseText(q.P)],['Coupler orientation',angleText(q.phiRad)],['Output orientation',angleText(q.psiRad)],['Included μ',angleText(q.muRad)],['Acute μ',angleText(q.acuteMuRad)],['Signed μ',angleText(q.signedMuRad)],['Closure residual (m)',q.closureResidualM.toExponential(3)]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></details>}
      <button disabled={!q||!validRun} onClick={()=>{if(q&&validRun)setReadout('Frame Link '+validRun.roles.groundIndex+', input Link '+validRun.roles.inputIndex+', coupler Link '+validRun.roles.couplerIndex+', output Link '+validRun.roles.outputIndex+'. Branch '+q.branch+', angle '+angleText(q.thetaRad)+'. A '+poseText(q.A)+' mm; B '+poseText(q.B)+' mm; P '+poseText(q.P)+' mm. Included angle '+angleText(q.muRad)+'.');}}>Read current position</button><p role="status">{readout}</p>
      {allowExport&&<div className="m03-actions"><button disabled={disabled} onClick={()=>{if(run)setPin({run,cursor:state.cursorRad});}}>Pin as A</button><button disabled={!pin} onClick={()=>setPin(null)}>Clear comparison</button><button disabled={disabled} onClick={()=>void save()}>Save run</button><button disabled={disabled} onClick={()=>void exportData()}>Export JSON and CSV</button><button disabled={disabled} onClick={()=>window.print()}>Print record</button></div>}
      <p role="status">{notice}</p></>}/>
    {pin&&<section className="m03-comparison"><h3>Compare with A</h3><p>{sameFrame?'Same reference frame and common scale.':'Different reference frames; positions are not subtracted.'} Stored cursor {angleText(pin.cursor)}; comparison uses current cursor.</p><p>A: {pin.run.input.parametersSI.lengthsSI.map(x=>x*1000).join(', ')} mm; ground {pin.run.input.parametersSI.groundIndex}, input {pin.run.input.parametersSI.inputIndex}, branch {pin.run.input.parametersSI.branch}, u {pin.run.input.parametersSI.couplerU}, v {pin.run.input.parametersSI.couplerV}.</p>{good(pinQuery)?<Mechanism run={pin.run} query={pinQuery.data} rows={pinRows} zoom={sameFrame?zoom:1} {...(bounds?{bounds}:{})}/>:<p>Comparison unavailable at this cursor.</p>}</section>}
    {rows.length>0&&<details><summary>Sample table ({rows.length} rows)</summary><div className="m03-table-scroll" tabIndex={0} aria-label="Sample results"><table><thead><tr><th>θ (°)</th><th>Status</th><th>A (mm)</th><th>B (mm)</th><th>P (mm)</th><th>φ (°)</th><th>ψ (°)</th><th>μ (°)</th><th>Acute μ (°)</th><th>Residual (m)</th></tr></thead><tbody>{rows.slice(page*50,page*50+50).map(s=>{const d=good(s.query)?s.query.data:null;return <tr key={s.thetaRad}><td>{angleText(s.thetaRad)}</td><td>{s.query.status}</td><td>{d?poseText(d.A):'—'}</td><td>{d?poseText(d.B):'—'}</td><td>{d?poseText(d.P):'—'}</td><td>{d?angleText(d.phiRad):'—'}</td><td>{d?angleText(d.psiRad):'—'}</td><td>{d?angleText(d.muRad):'—'}</td><td>{d?angleText(d.acuteMuRad):'—'}</td><td>{d?d.closureResidualM.toExponential(3):'—'}</td></tr>;})}</tbody></table></div><button disabled={page===0} onClick={()=>setPage(x=>x-1)}>Previous rows</button><button disabled={(page+1)*50>=rows.length} onClick={()=>setPage(x=>x+1)}>Next rows</button></details>}
  </>;
}
const presetLabels=Array.from({length:9},(_,i)=>{const p=caseFor('R0'+(i+1)).parameters;return 'Example '+(i+1)+' — '+p.lengthsSI.map(x=>Math.round(x*1000)).join('/')+' mm; fixed '+p.groundIndex+', driven '+p.inputIndex;});
function Explore({session,state}:{session:FourBarSession;state:SessionState}){
  return <><div className="m03-actions"><label>Example<select aria-label="Example" defaultValue="" onChange={e=>{if(e.target.value)void entry(session,e.target.value);}}><option value="">Select an example</option>{presetLabels.map((label,i)=><option key={i} value={'R0'+(i+1)}>{label}</option>)}</select></label><button onClick={()=>void entry(session,'R01')}>Default example</button></div><WorkspaceView session={session} state={state}/></>;
}
function Guided({id,session,state}:{id:string;session:FourBarSession;state:SessionState}){
  const steps=id==='M03-A004'?[...(activities[id]??[]),'A004-0']:activities[id]??[];
  const [step,setStep]=useState(0),[prediction,setPrediction]=useState(''),[response,setResponse]=useState(''),[opened,setOpened]=useState(false),[saved,setSaved]=useState(false),[note,setNote]=useState('');
  const caseId=steps[step]!;
  const protect=useLearningGuard('M03:guided:'+id+':'+step);
  const instructions:Readonly<Record<string,readonly string[]>>={
    'M03-A001':['Fix Link 1 and inspect the selected input.','Fix Link 2, drive Link 3, and select 90°.','Fix Link 3, drive Link 2, and select 60°.','Fix Link 4, drive Link 1, and select 90°.','Select the upper exact event in the first half-turn.'],
    'M03-A002':['Inspect the 100, 20, 30, 40 mm set.','Inspect the 90, 20, 30, 40 mm set.','Inspect the 50, 20, 40, 30 mm set at 90°.'],
    'M03-A003':['Inspect the first linkage at 90°.','Enter 180° and inspect the diagnostic.','Select the upper event in the first half-turn.','Choose Reverse into reachable range, then step 1° toward the interior.','Select the exact 180° event of the second linkage.','Select the exact 0° event of the coincident-centre example.'],
    'M03-A004':['Inspect the midpoint at 0°.','Set the input angle to 180°.','Return to 0° and set u and v to zero.','Restore u=0.5, v=0 at 0°.']
  };
  const open=async()=>{if(!prediction.trim()||protect.busy)return;
    let start=caseId;
    if(id==='M03-A001'&&step>0)start=['R01','R01','R02','R03','R04'][step]!;
    if(id==='M03-A002')start=['R01','A002-impossible','A002-degenerate'][step]!;
    if(id==='M03-A003'&&step>0)start=['R05','R05','R05','R05-upper','R06','R08'][step]!;
    if(id==='M03-A004'&&step>0)start=step===3?'A004-P=A':'A004-0';
    await protect.expose(learningIdentity(id,'primary'),'case',()=>{},async current=>{const accepted=await session.apply(caseFor(start),{entry:true,...(id==='M03-A002'?{resetCase:caseFor('R01')}:{})});if(!current())return;if(accepted)setOpened(true);else setNote('Could not load the case.');});
  };
  const capture=async()=>{const res=await protect.run(async current=>{if(!response.trim())throw Error('Explain your observation first.');const o=await revalidateObservation(snapshot(session.get()));if(!current())return;if(!await checkGuidedObservation(id,caseId,o))throw Error('Return to the requested case and cursor before recording.');if(!current())return;await addRecord({topic,kind:'observation',note:'Guided investigation '+(step+1),data:observationRecord(o,id,caseId,prediction,response)});if(!current())return;setSaved(true);setNote('Observation saved.');});if(res.current&&res.error)setNote(res.error instanceof Error?res.error.message:'Observation not saved.');};
  const next=()=>{protect.cancel();session.pause();setStep(x=>x+1);setOpened(false);setSaved(false);setPrediction('');setResponse('');setNote('');};
  return <section><ItemBlocks id={id} role="question"/><p>Observation {step+1} of {steps.length}: {instructions[id]?.[step]}</p><label>My prediction<textarea value={prediction} disabled={opened||protect.busy} onChange={e=>setPrediction(e.target.value)} maxLength={2000}/></label><button disabled={protect.busy||opened||!prediction.trim()||state.pending} onClick={()=>void open()}>Commit prediction and inspect</button>
    {opened&&<><WorkspaceView session={session} state={state} allowExport={false} focus={id==='M03-A001'?'roles':id==='M03-A002'?'lengths':id==='M03-A004'?'point':'none'}/><label>What did you observe, and why?<textarea value={response} disabled={protect.busy} onChange={e=>setResponse(e.target.value)} maxLength={2000}/></label><div className="m03-actions"><button disabled={protect.busy||saved||state.pending||state.editing||state.playing} onClick={()=>void capture()}>Record observation</button><button disabled={protect.busy} onClick={()=>{protect.cancel();setOpened(false);setSaved(false);setNote('Reopen the step to restore its starting configuration.');}}>Restart observation</button>{step+1<steps.length&&<button disabled={protect.busy||!saved} onClick={next}>Next observation</button>}</div></>}
    <p role="status">{note}</p>{protect.error&&<p role="alert">{protect.error}</p>}<Reveals id={id} guard={protect}/></section>;
}
function ConceptCheck({id}:{id:string}){const [revealed,setRevealed]=useState(false),protect=useLearningGuard('M03:concept:'+id);return <section><Blocks prefix={id} role="question"/><button disabled={protect.busy} onClick={()=>{if(revealed)setRevealed(false);else void protect.expose(learningIdentity(id,'primary'),'solution',()=>setRevealed(true));}}>{revealed?'Hide explanation':'Check your idea'}</button>{revealed&&<Blocks prefix={id} role="solution"/>}{protect.error&&<p role="alert">{protect.error}</p>}</section>;}
function Solve({session,state,history}:{session:FourBarSession;state:SessionState;history:ReturnType<typeof usePersistedAssistance>}){
  const ids=Object.keys(problems).slice(0,6);
  const [id,setId]=useState(ids[0]!);
  return <><Blocks section="solve"/><nav className="m03-actions" aria-label="Written problems">{ids.map((x,i)=><button key={x} aria-pressed={id===x} onClick={()=>{session.cancelPending();setId(x);}}>{i%2===0?'Worked example ':'Practice '}{Math.floor(i/2)+1}</button>)}</nav><SolveItem key={id} id={id} session={session} state={state} priorAssisted={history.hasExposure(id,'primary')}/></>;
}
function SolveItem({id,session,state,priorAssisted}:{id:string;session:FourBarSession;state:SessionState;priorAssisted:boolean}){
  const [answers,setAnswers]=useState<Answers>({}),[attempted,setAttempted]=useState(false),[feedback,setFeedback]=useState(''),[opened,setOpened]=useState(false);
  const lastChecked=useRef('');
  const fields=fieldsFor(id,'primary'),protect=useLearningGuard('M03:solve:'+id);
  const check=async()=>{
    const sig=canonicalJson(answers);
    if(lastChecked.current===sig)return;
    const res=await protect.run(async current=>{
      const correct=await checkReasoning(id,'primary',answers);
      if(!current())return;
      setAttempted(true);
      const msg=correct?'Correct. Check the reasoning in the solution.':'Recheck the quantities, units and sign.';
      const saved=await protect.attempt(learningIdentity(id,'primary'),correct);
      if(!current())return;
      lastChecked.current=sig;
      setFeedback(saved?msg:msg+' '+LEARNING_ATTEMPT_NOT_SAVED);
    });
    if(res.current&&res.error)setFeedback('The answer could not be checked.');
  };
  return <section><ItemBlocks id={id} role="question"/>{priorAssisted&&<p className="muted">Prior study assistance recorded in this browser.</p>}{fields.length>0&&<><Fields id={id} variant="primary" answers={answers} disabled={protect.busy} onChange={setAnswers}/><button disabled={protect.busy} onClick={()=>void check()}>Check answer</button><p role="status">{feedback}</p></>}
    <Reveals id={id} guard={protect}/>{(fields.length===0||attempted)&&<div className="m03-actions">{problems[id]?.cases?.map((x,i)=><button key={x} disabled={protect.busy} onClick={()=>void protect.expose(learningIdentity(id,'primary'),'case',()=>{},async current=>{const ok=await entry(session,x);if(current())setOpened(ok);})}>Open lab case {i+1}</button>)}</div>}
    {protect.error&&<p role="alert">{protect.error}</p>}{opened&&<WorkspaceView session={session} state={state}/>}</section>;
}
function Assessment({session,state,history}:{session:FourBarSession;state:SessionState;history:ReturnType<typeof usePersistedAssistance>}){
  const ids=Object.keys(problems).slice(6);
  const [id,setId]=useState(ids[0]!),[variant,setVariant]=useState<Variant>('primary');
  return <><Blocks section="assessment"/><nav className="m03-actions" aria-label="Check understanding">{ids.map((x,i)=><button key={x} aria-pressed={id===x} onClick={()=>{session.cancelPending();setId(x);}}>{['Identify links','Build a mechanism','Reach and assemble','Angle and path'][i]}</button>)}</nav><label>Question version<select aria-label="Question version" value={variant} onChange={e=>{session.cancelPending();setVariant(e.target.value as Variant);}}><option value="primary">First question</option><option value="alternate">Alternate practice</option></select></label><p>These are formative self-study checks. Independent mastery is not awarded by this draft.</p><AssessmentItem key={id+variant} id={id} variant={variant} session={session} state={state} priorAssisted={history.hasExposure(id,variant)}/></>;
}
function AssessmentItem({id,variant,session,state,priorAssisted}:{id:string;variant:Variant;session:FourBarSession;state:SessionState;priorAssisted:boolean}){
  const [answers,setAnswers]=useState<Answers>({}),[committed,setCommitted]=useState<Answers|null>(null),[observations,setObservations]=useState<Observation[]>([]),[hints,setHints]=useState(0),[revealed,setRevealed]=useState(false),[attemptId,setAttemptId]=useState(()=>crypto.randomUUID()),[feedback,setFeedback]=useState(''),[opened,setOpened]=useState(false),[resetSeq,setResetSeq]=useState(0);
  const lastSubmitted=useRef('');
  const guard=useLearningGuard('M03:assess:'+id+':'+variant+':'+resetSeq);
  const ids=problems[id]?.[variant]??[],needsLab=id!=='M03-P007';
  const ready=fieldsFor(id,variant).every(f=>{const v=answers[f.id]??'';if(id==='M03-P008'&&/^G[123]$/.test(f.id)&&['cannot close','flat-only'].includes(answers['class'+f.id.slice(1)]??''))return v.trim()==='';return v.trim()!==''&&(f.options?f.options.includes(v):Number.isFinite(Number(v)));});
  const commit=async()=>{
    if(committed||!ready||guard.busy)return;
    if(!needsLab){setCommitted({...answers});setFeedback('Reasoning recorded.');return;}
    await guard.expose(learningIdentity(id,variant),'case',()=>{},async current=>{
      const start=id==='M03-P010'?ids[1]:ids[0];
      const accepted=start?await entry(session,start):true;
      if(!current())return;
      if(!accepted){setFeedback('Could not load the case.');return;}
      setCommitted({...answers});setOpened(true);setFeedback('Reasoning recorded.');
    });
  };
  const capture=async()=>{
    const res=await guard.run(async current=>{
      const o=await revalidateObservation(snapshot(session.get()));
      if(!current())return;
      if(o.query?.status!=='valid'&&!(id==='M03-P009'&&o.query?.status==='infeasible'))throw Error('Use a regular pose or the requested unreachable-angle diagnostic.');
      if(observations.length>=12)throw Error('Observation limit reached. Try again to start a new attempt.');
      setObservations(x=>[...x,o]);setFeedback('Observation recorded.');
    });
    if(res.current&&res.error)setFeedback(res.error instanceof Error?res.error.message:'Capture failed.');
  };
  const check=async()=>{
    if(!committed||guard.busy||(needsLab&&(state.pending||state.editing||state.playing)))return;
    if(id==='M03-P008'&&!observations.some(o=>o.run.runId===state.run?.runId&&o.cursorRad===state.cursorRad&&o.query?.status==='valid'&&state.query?.status==='valid')){setFeedback('Capture the current regular build before checking.');return;}
    const sig=canonicalJson({committed,observations,hints,revealed});
    if(lastSubmitted.current===sig)return;
    const res=await guard.run(async current=>{
      const a:Attempt={attemptSchemaVersion:1,attemptId,objectiveId:objectiveFor(id),problemId:id,taskId:problems[id]?.activity??null,variant,contentVersion,answers:committed,observations,hints,revealed};
      const r=await checkAttempt(a);
      if(!current())return;
      const msg=(r.reasoning?'Reasoning correct. ':'Review the reasoning. ')+(r.observations?'Required observations correct.':'The required observations are incomplete or do not match the case.')+' Practice only.';
      const savedHist=await guard.attempt(learningIdentity(id,variant),r.correct);
      if(!current())return;
      let nbNote='';
      try{await addRecord({topic,kind:'attempt',note:'Formative four-bar response',data:attemptRecord(a)});}catch{nbNote=' Notebook could not save this record.';}
      if(!current())return;
      lastSubmitted.current=sig;
      setAttemptId(crypto.randomUUID());
      setFeedback(msg+(savedHist?'':' '+LEARNING_ATTEMPT_NOT_SAVED)+nbNote);
    });
    if(res.current&&res.error)setFeedback(res.error instanceof Error?res.error.message:'Check failed.');
  };
  const again=()=>{guard.cancel();session.cancelPending();lastSubmitted.current='';setResetSeq(n=>n+1);setAnswers({});setCommitted(null);setObservations([]);setAttemptId(crypto.randomUUID());setOpened(false);setFeedback('Try again. Earlier reveals remain practice only.');};
  return <section><ItemBlocks id={id} variant={variant} role="question"/>{priorAssisted&&<p className="muted">Prior study assistance recorded in this browser.</p>}<Fields id={id} variant={variant} answers={answers} onChange={setAnswers} disabled={!!committed||guard.busy}/><button disabled={!!committed||guard.busy||!ready} onClick={()=>void commit()}>Commit reasoning</button>
    {opened&&<><WorkspaceView session={session} state={state} allowExport={false} focus={id==='M03-P008'?'roles':id==='M03-P009'?'branch':'point'}/><button disabled={!committed||state.playing||state.pending||state.editing||guard.busy} onClick={()=>void capture()}>Capture observation</button><p>{observations.length} observations recorded.</p></>}
    <div className="m03-actions"><button disabled={!committed||guard.busy||(needsLab&&(state.pending||state.editing||state.playing))} onClick={()=>void check()}>Check understanding</button><button disabled={guard.busy} onClick={again}>Try again</button></div><p role="status">{feedback}</p>{guard.error&&<p role="alert">{guard.error}</p>}<Reveals id={id} variant={variant} guard={guard} notify={kind=>kind==='hint'?setHints(n=>n+1):setRevealed(true)}/></section>;
}
export default function Lab({section}:{section:SectionId}){
  const [session]=useState(()=>new FourBarSession()),state=useSyncExternalStore(session.subscribe,session.get,session.get);
  const [mode,setMode]=useState<'guided'|'explore'>('guided'),[activity,setActivity]=useState('M03-A001');
  const history=usePersistedAssistance('M03',contentVersion);
  useEffect(()=>()=>session.dispose(),[session]);
  useEffect(()=>{session.cancelPending();},[session,section]);
  useEffect(()=>{if(!state.playing)return;let frame=0,last=performance.now();const tick=(now:number)=>{session.tick((now-last)/1000);last=now;if(session.get().playing)frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);},[state.playing,session]);
  useEffect(()=>{const pause=()=>{if(document.hidden)session.pause();};document.addEventListener('visibilitychange',pause);return()=>document.removeEventListener('visibilitychange',pause);},[session]);
  const changeMode=(next:'guided'|'explore')=>{session.cancelPending();setMode(next);if(next==='explore'&&!session.get().run)void entry(session,'R01');};
  return <div data-testid="lesson-content"><div className="m03-lab" data-testid="m03-native-lab">
    {section==='intro'&&<><Blocks section="intro"/><a href="#/lab/M03/experiment">Start experiment</a> · <a href="#/lab/M03/concepts">Concepts</a></>}
    {section==='concepts'&&<>{blocks.filter(b=>b.section==='concepts'&&(b.role==='learner'||b.role==='question')).map(b=>b.role==='question'?<ConceptCheck key={b.id} id={b.id}/>:<LessonNodes key={b.id} nodes={b.nodes}/>)}<a href="#/lab/M03/experiment">Try in lab</a></>}
    {section==='experiment'&&<><Blocks prefix="M03.experiment" role="learner"/><div className="m03-actions"><button aria-pressed={mode==='guided'} onClick={()=>changeMode('guided')}>Guided</button><button aria-pressed={mode==='explore'} onClick={()=>changeMode('explore')}>Explore all parameters</button></div>{mode==='guided'?<><label>Investigation<select aria-label="Investigation" value={activity} onChange={e=>{session.cancelPending();setActivity(e.target.value);}}>{Object.keys(activities).map(id=><option key={id} value={id}>{nameFor(id)}</option>)}</select></label><Guided key={activity} id={activity} session={session} state={state}/></>:<Explore session={session} state={state}/>}</>}
    {section==='solve'&&<Solve session={session} state={state} history={history}/>}
    {section==='assessment'&&<Assessment session={session} state={state} history={history}/>}
    {section==='summary'&&<><Blocks section="summary"/><p><a href="#/lab/M04/intro">Next: Single-slider crank inversions</a>. The course navigation shows its availability.</p><button onClick={()=>window.print()}>Print summary</button></>}
  </div></div>;
}
