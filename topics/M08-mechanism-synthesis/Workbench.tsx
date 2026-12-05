import {useEffect,useId,useState,useSyncExternalStore} from 'react';
import type {FormEvent,PointerEvent} from 'react';
import {Button} from '../../src/shared/ui/Button';
import {Workspace} from '../../src/shared/ui/Workspace';
import {canonicalJson} from '../../src/shared/scientific-run';
import {buildDyadRun,dyadSnapshot} from './model';
import type {DyadParameters,DyadRun,ModelId,Point} from './model';
import {DyadSession} from './session';
import {addChord,beginConstruction,checkConstruction,drawCircle,intersectLines,measuredDistances,placeCenter,selectOffsetCenter,setLineEquation,setMidpoint,setPerpendicular,validateConstruction} from './construction';
import type {Construction} from './construction';

export type CheckedConstruction=Readonly<{run:DyadRun;construction:Construction}>;
export type Givens=Readonly<{modelId:ModelId;parametersSI:DyadParameters}>;
const mm=(v:number)=>String(Number((v*1000).toPrecision(12)));
const exactMm=(v:number)=>String(v*1000);
const decimal=(s:string)=>{if(!/^[+-]?(?:\d+(?:\.\d{0,12})?|\.\d{1,12})$/.test(s.trim()))throw Error('Enter a decimal number (up to 12 decimal places).');const n=Number(s);if(!Number.isFinite(n))throw Error('Enter a finite number.');return n;};
const label=(i:number)=>'X'+(i+1);
type DrawingFrame={cx:number;cy:number;scale:number;span:number};
function frame(p:DyadParameters,c:Construction,zoom:number):DrawingFrame{
 const xs=p.pointsSI.map(v=>v[0]),ys=p.pointsSI.map(v=>v[1]);
 for(const chord of c.chords){if(chord.midpoint){xs.push(chord.midpoint[0]);ys.push(chord.midpoint[1]);}if(chord.line){xs.push(chord.line.point[0]);ys.push(chord.line.point[1]);}}
 if(c.center){xs.push(c.center.point[0]);ys.push(c.center.point[1]);}
 if(c.circle){const {center,radiusM:r}=c.circle;xs.push(center[0]-r,center[0]+r);ys.push(center[1]-r,center[1]+r);}
 const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,scale=Math.min(510/Math.max(.02,Math.max(...xs)-Math.min(...xs)),300/Math.max(.02,Math.max(...ys)-Math.min(...ys)))*zoom;
 return {cx,cy,scale,span:Math.max(640,420)/scale};
}
function Drawing({p,c,zoom,placing,onPlace}:{p:DyadParameters;c:Construction;zoom:number;placing:boolean;onPlace:(pt:Point)=>void}){
 const f=frame(p,c,zoom),clip=useId(),x=(v:number)=>320+(v-f.cx)*f.scale,y=(v:number)=>210-(v-f.cy)*f.scale;
 const line=(a:Point,b:Point,key:string,dash?:string)=> <line key={key} x1={x(a[0])} y1={y(a[1])} x2={x(b[0])} y2={y(b[1])} stroke="currentColor" strokeWidth="1.8" strokeDasharray={dash}/>;
 const pointer=(e:PointerEvent<SVGSVGElement>)=>{if(!placing)return;const matrix=e.currentTarget.getScreenCTM();if(!matrix)return;const v=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());onPlace([f.cx+(v.x-320)/f.scale,f.cy-(v.y-210)/f.scale]);};
 const raw=80/f.scale,scaleM=10**Math.floor(Math.log10(raw)),scaleLength=scaleM*f.scale;
 return <div className="m08-drawing"><svg viewBox="0 0 640 420" role="img" aria-label="Required positions and your construction. Positive x points right and positive y points up. Use coordinate fields for keyboard placement." onPointerDown={pointer}>
 <defs><clipPath id={clip}><rect x="12" y="12" width="616" height="362"/></clipPath></defs>
 <rect x="12" y="12" width="616" height="362" fill="none" stroke="currentColor" opacity=".35"/>
 <g clipPath={'url(#'+clip+')'}>{line([f.cx-f.span,0],[f.cx+f.span,0],'x','3 5')}{line([0,f.cy-f.span],[0,f.cy+f.span],'y','3 5')}
 {c.circle&&<circle cx={x(c.circle.center[0])} cy={y(c.circle.center[1])} r={c.circle.radiusM*f.scale} fill="none" stroke="currentColor" strokeWidth="2.2"/>}
 {c.chords.map((ch,i)=><g key={i}>{line(p.pointsSI[ch.ends[0]]!,p.pointsSI[ch.ends[1]]!,'chord')}{ch.line&&line([ch.line.point[0]-f.span*ch.line.direction[0],ch.line.point[1]-f.span*ch.line.direction[1]],[ch.line.point[0]+f.span*ch.line.direction[0],ch.line.point[1]+f.span*ch.line.direction[1]],'bisector','8 5')}{ch.midpoint&&<g><rect x={x(ch.midpoint[0])-4} y={y(ch.midpoint[1])-4} width="8" height="8" fill="currentColor"/><text x={x(ch.midpoint[0])+9} y={y(ch.midpoint[1])+17}>M{i+1}</text></g>}</g>)}
 {p.pointsSI.map((v,i)=><g key={i}><circle cx={x(v[0])} cy={y(v[1])} r="5" fill="currentColor"/><text x={x(v[0])+9} y={y(v[1])-9}>{label(i)}</text></g>)}
 {c.center&&<g><path d={`M ${x(c.center.point[0])-6} ${y(c.center.point[1])} h 12 m -6 -6 v 12`} stroke="currentColor" strokeWidth="2"/><text x={x(c.center.point[0])+10} y={y(c.center.point[1])-10}>C</text></g>}</g>
 <path d="M 30 401 h 25 m -25 0 v -22" stroke="currentColor" fill="none"/><text x="59" y="404">x</text><text x="24" y="376">y</text>
 <path d={`M 430 396 h ${scaleLength} m 0 -5 v 10 M 430 391 v 10`} stroke="currentColor"/><text x="430" y="413">{mm(scaleM)} mm</text></svg></div>;
}
function ParamEditor({p,id,session,onReset}:{p:DyadParameters;id:ModelId;session:DyadSession;onReset:()=>void}){
 const originals=[...p.pointsSI.flat(),...('offsetSI'in p?[p.offsetSI]:[])];
 const [fields,setFields]=useState(()=>originals.map(exactMm)),[msg,setMsg]=useState('');
 const update=(i:number,value:string)=>{session.edit();setFields(old=>old.map((v,k)=>k===i?value:v));setMsg('');};
 const submit=(e:FormEvent)=>{e.preventDefault();try{const values=fields.map((s,i)=>s===exactMm(originals[i]!)?originals[i]!:decimal(s)/1000);const points=Array.from({length:p.pointsSI.length},(_,i)=>[values[i*2]!,values[i*2+1]!] as Point);const next='offsetSI'in p?{pointsSI:points,offsetSI:values.at(-1)}:{pointsSI:points};dyadSnapshot(next,id);onReset();void session.commit(next,id);setMsg('');}catch(err){setMsg(err instanceof Error?err.message:'Check coordinates.');}};
 return <form onSubmit={submit} className="m08-fields"><h3>Required positions</h3>{fields.map((v,i)=><label key={i}>{i>=p.pointsSI.length*2?'Signed offset t':label(Math.floor(i/2))+' '+(i%2?'y':'x')} (mm)<input value={v} onChange={e=>update(i,e.target.value)} inputMode="decimal"/></label>)}<div className="m08-actions"><Button type="submit" tone="primary">Apply coordinates</Button><Button onClick={()=>{setFields(originals.map(exactMm));setMsg('');void session.cancelEdit();}}>Cancel edits</Button><Button onClick={()=>{onReset();void session.undo();}}>Undo parameters</Button><Button onClick={()=>{onReset();void session.reset();}}>Reset parameters</Button></div><p role="status">{msg}</p></form>;
}
export function Workbench({givens,editable=false,guided=false,onChecked,onChanged,allowReveal=true,locked=false,initialConstruction=null,onDraft}:{givens:Givens;editable?:boolean;guided?:boolean;onChecked?:(capture:CheckedConstruction)=>void;onChanged?:()=>void;allowReveal?:boolean;locked?:boolean;initialConstruction?:Construction|null;onDraft?:(construction:Construction)=>void}){
 const [session]=useState(()=>new DyadSession(buildDyadRun,dyadSnapshot(givens.parametersSI,givens.modelId)));
 const s=useSyncExternalStore(session.subscribe,session.getSnapshot,session.getSnapshot),p=s.input.parametersSI;
 const [history,setHistory]=useState<Construction[]>(()=>[initialConstruction?validateConstruction(initialConstruction,p):beginConstruction(p)]),[index,setIndex]=useState(0);
 const [ends,setEnds]=useState<[number,number]>([0,1]),[selected,setSelected]=useState(0),[target,setTarget]=useState(0);
 const [xy,setXY]=useState<[string,string]>(['','']),[coeff,setCoeff]=useState<[string,string,string]>(['','','']),[offset,setOffset]=useState(''),[radius,setRadius]=useState(''),[msg,setMsg]=useState(''),[revealed,setRevealed]=useState(false),[zoom,setZoom]=useState(1),[placing,setPlacing]=useState(false);
 const current=history[index],c=current?.caseKey===canonicalJson(p)?current:beginConstruction(p);
 useEffect(()=>{void session.start();return()=>session.stop();},[session]);
 const clear=()=>{setRevealed(false);setMsg('');onChanged?.();};
 const reset=()=>{setHistory([]);setIndex(0);clear();onDraft?.(beginConstruction(p));};
 const act=(op:()=>Construction)=>{if(locked||s.phase!=='ready')return;try{const next=op();const before=current===c?history.slice(0,index+1):[c];const list=[...before.slice(-30),next];setHistory(list);setIndex(list.length-1);clear();onDraft?.(next);}catch(err){setMsg(err instanceof Error?err.message:'Construction could not be updated.');}};
 const valid=s.phase==='ready'&&s.run?.result.status==='valid';
 const check=()=>{if(locked)return;if(!valid||!s.run){setMsg(s.run?.result.diagnostics[0]?.message??s.message);return;}const result=checkConstruction(c,s.run,guided);setMsg(result.message);if(result.ok)onChecked?.({run:session.capture(),construction:c});};
 const at=():Point=>[decimal(xy[0])/1000,decimal(xy[1])/1000];
 const ready=s.phase==='ready'&&!locked;
 const data=revealed&&valid&&s.run?.result.status==='valid'?s.run.result.data:null;
 return <section className="m08-workbench" aria-label="Pivot construction"><Workspace layout="construction-first" primary={<><Drawing p={p} c={s.phase==='ready'?c:beginConstruction(p)} zoom={zoom} placing={placing&&ready} onPlace={pt=>{act(()=>placeCenter(c,p,pt));setPlacing(false);}}/><div className="m08-actions"><Button onClick={()=>setZoom(z=>Math.min(4,z*1.25))}>Zoom in</Button><Button onClick={()=>setZoom(z=>Math.max(.5,z/1.25))}>Zoom out</Button><Button onClick={()=>setZoom(1)}>Fit</Button><Button disabled={index===0||current!==c} onClick={()=>{setIndex(i=>i-1);clear();onDraft?.(history[index-1]!);}}>Undo drawing</Button><Button disabled={index>=history.length-1||current!==c} onClick={()=>{setIndex(i=>i+1);clear();onDraft?.(history[index+1]!);}}>Redo drawing</Button><Button onClick={reset}>Clear drawing</Button></div><table><caption>Given positions (mm)</caption><thead><tr><th>Point</th><th>x</th><th>y</th></tr></thead><tbody>{p.pointsSI.map((v,i)=><tr key={i}><th>{label(i)}</th><td>{exactMm(v[0])}</td><td>{exactMm(v[1])}</td></tr>)}</tbody></table>{'offsetSI'in p&&<p>Required signed offset: {exactMm(p.offsetSI)} mm</p>}</>} inspector={<>{editable&&<ParamEditor key={canonicalJson(p)} p={p} id={s.input.modelId as ModelId} session={session} onReset={reset}/>}<fieldset disabled={!ready}><legend>1. Draw a chord</legend><label>From<select value={ends[0]} onChange={e=>setEnds([+e.target.value,ends[1]])}>{p.pointsSI.map((_,i)=><option key={i} value={i}>{label(i)}</option>)}</select></label><label>To<select value={ends[1]} onChange={e=>setEnds([ends[0],+e.target.value])}>{p.pointsSI.map((_,i)=><option key={i} value={i}>{label(i)}</option>)}</select></label><Button onClick={()=>act(()=>addChord(c,p,...ends))}>Draw chord</Button></fieldset>
 <fieldset disabled={!ready||!c.chords.length}><legend>2. Midpoint and bisector</legend><label>Chord<select value={selected} onChange={e=>setSelected(+e.target.value)}>{c.chords.map((ch,i)=><option key={i} value={i}>{label(ch.ends[0])}–{label(ch.ends[1])}</option>)}</select></label><Button onClick={()=>act(()=>setMidpoint(c,p,selected))}>Construct midpoint</Button><Button onClick={()=>act(()=>setPerpendicular(c,p,selected))}>Construct perpendicular</Button><details><summary>Enter exact drawing coordinates</summary><label>x (mm)<input value={xy[0]} onChange={e=>setXY([e.target.value,xy[1]])}/></label><label>y (mm)<input value={xy[1]} onChange={e=>setXY([xy[0],e.target.value])}/></label><Button onClick={()=>act(()=>setMidpoint(c,p,selected,at()))}>Set midpoint</Button><Button onClick={()=>act(()=>placeCenter(c,p,at()))}>Set centre</Button><p>Line equation ax + by = c, with x and y in mm.</p>{coeff.map((v,i)=><label key={i}>{['a','b','c (mm)'][i]}<input value={v} onChange={e=>setCoeff(old=>old.map((x,k)=>k===i?e.target.value:x) as [string,string,string])}/></label>)}<Button onClick={()=>act(()=>setLineEquation(c,p,selected,decimal(coeff[0]),decimal(coeff[1]),decimal(coeff[2])/1000))}>Draw typed line</Button></details></fieldset>
 <fieldset disabled={!ready||!c.chords.length}><legend>3. Locate centre</legend>{'offsetSI'in p?<><label>Chosen signed offset (mm)<input value={offset} onChange={e=>setOffset(e.target.value)}/></label><Button onClick={()=>act(()=>selectOffsetCenter(c,p,decimal(offset)/1000))}>Place along bisector</Button></>:<Button onClick={()=>act(()=>intersectLines(c,p))}>Intersect bisectors</Button>}<Button aria-pressed={placing} onClick={()=>setPlacing(v=>!v)}>Place centre on drawing</Button>{placing&&<p>Select a point in the drawing, or use the coordinate fields above.</p>}</fieldset>
 <fieldset disabled={!ready||!c.center}><legend>4. Draw circle</legend><label>Through point<select value={target} onChange={e=>setTarget(+e.target.value)}>{p.pointsSI.map((_,i)=><option key={i} value={i}>{label(i)}</option>)}</select></label><Button onClick={()=>act(()=>drawCircle(c,p,target))}>Draw through point</Button><label>Or radius (mm)<input value={radius} onChange={e=>setRadius(e.target.value)}/></label><Button onClick={()=>act(()=>drawCircle(c,p,target,decimal(radius)/1000))}>Draw typed radius</Button></fieldset><Button tone="primary" disabled={!ready} onClick={check}>Check construction</Button>{allowReveal&&<Button disabled={!ready} onClick={()=>{setRevealed(true);onChanged?.();}}>Reveal calculated result</Button>}<p role="status">{msg||(!ready?s.message:'')}</p>{revealed&&s.phase==='ready'&&s.run&&s.run.result.status!=='valid'&&<p role="status">{s.run.result.diagnostics[0]?.message}</p>}</>} secondary={<>{s.phase==='ready'&&c.circle&&<table><caption>Your measured distances (mm)</caption><thead><tr><th>Point</th><th>Distance</th></tr></thead><tbody>{measuredDistances(c,p).map((v,i)=><tr key={i}><th>{label(i)}</th><td>{mm(v)}</td></tr>)}</tbody></table>}{data&&<dl><dt>Calculated centre (mm)</dt><dd>{data.centerSI.map(mm).join(', ')}</dd><dt>Radius (mm)</dt><dd>{mm(data.radiusSI)}</dd><dt>Coefficient rank</dt><dd>{data.rank}</dd></dl>}<p>Static geometry only. A circle through the required points does not verify a continuous four-bar motion.</p></>}/></section>;
}
