import { useMemo, useState, useEffect, useRef, useId } from 'react';
import {DEG,sampleRun,displayPolyline} from './model';
import type {Point,SpecialRun,Pose,Sample} from './model';
import type {Numeric,Outcome} from '../../src/shared/scientific-run';
const width=640,height=400;
const format=(n:Numeric|undefined,display:'mm'|'deg'|'m'|'1'='1')=>n?.status==='valid'?String(Number((n.valueSI*(display==='mm'?1000:display==='deg'?1/DEG:1)).toPrecision(7))):n?.reason??'Not available';
export {format};
export function Mechanism({run,result,comparison}:{run:SpecialRun;result:Outcome<Pose>|null;comparison:boolean}){
 const [zoom,setZoom]=useState(1),[fitCentre,setFitCentre]=useState(false),[showTrace,setShowTrace]=useState(true),[showReference,setShowReference]=useState(true),[showDirections,setShowDirections]=useState(true),[cssWidth,setCssWidth]=useState(640);
 const stage=useRef<SVGSVGElement|null>(null),clipId=useId();
 useEffect(()=>{const node=stage.current;if(!node||typeof ResizeObserver==='undefined')return;const observer=new ResizeObserver(entries=>{const w=entries[0]?.contentRect.width;if(w&&w>0)setCssWidth(w);});observer.observe(node);return()=>observer.disconnect();},[run.runId]);
 const d=run.result.status==='valid'||run.result.status==='event-limited'?run.result.data:null;
 const pose=result&&(result.status==='valid'||result.status==='event-limited')?result.data:null;
 const rows=useMemo(()=>sampleRun(run),[run]);
 const anchors=useMemo(()=>rows.flatMap(r=>r.result.status==='valid'||r.result.status==='event-limited'?Object.entries(r.result.data.anchors).filter(([key])=>key!=='I').map(([,point])=>point):[]),[rows]);
 const envelope=anchors.length?anchors:[[0,0] as Point,[1,1] as Point];
 const pts=fitCentre&&pose?.anchors.I?[...envelope,pose.anchors.I]:envelope;
 const minX=Math.min(...pts.map(p=>p[0])),maxX=Math.max(...pts.map(p=>p[0])),minY=Math.min(...pts.map(p=>p[1])),maxY=Math.max(...pts.map(p=>p[1]));
 const k=zoom*Math.min((width-130)/Math.max(maxX-minX,1e-6),(height-110)/Math.max(maxY-minY,1e-6));
 const curve=useMemo(()=>displayPolyline(run,rows,p=>p.mode==='W'?p.anchors.P??null:p.mode==='P'&&p.quantities.e?.status==='valid'?p.anchors.Q??null:null,k*cssWidth/width),[run,rows,k,cssWidth]);
 if(!d)return <p role="status">{run.result.diagnostics[0]?.message??'Geometry is not available.'}</p>;
 const at=(p:Point):Point=>[width/2+(p[0]-(minX+maxX)/2)*k,height/2-(p[1]-(minY+maxY)/2)*k];
 const line=(a:Point,b:Point,kind='moving',dashed=false)=><line x1={at(a)[0]} y1={at(a)[1]} x2={at(b)[0]} y2={at(b)[1]} className={'m07-line '+kind} strokeDasharray={dashed?'7 5':undefined}/>;
 const points=pose?.anchors??{};
 const edges:readonly [string,string][]=d.mode==='W'?[['O','A'],['A','B'],['B','D']]:d.mode==='P'?[['O','U'],['O','V'],['C','P'],['U','P'],['P','V'],['V','Q'],['Q','U']]:d.mode==='T'?[['O','B'],['B','C']]:[];
 const reference=Number(d.effective.xRef),steering=d.mode==='S';
 const fixed:Record<string,Point>=d.mode==='W'?{O:[0,0],D:[Number(d.effective.g),0],P0:[Number(d.effective.g)/2,0]}:d.mode==='P'?{O:[0,0] as Point,C:[Number(d.effective.c),0] as Point}:{};
 const available=pose?points:fixed;
 const clippedNormal=(p:Point,n:Point)=>{const q:Point=[p[0]+n[0]*10,p[1]+n[1]*10],r:Point=[p[0]-n[0]*10,p[1]-n[1]*10];return line(q,r,'reference',true);};
 const trace=curve.segments.flatMap(segment=>segment.map((p,i)=>(i?'L':'M')+at(p).join(' ')));
 const force=(point:Point,vector:Point,label:string)=>{const [x,y]=at(point),dx=vector[0]*42,dy=-vector[1]*42,ex=x+dx,ey=y+dy;return <g><line x1={x} y1={y} x2={ex} y2={ey} className="m07-line compare"/><polygon points={`${ex},${ey} ${ex-dx*.3+dy*.14},${ey-dy*.3-dx*.14} ${ex-dx*.3-dy*.14},${ey-dy*.3+dx*.14}`} fill="currentColor"/><text x={ex+8} y={ey-8}>{label}</text></g>;};
 const centre=points.I,visibleCentre=centre&&at(centre)[0]>=25&&at(centre)[0]<=width-25;
 const headings=steering&&pose?(['left','right'] as const).map(side=>{const p=points[side==='left'?'frontLeft':'frontRight']!,h=pose.vectors[side==='left'?'leftHeading':'rightHeading']!,n=pose.vectors[side==='left'?'leftNormal':'rightNormal']!,a=at(p),len=26;return <g key={side}>{showDirections&&clippedNormal(p,n)}<line x1={a[0]+len*h[0]} y1={a[1]-len*h[1]} x2={a[0]-len*h[0]} y2={a[1]+len*h[1]} className="m07-wheel"/></g>;}):null;
 return <figure className="m07-figure"><div className="actions"><button type="button" onClick={()=>setZoom(z=>Math.max(.5,z/1.25))}>Zoom out</button><button type="button" onClick={()=>setZoom(z=>Math.min(4,z*1.25))}>Zoom in</button><button type="button" onClick={()=>{setZoom(1);setFitCentre(false);}}>Fit mechanism</button>{steering&&centre&&<button type="button" onClick={()=>{setZoom(1);setFitCentre(true);}}>Fit turning centre</button>}</div><div className="m07-direction">{(d.mode==='W'||d.mode==='P')&&<><label><input type="checkbox" checked={showTrace} onChange={e=>setShowTrace(e.target.checked)}/> Show tracing path</label><label><input type="checkbox" checked={showReference} onChange={e=>setShowReference(e.target.checked)}/> Show reference line</label></>}{(steering||d.mode==='T')&&<label><input type="checkbox" checked={showDirections} onChange={e=>setShowDirections(e.target.checked)}/> Show {steering?'wheel normals':'force directions'}</label>}</div><svg ref={stage} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={pose?'Current admitted planar geometry. Exact joint positions and quantities follow in the table.':'No current moving pose. Fixed reference geometry only.'}>
 <defs><clipPath id={clipId}><rect width={width} height={height}/></clipPath></defs><g clipPath={`url(#${clipId})`}>
 {d.mode==='W'&&<>{line([0,0],[Number(d.effective.g),0],'ground',true)}{showReference&&pose?.anchors.P0&&pose.vectors.u&&(()=>{const p=pose.anchors.P0!,u=pose.vectors.u!,a=Number(d.effective.a);return line([p[0]-a*u[0],p[1]-a*u[1]],[p[0]+a*u[0],p[1]+a*u[1]],'reference',true);})()}{showTrace&&<path d={trace.join(' ')} fill="none" stroke="var(--output)" strokeWidth="3" strokeDasharray="4 4"/>}</>}
 {d.mode==='P'&&<>{line([0,0],[Number(d.effective.c),0],'ground',true)}{showReference&&line([reference,minY-.02],[reference,maxY+.02],'reference',true)}{showTrace&&<path d={trace.join(' ')} fill="none" stroke="var(--output)" strokeWidth="3" strokeDasharray="4 4"/>}</>}
 {d.mode==='T'&&line([0,0],[maxX*1.1,0],'ground',true)}
 {edges.map(([u,v],i)=>points[u!]&&points[v!]?<g key={u+v}>{line(points[u!]!,points[v!]!,d.mode==='W'?(i===0?'moving':i===1?'coupler':'output'):i<2?'moving':'coupler')}</g>:null)}
 {showDirections&&d.mode==='T'&&pose?.vectors.inputDirection&&pose.vectors.outputDirection&&points.B&&points.C&&<>{force(points.B,pose.vectors.inputDirection,'Input')}{force(points.C,pose.vectors.outputDirection,'Output')}</>}
 {steering&&pose&&<>{line(points.rearLeft!,points.rearRight!,'ground')}{line(points.frontLeft!,points.frontRight!,'ground')}{headings}{(['rearLeft','rearRight'] as const).map(key=>{const p=at(points[key]!);return <line key={key} x1={p[0]} y1={p[1]-26} x2={p[0]} y2={p[1]+26} className="m07-wheel"/>;})}
 {comparison&&pose.quantities.innerRad?.status==='valid'&&pose.quantities.innerRad.valueSI>0&&pose.intercepts.every(n=>n.status==='valid')&&pose.intercepts.map((n,i)=>n.status==='valid'?<g key={i}>{(()=>{const p=points[i===0?'frontLeft':'frontRight']!,dx=n.valueSI-p[0],dy=-p[1],len=Math.hypot(dx,dy);return line(p,[p[0]+10*dx/len,p[1]+10*dy/len],'compare',true);})()}</g>:null)}</>}
 {Object.entries(available).filter(([key])=>key!=='I'||visibleCentre).map(([key,point])=>{const [x,y]=at(point);return <g key={key}><circle cx={x} cy={y} r="5" className="m07-joint"/><text x={x+10} y={y-10}>{key==='rearLeft'?'RL':key==='rearRight'?'RR':key==='frontLeft'?'FL':key==='frontRight'?'FR':key}</text></g>;})}
 {centre&&!visibleCentre&&<text x={centre[0]<0?20:width-20} y={height-22} textAnchor={centre[0]<0?'start':'end'}>{centre[0]<0?'←':'→'} Turning centre outside view · {Math.abs(centre[0]).toPrecision(4)} m</text>}
 </g></svg><figcaption>{d.mode==='W'?'Dashed line: central tangent; dotted locus is approximately straight.':d.mode==='P'?'Dashed vertical line: exact ideal reference.':d.mode==='T'?'Dashed horizontal line: slider guide.':comparison?'Dashed comparison lines: equal-angle rear-axis intercepts.':'Dashed lines: wheel normals.'} {curve.limited?' Display refinement limit reached; numerical samples are unchanged. ':''}{result?.diagnostics.map(x=>x.message).join(' ')}</figcaption></figure>;
}
export function Plot({rows,keys,title,unit,cursor}:{rows:Sample[];keys:string[];title:string;unit:'mm'|'deg'|'m'|'1';cursor:number}){
 const [range,setRange]=useState('full');
 const factor=unit==='mm'?1000:unit==='deg'?1/DEG:1;
 const series=keys.map(key=>rows.map(row=>{const p=row.result;if(p.status!=='valid'&&p.status!=='event-limited')return null;if(p.data.mode==='P'&&p.status!=='valid')return null;const n=p.data.quantities[key];if(n)return n.status==='valid'?n.valueSI*factor:null;const [anchor,axis]=key.split('.');const v=anchor&&axis?p.data.anchors[anchor]?.[axis==='x'?0:1]:undefined;return v===undefined?null:v*factor;}));
 const vals=series.flatMap(s=>s.filter((v):v is number=>v!==null));if(!vals.length)return <p>No valid samples for {title.toLowerCase()}.</p>;
 const min0=Math.min(...vals,0),max0=Math.max(...vals,0),extent=Math.max(Math.abs(min0),Math.abs(max0),1e-15),factorRange=range==='full'?1:Number(range),min=range==='full'?min0:Math.max(min0,-extent*factorRange),max=range==='full'?max0:Math.min(max0,extent*factorRange),y=(v:number)=>230-(v-min)/Math.max(max-min,1e-15)*182,lo=rows[0]!.q,hi=rows[rows.length-1]!.q,x=(q:number)=>75+(q-lo)/(hi-lo)*490;
 const outside=vals.filter(v=>v<min||v>max).length;
 return <figure className="m07-figure"><label>Plot vertical range<select aria-label="Plot vertical range" value={range} onChange={e=>setRange(e.target.value)}><option value="full">All finite samples</option><option value=".1">Central 10% of range</option><option value=".01">Central 1% of range</option></select></label>{outside>0&&<p>{outside} finite values outside this view; exact values remain in the sample table and CSV.</p>}<svg viewBox="0 0 640 285" role="img" aria-label={title+' plotted against sampled angle in degrees; the full numerical table is available.'}><text x="12" y="24">{title} ({unit})</text><path d="M75 48V230H565" fill="none" stroke="currentColor"/><line x1="75" x2="565" y1={y(0)} y2={y(0)} stroke="currentColor" strokeDasharray="4 5"/>
 <text x="70" y="53" textAnchor="end">{max.toPrecision(3)}</text><text x="70" y="233" textAnchor="end">{min.toPrecision(3)}</text><text x="320" y="275" textAnchor="middle">Input angle (degrees)</text><text x="75" y="255">{Math.round(lo/DEG)}°</text><text x="565" y="255" textAnchor="end">{Math.round(hi/DEG)}°</text>
 {series.map((s,i)=>{let path='',previous=false;s.forEach((v,j)=>{if(v===null||v<min||v>max){previous=false;return;}path+=(previous?' L':' M')+x(rows[j]!.q)+' '+y(v);previous=true;});return <path key={keys[i]} d={path} fill="none" stroke={i===0?'var(--moving)':'var(--output)'} strokeWidth="2.5" strokeDasharray={i?'7 4':undefined}/>;})}<line x1={x(cursor)} x2={x(cursor)} y1="48" y2="230" stroke="currentColor" strokeDasharray="3 4"/></svg><figcaption>{keys.map(key=>({'Q.x':'Tracing x','Q.y':'Tracing y',e:'Signed deviation',x:'Slider x',y:'Knee y',signedRatio:'Signed force ratio',MA:'Mechanical advantage',innerRad:'Inner angle',outerRad:'Outer angle',R:'Rear midpoint radius'} as Record<string,string>)[key]??key).join(' (solid), ')}{keys.length>1?' (dashed)':''}. Sampled values; breaks indicate unavailable quantities.</figcaption></figure>;
}

