// M05 Experiment, "Try the shaper" (chapter SSOT sections 4 and 4A: X1 clutter budget, X8 paused entry, V1 to V6).
// One screen: one instruction, the stage, one handle, one observation after an action, four controls.
// Every pose and number comes from model.ts; this file draws and times, it solves nothing.
import {useEffect,useMemo,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight,Pause,Play,RotateCcw} from 'lucide-react';
import {Button} from '../../src/shared/ui/Button';
import {cslPose,cslRun} from './model';
import type {CslParams,CslRun} from './model';
import {adoptFromExperiment,shaperSession} from './plantStore';
import type {PartId} from './parts';

// Pilot preset (chapter SSOT 0.6): d 200, L 180, rod 270 mm, 30 rpm. The crank radius is the one thing the learner can change.
const MM=0.001,TURN=2*Math.PI,STEP=Math.PI/12,MARKS=24;
export const presets=[{r:100,label:'Crank radius 100 mm (start)'},{r:80,label:'Crank radius 80 mm'},{r:120,label:'Crank radius 120 mm'}] as const;
// d, L and rod come from the shared session (the Plant visit can change them); the 2D Experiment itself offers only the crank radius.
const paramsFor=(rMm:number,fixed:{d:number;L:number;rod:number}):CslParams=>({d:fixed.d*MM,r:rMm*MM,L:fixed.L*MM,rodLength:fixed.rod*MM,omega:Math.PI});
const mm=(m:number)=>m/MM;

/** Which stroke an equal-time mark belongs to: a stroke owns the mark where it starts (SSOT 2A). */
export function strokeAt(run:CslRun,theta:number):'cutting'|'returning'{
 const t=((theta%TURN)+TURN)%TURN,eps=1e-9;
 return run.thetaMin!==null&&run.thetaMax!==null&&t>=run.thetaMin-eps&&t<run.thetaMax-eps?'returning':'cutting';
}
export const instruction='Drag the handle to swing the lever and watch the ram.';
export function observation(run:CslRun,theta:number,marksDone:boolean,playing:boolean):string{
 if(marksDone&&'ratio' in run.timing){
  let cut=0;for(let i=0;i<MARKS;i++)if(strokeAt(run,i*STEP)==='cutting')cut++;
  return 'Cutting takes about '+run.timing.ratio.toFixed(1)+' times as long as the return: '+cut+' equal-time marks against '+(MARKS-cut)+'.';
 }
 if(playing)return 'Each mark is the ram after the same time.';
 const phase=cslPose(run,theta).phase;
 return phase==='cutting'?'The ram moves left, cutting.':phase==='returning'?'The ram moves right, returning.':'The ram stops for an instant and reverses.';
}

// Drawing in millimetres, y up. The fixed viewBox fits every preset's full travel.
const VB={x:-190,y:-40,w:720,h:450};
const X=(v:number)=>v-VB.x,Y=(v:number)=>VB.h+VB.y-v;
const seg=(a:{x:number;y:number},b:{x:number;y:number})=>`M${X(a.x)} ${Y(a.y)}L${X(b.x)} ${Y(b.y)}`;

