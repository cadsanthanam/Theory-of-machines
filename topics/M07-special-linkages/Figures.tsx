import { useMemo } from 'react';
import {DEG,sampleRun} from './model';
import type {Point,SpecialRun,Pose,Sample} from './model';
import type {Numeric,Outcome} from '../../src/shared/scientific-run';
const width=640,height=400;
const format=(n:Numeric|undefined,display:'mm'|'deg'|'m'|'1'='1')=>n?.status==='valid'?String(Number((n.valueSI*(display==='mm'?1000:display==='deg'?1/DEG:1)).toPrecision(7))):n?.reason??'Not available';
export {format};
export function Mechanism({run,result,comparison}:{run:SpecialRun;result:Outcome<Pose>|null;comparison:boolean}){
 const d=run.result.status==='valid'||run.result.status==='event-limited'?run.result.data:null;
 const pose=result&&(result.status==='valid'||result.status==='event-limited')?result.data:null;
 const rows=useMemo(()=>sampleRun(run),[run]);
 const anchors=useMemo(()=>rows.flatMap(r=>r.result.status==='valid'||r.result.status==='event-limited'?Object.entries(r.result.data.anchors).filter(([key])=>key!=='I').map(([,point])=>point):[]),[rows]);
 if(!d)return <p role="status">{run.result.diagnostics[0]?.message??'Geometry is not available.'}</p>;
 const pts=anchors.length?anchors:[[0,0] as Point,[1,1] as Point];
 const minX=Math.min(...pts.map(p=>p[0])),maxX=Math.max(...pts.map(p=>p[0])),minY=Math.min(...pts.map(p=>p[1])),maxY=Math.max(...pts.map(p=>p[1]));
 const k=Math.min((width-130)/Math.max(maxX-minX,1e-6),(height-110)/Math.max(maxY-minY,1e-6));
 const at=(p:Point):Point=>[width/2+(p[0]-(minX+maxX)/2)*k,height/2-(p[1]-(minY+maxY)/2)*k];
 const line=(a:Point,b:Point,kind='moving',dashed=false)=><line x1={at(a)[0]} y1={at(a)[1]} x2={at(b)[0]} y2={at(b)[1]} className={'m07-line '+kind} strokeDasharray={dashed?'7 5':undefined}/>;
 const points=pose?.anchors??{};
 const edges=d.mode==='P'?[['O','U'],['O','V'],['C','P'],['U','P'],['P','V'],['V','Q'],['Q','U']]:d.mode==='T'?[['O','B'],['B','C']]:[];
 const reference=Number(d.effective.xRef),steering=d.mode==='S';
 const fixed:Record<string,Point>=d.mode==='P'?{O:[0,0] as Point,C:[Number(d.effective.c),0] as Point}:{};
 const available=pose?points:fixed;
 const clippedNormal=(p:Point,n:Point)=>{const q:Point=[p[0]+n[0]*10,p[1]+n[1]*10],r:Point=[p[0]-n[0]*10,p[1]-n[1]*10];return line(q,r,'reference',true);};
 const trace:string[]= [];let connected=false;for(const row of rows){if(row.result.status!=='valid'||!row.result.data.anchors.Q){connected=false;continue;}const p=at(row.result.data.anchors.Q);trace.push((connected?'L':'M')+p.join(' '));connected=true;}
 const force=(point:Point,vector:Point,label:string)=>{const [x,y]=at(point),dx=vector[0]*42,dy=-vector[1]*42,ex=x+dx,ey=y+dy;return <g><line x1={x} y1={y} x2={ex} y2={ey} className="m07-line compare"/><polygon points={`${ex},${ey} ${ex-dx*.3+dy*.14},${ey-dy*.3-dx*.14} ${ex-dx*.3-dy*.14},${ey-dy*.3+dx*.14}`} fill="currentColor"/><text x={ex+8} y={ey-8}>{label}</text></g>;};
 const centre=points.I,visibleCentre=centre&&at(centre)[0]>=25&&at(centre)[0]<=width-25;
 const headings=steering&&pose?(['left','right'] as const).map(side=>{const p=points[side==='left'?'frontLeft':'frontRight']!,h=pose.vectors[side==='left'?'leftHeading':'rightHeading']!,n=pose.vectors[side==='left'?'leftNormal':'rightNormal']!,a=at(p),len=26;return <g key={side}>{clippedNormal(p,n)}<line x1={a[0]+len*h[0]} y1={a[1]-len*h[1]} x2={a[0]-len*h[0]} y2={a[1]+len*h[1]} className="m07-wheel"/></g>;}):null;
 return <figure className="m07-figure"><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={pose?'Current admitted planar geometry. Exact joint positions and quantities follow in the table.':'No current moving pose. Fixed reference geometry only.'}>
 <defs><clipPath id="m07-stage"><rect width={width} height={height}/></clipPath></defs><g clipPath="url(#m07-stage)">
 {d.mode==='P'&&<>{line([0,0],[Number(d.effective.c),0],'ground',true)}{line([reference,minY-.02],[reference,maxY+.02],'reference',true)}<path d={trace.join(' ')} fill="none" stroke="var(--output)" strokeWidth="3" strokeDasharray="4 4"/></>}
 {d.mode==='T'&&line([0,0],[maxX*1.1,0],'ground',true)}
 {edges.map(([u,v],i)=>points[u!]&&points[v!]?<g key={u+v}>{line(points[u!]!,points[v!]!,i<2?'moving':'coupler')}</g>:null)}
 {d.mode==='T'&&pose?.vectors.inputDirection&&pose.vectors.outputDirection&&points.B&&points.C&&<>{force(points.B,pose.vectors.inputDirection,'Input')}{force(points.C,pose.vectors.outputDirection,'Output')}</>}
 {steering&&pose&&<>{line(points.rearLeft!,points.rearRight!,'ground')}{line(points.frontLeft!,points.frontRight!,'ground')}{headings}{(['rearLeft','rearRight'] as const).map(key=>{const p=at(points[key]!);return <line key={key} x1={p[0]} y1={p[1]-26} x2={p[0]} y2={p[1]+26} className="m07-wheel"/>;})}
 {comparison&&pose.quantities.innerRad?.status==='valid'&&pose.quantities.innerRad.valueSI>0&&pose.intercepts.every(n=>n.status==='valid')&&pose.intercepts.map((n,i)=>n.status==='valid'?<g key={i}>{(()=>{const p=points[i===0?'frontLeft':'frontRight']!,dx=n.valueSI-p[0],dy=-p[1],len=Math.hypot(dx,dy);return line(p,[p[0]+10*dx/len,p[1]+10*dy/len],'compare',true);})()}</g>:null)}</>}
 {Object.entries(available).filter(([key])=>key!=='I'||visibleCentre).map(([key,point])=>{const [x,y]=at(point);return <g key={key}><circle cx={x} cy={y} r="5" className="m07-joint"/><text x={x+10} y={y-10}>{key==='rearLeft'?'RL':key==='rearRight'?'RR':key==='frontLeft'?'FL':key==='frontRight'?'FR':key}</text></g>;})}
 {centre&&!visibleCentre&&<text x={centre[0]<0?20:width-20} y={height-22} textAnchor={centre[0]<0?'start':'end'}>{centre[0]<0?'←':'→'} Turning centre outside view</text>}
 </g></svg><figcaption>{d.mode==='P'?'Dashed vertical line: exact ideal reference.':d.mode==='T'?'Dashed horizontal line: slider guide.':comparison?'Dashed comparison lines: equal-angle rear-axis intercepts.':'Dashed lines: wheel normals.'} {result?.diagnostics.map(x=>x.message).join(' ')}</figcaption></figure>;
}
export function Plot({rows,keys,title,unit,cursor}:{rows:Sample[];keys:string[];title:string;unit:'mm'|'deg'|'m'|'1';cursor:number}){
 const factor=unit==='mm'?1000:unit==='deg'?1/DEG:1;
 const series=keys.map(key=>rows.map(row=>{const p=row.result;if(p.status!=='valid'&&p.status!=='event-limited')return null;if(p.data.mode==='P'&&p.status!=='valid')return null;const n=p.data.quantities[key];if(n)return n.status==='valid'?n.valueSI*factor:null;const [anchor,axis]=key.split('.');const v=anchor&&axis?p.data.anchors[anchor]?.[axis==='x'?0:1]:undefined;return v===undefined?null:v*factor;}));
 const vals=series.flatMap(s=>s.filter((v):v is number=>v!==null));if(!vals.length)return <p>No valid samples for {title.toLowerCase()}.</p>;
 const min=Math.min(...vals,0),max=Math.max(...vals,0),y=(v:number)=>230-(v-min)/Math.max(max-min,1e-15)*175,lo=rows[0]!.q,hi=rows[rows.length-1]!.q,x=(q:number)=>75+(q-lo)/(hi-lo)*490;
 return <figure className="m07-figure"><svg viewBox="0 0 640 285" role="img" aria-label={title+' plotted against sampled angle in degrees; the full numerical table is available.'}><text x="12" y="24">{title} ({unit})</text><path d="M75 48V230H565" fill="none" stroke="currentColor"/><line x1="75" x2="565" y1={y(0)} y2={y(0)} stroke="currentColor" strokeDasharray="4 5"/>
 <text x="70" y="53" textAnchor="end">{max.toPrecision(3)}</text><text x="70" y="233" textAnchor="end">{min.toPrecision(3)}</text><text x="75" y="255">{Math.round(lo/DEG)}°</text><text x="565" y="255" textAnchor="end">{Math.round(hi/DEG)}°</text>
 {series.map((s,i)=>{let path='',previous=false;s.forEach((v,j)=>{if(v===null){previous=false;return;}path+=(previous?' L':' M')+x(rows[j]!.q)+' '+y(v);previous=true;});return <path key={keys[i]} d={path} fill="none" stroke={i===0?'var(--moving)':'var(--output)'} strokeWidth="2.5" strokeDasharray={i?'7 4':undefined}/>;})}<line x1={x(cursor)} x2={x(cursor)} y1="48" y2="230" stroke="currentColor" strokeDasharray="3 4"/></svg><figcaption>{keys.map(key=>({'Q.x':'Tracing x','Q.y':'Tracing y',e:'Signed deviation',x:'Slider x',y:'Knee y',signedRatio:'Signed force ratio',MA:'Mechanical advantage',innerRad:'Inner angle',outerRad:'Outer angle',R:'Rear midpoint radius'} as Record<string,string>)[key]??key).join(' (solid), ')}{keys.length>1?' (dashed)':''}. Sampled values; breaks indicate unavailable quantities.</figcaption></figure>;
}
