import {useLayoutEffect,useMemo,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import {Button} from '../../src/shared/ui/Button';
import {blocks,figureUrls} from './lesson';
import type {Block} from './lesson';
import {query,TAU} from './model';
import type {MechanismRun,Pose,Point,Mode} from './model';

function rich(s:string):ReactNode[]{return s.split(/(\*\*[^*]+\*\*)/g).map((v,i)=>v.startsWith('**')&&v.endsWith('**')?<strong key={i}>{v.slice(2,-2)}</strong>:v);}
function MathText({latex}:{latex:string}){
 const host=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{if(host.current)katex.render(latex,host.current,{displayMode:true,output:'htmlAndMathml',trust:false,throwOnError:false});},[latex]);
 return <div className="m05-math" ref={host}/>;
}
function BlockNode({b}:{b:Block}){
 switch(b.kind){
 case 'heading':return <h3>{rich(b.text)}</h3>;
 case 'paragraph':return <p>{rich(b.text)}</p>;
 case 'math':return <MathText latex={b.latex}/>;
 case 'figure':return <figure className="m05-figure"><div className="m05-figure-scroll" tabIndex={0} aria-label="Scrollable engineering drawing"><img src={figureUrls[b.file]!} alt={b.alt} loading="lazy"/></div><figcaption>{b.alt}</figcaption></figure>;
 case 'list':{const Tag=b.ordered?'ol':'ul';return <Tag>{b.items.map((x,i)=><li key={i}>{rich(x)}</li>)}</Tag>;}
 case 'table':return <div className="m05-table-scroll" tabIndex={0} aria-label="Scrollable table"><table><thead><tr>{b.rows[0]?.map((x,i)=><th scope="col" key={i}>{rich(x)}</th>)}</tr></thead><tbody>{b.rows.slice(1).map((r,i)=><tr key={i}>{r.map((x,j)=><td key={j}>{rich(x)}</td>)}</tr>)}</tbody></table></div>;
 }
}
export function Content({id,optional=false}:{id:string;optional?:boolean}){
 const bs=blocks[id]??[];
 const split=optional?bs.findIndex(b=>b.kind==='heading'&&b.text.startsWith('Optional:')):-1;
 return <div className="m05-content">{(split<0?bs:bs.slice(0,split)).map((b,i)=><BlockNode key={i} b={b}/>)}{split>=0&&<details><summary>Optional mathematical proof</summary>{bs.slice(split).map((b,i)=><BlockNode key={i} b={b}/>)}</details>}</div>;
}
const mm=(x:number)=> (1000*x).toFixed(2);
const deg=(x:number)=>(180*x/Math.PI).toFixed(2);
const phaseLabel=(p:Pose['phase'])=>({'cutting':'Cutting, left (−x)','returning':'Return, right (+x)','reversal-min':'Minimum ram position — reversal','reversal-max':'Maximum ram position — reversal','stationary':'Stationary ram'}[p]);
export function Stage({run,pose,neutral}:{run:MechanismRun;pose:Pose;neutral:boolean}){
 const [zoom,setZoom]=useState(1),[pan,setPan]=useState<[number,number]>([0,0]),[dimensions,setDimensions]=useState(true),[axes,setAxes]=useState(true),[path,setPath]=useState(true);
 if(run.result.status!=='valid')return null;
 const p=run.input.parametersSI,d=run.result.data,mode=run.input.modelId as Mode;
 const reach=Math.max(p.L,d.slotDistanceMax.valueSI),h=d.h.valueSI;
 const loX=Math.min(-reach,d.C[0]-p.r,d.ramMin.valueSI-.04),hiX=Math.max(reach,d.C[0]+p.r,d.ramMax.valueSI+.04);
 const loY=Math.min(-reach,d.C[1]-p.r,h-.025),hiY=Math.max(reach,d.C[1]+p.r,h+.025);
 const scale=Math.min(630/(hiX-loX),218/(hiY-loY)),ox=380-scale*(loX+hiX)/2,oy=181+scale*(loY+hiY)/2;
 const map=(q:Point):[number,number]=>[ox+q[0]*scale,oy-q[1]*scale];
 const O=map(pose.O),C=map(pose.C),B=map(pose.B),P=map(pose.P),R=map(pose.R);
 const rho=pose.slotDistance.valueSI,slotEnd:Point=[pose.B[0]/rho*d.slotDistanceMax.valueSI,pose.B[1]/rho*d.slotDistanceMax.valueSI];
 const end=map(mode==='M05-CSL'&&p.L>d.slotDistanceMax.valueSI?pose.P:slotEnd);
 const start=mode==='M05-CSL'?O:P;
 const viewW=760/zoom,viewH=420/zoom,viewX=(760-viewW)/2+pan[0],viewY=(420-viewH)/2+pan[1];
 const line=(a:Point,b:Point,stroke:string,width:number,dash?:string)=><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={stroke} strokeWidth={width} strokeDasharray={dash}/>;
 const ground=(q:Point)=><g><circle cx={q[0]} cy={q[1]} r={5} fill="#475569" stroke="#fff"/><path d={`M${q[0]-11} ${q[1]+9} H${q[0]+11} m-17 0 l-4 6 m10 -6 l-4 6 m10 -6 l-4 6`} stroke="#64748b" fill="none"/></g>;
 const pin=(q:Point)=><circle cx={q[0]} cy={q[1]} r={4} fill="#162333" stroke="white"/>;
 const label=(q:Point,name:string,x:number)=><g>{line(q,[x,40],'#475569',1,'3 3')}<rect x={x-26} y="12" width="52" height="27" rx="4" fill="#fff" stroke="#cbd5e1"/><text x={x} y="31" textAnchor="middle" fontWeight="bold" fill="#162333">{name}</text></g>;
 const arc=(a:number,b:number)=>{const rad=p.r*scale;const point=(t:number)=>[C[0]+rad*Math.cos(t),C[1]-rad*Math.sin(t)];const u=point(a),v=point(b);return `M${u[0]} ${u[1]} A${rad} ${rad} 0 ${b-a>Math.PI?1:0} 0 ${v[0]} ${v[1]}`;};
 const oc=p.d===0,bc=p.r===0,bp=mode==='M05-CSL'&&pose.B[0]===pose.P[0]&&pose.B[1]===pose.P[1];
 const dimension=(a:Point,b:Point,name:string,value:number,x:number,offset:number)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
  const u:Point=length?[a[0]-dy/length*offset,a[1]+dx/length*offset]:a;
  const v:Point=length?[b[0]-dy/length*offset,b[1]+dx/length*offset]:b;
  const midpoint:Point=[(u[0]+v[0])/2,(u[1]+v[1])/2];
  const tick=(q:Point)=>length?line([q[0]-dx/length*3-dy/length*4,q[1]-dy/length*3+dx/length*4],[q[0]+dx/length*3+dy/length*4,q[1]+dy/length*3-dx/length*4],'#92400e',1.4):null;
  return <g data-dimension={name}>{line(a,u,'#92400e',1)}{line(b,v,'#92400e',1)}{line(u,v,'#92400e',1.4)}{tick(u)}{tick(v)}{line(midpoint,[x,376],'#92400e',1,'3 4')}<rect x={x-68} y="377" width="136" height="28" rx="4" fill="#fff" stroke="#cbd5e1"/><text x={x} y="395" textAnchor="middle" fontSize="13" fill="#92400e">{name} {mm(value)} mm</text></g>;
 };
 return <div className="m05-stage">
  <div className="m05-actions" aria-label="Drawing view controls"><Button onClick={()=>{setZoom(1);setPan([0,0]);}}>Fit</Button><Button onClick={()=>setZoom(z=>Math.min(2.5,z+.25))} disabled={zoom>=2.5}>Zoom +</Button><Button onClick={()=>setZoom(z=>Math.max(1,z-.25))} disabled={zoom<=1}>Zoom −</Button>
  <Button onClick={()=>setPan(x=>[x[0]-30,x[1]])} disabled={zoom===1}>Pan left</Button><Button onClick={()=>setPan(x=>[x[0]+30,x[1]])} disabled={zoom===1}>Pan right</Button><Button onClick={()=>setPan(x=>[x[0],x[1]-30])} disabled={zoom===1}>Pan up</Button><Button onClick={()=>setPan(x=>[x[0],x[1]+30])} disabled={zoom===1}>Pan down</Button>
  <label><input type="checkbox" checked={dimensions} onChange={e=>setDimensions(e.target.checked)}/> Dimensions</label><label><input type="checkbox" checked={axes} onChange={e=>setAxes(e.target.checked)}/> Axes</label>{!neutral&&<label><input type="checkbox" checked={path} onChange={e=>setPath(e.target.checked)}/> Travel</label>}</div>
  <div className="m05-svg-scroll" tabIndex={0} role="region" aria-label="Mechanism drawing, scroll locally to magnify">
  <svg viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`} role="img" aria-label={neutral?'Joint-centre geometry with labelled points O, C, B, P and R.':`Mechanism at ${deg(pose.theta.valueSI)} degrees; ${phaseLabel(pose.phase)}`} className="m05-svg">
   <rect x={viewX} y={viewY} width={viewW} height={viewH} fill="#fff"/>
   <g strokeLinecap="round" strokeLinejoin="round" fontSize="15">
   {axes&&<>{line([28,O[1]],[732,O[1]],'#cbd5e1',1,'4 5')}{line([O[0],47],[O[0],345],'#cbd5e1',1,'4 5')}<text x="713" y={O[1]-8} fill="#475569">+x</text><text x={O[0]+7} y="57" fill="#475569">+y</text></>}
   {line([28,R[1]-10],[732,R[1]-10],'#64748b',1.5)}{line([28,R[1]+10],[732,R[1]+10],'#64748b',1.5)}
   {line(O,C,'#64748b',1.5,'4 4')}<circle cx={C[0]} cy={C[1]} r={p.r*scale} fill="none" stroke="#64748b" strokeDasharray="5 4" strokeWidth="1.5"/>
   {!neutral&&path&&d.thetaMin&&d.thetaMax&&<g><path d={arc(d.thetaMax.valueSI,d.thetaMin.valueSI+TAU)} stroke="#2559db" strokeWidth="3" fill="none"/><path d={arc(d.thetaMin.valueSI,d.thetaMax.valueSI)} stroke="#0f766e" strokeWidth="3" strokeDasharray="6 4" fill="none"/></g>}
   {line(start,end,'#b8d8d4',13)}{line(start,end,'#0f766e',3)}{line(C,B,'#2559db',5)}{line(P,R,'#475569',4)}
   {ground(O)}{!oc&&ground(C)}<rect x={B[0]-7} y={B[1]-7} width="14" height="14" rx="2" fill="#eef2f7" stroke="#2559db" strokeWidth="2"/>
   <rect x={R[0]-18} y={R[1]-10} width="36" height="20" rx="2" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2"/>
   {pin(P)}{pin(R)}
   {label(O,oc?'O/C':'O',80)}{!oc&&!bc&&label(C,'C',230)}
   {label(B,bc?(bp?'B/C/P':'B/C'):bp?'B/P':'B',380)}{!bp&&label(P,'P',530)}{label(R,'R',680)}
   {!neutral&&path&&<>{line(map([d.ramMin.valueSI,h-.025]),map([d.ramMax.valueSI,h-.025]),'#92400e',2,'5 4')}{d.events.length>0&&<><text x={map([d.ramMin.valueSI,h-.025])[0]} y={map([d.ramMin.valueSI,h-.025])[1]+18} textAnchor="middle" fontSize="13" fill="#92400e">min</text><text x={map([d.ramMax.valueSI,h-.025])[0]} y={map([d.ramMax.valueSI,h-.025])[1]+18} textAnchor="middle" fontSize="13" fill="#92400e">max</text></>}
   {pose.direction!==0&&<g stroke="#7c3aed" fill="#7c3aed"><line x1={R[0]} x2={R[0]+pose.direction*42} y1={R[1]+27} y2={R[1]+27} strokeWidth="3"/><path d={`M${R[0]+pose.direction*42} ${R[1]+27} l${-pose.direction*10} -5 v10 Z`}/></g>}</>}
   {dimensions&&<g>{dimension(O,C,'OC',p.d,76,-18)}{dimension(C,B,'CB',p.r,228,16)}{dimension(O,P,'OP',p.L,380,-14)}{dimension(P,R,'PR',p.rodLength,532,18)}{dimension(O,map([0,h]),'h',h,684,28)}</g>}
   </g>
  </svg></div>
  <p className="m05-legend">{neutral?'Labelled joint-centre geometry; widths illustrative.':'Blue solid — crank; teal double line — slotted member; grey — connecting rod; violet — ram. Link-centre geometry; widths illustrative. Driver circle: solid cutting arc, dashed return arc.'}</p>
  {!neutral&&<p>{phaseLabel(pose.phase)} · θ {deg(pose.theta.valueSI)}° · t {pose.elapsed.valueSI.toFixed(4)} s</p>}
  <details><summary>{neutral?'Joint labels':'Current joint coordinates'}</summary>{!neutral&&<p>O and C are fixed centres; B is the crank-pin block; P is the connecting-rod pin; R is the ram pin.</p>}<table><thead><tr><th>Point</th><th>x (mm)</th><th>y (mm)</th></tr></thead><tbody>{(['O','C','B','P','R'] as const).map(k=><tr key={k}><th scope="row">{k}</th><td>{mm(pose[k][0])}</td><td>{mm(pose[k][1])}</td></tr>)}</tbody></table></details>
 </div>;
}
function samples(run:MechanismRun):Pose[]{
 if(run.result.status!=='valid')return [];
 const result:Pose[]=[];
 for(const t of run.result.data.sampleAngles){const q=query(run.input.modelId as Mode,run,t);if(q.status!=='valid')return [];result.push(q.data);}
 return result;
}
export function DisplacementPlot({run,pose,reference,onSeek}:{run:MechanismRun;pose:Pose;reference:MechanismRun|null;onSeek:(q:number)=>void}){
 const points=useMemo(()=>samples(run),[run]),other=useMemo(()=>reference?samples(reference):[],[reference]);
 if(run.result.status!=='valid'||!points.length)return <p>Displacement plot unavailable.</p>;
 const d=run.result.data,max=Math.max(d.stroke.valueSI,reference?.result.status==='valid'?reference.result.data.stroke.valueSI:0,.001),x=(t:number)=>54+660*t/TAU,y=(v:number)=>184-140*v/max;
 const series=(ps:Pose[])=>ps.map(p=>`${x(p.theta.valueSI)},${y(p.displacement.valueSI)}`).join(' ');
 return <section className="m05-plot"><h3>Ram displacement versus driver angle</h3><div className="m05-svg-scroll" tabIndex={0} role="region" aria-label="Ram displacement versus driver angle"><svg className="m05-svg" viewBox="0 0 760 224" role="img" aria-label="Displacement in millimetres versus absolute driver angle; use the angle input or event buttons to inspect exact values." onPointerDown={e=>{const b=e.currentTarget.getBoundingClientRect(),v=(e.clientX-b.left)*760/b.width;onSeek(Math.max(0,Math.min(TAU,(v-54)*TAU/660)));}}>
 <rect width="760" height="224" fill="white"/><g fontSize="14" fill="#162333">
 {[0,.5,1].map(f=><g key={f}><line x1="54" y1={y(max*f)} x2="714" y2={y(max*f)} stroke="#e2e8f0"/><text x="47" y={y(max*f)+4} textAnchor="end">{(1000*max*f).toFixed(1)}</text></g>)}
 {[0,90,180,270,360].map(a=><g key={a}><line x1={x(a*Math.PI/180)} y1="40" x2={x(a*Math.PI/180)} y2="184" stroke="#e2e8f0"/><text x={x(a*Math.PI/180)} y="205" textAnchor="middle">{a}°</text></g>)}
 <text x="54" y="17">Displacement (mm)</text><polyline points={series(points)} stroke="#2559db" strokeWidth="2.5" fill="none"/>
 {other.length>0&&<polyline points={series(other)} stroke="#7c3aed" strokeDasharray="5 4" strokeWidth="2" fill="none"/>}
 {reference?.result.status==='valid'&&reference.result.data.events.map(e=><line key={'reference-'+e.kind} x1={x(e.coordinateSI)} x2={x(e.coordinateSI)} y1="40" y2="184" stroke="#7c3aed" strokeDasharray="2 5"/>)}
 {d.events.map(e=><g key={e.kind}><line x1={x(e.coordinateSI)} x2={x(e.coordinateSI)} y1="28" y2="184" stroke="#92400e" strokeDasharray="3 4"/><text x={x(e.coordinateSI)} y="27" textAnchor="middle" fontSize="12">{e.kind==='reversal-min'?'min':'max'}</text></g>)}
 <line x1={x(pose.theta.valueSI)} x2={x(pose.theta.valueSI)} y1="40" y2="184" stroke="#b45309" strokeWidth="1.5"/><circle cx={x(pose.theta.valueSI)} cy={y(pose.displacement.valueSI)} r="4" fill="#b45309"/>
 </g></svg></div><p>Solid blue: current case{reference?' · Dashed violet: reference case at the same absolute driver angle':''}. Exact values use the angle control, not interpolation.</p>{reference&&!other.length&&<p role="status">Reference plot unavailable: no line crosses an invalid query.</p>}
 {d.cutAngle.status==='valid'&&<div className="m05-timing" aria-label={`Cutting ${deg(d.cutAngle.valueSI)} degrees; return ${deg(d.returnAngle.valueSI!)} degrees`}><div style={{flex:d.cutAngle.valueSI}} className="m05-cut">Cutting {deg(d.cutAngle.valueSI)}°</div><div style={{flex:d.returnAngle.valueSI!}} className="m05-return">Return {deg(d.returnAngle.valueSI!)}°</div></div>}
 {d.stationary&&<p>The ram is stationary; the plot uses a fixed 1 mm minimum vertical scale.</p>}
 </section>;
}
export {phaseLabel};
