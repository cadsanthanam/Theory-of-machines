import { useEffect,useMemo,useRef,useState } from 'react';
import type { ReactNode } from 'react';
import { jointKeys,joints,transform } from './model';
import type { Joint,Pose,Vec } from './model';
import { pairExamples } from './lesson';
import {geometry,threadPoints} from './jointGeometry';
type View='Front'|'Top'|'Side'|'Spatial';
export function Assembly({quiz=false}:{quiz?:boolean}={}){
 return <figure className="joint-figure"><svg viewBox="0 0 400 160" role="img" aria-label={quiz?"Frame and guide, crank, connecting rod and slider connected by joints.":"Four links: fixed frame and guide, crank, connecting rod and slider. Three revolute joints and one prismatic joint."}>
 <path d="M25 120H370M25 120V135H370V120" stroke="var(--ground)" strokeWidth="6" fill="none"/>
 <path d="M70 113L115 50" stroke="var(--moving)" strokeWidth="13" strokeLinecap="round"/>
 <path d="M115 50L275 105" stroke="var(--coupler)" strokeWidth="13" strokeLinecap="round"/>
 <rect x="250" y="86" width="65" height="33" rx="4" fill="var(--output)"/>
 {[[70,113],[115,50],[275,105]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="5" fill="var(--surface)" stroke="var(--text)" strokeWidth="2"/>)}
 <g fontSize="12" fill="currentColor"><text x="30" y="153">Frame / guide</text><text x="65" y="38">Crank</text><text x="150" y="53">Connecting rod</text><text x="263" y="77">Slider</text><text x="325" y="107">P</text><text x="58" y="103">R</text><text x="122" y="38">R</text><text x="275" y="95">R</text></g>
 </svg><figcaption>{quiz?'Identify the rigid groups.':'One fixed link and three moving links. R: turning pair; P: sliding pair.'}</figcaption></figure>;
}
export function PairTable(){
 return <div className="joint-scroll"><table className="joint-table"><thead><tr><th>Joint</th><th>Example</th><th>Independent freedoms</th><th>Restraints</th></tr></thead><tbody>{jointKeys.map(j=><tr key={j}><th scope="row">{joints[j].name}</th><td>{pairExamples[j]}</td><td>{joints[j].coords.length}</td><td>{6-joints[j].coords.length}</td></tr>)}</tbody></table></div>;
}
export function ContactFigure(){
 return <figure className="joint-figure"><svg viewBox="0 0 440 160" role="img" aria-label="Spring presses a roller on a cam, while a closed slot retains a roller geometrically.">
 <path d="M65 127Q20 87 65 66Q111 44 135 86Q140 133 65 127Z" fill="var(--ground)"/><circle cx="100" cy="63" r="14" fill="var(--moving)"/><path d="M100 49V39L87 33L113 27L87 21L100 15V8" stroke="var(--coupler)" strokeWidth="3" fill="none"/>
 <path d="M250 45H405V113H250Z M264 59H391V99H264Z" fill="var(--ground)" fillRule="evenodd"/><circle cx="325" cy="79" r="18" fill="var(--moving)"/><path d="M325 62V24" stroke="var(--moving)" strokeWidth="7"/>
 <g fill="currentColor" fontSize="12"><text x="24" y="149">Spring maintains contact</text><text x="248" y="149">Slot retains roller</text></g></svg><figcaption>Force closure and geometric retention are different from contact geometry.</figcaption></figure>;
}
// Shared illustrative geometry, not a second scientific model.
const label:Record<Joint,string>={R:'Shaft and retaining collars',P:'Keyed guide and sliding body',H:'Screw and fixed nut',C:'Round shaft and sleeve',S:'Ball and socket',E:'Retained plate and plane'};
export function JointDrawing({joint,p,unavailable,modeControls}:{joint:Joint;p:Pose|null;unavailable:string;modeControls?:ReactNode}){
 const [view,setView]=useState<View>('Spatial'),[az,setAz]=useState(35),[el,setEl]=useState(25),[zoom,setZoom]=useState(1),[size,setSize]=useState({w:480,h:300}),[expanded,setExpanded]=useState(false);
 const stage=useRef<SVGSVGElement>(null),expandRef=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const node=stage.current;if(!node||typeof ResizeObserver==='undefined')return;const observer=new ResizeObserver(([entry])=>{if(entry&&entry.contentRect.width>0&&entry.contentRect.height>0)setSize({w:entry.contentRect.width,h:entry.contentRect.height});});observer.observe(node);return()=>observer.disconnect();},[]);
 useEffect(()=>{if(!expanded)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setExpanded(false);expandRef.current?.focus();}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[expanded]);
 const a=az*Math.PI/180,b=el*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
 const mesh=useMemo(()=>geometry(joint),[joint]);
 const basis=(q:Vec):Vec=>{const [x,y,z]=q;if(view==='Front')return [x,z,-y];if(view==='Top')return [x,y,z];if(view==='Side')return [y,z,x];return [x*ca-y*sa,(x*sa+y*ca)*sb+z*cb,-(x*sa+y*ca)*cb+z*sb];};
 const {w,h}=size;
 // Conservative sphere bounds cover the entire approved travel range and all camera orientations.
 const extent=joint==='C'||joint==='P'?.10:joint==='E'?.085:joint==='H'?.067:joint==='S'?.047:.058;
 const scale=Math.max(100,Math.min(w-48,h-44)/(2*extent))*zoom;
 const project=(q:Vec):[number,number]=>{const [x,y]=basis(q);return [w/2+x*scale,h/2-y*scale];};
 const path=(q:Vec[])=>q.map((point,i)=>{const [x,y]=project(point);return (i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2);}).join(' ');
 const faces=p?mesh.map((face,i)=>{const points=face.role==='moving'?face.points.map(q=>transform(p,q)):face.points;return {...face,points,key:i,depth:points.reduce((sum,q)=>sum+basis(q)[2],0)/points.length};}).sort((x,y)=>x.depth-y.depth):[];
 const reset=()=>{setAz(35);setEl(25);setZoom(1);};
 const triad:Vec[]=[[.025,0,0],[0,.025,0],[0,0,.025]];
 const thread=p&&joint==='H'?threadPoints.map(q=>transform(p,q)):[];
 return <div className={'joint-drawing'+(expanded?' joint-expanded':'')}><div className="stage-toolbar">{modeControls}<label>View <select aria-label="View" value={view} onChange={e=>setView(e.target.value as View)}>{['Front','Top','Side','Spatial'].map(x=><option key={x}>{x}</option>)}</select></label><div className="stage-actions"><button type="button" onClick={reset}>Fit</button><button type="button" aria-label="Zoom out" disabled={zoom<=.75} onClick={()=>setZoom(z=>Math.max(.75,z-.15))}>−</button><button type="button" aria-label="Zoom in" disabled={zoom>=2} onClick={()=>setZoom(z=>Math.min(2,z+.15))}>+</button><button ref={expandRef} type="button" aria-pressed={expanded} onClick={()=>setExpanded(x=>!x)}>{expanded?'Exit expanded view':'Expand'}</button></div></div>
 <svg ref={stage} className="joint-stage" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={p?label[joint]+'. Fixed body grey, moving body blue. Illustrative projected geometry.':unavailable}>
 <defs><pattern id="joint-grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="var(--grid)"/></pattern></defs>
 <rect width={w} height={h} fill="url(#joint-grid)"/>
 <g>{faces.map(face=><path key={face.key} d={path(face.points)+'Z'} fill={`color-mix(in srgb, var(--${face.role==='fixed'?'ground':'moving'}) ${Math.round(face.shade*100)}%, var(--surface))`} stroke={face.role==='fixed'?'var(--ground)':'var(--moving)'} strokeWidth=".55" strokeLinejoin="round"/>)}</g>
 {p&&joint==='H'&&<path d={path(thread)} stroke="var(--on-accent)" strokeWidth="1.3" opacity=".75" fill="none"/>}
 {p?<path d={path([p.pM,p.anchorsM[0]!])} stroke="var(--marker)" strokeWidth="2.5" strokeDasharray="5 3" fill="none"/>:<text x={w/2} y={h/2} textAnchor="middle" fill="var(--text)" fontSize="13">{unavailable}</text>}
 <g transform={`translate(36 ${h-36})`}>{triad.map((q,i)=>{const [x,y]=basis(q);const end=[x*1000,-y*1000];return Math.hypot(...end)>4?<g key={i}><path d={`M0 0L${end[0]} ${end[1]}`} stroke={['var(--error)','var(--coupler)','var(--marker)'][i]} strokeWidth="2"/><text x={end[0]!+4} y={end[1]!-3} fontSize="12" fill="var(--text)">{['x','y','z'][i]}</text></g>:null;})}</g>
 <text x="12" y="20" fill="var(--text)" fontSize="13" fontWeight="600">{label[joint]}</text>
 </svg>
 <div className="stage-caption"><span><i className="legend-fixed"/>Fixed body</span><span><i className="legend-moving"/>Moving body</span><span><i className="legend-axis"/>Orientation marker</span></div>
 {view==='Spatial'&&<details className="camera-disclosure"><summary>View settings</summary><div className="joint-camera"><label>Azimuth ({az}°)<input type="range" min="-180" max="180" value={az} onChange={e=>setAz(+e.target.value)}/></label><label>Elevation ({el}°)<input type="range" min="-80" max="80" value={el} onChange={e=>setEl(+e.target.value)}/></label></div></details>}
 </div>;
}