export function SampleTable({rows,mode}:{rows:Sample[];mode:Pose['mode']}){
 const keys=mode==='W'?['P.x','P.y','s','e','absError']:mode==='P'?['P.x','P.y','Q.x','Q.y','U.x','U.y','V.x','V.y','e','rho']:mode==='T'?['x','y','xPrime','yPrime','signedRatio','MA']:['innerRad','outerRad','leftRad','rightRad','R','I.x','I.y','gap'];
 const cell=(row:Sample,key:string)=>{const result=row.result;if(result.status!=='valid'&&result.status!=='event-limited')return result.status;
 const n=result.data.quantities[key];if(n)return n.status==='valid'?String(n.valueSI):n.status;
 const [anchor,axis]=key.split('.');if(!anchor||!axis)return 'Not available';const p=result.data.anchors[anchor];return p?String(p[axis==='x'?0:1]):'Not available';};
 return <details><summary>Exact sampled table (SI units)</summary><div className="m07-scroll" tabIndex={0} aria-label="Sampled scientific quantities"><table><thead><tr><th scope="col">Angle (rad)</th><th scope="col">Validity</th>{keys.map(key=><th scope="col" key={key}>{key} ({key.endsWith('Rad')?'rad':key==='signedRatio'||key==='MA'?'1':key.endsWith('Prime')?'m/rad':'m'})</th>)}</tr></thead><tbody>{rows.map(row=><tr key={row.q}><th scope="row">{row.q}</th><td>{row.result.status}</td>{keys.map(key=><td key={key}>{cell(row,key)}</td>)}</tr>)}</tbody></table></div></details>;
}
