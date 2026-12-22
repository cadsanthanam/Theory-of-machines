// M01 Experiment, "Try a joint" (chapter SSOT section 4, X1 clutter budget, V1 to V6).
// One screen: one instruction, the stage, one handle, one observation after the action, five controls.
// Everything shown comes from the admitted session; this file solves nothing.
import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight,Pause,Play,RotateCcw} from 'lucide-react';
import {Button} from '../../src/shared/ui/Button';
import {ReferenceRail} from './ReferenceRail';
import {JointDrawing} from './Figures';
import {angular,bound,connectionKeys,coordLabel,display,home,joints,toSI} from './model';
import type {Coordinate,Joint} from './model';
import {pairExamples} from './lesson';
import type {JointSession,JointSessionState} from './session';

const fixed=(n:number,d=2)=>Math.abs(n)<.5*10**(-d)?(0).toFixed(d):n.toFixed(d);
const noun:Record<Joint,string>={R:'link',P:'block',H:'screw',C:'shaft',S:'ball',E:'plate',F:'plate'};
// What the pair leaves free, in everyday words. The count is the model's own freedom count.
const free:Record<Joint,string>={R:'turning about the pin',P:'sliding along the guide',H:'turning and advancing together, as one motion',C:'turning and sliding, each on its own',S:'swivelling about a fixed centre',E:'sliding in two directions and turning',F:'the bolts hold the two plates together as one link'};
const counts=['No','One','Two','Three'];
export const instruction=(joint:Joint,drive:Coordinate|null)=>drive===null?'Press the button and try to move the upper '+noun[joint]+'.':'Drag the handle to '+(angular(drive)?joint==='S'?'swivel':'turn':'slide')+' the '+noun[joint]+'.';
export const observation=(joint:Joint,f:number)=>f===0?'No motion is free here: '+free[joint]+'.':(counts[f]??String(f))+(f===1?' motion is':' motions are')+' free here, '+free[joint]+'.';

// Exact entry stays available in More. A draft hides the pose until it is committed (session rule F02).
function ExactInput({joint,coordinate,value,onCommit,onInvalid}:{joint:Joint;coordinate:Coordinate;value:number;onCommit:(v:number)=>void;onInvalid:(invalid:boolean)=>void}){
 const max=display(coordinate,bound(joint,coordinate)),[draft,setDraft]=useState<string|null>(null);
 const commit=()=>{if(draft===null)return;const n=Number(draft);if(draft.trim()&&Number.isFinite(n)&&Math.abs(n)<=max){onCommit(toSI(coordinate,n));setDraft(null);}else onInvalid(true);};
 return <label className="joint-field">{coordLabel[coordinate]} ({angular(coordinate)?'°':'mm'}, from −{max} to {max})<input type="number" min={-max} max={max} step="any" value={draft??fixed(display(coordinate,value))} onChange={e=>{setDraft(e.target.value);onInvalid(true);}} onBlur={commit} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();commit();}else if(e.key==='Escape'){setDraft(null);onInvalid(false);}}}/></label>;
}

