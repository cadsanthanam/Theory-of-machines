import {Component,lazy,Suspense,useCallback,useEffect,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import type {Joint,Pose} from './model';
import type {CameraAction,CameraMemory} from './Joint3D';
import {JointDrawing} from './Figures';
import {load3D} from './topic';
const Renderer=lazy(load3D);
class RendererBoundary extends Component<{children:ReactNode;onUnavailable:()=>void},{failed:boolean}>{
 override state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 override componentDidCatch(){this.props.onUnavailable();}
 override render(){return this.state.failed?null:this.props.children;}
}
export default function JointVisualization({joint,p,unavailable}:{joint:Joint;p:Pose|null;unavailable:string}){
 const [mode,setMode]=useState<'2d'|'3d'>('2d'),[failed,setFailed]=useState(false),[ready,setReady]=useState(false),[expanded,setExpanded]=useState(false),[attempt,setAttempt]=useState(0);
 const [action,setAction]=useState<{kind:CameraAction;serial:number}|null>(null);
 const memory=useRef<CameraMemory>({position:[.23,-.23,.19],target:[0,0,0]});
 const onUnavailable=useCallback(()=>{setFailed(true);setReady(false);},[]);
 const onReady=useCallback(()=>setReady(true),[]);
 const select3d=()=>{setFailed(false);setReady(false);setAttempt(n=>n+1);setMode('3d');};
 const command=(kind:CameraAction)=>setAction(prev=>({kind,serial:(prev?.serial??0)+1}));
 const visible=mode==='3d'&&!failed;
 const expandButton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(!expanded)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setExpanded(false);expandButton.current?.focus();}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[expanded]);
 const modeControls=<div className="experiment-mode visualization-mode" role="group" aria-label="Visualization mode"><button aria-pressed={!visible} onClick={()=>{setMode('2d');setExpanded(false);}}>2D</button><button aria-pressed={visible} onClick={select3d} disabled={visible}>3D</button></div>;
 return <div className={expanded&&visible?'joint-expanded':''}>
 {failed&&mode==='3d'&&<p role="status">3D could not start or its graphics context was lost. The 2D view and experiment state are preserved. <button onClick={select3d}>Retry 3D</button> If the import failed, reload the page.</p>}
 <div hidden={visible}><JointDrawing joint={joint} p={visible?null:p} unavailable={unavailable} modeControls={visible?undefined:modeControls}/></div>
 {visible&&<>
 <div className="stage-toolbar">{modeControls}<div className="stage-actions"><button disabled={!ready||!p} onClick={()=>command('fit')}>Fit 3D</button>{(['front','top','side','iso'] as const).map(v=><button key={v} disabled={!ready||!p} onClick={()=>command(v)}>{v==='iso'?'Isometric':v[0]!.toUpperCase()+v.slice(1)}</button>)}<button ref={expandButton} aria-pressed={expanded} onClick={()=>setExpanded(x=>!x)} onKeyDown={e=>{if(e.key==='Escape')setExpanded(false);}}>{expanded?'Exit expanded view':'Expand'}</button></div></div>
 {p?<RendererBoundary key={attempt} onUnavailable={onUnavailable}><Suspense fallback={<p role="status">Loading 3D…</p>}><Renderer joint={joint} pose={p} memory={memory.current} action={action} onReady={onReady} onUnavailable={onUnavailable}/></Suspense></RendererBoundary>:<div className="joint-stage" role="status">{unavailable}</div>}
 <div className="stage-caption"><span><i className="legend-fixed"/>Fixed body</span><span><i className="legend-moving"/>Moving body</span><span><i className="legend-axis"/>Orientation marker</span><span>World axes: x red, y green, z blue</span></div>
 <p className="muted">Illustrative rigid geometry; no contact or collision calculation.</p>
 <details className="camera-disclosure"><summary>3D camera controls</summary><div className="stage-actions">{(['left','right','up','down','pan-left','pan-right','pan-up','pan-down','zoom-in','zoom-out'] as const).map(kind=><button key={kind} disabled={!ready||!p} onClick={()=>command(kind)}>{kind.startsWith('pan')||kind.startsWith('zoom')?kind.replace('-',' '):'Orbit '+kind}</button>)}</div></details>
 </>}
 </div>;
}
