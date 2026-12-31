// M01 Experiment, "Name the parts" (chapter SSOT M01, X1; working decision C1-31). The learner chooses a numbered mark on the engine drawing, then its name.
// The drawing is the shared one (EngineSchematic) at a fixed angle; this file only lays the marks over it. Nothing is stored or scored.
import {useEffect,useRef,useState} from 'react';
import type {MouseEvent} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight,RotateCcw} from 'lucide-react';
import {Button} from '../../src/shared/ui/Button';
import {EngineSchematic} from '../../src/shared/plant/engine/EngineSchematic';
import {schematicAt} from './station';
import {FRAME,NAME_DEG,PARTS,isNamed,markOf,nameFeedback,namedAll,namedCount,nearestMark,partOf} from './parts';
import type {Named,PartId} from './parts';

const drawing=schematicAt(NAME_DEG);
export function NameParts(){
 const [mark,setMark]=useState<PartId>('frame'),[named,setNamed]=useState<Named>({}),[scale,setScale]=useState(2);
 const layer=useRef<SVGSVGElement>(null);
 useEffect(()=>{const node=layer.current;if(!node||typeof ResizeObserver==='undefined')return;
  const observer=new ResizeObserver(([entry])=>{const r=entry?.contentRect;if(r&&r.width>0&&r.height>0)setScale(Math.min(r.width/FRAME.w,r.height/FRAME.h));});
  observer.observe(node);return()=>observer.disconnect();},[]);
 const tap=(e:MouseEvent<SVGSVGElement>)=>{
  const m=e.currentTarget.getScreenCTM();if(!m)return;
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse()),id=nearestMark(p.x,p.y,24/scale);
  if(id)setMark(id);
 };
 const pick=named[mark],all=namedAll(named),r=11/scale;
 return <section className="try-joint name-parts" data-testid="name-parts" aria-label="Name the parts">
  <p className="try-instruction">Choose a mark on the engine, then choose its name.</p>
  <div className="name-stage"><EngineSchematic {...drawing}/>
   {/* A tap on the drawing is a second way to choose a mark. The numbered buttons below are the keyboard and screen reader route. */}
   <svg ref={layer} className="name-layer" viewBox={`${FRAME.x} ${FRAME.y} ${FRAME.w} ${FRAME.h}`} aria-hidden="true" focusable="false" data-testid="name-layer" onClick={tap}>
    {PARTS.map(p=>{const on=p.id===mark,done=isNamed(named,p.id);return <g key={p.id} data-mark={p.id} className={'name-mark'+(on?' is-on':'')+(done?' is-done':'')}>
     <line x1={p.chip[0]} y1={p.chip[1]} x2={p.at[0]} y2={p.at[1]} strokeWidth={1.5/scale}/><circle cx={p.at[0]} cy={p.at[1]} r={3/scale}/>
     <circle className="name-chip" cx={p.chip[0]} cy={p.chip[1]} r={r} strokeWidth={(on?3:1.5)/scale}/>
     <text x={p.chip[0]} y={p.chip[1]} fontSize={13/scale} textAnchor="middle" dominantBaseline="central">{markOf(p.id)}</text></g>;})}
   </svg></div>
  <fieldset className="quick-check"><legend>Mark</legend>
   <div className="quick-options">{PARTS.map(p=>{const done=isNamed(named,p.id);return <label key={p.id} className={'quick-option'+(mark===p.id?' picked':'')}><input type="radio" name="name-parts-mark" checked={mark===p.id} onChange={()=>setMark(p.id)}/><span className="quick-dot" aria-hidden="true"/>{markOf(p.id)}{done&&<><span className="sr-only"> (named)</span><span aria-hidden="true"> ✓</span></>}</label>;})}</div>
   <p data-testid="name-clue">Mark {markOf(mark)}: {partOf(mark).clue}</p></fieldset>
  <fieldset className="quick-check" key={mark}><legend>Name of mark {markOf(mark)}</legend>
   <div className="quick-options">{PARTS.map(p=><label key={p.id} className={'quick-option'+(pick===p.id?' picked':'')}><input type="radio" name="name-parts-name" checked={pick===p.id} onChange={()=>setNamed(old=>({...old,[mark]:p.id}))}/><span className="quick-dot" aria-hidden="true"/>{p.name}</label>)}</div></fieldset>
  <p className="try-observation" role="status" data-testid="name-feedback">{pick?nameFeedback(mark,pick):''}</p>
  <p className="muted" data-testid="name-count">Named: {namedCount(named)} of {PARTS.length}</p>
  {all&&<p className="name-all" role="status" data-testid="name-all">{all}</p>}
  <div className="try-controls"><Button onClick={()=>{setNamed({});setMark('frame');}}><RotateCcw size={16} aria-hidden="true"/>Reset</Button>
   <Link className="primary-link" to="/lab/M01/solve">Next: Solved problems<ArrowRight size={16} aria-hidden="true"/></Link></div>
 </section>;
}
