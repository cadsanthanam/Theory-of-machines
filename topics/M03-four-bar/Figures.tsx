import {useEffect,useRef,useState} from 'react';
import katex from 'katex';
import type {ReactNode} from 'react';
import {figureUrls} from './lesson';
import type {LessonNode} from './lesson';
import type {FourBarQuery,FourBarRun,Point} from './model';
import type {Sample} from './sampling';
import {regularSegments} from './sampling';
import {degree} from './session';
export function Formula({text,display=false}:{text:string;display?:boolean}){
  const ref=useRef<HTMLSpanElement>(null);
  useEffect(()=>{if(ref.current)katex.render(text,ref.current,{output:'mathml',displayMode:display,throwOnError:false,trust:false,strict:'warn'});},[text,display]);
  return <span ref={ref} className={display?'m03-equation':undefined}/>;
}
function inline(text:string):ReactNode[]{
  return text.split(/(\\\([^]*?\\\)|\*\*[^]*?\*\*)/g).map((t,i)=>t.startsWith('\\(')?<Formula key={i} text={t.slice(2,-2)}/>:t.startsWith('**')?<strong key={i}>{t.slice(2,-2)}</strong>:t);
}
export function TeachingFigure({file,alt}:{file:string;alt:string}){
  const [large,setLarge]=useState(false);
  return <figure className={'m03-figure'+(large?' m03-figure-large':'')}><img src={figureUrls[file]} alt={alt}/><figcaption><button type="button" aria-pressed={large} onClick={()=>setLarge(x=>!x)}>{large?'Reduce figure':'Enlarge figure'}</button></figcaption></figure>;
}
export function LessonNodes({nodes}:{nodes:readonly LessonNode[]}){
  return <>{nodes.map((n,i)=>{
    if(n.kind==='figure')return <TeachingFigure key={i} file={n.file} alt={n.alt}/>;
    if(n.kind==='math')return <Formula key={i} text={n.text} display/>;
    if(n.kind==='heading')return n.level===2?<h2 key={i}>{n.text}</h2>:<h3 key={i}>{n.text}</h3>;
    if(n.kind==='table')return <div className="m03-table-scroll" tabIndex={0} aria-label="Lesson table" key={i}><table><thead><tr>{n.rows[0]?.map((s,j)=><th scope="col" key={j}>{inline(s)}</th>)}</tr></thead><tbody>{n.rows.slice(1).map((row,j)=><tr key={j}>{row.map((s,k)=><td key={k}>{inline(s)}</td>)}</tr>)}</tbody></table></div>;
    if(n.kind==='paragraph')return <p key={i}>{inline(n.text)}</p>;
    return null;
  })}</>;
}
export type Extent={xmin:number;xmax:number;ymin:number;ymax:number};
export function extent(run:FourBarRun):Extent{
  if(run.result.status!=='valid'&&run.result.status!=='event-limited')return {xmin:-.1,xmax:.1,ymin:-.1,ymax:.1};
  const {gSI:g,aSI:a,bSI:b,cSI:c}=run.result.data.roles,p=run.input.parametersSI,rad=a+b*Math.hypot(p.couplerU,p.couplerV);
  return {xmin:Math.min(-a,g-c,-rad),xmax:Math.max(a,g+c,rad),ymin:-Math.max(a,c,rad),ymax:Math.max(a,c,rad)};
}
export function unionExtent(a:Extent,b:Extent):Extent{return {xmin:Math.min(a.xmin,b.xmin),xmax:Math.max(a.xmax,b.xmax),ymin:Math.min(a.ymin,b.ymin),ymax:Math.max(a.ymax,b.ymax)};}
const pt=(p:Point)=>[p[0],-p[1]];
export function Mechanism({run,query,rows,zoom=1,bounds,dimensions=true,circles=false}:{run:FourBarRun;query:FourBarQuery;rows:readonly Sample[];zoom?:number;bounds?:Extent;dimensions?:boolean;circles?:boolean}){
  if(run.result.status!=='valid'&&run.result.status!=='event-limited')return null;
  const {roles}=run.result.data;
  const e=bounds??extent(run),w=(e.xmax-e.xmin)*1.25/zoom,h=(e.ymax-e.ymin)*1.25/zoom,cx=(e.xmin+e.xmax)/2,cy=-(e.ymin+e.ymax)/2;
  const scale=Math.max(w/600,h/320),fs=14*scale,rad=4*scale;
  const {O,D,A,B,P}=query,segments=regularSegments(rows);
  const links:[Point,Point,string,string,number][]=[[O,D,'Frame','ground',roles.gSI],[O,A,'Input','moving',roles.aSI],[A,B,'Coupler','coupler',roles.bSI],[D,B,'Output','output',roles.cSI]];
  const ids=[roles.groundIndex,roles.inputIndex,roles.couplerIndex,roles.outputIndex];
  const label=(p:Point,name:string,i:number)=><g key={name}><circle cx={p[0]} cy={-p[1]} r={rad} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.4*scale}/><text x={p[0]+(i%2?1:-1)*fs*.65} y={-p[1]-(i<2?1:-1)*fs*.65} fontSize={fs} textAnchor={i%2?'start':'end'}>{name}</text></g>;
  return <svg className="m03-mechanism" viewBox={[cx-w/2,cy-h/2,w,h].join(' ')} role="img" aria-label="Current four-bar configuration and sampled coupler path" preserveAspectRatio="xMidYMid meet">
    {segments.map((seg,i)=><polyline key={i} points={seg.filter(s=>s.query.status==='valid').map(s=>pt(s.query.data!.P!).join(',')).join(' ')} fill="none" stroke="var(--marker)" strokeWidth={1.5*scale} strokeDasharray={`${4*scale} ${3*scale}`}/>)}
    {rows.filter(s=>s.query.status==='event-limited').map(s=>s.query.status==='event-limited'&&<circle key={s.thetaRad} cx={s.query.data.P[0]} cy={-s.query.data.P[1]} r={2.5*scale} fill="none" stroke="var(--marker)" strokeWidth={scale}/>)}
    {circles&&<g fill="none" stroke="var(--muted)" strokeDasharray={`${5*scale} ${4*scale}`} strokeWidth={scale}><circle cx={A[0]} cy={-A[1]} r={roles.bSI}/><circle cx={D[0]} cy={-D[1]} r={roles.cSI}/></g>}
    {links.map(([a,b,name,color,length],i)=><g key={name}><line x1={a[0]} y1={-a[1]} x2={b[0]} y2={-b[1]} stroke={`var(--${color})`} strokeWidth={(i===0?5:3)*scale} strokeDasharray={i===0?`${8*scale} ${3*scale}`:i===2?`${12*scale} ${2*scale}`:undefined}/>{dimensions&&<text fontSize={fs} x={(a[0]+b[0])/2+fs*.3} y={-(a[1]+b[1])/2-fs*.5}>{ids[i]}: {(length*1000).toFixed(0)} mm</text>}</g>)}
    {[O,D].map((p,i)=><g key={i} stroke="var(--ground)" fill="none" strokeWidth={scale}><path d={`M ${p[0]-fs} ${-p[1]+fs} h ${2*fs} M ${p[0]-fs} ${-p[1]+fs} l ${fs} ${-fs} l ${fs} ${fs}`}/></g>)}
    {label(O,'O',0)}{label(D,'D',1)}{label(A,'A',2)}{label(B,'B',3)}
    <circle cx={P[0]} cy={-P[1]} r={rad*.9} fill="var(--marker)"/><text x={P[0]+fs*.6} y={-P[1]-fs*.6} fontSize={fs}>P</text>
  </svg>;
}
export function TransmissionPlot({rows,cursor,query,acute=false,comparison}:{rows:readonly Sample[];cursor:number;query:FourBarQuery|null;acute?:boolean;comparison?:readonly Sample[]}){
  const x=(t:number)=>44+t/degree*1.42,y=(t:number)=>210-t/degree;
  const line=(segments:Sample[][],key:'muRad'|'acuteMuRad',stroke:string,dashed=false)=>segments.map((segment,i)=><polyline key={i} points={segment.filter(s=>s.query.status==='valid').map(s=>`${x(s.thetaRad)},${y(s.query.data![key]!)}`).join(' ')} fill="none" stroke={stroke} strokeWidth={2} strokeDasharray={dashed?'5 4':undefined}/>);
  return <svg className="m03-plot" viewBox="0 0 575 252" role="img" aria-label="Included transmission angle against input angle; disconnected segments indicate unavailable positions">
    {[0,90,180].map(v=><g key={v}><line x1={44} x2={555} y1={210-v} y2={210-v} stroke="var(--border)"/><text x={38} y={214-v} textAnchor="end" fontSize={12}>{v}°</text></g>)}
    {[0,90,180,270,360].map(v=><text key={v} x={x(v*degree)} y={230} textAnchor="middle" fontSize={12}>{v}°</text>)}
    <text x={290} y={248} textAnchor="middle" fontSize={13}>Input angle θ (degrees)</text>
    {line(regularSegments(rows),'muRad','var(--coupler)')}{acute&&line(regularSegments(rows),'acuteMuRad','var(--moving)',true)}
    {comparison&&line(regularSegments(comparison),'muRad','var(--output)',true)}
    {rows.filter(s=>s.query.status==='event-limited').map(s=>s.query.status==='event-limited'&&<circle key={s.thetaRad} cx={x(s.thetaRad)} cy={y(s.query.data.muRad)} r={4} fill="var(--surface)" stroke="var(--marker)" strokeWidth={2}/>)}
    <line x1={x(cursor)} x2={x(cursor)} y1={25} y2={210} stroke="var(--text)" strokeDasharray="3 4"/>
    {query&&<circle cx={x(cursor)} cy={y(query.muRad)} r={4} fill="var(--marker)"/>}
  </svg>;
}
