import {useEffect,useMemo,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import {Link} from 'react-router-dom';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import {Button} from '../../src/shared/ui/Button';
import type {SectionId} from '../../src/shared/catalogue';
import {sectionBlocks,entries} from './lesson';
import type {Block,Entry} from './lesson';
import {figureUrls} from './figures';
import {home,model,radians,TURN,modes} from './model';
import type {Domain,Mode,Parameters,Pose,PositionRun,Vec} from './model';
import {PositionAdmission,queryPosition,capturePosition} from './run';
import type {PositionCapture} from './run';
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
function Exercise({entry,index}:{entry:Entry;index:number}){
 const [hint,setHint]=useState(0),[reveal,setReveal]=useState(false),[response,setResponse]=useState(''),[predicted,setPredicted]=useState(false);
 const activity=entry.kind==='activity';
 return <article className="m04-card">
  <h3>{entry.heading||(entry.kind==='worked'?'Worked example ':activity?'Investigation ':entry.kind==='practice'?'Practice ':'Question ')+(index+1)}</h3>
  <Blocks blocks={entry.prompt}/>
  {entry.kind!=='worked'&&<label>{activity?'Your prediction':'Your response'}<textarea value={response} onChange={e=>{setResponse(e.target.value);if(activity)setPredicted(false);}} rows={3}/></label>}
  {activity&&<Button disabled={!response.trim()} onClick={()=>setPredicted(true)}>Record prediction</Button>}
  {!activity&&entry.hints.length>0&&<><Button disabled={hint>=entry.hints.length} onClick={()=>setHint(hint+1)}>Next hint</Button>{entry.hints.slice(0,hint).map(h=><div key={h.id}><Blocks blocks={h.blocks}/></div>)}</>}
  <Button disabled={reveal||(activity&&!predicted)} onClick={()=>setReveal(true)}>{activity?'Show expected observations':entry.kind==='worked'?'Show worked solution':'Show solution (assisted)'}</Button>
  {reveal&&<div className="m04-reveal"><Blocks blocks={entry.reveal}/>{entry.kind!=='worked'&&<p>This is a study comparison, not an independently scored attempt.</p>}</div>}
 </article>;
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
 const className=(link:string)=>g===link?'m04-held':link==='L2'?'m04-input':link==='L3'?'m04-rod':'m04-slider';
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
const initialDraft=()=>({mode:'frame' as Mode,r:'50',l:'150',e:'0',branch:1 as 1|-1});
function Explore(){
 const [draft,setDraft]=useState(initialDraft),[run,setRun]=useState<PositionRun|null>(null),[q,setQ]=useState(0),[angle,setAngle]=useState('0'),[busy,setBusy]=useState(false),[message,setMessage]=useState('Choose dimensions and calculate.'),[captures,setCaptures]=useState<PositionCapture[]>([]);
 const [service]=useState(()=>new PositionAdmission());
 const generation=useRef(0);
 useEffect(()=>()=>{generation.current++;service.cancel();},[service]);
 function invalidate(){generation.current++;service.cancel();setRun(null);setBusy(false);setMessage('Dimensions changed. Calculate the new case.');}
 function changeMode(mode:Mode){invalidate();setDraft(d=>({...d,mode,e:mode==='frame'?d.e:'0',branch:mode==='rod'?1:d.branch}));if(mode!=='frame')setMessage('This inversion uses a centered guide; offset reset to 0 mm. Calculate the new case.');setQ(0);setAngle('0');}
 async function calculate(){
  const request=++generation.current;setRun(null);setBusy(true);setMessage('Calculating the position range.');
  try{
   const p:Parameters={mode:draft.mode,r:Number(draft.r)/1000,l:Number(draft.l)/1000,e:Number(draft.e)/1000,branch:draft.branch};
   if(!draft.r.trim()||!draft.l.trim()||!draft.e.trim())throw Error('Enter all applicable dimensions.');
   const valid=model.validate(p);if(!valid.ok)throw Error('Enter crank length 20–120 mm, rod length 40–300 mm and offset −80–80 mm, with a supported assembly root.');
   const outcome=await service.request(valid.value);if(request!==generation.current)return;
   if(outcome.kind==='admitted'){setRun(outcome.run);setMessage(outcome.run.result.diagnostics[0]?.message??'Select a position.');}
   else if(outcome.kind==='failed')setMessage(outcome.message);
  }catch(e){if(request===generation.current)setMessage(e instanceof Error?e.message:'Calculation failed.');}
  finally{if(request===generation.current)setBusy(false);}
 }
 const domain=run&&(run.result.status==='valid'||run.result.status==='event-limited')?run.result.data:null;
 const result=useMemo(()=>run&&domain?queryPosition(run,q):null,[run,domain,q]);
 const pose=result?.status==='valid'?result.data:null;
 const anglePending=angle!==String(degrees(q));
 const cursor=(value:number)=>{setQ(value);setAngle(String(degrees(value)));};
 const commitAngle=()=>{try{if(!angle.trim())throw Error();cursor(radians(Number(angle)));}catch{setMessage('Enter an angle from 0 to 360 degrees.');}};
 function step(direction:1|-1){
  if(!domain||!pose||anglePending)return;
  const target=Math.max(0,Math.min(TURN,q+direction*Math.PI/180));
  const events=domain.events.filter(e=>direction===1?e.qRad>q&&e.qRad<=target:e.qRad<q&&e.qRad>=target).sort((a,b)=>direction*(a.qRad-b.qRad));
  const end=events[0]?.qRad??target;
  const segment=domain.intervals.some(v=>q>=v.minSI&&q<=v.maxSI&&end>=v.minSI&&end<=v.maxSI&&!(end===v.minSI&&!v.includeMin)&&!(end===v.maxSI&&!v.includeMax));
  if(!segment){setMessage('The next step crosses a limit. Choose a feasible angle explicitly.');return;}
  cursor(end);
 }
 const reset=()=>{invalidate();const p=home();setDraft({mode:p.mode,r:String(p.r*1000),l:String(p.l*1000),e:String(p.e*1000),branch:p.branch});setQ(0);setAngle('0');};
 const record=()=>{if(run&&pose&&!anglePending){const capture=capturePosition(run,q);if(capture)setCaptures(old=>[...old.slice(-29),capture]);}};
 let drawing:ReactNode=<p>No complete position to display.</p>;
 if(pose&&run)drawing=<PoseFigure p={pose} parameters={run.input.parametersSI}/>;
 return <section className="m04-card" aria-label="Explore the mechanism">
  <h3>Explore the mechanism</h3><p>Calculate a case, select an exact angle and compare paused positions. Continuous playback and guided completion are not available in this version.</p>
  <div className="m04-workspace"><div>{drawing}
   {domain&&<TravelPlot domain={domain} q={q}/>}
   <p role="status">{result?.diagnostics[0]?.message??(result?result.status:message)}</p>
   {domain&&<p>Stroke: {display(domain.stroke,1000)} {domain.stroke===null?'':'mm'} · Guide: {domain.guideMotion}</p>}
   {result?.data&&<dl className="m04-results">
    <dt>Held member</dt><dd>{result.data.groundId??'Not available'}</dd>
    <dt>Signed relative travel (mm)</dt><dd>{display(result.data.s,1000)}</dd>
    <dt>O (mm)</dt><dd>{result.data.O?.map(v=>display(v,1000)).join(', ')??'Not defined'}</dd>
    <dt>A (mm)</dt><dd>{result.data.A?.map(v=>display(v,1000)).join(', ')??'Not defined'}</dd>
    <dt>B (mm)</dt><dd>{result.data.B?.map(v=>display(v,1000)).join(', ')??'Not defined'}</dd>
    <dt>Guide direction (°)</dt><dd>{display(result.data.theta?.[0],180/Math.PI)}</dd>
    <dt>Rod projection (mm)</dt><dd>{display(result.data.p,1000)}</dd>
    <dt>Discriminant (m²)</dt><dd>{display(result.data.D)}</dd>
    <dt>Assembly root</dt><dd>{run?.input.parametersSI.branch===1?'Positive':'Negative'}</dd>
    <dt>Joint pairs</dt><dd>R12 at O; R23 at A; R34 at B; P41 along the guide.</dd>
   </dl>}
   {domain&&<details><summary>Calculated sample table</summary><div className="m04-table"><table><thead><tr><th>Input angle (°)</th><th>s (mm)</th><th>Status</th></tr></thead><tbody>{domain.rows.map(row=><tr key={row.qRad}><td>{degrees(row.qRad).toPrecision(9)}</td><td>{display(row.outcome.status==='valid'?row.outcome.data.s:null,1000)}</td><td>{row.outcome.status}</td></tr>)}</tbody></table></div></details>}
  </div><div className="m04-controls">
   <label>Held member<select value={draft.mode} onChange={e=>changeMode(e.target.value as Mode)}>{modes.map(mode=><option key={mode} value={mode}>{names[mode]}</option>)}</select></label>
   {(['r','l','e'] as const).map(key=><label key={key}>{key==='r'?'Crank length (mm)':key==='l'?'Rod length (mm)':'Guide offset (mm)'}<input type="number" step="any" disabled={key==='e'&&draft.mode!=='frame'} value={draft[key]} onChange={e=>{invalidate();setDraft(d=>({...d,[key]:e.target.value}));}}/></label>)}
   <label>Assembly root<select disabled={draft.mode==='rod'} value={draft.branch} onChange={e=>{invalidate();setDraft(d=>({...d,branch:e.target.value==='1'?1:-1}));}}><option value="1">Positive projection</option><option value="-1">Negative projection</option></select></label>
   <Button tone="primary" disabled={busy} onClick={()=>void calculate()}>Calculate</Button><Button onClick={reset}>Reset dimensions</Button>
   <label>{angleName[draft.mode]} (°)<input type="number" min="0" max="360" step="any" value={angle} disabled={!domain} onChange={e=>setAngle(e.target.value)}/></label>
   <Button disabled={!domain} onClick={commitAngle}>Select exact angle</Button>
   <label>Angle scrub (°)<input type="range" min="0" max="360" step="1" disabled={!domain} value={degrees(q)} onChange={e=>cursor(radians(Number(e.target.value)))}/></label>
   <Button disabled={!pose||anglePending} onClick={()=>step(-1)}>Previous degree</Button><Button disabled={!pose||anglePending} onClick={()=>step(1)}>Next degree</Button>
   {domain&&<label>Geometry event<select value={domain.events.find(e=>e.qRad===q)?.id??''} onChange={e=>{const event=domain.events.find(x=>x.id===e.target.value);if(event)cursor(event.qRad);}}><option value="">Choose an event</option>{domain.events.map(e=><option key={e.id} value={e.id}>{e.kinds.join(', ')}: {degrees(e.qRad).toFixed(2)}°</option>)}</select></label>}
   {anglePending&&<p role="status">The displayed result belongs to the last selected angle. Select the edited angle before recording.</p>}
   <Button disabled={!pose||anglePending} onClick={record}>Record this position</Button>
  </div></div>
  {captures.length>0&&<><h4>Recorded positions (this session)</h4><div className="m04-table"><table><thead><tr><th>Frame</th><th>Input angle (°)</th><th>Relative travel (mm)</th><th>Held member</th></tr></thead><tbody>{captures.map((c,i)=><tr key={i}><td>{names[c.input.parametersSI.mode]}</td><td>{degrees(c.qRad).toPrecision(9)}</td><td>{display(c.pose.s,1000)}</td><td>{c.pose.groundId}</td></tr>)}</tbody></table></div><p>These are calculated observations, not assessment credit.</p><Button onClick={()=>setCaptures([])}>Clear records</Button></>}
 </section>;
}
export default function Lab({section}:{section:SectionId}){
 const [question,setQuestion]=useState(0);
 useEffect(()=>setQuestion(0),[section]);
 const routeEntries=entries.filter(e=>e.route===section);
 const selected=routeEntries[Math.min(question,Math.max(0,routeEntries.length-1))];
 return <div className="m04-lesson" key={section}>
  <Blocks blocks={sectionBlocks[section]}/>
  {section==='intro'&&<Link to="/lab/M04/experiment">Start experiment</Link>}
  {section==='experiment'&&<><p>Guided completion and observation checking are not yet available. Read the investigations, predict, and use Explore separately.</p>{routeEntries.map((e,i)=><Exercise key={e.id} entry={e} index={i}/>)}<Explore/></>}
  {section==='solve'&&routeEntries.map((e,i)=><Exercise key={e.id} entry={e} index={i}/>)}
  {section==='assessment'&&<><p>Practice checking your reasoning against a revealed solution. Independent scoring is not available in this version.</p><nav aria-label="Assessment question">{routeEntries.map((e,i)=><Button key={e.id} tone={question===i?'primary':'secondary'} onClick={()=>setQuestion(i)}>Question {i+1}</Button>)}</nav>{selected&&<Exercise key={selected.id} entry={selected} index={Math.min(question,routeEntries.length-1)}/>}</>}
 </div>;
}
