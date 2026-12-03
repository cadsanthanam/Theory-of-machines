import { useEffect,useState } from 'react';
import { jointKeys,joints,transform } from './model';
import type { Joint,Pose,Vec } from './model';
import { pairExamples } from './lesson';
type View='Front'|'Top'|'Side'|'Spatial';
export function Assembly(){
 return <figure className="joint-figure"><svg viewBox="0 0 400 160" role="img" aria-label="Four links: fixed frame and guide, crank, connecting rod and slider. Three revolute joints and one prismatic joint.">
 <path d="M25 120H370M25 120V135H370V120" stroke="#64748b" strokeWidth="6" fill="none"/>
 <path d="M70 113L115 50" stroke="#2563eb" strokeWidth="13" strokeLinecap="round"/>
 <path d="M115 50L275 105" stroke="#0d9488" strokeWidth="13" strokeLinecap="round"/>
 <rect x="250" y="86" width="65" height="33" rx="4" fill="#8b5cf6"/>
 {[[70,113],[115,50],[275,105]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="5" fill="white" stroke="#334155" strokeWidth="2"/>)}
 <g fontSize="12" fill="currentColor"><text x="30" y="153">Frame / guide</text><text x="65" y="38">Crank</text><text x="150" y="53">Connecting rod</text><text x="263" y="77">Slider</text><text x="325" y="107">P</text><text x="58" y="103">R</text><text x="122" y="38">R</text><text x="275" y="95">R</text></g>
 </svg><figcaption>One fixed link and three moving links. R: turning pair; P: sliding pair.</figcaption></figure>;
}
export function PairTable(){
 return <div className="joint-scroll"><table className="joint-table"><thead><tr><th>Joint</th><th>Example</th><th>Independent freedoms</th><th>Restraints</th></tr></thead><tbody>{jointKeys.map(j=><tr key={j}><th scope="row">{joints[j].name}</th><td>{pairExamples[j]}</td><td>{joints[j].coords.length}</td><td>{6-joints[j].coords.length}</td></tr>)}</tbody></table></div>;
}
export function ContactFigure(){
 return <figure className="joint-figure"><svg viewBox="0 0 440 160" role="img" aria-label="Spring presses a roller on a cam, while a closed slot retains a roller geometrically.">
 <path d="M65 127Q20 87 65 66Q111 44 135 86Q140 133 65 127Z" fill="#64748b"/><circle cx="100" cy="63" r="14" fill="#2563eb"/><path d="M100 49V39L87 33L113 27L87 21L100 15V8" stroke="#0d9488" strokeWidth="3" fill="none"/>
 <path d="M250 45H405V113H250Z M264 59H391V99H264Z" fill="#64748b" fillRule="evenodd"/><circle cx="325" cy="79" r="18" fill="#2563eb"/><path d="M325 62V24" stroke="#2563eb" strokeWidth="7"/>
 <g fill="currentColor" fontSize="12"><text x="24" y="149">Spring maintains contact</text><text x="248" y="149">Slot retains roller</text></g></svg><figcaption>Force closure and geometric retention are different from contact geometry.</figcaption></figure>;
}
const v=(x:number,y:number,z:number):Vec=>[x,y,z];
function circle(radius:number,z:number,n=32):Vec[]{return Array.from({length:n+1},(_,i)=>v(radius*Math.cos(i*2*Math.PI/n),radius*Math.sin(i*2*Math.PI/n),z));}
const box=(x:number,y:number,z:number):Vec[][]=>{const p=[v(-x,-y,-z),v(x,-y,-z),v(x,y,-z),v(-x,y,-z),v(-x,-y,z),v(x,-y,z),v(x,y,z),v(-x,y,z)];return [[0,1,2,3,0],[4,5,6,7,4],[0,4],[1,5],[2,6],[3,7]].map(a=>a.map(i=>p[i]!));};
function cylinder(r:number,z1:number,z2:number):Vec[][]{return [circle(r,z1),circle(r,z2),...Array.from({length:8},(_,i)=>{const t=i*Math.PI/4;return [v(r*Math.cos(t),r*Math.sin(t),z1),v(r*Math.cos(t),r*Math.sin(t),z2)];})];}
function geometry(j:Joint):{fixed:Vec[][];moving:Vec[][]}{
 if(j==='E')return {fixed:box(.055,.055,.003).map(a=>a.map(p=>v(p[0],p[1],p[2]-.008))),moving:box(.015,.012,.005)};
 if(j==='P')return {fixed:box(.014,.014,.045),moving:box(.009,.009,.038)};
 if(j==='S'){const shell=[circle(.023,0),circle(.023,0).map(p=>v(p[0],0,p[1])),circle(.023,0).map(p=>v(0,p[0],p[1]))];return {fixed:shell,moving:[...shell.map(a=>a.map(p=>v(p[0]*.72,p[1]*.72,p[2]*.72))),[v(0,0,0),v(0,0,.038)]]};}
 const fixed=cylinder(.019,-.016,.016);
 const moving=cylinder(.01,-.048,.048);
 if(j==='R')moving.push(circle(.023,-.02),circle(.023,.02));
 if(j==='H')moving.push(Array.from({length:161},(_,i)=>{const t=i*2*Math.PI/20;return v(.013*Math.cos(t),.013*Math.sin(t),-.048+i*.0006);}));
 moving.push([v(0,0,.043),v(.023,0,.043)]);
 return {fixed,moving};
}
export function JointDrawing({joint,p}:{joint:Joint;p:Pose}){
 const [view,setView]=useState<View>('Spatial'),[az,setAz]=useState(35),[el,setEl]=useState(25);
 const a=az*Math.PI/180,b=el*Math.PI/180;
 const project=(q:Vec):[number,number]=>{const [x,y,z]=q;let u:number,w:number;if(view==='Front'){u=x;w=z;}else if(view==='Top'){u=x;w=y;}else if(view==='Side'){u=y;w=z;}else{u=x*Math.cos(a)-y*Math.sin(a);w=(x*Math.sin(a)+y*Math.cos(a))*Math.sin(b)+z*Math.cos(b);}return [240+u*2100,155-w*2100];};
 const path=(q:Vec[])=>q.map((p,i)=>{const [x,y]=project(p);return (i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2);}).join(' ');
 const g=geometry(joint);
 const centre=project(p.pM);
 useEffect(()=>{setAz(35);setEl(25);},[joint]);
 return <div className="joint-drawing"><div className="actions"><label>View <select value={view} onChange={e=>setView(e.target.value as View)}>{['Front','Top','Side','Spatial'].map(x=><option key={x}>{x}</option>)}</select></label>{view==='Spatial'&&<button onClick={()=>{setAz(35);setEl(25);}}>Reset view</button>}</div>
 <svg className="joint-stage" viewBox="0 0 480 310" role="img" aria-label={joints[joint].name+' joint projected geometry, fixed guide grey, moving body blue'}>
 <g stroke="var(--border)" strokeWidth="1">{Array.from({length:13},(_,i)=><path key={i} d={`M${i*40} 0V310`}/>)}{Array.from({length:9},(_,i)=><path key={i} d={`M0 ${i*40}H480`}/>)}</g>
 <g fill="none" stroke="#94a3b8" strokeWidth="2.5">{g.fixed.map((x,i)=><path key={i} d={path(x)}/>)}</g>
 <g fill="none" stroke="var(--accent)" strokeWidth="2.5">{g.moving.map((x,i)=><path key={i} d={path(x.map(q=>transform(p,q)))}/>)}</g>
 <g strokeWidth="3" fill="none">{p.anchorsM.map((q,i)=><path key={i} d={path([p.pM,q])} stroke={['#db5252','#168b72','#b87918'][i]}/>)}</g><circle cx={centre[0]} cy={centre[1]} r="4" fill="var(--accent)"/>
 <g fontSize="13" fill="currentColor"><text x="12" y="20">Fixed guide</text><text x="12" y="38" fill="var(--accent)">Moving body</text><text x="12" y="294">Red: x · Green: y · Amber: z</text></g>
 </svg>
 {view==='Spatial'&&<div className="joint-camera"><label>Azimuth ({az}°)<input type="range" min="-180" max="180" value={az} onChange={e=>setAz(+e.target.value)}/></label><label>Elevation ({el}°)<input type="range" min="-80" max="80" value={el} onChange={e=>setEl(+e.target.value)}/></label></div>}
 <p className="muted">Illustrative wireframe projection; dimensions of the housing are not manufacturing dimensions.</p></div>;
}