const MIN_LABEL_PX=12; // rendered label minimum (chapter SSOT U2)
// With `onSelect` (the Plant visit poster rung) the drawing is also a way to pick a part: each part gets a wide invisible target
// of at least 44 CSS px, and the selected part is emphasised while the others fade. Without it (the 2D Experiment) nothing changes.
export function Stage({run,theta,marks,selected=null,onSelect}:{run:CslRun;theta:number;marks:ReadonlySet<number>;selected?:PartId|null;onSelect?:(id:PartId)=>void}){
 // Labels are sized from the measured drawing scale so they stay at least 12 CSS px at any width.
 const svg=useRef<SVGSVGElement>(null),[scale,setScale]=useState(1);
 useEffect(()=>{const node=svg.current;if(!node||typeof ResizeObserver==='undefined')return;
  const observer=new ResizeObserver(([entry])=>{const r=entry?.contentRect;if(r&&r.width>0&&r.height>0)setScale(Math.min(r.width/VB.w,r.height/VB.h));});
  observer.observe(node);return()=>observer.disconnect();},[]);
 const label=Math.max(MIN_LABEL_PX/scale,12),target=Math.max(44/scale,12);
 const fade=(id:PartId)=>selected!==null&&selected!==id?0.4:1;
 const pick=(id:PartId)=>onSelect?{'data-part':id,onClick:()=>onSelect(id),style:{cursor:'pointer'}}:{}; // pointer route only; the Part list is the keyboard and screen reader route
 const hitLine=(id:PartId,a:{x:number;y:number},b:{x:number;y:number})=>onSelect?<path data-hit={id} d={seg(a,b)} stroke="transparent" strokeWidth={target} strokeLinecap="round" pointerEvents="stroke"/>:null;
 const p=cslPose(run,theta),at=(q:{x:number;y:number})=>({x:mm(q.x),y:mm(q.y)});
 const O=at(p.O),C=at(p.C),B=at(p.B),P=at(p.P),R=at(p.R),L=mm(run.params.L),rho=mm(p.slotDistance);
 // The slotted lever is a bar from O through the slot pivot, a little beyond the block at B.
 const reach=Math.max(rho,L)+22,tip={x:reach*Math.cos(p.slotAngle),y:reach*Math.sin(p.slotAngle)};
 const guideY=L,half=36,rMm=mm(run.params.r);
 const ground=(q:{x:number;y:number},name:string)=><g key={name}><path d={`M${X(q.x)-14} ${Y(q.y)+24}L${X(q.x)} ${Y(q.y)}L${X(q.x)+14} ${Y(q.y)+24}Z`} fill="var(--surface)" stroke="var(--ground)" strokeWidth="2"/><circle cx={X(q.x)} cy={Y(q.y)} r="5" fill="var(--ground)"/><text fontSize={label} x={X(q.x)+20} y={Y(q.y)+(name==='O'?20:-14)}>{name}</text></g>;
 return <svg ref={svg} className="shaper-stage" viewBox={`0 0 ${VB.w} ${VB.h}`} role="img" aria-label="Shaper drive: a crank turns about a fixed pivot and drives a slotted lever, which pushes a ram along a horizontal guide through a connecting rod.">
  <defs><pattern id="shaper-grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="var(--grid)"/></pattern></defs>
  <rect width={VB.w} height={VB.h} fill="url(#shaper-grid)"/>
  {/* ram guide and the equal-time marks beside it */}
  <path d={seg({x:mm(run.ramMin)-half-12,y:guideY-half/2-6},{x:mm(run.ramMax)+half+12,y:guideY-half/2-6})} stroke="var(--ground)" strokeWidth="3"/>
  <path d={seg({x:mm(run.ramMin)-half-12,y:guideY+half/2+6},{x:mm(run.ramMax)+half+12,y:guideY+half/2+6})} stroke="var(--ground)" strokeWidth="3"/>
  {[...marks].map(i=>{const q=cslPose(run,i*STEP),cut=strokeAt(run,i*STEP)==='cutting';return <circle key={i} data-mark={cut?'cutting':'returning'} cx={X(mm(q.ramX))} cy={Y(guideY-half/2-24)} r="5" fill={cut?'var(--marker)':'var(--surface)'} stroke="var(--marker)" strokeWidth="2"/>;})}
  {/* crank circle, crank, lever, rod, ram; each part is one group so it can be picked and faded as a unit */}
  {rMm>0&&<circle cx={X(C.x)} cy={Y(C.y)} r={rMm} fill="none" stroke="var(--grid)" strokeWidth="2" strokeDasharray="6 5"/>}
  <g {...pick('lever')} opacity={fade('lever')}><path d={seg(O,tip)} stroke="var(--coupler)" strokeWidth={selected==='lever'?13:9} strokeLinecap="round"/>{hitLine('lever',O,tip)}</g>
  <g {...pick('rod')} opacity={fade('rod')}><path d={seg(P,R)} stroke="var(--output)" strokeWidth={selected==='rod'?10:6} strokeLinecap="round"/>{hitLine('rod',P,R)}<circle cx={X(P.x)} cy={Y(P.y)} r="6" fill="var(--surface)" stroke="var(--output)" strokeWidth="3"/></g>
  <g {...pick('ram')} opacity={fade('ram')}><rect x={X(R.x)-half} y={Y(R.y)-half/2} width={2*half} height={half} rx="4" fill={selected==='ram'?'var(--subtle)':'var(--surface)'} stroke="var(--output)" strokeWidth={selected==='ram'?7:4}/>{onSelect&&<rect data-hit="ram" x={X(R.x)-Math.max(half,target/2)} y={Y(R.y)-Math.max(half/2,target/2)} width={2*Math.max(half,target/2)} height={2*Math.max(half/2,target/2)} fill="transparent"/>}</g>
  <g {...pick('crank')} opacity={fade('crank')}><path d={seg(C,B)} stroke="var(--moving)" strokeWidth={selected==='crank'?11:7} strokeLinecap="round"/>{hitLine('crank',C,B)}<circle cx={X(B.x)} cy={Y(B.y)} r="8" fill="var(--moving)"/></g>
  <g {...pick('frame')} opacity={fade('frame')}>{ground(O,'O')}{ground(C,'C')}</g>
 </svg>;
}

