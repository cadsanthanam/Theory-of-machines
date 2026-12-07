import {useCallback,useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import {Button} from '../../src/shared/ui/Button';
import type {SectionId} from '../../src/shared/catalogue';
import {sectionBlocks,entries} from './lesson';
import type {Block,Entry} from './lesson';
import {figureUrls} from './figures';
import {home,model,radians,TURN,modes} from './model';
import type {Domain,Mode,Parameters,Pose,Vec} from './model';
import {PositionSession} from './session';
import type {Observation} from './session';
import {activityCases,activityFields,problemCases,problemFields,checkFields,completeFields} from './tasks';
import type {Case,Field} from './tasks';
import {attemptData,guidedData,poseData,inspectNotebookRecord,gridCsv,gridJson} from './evidence';
import type {Assistance} from './evidence';
import {addRecord,downloadText} from '../../src/shared/review-notebook';
import type {ReviewRecord} from '../../src/shared/notebook-codec';
import {LEARNING_ATTEMPT_NOT_SAVED,topicLearningKey,useLearningGuard,usePersistedAssistance} from '../../src/shared/use-learning-history';
import {metadata} from './topic';
import type {} from '../../src/app/build-info';
import './lesson.css';

const display=(v:number|null|undefined,scale=1)=>v===null||v===undefined?'Not defined':(v*scale).toPrecision(8);
const degrees=(q:number)=>q*180/Math.PI;
const names:Record<Mode,string>={frame:'Frame fixed',crank:'Crank fixed',rod:'Connecting rod fixed',slider:'Slider fixed'};
const angleName:Record<Mode,string>={frame:'Crank angle',crank:'Guide angle',rod:'Angle A to O',slider:'Crank angle'};
function Formula({tex,displayMode=false}:{tex:string;displayMode?:boolean}){
 // Only immutable authored mathematics is passed to KaTeX; no learner input.
 return <span className={displayMode?'m04-equation':''} dangerouslySetInnerHTML={{__html:katex.renderToString(tex,{displayMode,trust:false,throwOnError:false,output:'htmlAndMathml'})}}/>;
}
function Inline({text}:{text:string}){
 return <>{text.split(/(\$[^$]+\$|\*\*[^*]+\*\*)/g).filter(Boolean).map((part,i)=>part.startsWith('$')&&part.endsWith('$')?<Formula key={i} tex={part.slice(1,-1)}/>:part.startsWith('**')&&part.endsWith('**')?<strong key={i}>{part.slice(2,-2)}</strong>:<span key={i}>{part}</span>)}</>;
}
function Blocks({blocks}:{blocks:readonly Block[]}){
 return <>{blocks.map((b,i)=>{
  switch(b.kind){
   case 'heading':return <h3 key={i}><Inline text={b.text}/></h3>;
   case 'paragraph':return <p key={i}><Inline text={b.text}/></p>;
   case 'math':return <Formula key={i} tex={b.tex} displayMode/>;
   case 'figure':return <figure key={i}><img src={figureUrls[b.file]} alt={b.alt}/><figcaption>{b.alt}</figcaption></figure>;
   case 'table':return <div key={i} className="m04-table"><table><thead><tr>{b.rows[0]?.map((v,j)=><th scope="col" key={j}><Inline text={v}/></th>)}</tr></thead><tbody>{b.rows.slice(1).map((row,j)=><tr key={j}>{row.map((v,k)=><td key={k}><Inline text={v}/></td>)}</tr>)}</tbody></table></div>;
   case 'list':{const Tag=b.ordered?'ol':'ul';return <Tag key={i}>{b.items.map((v,j)=><li key={j}><Inline text={v}/></li>)}</Tag>;}
  }
 })}</>;
}
function PoseFigure({p,parameters}:{p:Pose;parameters:Parameters}){
 const {O,A,B,F,guideUnit}=p;if(!O||!A||!B||!guideUnit)return null;
 const extent=parameters.r+parameters.l+Math.abs(parameters.e);
 const scale=150/extent;
 const pt=(v:Vec)=>[200+v[0]*scale,190-v[1]*scale] as const;
 const [ox,oy]=pt(O),[ax,ay]=pt(A),[bx,by]=pt(B),[fx,fy]=pt(F??O);
 const [ux,uy]=guideUnit;
 const g=p.groundId;
 const angle=p.theta[3]===null?0:degrees(p.theta[3]);
 const className=(link:string)=>g===link?'m04-held':link===(parameters.mode==='crank'?'L1':'L2')?'m04-input':link==='L3'?'m04-rod':'m04-slider';
 const ground=(id:string)=>g===id?' (held)':'';
 return <figure><svg viewBox="0 0 400 380" role="img" aria-label={names[parameters.mode]+': pins O, A, B and common guide; held body '+g+'. Schematic link thickness.'}>
  <defs><pattern id="m04-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="white"/><path d="M0 0V7" stroke="#344153" strokeWidth="3"/></pattern></defs>
  <path d="M25 190H375M200 15V365" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 5" opacity=".45"/>
  <text x="368" y="184" fill="currentColor" fontSize="13">+x</text><text x="207" y="20" fill="currentColor" fontSize="13">+y</text>
  {F&&parameters.e!==0&&<line x1={ox} y1={oy} x2={fx} y2={fy} stroke="currentColor" strokeDasharray="4 3"/>}
  <line x1={fx-ux*155} y1={fy+uy*155} x2={fx+ux*155} y2={fy-uy*155} className={className('L1')} strokeWidth="8" strokeLinecap="round"/>
  <line x1={ox} y1={oy} x2={ax} y2={ay} className={className('L2')} strokeWidth="11" strokeLinecap="round"/>
  <line x1={ax} y1={ay} x2={bx} y2={by} className={className('L3')} strokeWidth="9" strokeLinecap="round"/>
  <rect x={bx-14} y={by-9} width="28" height="18" transform={'rotate('+(-angle)+' '+bx+' '+by+')'} fill={g==='L4'?'url(#m04-hatch)':'#d9ab68'} stroke="#263343" strokeWidth="2"/>
  {([[ox,oy,'O'],[ax,ay,'A'],[bx,by,'B']] as const).map(([x,y,label],i)=><g key={label}><circle cx={x} cy={y} r="5" fill="white" stroke="#263343" strokeWidth="2"/><text x={x+8} y={y-9-(i===1?7:0)} fontSize="14" fontWeight="bold" fill="currentColor">{label}</text></g>)}
  <text x="12" y="350" fontSize="12" fill="currentColor">{'Guide L1'+ground('L1')+' · OA L2'+ground('L2')}</text>
  <text x="12" y="367" fontSize="12" fill="currentColor">{'AB L3'+ground('L3')+' · Slider L4'+ground('L4')}</text>
 </svg><figcaption>Equal-axis geometry from the calculated pin positions. Link thickness is illustrative. Hatched or dashed ground denotes the held body.</figcaption></figure>;
}
function TravelPlot({domain,q}:{domain:Domain;q:number}){
 const values=domain.rows.flatMap(row=>row.outcome.status==='valid'&&row.outcome.data.s!==null?[row.outcome.data.s]:[]);
 if(!values.length)return <p>No valid travel samples.</p>;
 const low=Math.min(0,...values),high=Math.max(0,...values),pad=Math.max((high-low)*.08,.001);
 const x=(angle:number)=>48+330*angle/TURN,y=(s:number)=>195-165*(s-low+pad)/(high-low+2*pad);
 const paths:string[]=[];let path='';let previous:number|null=null;
 for(const row of domain.rows){
  if(row.outcome.status!=='valid'||row.outcome.data.s===null){if(path)paths.push(path);path='';previous=null;continue;}
  if(previous!==null&&!domain.intervals.some(v=>previous!>=v.minSI&&row.qRad<=v.maxSI)){if(path)paths.push(path);path='';}
  previous=row.qRad;
  const point=x(row.qRad)+','+y(row.outcome.data.s);
  path+=(path?' L':'M')+point;
  if(row.eventId){paths.push(path);path='M'+point;}
 }if(path)paths.push(path);
 return <figure><svg viewBox="0 0 410 235" role="img" aria-label="Signed relative travel versus input angle. Gaps indicate invalid poses. Exact values are available in the current results and sample table.">
  <path d={'M48 25V195H378 M48 '+y(0)+'H378'} fill="none" stroke="currentColor" strokeWidth="1"/>
  {paths.map((d,i)=><path key={i} d={d} fill="none" stroke="#3985ae" strokeWidth="2"/>)}
  {domain.intervals.filter(i=>i.minSI===i.maxSI&&i.includeMin&&i.includeMax).map(i=>{const row=domain.rows.find(r=>r.qRad===i.minSI);return row?.outcome.status==='valid'&&row.outcome.data.s!==null?<circle key={i.minSI} cx={x(i.minSI)} cy={y(row.outcome.data.s)} r="3" fill="#3985ae"/>:null;})}
  {domain.events.map(e=><line key={e.id} x1={x(e.qRad)} x2={x(e.qRad)} y1="25" y2="195" stroke="currentColor" strokeDasharray="2 4" opacity=".4"/>)}
  <line x1={x(q)} x2={x(q)} y1="25" y2="195" stroke="#a95118" strokeWidth="2"/>
  <text x="10" y="20" fill="currentColor" fontSize="12">s (mm)</text><text x="48" y="214" fill="currentColor" fontSize="12">0°</text><text x="354" y="214" fill="currentColor" fontSize="12">360°</text>
  <text x="155" y="231" fill="currentColor" fontSize="12">Input angle (°)</text><text x="4" y="35" fontSize="11" fill="currentColor">{display(high,1000)}</text><text x="4" y="195" fontSize="11" fill="currentColor">{display(low,1000)}</text>
 </svg><figcaption>Travel against the chosen chart's input angle; orange line marks the selected angle.</figcaption></figure>;
}

const draftOf=(p:Parameters)=>({mode:p.mode,r:String(p.r*1000),l:String(p.l*1000),e:String(p.e*1000),branch:p.branch});
type Draft=ReturnType<typeof draftOf>;
const eventName=(k:string)=>(({'branch-meeting':'Roots meet','stroke-min':'Minimum position','stroke-max':'Maximum position','guide-extremum':'Guide extremum','orientation-underdetermined':'Guide direction undefined','orientation-wrap':'Angle display wrap',seam:'Cycle endpoint'} as Record<string,string>)[k]??'Geometry event');
function usePosition(){
 const [session]=useState(()=>new PositionSession()),[,setRevision]=useState(0);
 const refresh=useCallback(()=>setRevision(v=>v+1),[]);
 useEffect(()=>()=>session.dispose(),[session]);
 const act=useCallback(async(f:()=>Promise<boolean>)=>{const p=f();refresh();const result=await p;refresh();return result;},[refresh]);
 return {session,refresh,act};
}
function PositionResults({session,plot=true}:{session:PositionSession;plot?:boolean}){
 const d=session.domain,result=session.query,p=result?.status==='valid'?result.data:null;
 const params=session.run?.input.parametersSI;
 if(session.pending)return <p role="status">{session.message} No current position is recorded.</p>;
 return <div className="m04-output">
  <p role="status">{result?.diagnostics[0]?.message??(p?'Valid position':session.message)}</p>
  {p&&params?<PoseFigure p={p} parameters={params}/>:<p>No complete position to display.</p>}
  {d&&<p>Stroke: {d.stroke===null?'A complete regular cycle is not available.':display(d.stroke,1000)+' mm'} · Guide: {d.guideMotion}</p>}
  {result?.data&&<dl className="m04-results">
   <dt>Held member</dt><dd>{result.data.groundId??'Not available'}</dd>
   <dt>Signed relative travel (mm)</dt><dd>{display(result.data.s,1000)}</dd>
   {(['O','A','B'] as const).map(k=><div key={k}><dt>{k} (mm)</dt><dd>{result.data?.[k]?.map(v=>display(v,1000)).join(', ')??'Not defined'}</dd></div>)}
   <dt>Guide direction (°)</dt><dd>{display(result.data.theta?.[0],180/Math.PI)}</dd>
   <dt>Rod direction (°)</dt><dd>{display(result.data.theta?.[2],180/Math.PI)}</dd>
   <dt>Rod projection (mm)</dt><dd>{display(result.data.p,1000)}</dd>
   <dt>Discriminant (mm²)</dt><dd>{display(result.data.D,1e6)}</dd>
   <dt>Assembly root</dt><dd>{params?.branch===1?'Positive':'Negative'}</dd>
   <dt>Joint pairs</dt><dd>R12 at O; R23 at A; R34 at B; P41 along guide.</dd>
  </dl>}
  {d&&plot&&<><TravelPlot domain={d} q={session.qRad}/><details><summary>Calculated sample table</summary><div className="m04-table"><table><thead><tr><th>Input angle (°)</th><th>s (mm)</th><th>Status</th></tr></thead><tbody>{d.rows.map(row=><tr key={row.qRad}><td>{degrees(row.qRad).toPrecision(9)}</td><td>{display(row.outcome.status==='valid'?row.outcome.data.s:null,1000)}</td><td>{row.outcome.status}</td></tr>)}</tbody></table></div></details></>}
 </div>;
}
function ObservationTable({records}:{records:readonly Observation[]}){
 if(!records.length)return null;
 return <div className="m04-table"><table><thead><tr><th>Frame</th><th>Angle (°)</th><th>Root</th><th>s (mm)</th><th>Guide (°)</th><th>O / A / B (mm)</th><th>Held body / status</th></tr></thead><tbody>{records.map((c,i)=><tr key={i}><td>{names[c.input.parametersSI.mode]}</td><td>{degrees(c.qRad).toPrecision(9)}</td><td>{c.input.parametersSI.branch===1?'Positive':'Negative'}</td><td>{display(c.pose?.s,1000)}</td><td>{display(c.pose?.theta[0],180/Math.PI)}</td><td>{c.pose?[c.pose.O,c.pose.A,c.pose.B].map(v=>v?.map(x=>display(x,1000)).join(', ')).join(' / '):'Diagnostic only'}</td><td>{c.pose?.groundId??c.diagnostics[0]?.message??c.status}</td></tr>)}</tbody></table></div>;
}
function buildCommit(){if(typeof __TOMM_BUILD_INFO__==='undefined')throw Error('Build identity is unavailable.');return __TOMM_BUILD_INFO__.commit;}
async function saveChecked(kind:ReviewRecord['kind'],note:string,data:unknown){
 // Validate with the same adapter as backup import before using the existing store.
 await inspectNotebookRecord({id:crypto.randomUUID(),created:new Date().toISOString(),topic:metadata.title,kind,note,data});
 await addRecord({topic:metadata.title,kind,note,data});
}
function ResponseFields({fields,values,onChange,checks,disabled=false}:{fields:readonly Field[];values:readonly string[];onChange:(i:number,s:string)=>void;checks:readonly boolean[]|null;disabled?:boolean}){
 return <fieldset className="m04-fields" disabled={disabled}><legend>Your response</legend>{fields.map((f,i)=><div key={i}><label>{f.label}{f.unit==='mm'?' (mm)':f.unit==='deg'?' (°)':''}
 {f.options?<select aria-label={f.label+(f.unit==='mm'?' (mm)':f.unit==='deg'?' (°)':'')} value={values[i]??''} onChange={e=>onChange(i,e.target.value)}><option value="">Choose an answer</option>{f.options.map(v=><option key={v} value={v}>{v}</option>)}</select>:<input type="text" inputMode="decimal" maxLength={100} value={values[i]??''} onChange={e=>onChange(i,e.target.value)}/>}
 </label>{checks&&<span className="m04-field-feedback">{checks[i]?'Correct':'Review this response'}</span>}</div>)}</fieldset>;
}
function Explore({cases}:{cases?:readonly Case[]}){
 const {session,refresh,act}=usePosition(),[draft,setDraft]=useState<Draft>(()=>draftOf(cases?.[0]?.parameters??home())),[angle,setAngle]=useState('0'),[records,setRecords]=useState<Observation[]>([]),[speed,setSpeed]=useState(1),[notice,setNotice]=useState(''),[saving,setSaving]=useState(false);
 const sync=()=>{setAngle(String(degrees(session.qRad)));if(session.run)setDraft(draftOf(session.run.input.parametersSI));};
 useEffect(()=>{
  let active=true;
  const first=cases?.[0];const work=session.load(first?.parameters??home(),first??0);
  void work.then(ok=>{if(active&&ok)setAngle(String(degrees(session.qRad)));refresh();});
  return()=>{active=false;};
 },[session,cases,refresh]);
 useEffect(()=>{
  if(!session.playing)return;
  const id=window.setInterval(()=>{session.advance(radians(1)*speed);setAngle(String(degrees(session.qRad)));refresh();},1000/30);
  const hidden=()=>{if(document.hidden){session.pause();refresh();}};
  document.addEventListener('visibilitychange',hidden);
  return()=>{window.clearInterval(id);document.removeEventListener('visibilitychange',hidden);};
 },[session,session.playing,speed,refresh]);
 const current=session.query,canRecord=current?.status==='valid'&&!session.playing&&!session.busy;
 function edit(key:'r'|'l'|'e',value:string){session.invalidate();setDraft(d=>({...d,[key]:value}));setNotice('');refresh();}
 async function calculate(p:Draft=draft,requested=session.qRad,nearest=true){
  if(!p.r.trim()||!p.l.trim()||!p.e.trim()){session.invalidate('Enter all applicable dimensions.');refresh();return;}
  const v=model.validate({mode:p.mode,r:Number(p.r)/1000,l:Number(p.l)/1000,e:Number(p.e)/1000,branch:p.branch});
  if(!v.ok){session.invalidate('Enter crank length 20–120 mm, rod length 40–300 mm and guide offset −80–80 mm.');refresh();return;}
  if(await act(()=>session.load(v.value,requested,nearest)))sync();
 }
 function select(q:number){session.select(q);setAngle(String(degrees(session.qRad)));refresh();}
 async function choose(c:Case){setNotice('');if(await act(()=>session.load(c.parameters,c)))sync();}
 function setMode(mode:Mode){
  const p={...draft,mode,e:mode==='frame'?draft.e:'0',branch:1 as const};
  setDraft(p);setNotice((draft.branch===-1?'Assembly root reset to positive. ':'')+(mode!=='frame'?'This inversion uses a centered guide; offset reset to 0 mm.':''));
  session.invalidate();void calculate(p,0,false);
 }
 async function savePose(){const o=session.record();if(!o)return;setSaving(true);try{await saveChecked('observation','Paused position',poseData(o,buildCommit()));setNotice('Paused position saved to the notebook.');}catch(error){setNotice(error instanceof Error?error.message:'Notebook unavailable.');}finally{setSaving(false);}}
 function exportGrid(json:boolean){try{const o=session.record(),run=session.run;if(!o||!run)throw Error('Select a valid paused position first.');downloadText(json?gridJson(run,o,buildCommit()):gridCsv(run),json?'m04-position.json':'m04-position.csv',json?'application/json':'text/csv');}catch(e){setNotice(e instanceof Error?e.message:'Export failed.');}}
 const step=(dir:1|-1)=>{session.pause();session.advance(dir*radians(1));setAngle(String(degrees(session.qRad)));refresh();};
 return <section className="m04-card" aria-label="Explore the mechanism">
  <h3>Explore the mechanism</h3><p>Choose dimensions and a grounding arrangement. The angle controls inspect ideal positions, not physical running speed.</p>
  {cases&&<div className="m04-case-buttons">{cases.map((c,i)=><Button key={i} disabled={session.busy} onClick={()=>void choose(c)}>{c.label}</Button>)}</div>}
  <div className="m04-workspace"><PositionResults session={session}/><div className="m04-controls">
   <label>Held member<select aria-label="Held member" value={draft.mode} onChange={e=>setMode(e.target.value as Mode)}>{modes.map(mode=><option key={mode} value={mode}>{names[mode]}</option>)}</select></label>
   {(['r','l','e'] as const).map(k=><label key={k}>{k==='r'?'Crank length (mm)':k==='l'?'Rod length (mm)':'Guide offset (mm)'}<input type="number" step="any" disabled={k==='e'&&draft.mode!=='frame'} value={draft[k]} onChange={e=>edit(k,e.target.value)}/></label>)}
   <label>Assembly root<select aria-label="Assembly root" disabled={draft.mode==='rod'} value={draft.branch} onChange={e=>{const p={...draft,branch:(e.target.value==='1'?1:-1) as 1|-1};setDraft(p);session.invalidate();void calculate(p);}}><option value="1">Positive projection</option><option value="-1">Negative projection</option></select></label>
   <Button tone="primary" disabled={session.busy} onClick={()=>void calculate()}>Calculate</Button>
   <Button disabled={session.busy} onClick={()=>void act(()=>session.reset()).then(ok=>{if(ok)sync();})}>Reset dimensions</Button>
   <Button disabled={!session.canUndo||session.busy} onClick={()=>void act(()=>session.undo()).then(sync)}>Undo dimensions</Button>
   <label>{angleName[draft.mode]} (°)<input type="number" min="0" max="360" step="any" value={angle} disabled={!session.domain} onChange={e=>{session.editAngle();setAngle(e.target.value);refresh();}}/></label>
   <Button disabled={!session.domain} onClick={()=>{try{if(!angle.trim())throw Error();select(radians(Number(angle)));}catch{session.editAngle();session.message='Enter an angle from 0 to 360 degrees.';refresh();}}}>Select exact angle</Button>
   <label>Angle scrub (°)<input type="range" min="0" max="360" step="1" disabled={!session.domain} value={degrees(session.qRad)} onChange={e=>select(radians(Number(e.target.value)))}/></label>
   <Button disabled={current?.status!=='valid'} onClick={()=>step(-1)}>Previous degree</Button><Button disabled={current?.status!=='valid'} onClick={()=>step(1)}>Next degree</Button>
   <label>Display playback speed<select aria-label="Display playback speed" value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value=".5">0.5×</option><option value="1">1×</option><option value="2">2×</option></select></label>
   <Button disabled={current?.status!=='valid'||!current.data.locallyDifferentiable||session.domain?.intervals.every(i=>i.minSI===i.maxSI)} onClick={()=>{if(session.playing)session.pause();else session.play();refresh();}}>{session.playing?'Pause':'Play'}</Button>
   {session.domain&&<label>Geometry event<select aria-label="Geometry event" value={session.domain.events.find(e=>e.qRad===session.qRad)?.id??''} onChange={e=>{const event=session.domain?.events.find(x=>x.id===e.target.value);if(event)select(event.qRad);}}><option value="">Choose an event</option>{session.domain.events.map(e=><option key={e.id} value={e.id}>{e.kinds.map(eventName).join(', ')}: {degrees(e.qRad).toFixed(2)}°</option>)}</select></label>}
   <Button disabled={!canRecord} onClick={()=>{const o=session.record();if(o)setRecords(old=>[...old.slice(-29),o]);}}>Record this position</Button>
   <Button disabled={!canRecord||saving} onClick={()=>void savePose()}>Save to notebook</Button>
   <Button disabled={!canRecord} onClick={()=>exportGrid(false)}>Download full grid CSV</Button>
   <Button disabled={!canRecord} onClick={()=>exportGrid(true)}>Download grid and position JSON</Button>
  </div></div>
  {notice&&<p role="status">{notice}</p>}
  {records.length>0&&<><h4>Recorded positions (this session)</h4><ObservationTable records={records}/><Button onClick={()=>setRecords([])}>Clear records</Button></>}
  <p>Assumptions: ideal rigid planar links and joints; calculated positions, not measurements.</p><Button onClick={()=>window.print()}>Print observations</Button>
 </section>;
}
const m04Key=(id:string)=>topicLearningKey('M04',metadata.contentVersion,id,'primary');
function Guided({entry}:{entry:Entry}){
 const {session,refresh,act}=usePosition(),cases=activityCases[entry.id]!,fields=activityFields[entry.id]!;
 const [started,setStarted]=useState(false),[prediction,setPrediction]=useState(''),[predictions,setPredictions]=useState<string[]>([]),[records,setRecords]=useState<Observation[]>([]),[values,setValues]=useState<string[]>(()=>fields.map(()=>'')),[checks,setChecks]=useState<boolean[]|null>(null),[notice,setNotice]=useState(''),[saving,setSaving]=useState(false),[revealed,setRevealed]=useState(false),[resetEpoch,setResetEpoch]=useState(0);
 const guard=useLearningGuard('M04:guided:'+entry.id+':'+resetEpoch);
 const next=cases[records.length],needPrediction=predictions.length===0||entry.id==='M04-A002'&&records.length===4&&predictions.length<2;
 async function loadNext(){if(!next||needPrediction)return;await act(()=>session.load(next.parameters,next));}
 async function start(){
  if(guard.busy)return;
  await guard.expose(m04Key(entry.id),'case',()=>{},async isCurrent=>{
   if(entry.id==='M04-A004'){
    const ok=await act(()=>session.load(cases[0]!.parameters,0));
    if(isCurrent()&&ok)setStarted(true);
   }else{
    setStarted(true);
    await loadNext();
   }
  });
 }
 function record(){if(!next||needPrediction)return;const observation=session.record(next);if(!observation){setNotice('Select the required paused configuration or diagnostic first.');return;}setRecords(old=>[...old,observation]);session.invalidate('Select the next configuration.');refresh();setNotice('Observation recorded.');setChecks(null);}
 function undo(){session.invalidate();setRecords(old=>old.slice(0,-1));setChecks(null);setNotice('Previous observation removed. Select the configuration again.');refresh();}
 function reset(){guard.cancel();setResetEpoch(x=>x+1);session.invalidate();setStarted(false);setPrediction('');setPredictions([]);setRecords([]);setValues(fields.map(()=>''));setChecks(null);setRevealed(false);setNotice('');refresh();}
 async function checkExplanation(){
  await guard.run(async isCurrent=>{
   const c=checkFields(fields,values);
   const saved=await guard.attempt(m04Key(entry.id),c.every(Boolean));
   if(!isCurrent())return;
   setChecks(c);
   setNotice(saved?'':LEARNING_ATTEMPT_NOT_SAVED);
  });
 }
 async function save(){if(!checks||records.length!==cases.length)return;setSaving(true);try{const data=guidedData(entry.id,predictions,records,values,buildCommit(),{hint:false,solution:revealed,caseOpened:true});await saveChecked('observation','Formative investigation: '+(data.correct?'Correct':'Try again'),data);setNotice('Investigation saved as a formative record.');}catch(e){setNotice(e instanceof Error?e.message:'Notebook unavailable.');}finally{setSaving(false);}}
 return <article className="m04-card" aria-label={entry.heading}>
  <h3>{entry.heading}</h3>{predictions.length===0?<Blocks blocks={entry.id==='M04-A001'?entry.prompt.slice(0,3):entry.id==='M04-A002'?entry.prompt.slice(0,1):entry.id==='M04-A003'?[{kind:'paragraph',text:'Use a centered 50 mm crank and 150 mm rod, positive root. Begin in the crank-fixed arrangement at 90°. Predict which body turns, which slides, and which pins stay in place.'}]:[{kind:'paragraph',text:'Use a centered frame-fixed chain, 100 mm crank and 60 mm rod, positive root, at 0°. Will it assemble at 90°? What happens when the two possible positions meet?'}]}/>:<Blocks blocks={entry.prompt}/>}
  {needPrediction&&<><label>{predictions.length?'Predict the effect of raising the guide by 30 mm':'Your prediction'}<textarea maxLength={1000} rows={3} value={prediction} onChange={e=>setPrediction(e.target.value)}/></label><Button disabled={!prediction.trim()} onClick={()=>{setPredictions(old=>[...old,prediction.trim()]);setPrediction('');setNotice('Prediction recorded. It does not count towards your score.');}}>Check prediction</Button></>}
  {!needPrediction&&next&&<>{!started?<Button disabled={session.busy||guard.busy} onClick={()=>void start()}>Start at the initial position</Button>:<><p>{'Observation '+(records.length+1)+' of '+cases.length+': '+next.label}</p><Button disabled={session.busy||guard.busy} onClick={()=>void loadNext()}>{entry.id==='M04-A002'&&records.length===4?'Raise guide by 30 mm':('kind' in next.selector?'Select required geometry event':'Select required configuration')}</Button>
   {session.run&&<PositionResults session={session} plot={false}/>}
   <Button disabled={session.busy||!session.record(next)} onClick={record}>{next.status==='valid'?'Record this position':'Record diagnostic observation'}</Button></>}</>}
  {records.length>0&&<><h4>Compare recorded positions ({records.length} of {cases.length})</h4><ObservationTable records={records}/><Button disabled={saving} onClick={undo}>Undo last observation</Button></>}
  {records.length===cases.length&&<><h4>Explain</h4><ResponseFields fields={fields} values={values} checks={checks} disabled={saving||guard.busy} onChange={(i,v)=>{setValues(old=>old.map((x,k)=>i===k?v:x));setChecks(null);}}/>
   <Button disabled={saving||guard.busy||values.some(v=>!v.trim())} onClick={()=>void checkExplanation()}>Check explanation</Button>
   {checks&&<p role="status">{checks.every(Boolean)?'All required observations and explanations are correct (formative).':'Review the indicated quantities or reasoning and try again.'}</p>}
   <Button disabled={!checks||saving||guard.busy} onClick={()=>void save()}>Save investigation</Button>
   <Button disabled={revealed||saving||guard.busy} onClick={()=>void guard.expose(m04Key(entry.id),'solution',()=>setRevealed(true))}>Show expected observations</Button>
   {revealed&&<div className="m04-reveal"><Blocks blocks={entry.reveal}/></div>}</>}
  <Button disabled={saving} onClick={reset}>Restart investigation</Button>{guard.error&&<p role="alert">{guard.error}</p>}{notice&&<p role="status">{notice}</p>}
 </article>;
}
type ResponseState={values:string[];hint:number;reveal:boolean;revealStep:number;caseOpened:boolean;checks:boolean[]|null};
const newResponse=(entry:Entry):ResponseState=>({values:problemFields[entry.id]!.map(()=>''),hint:0,reveal:false,revealStep:0,caseOpened:false,checks:null});
function Exercise({entry,index,state,priorAssisted,onState}:{entry:Entry;index:number;state:ResponseState;priorAssisted:boolean;onState:(v:ResponseState)=>void}){
 const [notice,setNotice]=useState(''),[saving,setSaving]=useState(false);
 const guard=useLearningGuard('M04:exercise:'+entry.id);
 const key=m04Key(entry.id);
 const fields=problemFields[entry.id]!,assistance:Assistance={hint:state.hint>0,solution:state.reveal,caseOpened:state.caseOpened};
 async function checkResponse(){
  await guard.run(async isCurrent=>{
   const checks=checkFields(fields,state.values),correct=completeFields(fields,state.values);
   const saved=await guard.attempt(key,correct);
   if(!isCurrent())return;
   onState({...state,checks});
   setNotice(saved?'':LEARNING_ATTEMPT_NOT_SAVED);
  });
 }
 async function save(){if(!state.checks)return;setSaving(true);try{const data=attemptData(entry.id,state.values,assistance,buildCommit());await saveChecked('attempt','Formative response: '+(data.correct?'Correct':'Try again'),data);setNotice('Checked response saved. No independent mastery credit is awarded.');}catch(e){setNotice(e instanceof Error?e.message:'Notebook unavailable.');}finally{setSaving(false);}}
 return <article className="m04-card">
  <h3>{entry.heading||(entry.kind==='worked'?'Worked example ':entry.kind==='practice'?'Practice ':'Question ')+(index+1)}</h3>
  <Blocks blocks={entry.prompt}/>
  {priorAssisted&&<p className="muted">Prior study assistance recorded in this browser.</p>}
  <ResponseFields fields={fields} values={state.values} checks={state.checks} disabled={saving||guard.busy} onChange={(i,v)=>onState({...state,values:state.values.map((x,k)=>k===i?v:x),checks:null})}/>
  <Button disabled={saving||guard.busy||state.values.some(v=>!v.trim())} onClick={()=>void checkResponse()}>Check response</Button>
  {state.checks&&<p role="status">{completeFields(fields,state.values)?'Correct response (formative).':'Review the indicated fields, request a hint if needed, and try again.'}</p>}
  {entry.hints.length>0&&<><Button disabled={saving||guard.busy||state.hint>=entry.hints.length} onClick={()=>void guard.expose(key,'hint',()=>onState({...state,hint:state.hint+1,checks:null}))}>Next hint</Button>{state.hint>0&&<Blocks blocks={entry.hints[state.hint-1]!.blocks}/>}</>}
  <Button disabled={saving||guard.busy||state.reveal} onClick={()=>void guard.expose(key,'solution',()=>onState({...state,reveal:true,revealStep:1,checks:null}))}>{entry.kind==='worked'?'Show worked solution':'Show solution (assisted)'}</Button>
  {state.reveal&&<div className="m04-reveal"><Blocks blocks={entry.kind==='worked'?entry.reveal.slice(0,state.revealStep):entry.reveal}/>{entry.kind==='worked'&&state.revealStep<entry.reveal.length&&<Button disabled={saving||guard.busy} onClick={()=>void guard.expose(key,'solution',()=>onState({...state,revealStep:state.revealStep+1}))}>Next worked step</Button>}<p>This is a study comparison, not an independently scored attempt.</p></div>}
  <Button disabled={saving||guard.busy||state.caseOpened} onClick={()=>void guard.expose(key,'case',()=>onState({...state,caseOpened:true,checks:null}))}>Explore exact case (assisted)</Button>
  {state.caseOpened&&<Explore cases={problemCases[entry.id]!}/>}
  <Button disabled={saving||guard.busy||!state.checks} onClick={()=>void save()}>Save checked response</Button>
  {guard.error&&<p role="alert">{guard.error}</p>}{notice&&<p role="status">{notice}</p>}
 </article>;
}
export default function Lab({section}:{section:SectionId}){
 const [question,setQuestion]=useState(0),[responses,setResponses]=useState<Record<string,ResponseState>>({}),[freeExplore,setFreeExplore]=useState(false);
 const history=usePersistedAssistance('M04',metadata.contentVersion);
 useEffect(()=>{setQuestion(0);setFreeExplore(false);},[section]);
 const routeEntries=entries.filter(e=>e.route===section),selected=routeEntries[Math.min(question,Math.max(0,routeEntries.length-1))];
 const exercise=(e:Entry,i:number)=><Exercise key={e.id} entry={e} index={i} state={responses[e.id]??newResponse(e)} priorAssisted={history.hasExposure(e.id)} onState={v=>setResponses(old=>({...old,[e.id]:v}))}/>;
 return <div className="m04-lesson" data-testid="lesson-content" key={section}>
  <Blocks blocks={sectionBlocks[section]}/>
  {section==='intro'&&<Link to="/lab/M04/experiment">Start experiment</Link>}
  {section==='experiment'&&<>{routeEntries.map(e=><Guided key={e.id} entry={e}/>)}<Button onClick={()=>setFreeExplore(v=>!v)}>{freeExplore?'Close free exploration':'Open free exploration'}</Button>{freeExplore&&<Explore/>}</>}
  {section==='solve'&&routeEntries.map(exercise)}
  {section==='assessment'&&<><p>Check each part of your response. Hints, solution reveal and exact case exploration are available for study. These study checks do not award independent mastery credit.</p><nav aria-label="Assessment question">{routeEntries.map((e,i)=><Button key={e.id} tone={question===i?'primary':'secondary'} onClick={()=>setQuestion(i)}>Question {i+1}</Button>)}</nav>{selected&&exercise(selected,Math.min(question,routeEntries.length-1))}</>}
 </div>;
}