export function TryJoint({session,state}:{session:JointSession;state:JointSessionState}){
 const {settings:current,history,playing,invalid,query,editEpoch}=state;
 const p=query?.data,j=current.joint,drive=current.drive,[touched,setTouched]=useState(false);
 const unavailable=state.phase==='failed'?'Joint motion unavailable. Reset or change the settings.':invalid.length?'Finish editing the value to view the current pose.':'Preparing joint motion…';
 // The handle's cue and the observation belong to an action: choosing a joint or resetting starts again.
 useEffect(()=>{if(playing)setTouched(true);},[playing]);
 const max=drive===null?0:display(drive,bound(j,drive)),value=drive===null?0:display(drive,current.q),unit=angular(drive)?'degrees':'millimetres';
 const choose=(k:Joint)=>{setTouched(false);void session.commit(home(k));};
 // A bolted joint has no motion to drag. The handle is a button, and the answer is that nothing moves.
 const handle=drive===null?<div className="try-handle"><Button disabled={!p} onClick={()=>setTouched(true)}>Try to move it</Button></div>:<div className="try-handle">
  <label><span className="try-cue" aria-hidden={touched}>{touched?'':'Drag me'}</span>
   <input type="range" min={-max} max={max} step={angular(drive)?1:.5} value={value} disabled={!p} aria-label={'Handle: '+coordLabel[drive].toLowerCase()} aria-valuetext={fixed(value,0)+' '+unit}
    onChange={e=>{setTouched(true);session.setCursor(toSI(drive,+e.target.value));}}
    onKeyDown={e=>{if(e.key===' '){e.preventDefault();setTouched(true);session.togglePlay();}}}/></label></div>;
 const below=<>{handle}
  <p className="try-observation" role="status" data-testid="observation">{touched&&p?observation(j,p.f):''}</p>
  <div className="try-controls">
   <label className="sr-only" htmlFor="try-joint-type">Joint type</label>
   <select id="try-joint-type" value={j} onChange={e=>choose(e.target.value as Joint)}>{connectionKeys.map(k=><option value={k} key={k}>{pairExamples[k]} ({joints[k].name})</option>)}</select>
   <Button tone="primary" disabled={!p||drive===null} onClick={()=>{setTouched(true);session.togglePlay();}}>{playing?<Pause size={16} aria-hidden="true"/>:<Play size={16} aria-hidden="true"/>}{playing?'Pause':'Play'}</Button>
   <Button onClick={()=>{setTouched(false);void session.reset();}}><RotateCcw size={16} aria-hidden="true"/>Reset</Button>
   <Link className="primary-link" to="/lab/M01/solve">Next: Solved problems<ArrowRight size={16} aria-hidden="true"/></Link>
  </div></>;
 const more=<div className="try-more-body">
  {joints[j].coords.length>1&&<label className="joint-field">Handle moves<select value={drive??''} onChange={e=>{setTouched(false);void session.setDrive(e.target.value as Coordinate);}}>{joints[j].coords.map(k=><option key={k} value={k}>{coordLabel[k]}</option>)}</select></label>}
  <div className="actions"><Button disabled={!p||drive===null} onClick={()=>{setTouched(true);void session.step(-1);}}>Step −</Button><Button disabled={!p||drive===null} onClick={()=>{setTouched(true);void session.step(1);}}>Step +</Button><Button disabled={history.length===0} onClick={()=>{void session.undo();}}>Undo</Button></div>
  <p>{joints[j].description}{j==='H'?' Lead: 12 mm per revolution.':''}</p>
  {drive!==null&&<h2>Exact values</h2>}
  {joints[j].coords.map(k=><ExactInput key={j+'-'+k+'-'+editEpoch} joint={j} coordinate={k} value={k===drive?current.q:current.fixedSI[k]!} onCommit={v=>{void session.editCoordinate(k,v);}} onInvalid={bad=>session.setInvalid(k,bad)}/>)}
  <h2>Numbers</h2>
  <dl className="position-table"><div><dt>Freedoms</dt><dd>{p?.f??'—'}</dd></div><div><dt>Restraints</dt><dd>{p?.c??'—'}</dd></div><div><dt>Axial travel</dt><dd data-testid="axial-travel">{p?fixed(p.pM[2]*1000)+' mm':'—'}</dd></div></dl>
  <div data-testid="position">{!p?<p>{unavailable}</p>:<dl className="position-table">{p.pM.map((x,i)=><div key={i}><dt>Position {['x','y','z'][i]}</dt><dd>{fixed(x*1000)} mm</dd></div>)}</dl>}</div>
  <details><summary>Orientation matrix</summary>{p&&<table className="joint-table"><tbody>{p.R.map((r,i)=><tr key={i}>{r.map((x,k)=><td key={k}>{fixed(x,4)}</td>)}</tr>)}</tbody></table>}</details>
  <details className="joint-assumptions"><summary>Model assumptions</summary><p>Ideal rigid joints. The spatial view is a 2D projection of illustrative geometry, not a contact simulation. Forces, friction and collisions are not calculated.</p></details>
  <ReferenceRail section="experiment" restricted={false}/>
 </div>;
 return <section className="try-joint" data-testid="try-joint" aria-label="Try a joint">
  <p className="try-instruction">{instruction(j,drive)}</p>
  <JointDrawing joint={j} p={p??null} unavailable={unavailable} compact belowStage={below} more={more}/>
 </section>;
}