export function TryShaper(){
 const [rMm,setR]=useState<number>(()=>shaperSession.get().r),[theta,setTheta]=useState(()=>shaperSession.get().theta),[playing,setPlaying]=useState(false),[touched,setTouched]=useState(false),[marks,setMarks]=useState<ReadonlySet<number>>(()=>new Set());
 const [fixed]=useState(()=>{const {d,L,rod}=shaperSession.get();return {d,L,rod};});
 const run=useMemo(()=>cslRun(paramsFor(rMm,fixed)),[rMm,fixed]),thetaRef=useRef(theta);
 // The case and the angle are kept in the shared page session (chapter SSOT N6, X3), so the Plant visit shows the same case.
 useEffect(()=>{adoptFromExperiment(shaperSession,rMm,theta);},[rMm,theta]);
 const set=(t:number)=>{thetaRef.current=t;setTheta(t);};
 // Entry is paused (X8). Playback runs at the model's constant speed, so marks are equal-time (V5).
 useEffect(()=>{
  if(!playing)return;
  let id=0,last:number|null=null;
  const frame=(now:number)=>{
   if(document.hidden){setPlaying(false);return;}
   if(last!==null){
    const prev=thetaRef.current,next=prev+run.params.omega*Math.min(now-last,100)/1000;
    const crossed:number[]=[];for(let k=Math.floor(prev/STEP)+1;k<=Math.floor(next/STEP);k++)crossed.push(k%MARKS);
    if(crossed.length)setMarks(old=>new Set([...old,...crossed]));
    set(next%TURN);
   }
   last=now;id=requestAnimationFrame(frame);
  };
  id=requestAnimationFrame(frame);
  return()=>cancelAnimationFrame(id);
 },[playing,run]);
 // A hidden tab pauses at once, not on the next animation frame (browsers stop those while hidden).
 useEffect(()=>{const hide=()=>{if(document.hidden)setPlaying(false);};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide);},[]);
 const clear=()=>setMarks(new Set());
 const choose=(r:number)=>{setPlaying(false);setR(r);set(0);clear();setTouched(false);};
 const reset=()=>{setPlaying(false);set(0);clear();setTouched(false);};
 const toggle=()=>{setTouched(true);setPlaying(x=>!x);};
 const drag=(deg:number)=>{setTouched(true);setPlaying(false);clear();set(deg*Math.PI/180);};
 const pose=cslPose(run,theta),t=run.timing,deg=Math.round(theta*180/Math.PI);
 const done=marks.size===MARKS;
 return <section className="try-shaper" data-testid="try-shaper" aria-label="Try the shaper">
  <p className="try-instruction">{instruction}</p>
  <Stage run={run} theta={theta} marks={marks}/>
  <ul className="shaper-key" aria-label="Key">{[['crank','Crank'],['lever','Slotted lever'],['rod','Rod and ram'],...(marks.size?[['cut','Mark: cutting stroke'],['ret','Mark: return stroke']]:[])].map(([k,n])=><li key={k}><i className={'key-'+k} aria-hidden="true"/>{n}</li>)}</ul>
  <div className="try-handle"><label><span className="try-cue" aria-hidden={touched}>{touched?'':'Drag me'}</span>
   <input type="range" min={0} max={360} step={1} value={deg} aria-label="Handle: crank angle" aria-valuetext={deg+' degrees, '+(pose.phase==='cutting'?'cutting':pose.phase==='returning'?'returning':'at the end of a stroke')}
    onChange={e=>drag(+e.target.value)} onKeyDown={e=>{if(e.key===' '){e.preventDefault();toggle();}}}/></label></div>
  <p className="try-observation" role="status" data-testid="observation">{touched?observation(run,theta,done,playing):''}</p>
  <div className="try-controls">
   <label className="sr-only" htmlFor="try-shaper-crank">Crank radius</label>
   <select id="try-shaper-crank" value={rMm} onChange={e=>choose(+e.target.value)}>{presets.map(x=><option key={x.r} value={x.r}>{x.label}</option>)}</select>
   <Button tone="primary" onClick={toggle}>{playing?<Pause size={16} aria-hidden="true"/>:<Play size={16} aria-hidden="true"/>}{playing?'Pause':'Play'}</Button>
   <Button onClick={reset}><RotateCcw size={16} aria-hidden="true"/>Reset</Button>
   <Link className="primary-link" to="/lab/M05/solve">Next: Solved problems<ArrowRight size={16} aria-hidden="true"/></Link>
  </div>
  <details className="try-more"><summary>More</summary><div className="try-more-body">
   <h2>Numbers</h2>
   <dl className="shaper-numbers" data-testid="shaper-numbers">
    <div><dt>Pivot distance O to C</dt><dd>{mm(run.params.d)} mm</dd></div>
    <div><dt>Crank radius</dt><dd>{mm(run.params.r)} mm</dd></div>
    <div><dt>Lever length to rod pin</dt><dd>{mm(run.params.L)} mm</dd></div>
    <div><dt>Rod length</dt><dd>{mm(run.params.rodLength)} mm</dd></div>
    <div><dt>Crank speed</dt><dd>{Math.round(run.params.omega*30/Math.PI)} rev/min</dd></div>
    <div><dt>Ram stroke</dt><dd>{mm(run.stroke).toFixed(1)} mm</dd></div>
    {'ratio' in t&&<><div><dt>Cutting crank angle</dt><dd>{(t.cutAngle*180/Math.PI).toFixed(1)}°</dd></div><div><dt>Return crank angle</dt><dd>{(t.returnAngle*180/Math.PI).toFixed(1)}°</dd></div><div><dt>Cutting time : return time</dt><dd data-testid="ratio">{t.ratio.toFixed(2)}</dd></div></>}
   </dl>
   <details className="joint-assumptions"><summary>Model assumptions</summary><p>A generic shaper drive: ideal rigid links, constant crank speed, no friction or forces. Drawn from the draft model, not from a specific machine. Draft content, faculty review pending.</p></details>
  </div></details>
 </section>;
}
