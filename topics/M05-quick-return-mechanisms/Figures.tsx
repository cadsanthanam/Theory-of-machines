// M05 lesson figures. Original drawings made in code from the topic model (no bundled image, no third-party source).
// Two views of the Experiment's shaper: the parts at one crank angle, and the two turn-back positions with the cutting and return arcs.
// Every position comes from model.ts; this file draws, it solves nothing. Part colours are the role colours of the Experiment (chapter SSOT X2).
import {useEffect,useRef,useState} from 'react';
import type {ReactNode,RefObject} from 'react';
import {cslPose,cslRun} from './model';
import {EXPERIMENT,n} from './content';

const MM=0.001,TO_DEG=180/Math.PI,TURN=2*Math.PI;
const run=cslRun({d:EXPERIMENT.d*MM,r:EXPERIMENT.r*MM,L:EXPERIMENT.L*MM,rodLength:EXPERIMENT.rod*MM,omega:EXPERIMENT.rpm*Math.PI/30});
// Drawing in millimetres, y up; one view box fits both figures.
const VB={x:-150,y:-42,w:575,h:380};
type Pt={readonly x:number;readonly y:number};
const X=(v:number)=>v-VB.x,Y=(v:number)=>VB.h+VB.y-v;
const mm=(p:Pt):Pt=>({x:p.x/MM,y:p.y/MM});
const seg=(a:Pt,b:Pt)=>`M${X(a.x)} ${Y(a.y)}L${X(b.x)} ${Y(b.y)}`;
const HALF=36,L=EXPERIMENT.L,R=EXPERIMENT.r,C:Pt={x:0,y:EXPERIMENT.d},O:Pt={x:0,y:0};
const onCircle=(theta:number):Pt=>({x:C.x+R*Math.cos(theta),y:C.y+R*Math.sin(theta)});
/** Counter-clockwise arc on the crank-pin circle from angle a to angle b. */
const arc=(a:number,b:number)=>{const p=onCircle(a),q=onCircle(b),large=((b-a+TURN)%TURN)>Math.PI?1:0;return `M${X(p.x)} ${Y(p.y)}A${R} ${R} 0 ${large} 0 ${X(q.x)} ${Y(q.y)}`;};

/** Label height in drawing units for at least 13 CSS px on screen at any width (master U2: 12 px minimum). */
function useLabel(){
 const ref=useRef<SVGSVGElement>(null),[scale,setScale]=useState(1);
 useEffect(()=>{const node=ref.current;if(!node||typeof ResizeObserver==='undefined')return;
  const observer=new ResizeObserver(([entry])=>{const r=entry?.contentRect;if(r&&r.width>0&&r.height>0)setScale(Math.min(r.width/VB.w,r.height/VB.h));});
  observer.observe(node);return()=>observer.disconnect();},[]);
 return [ref,Math.max(13/scale,13)] as const;
}
const Ground=({at,name,size,dx,dy}:{at:Pt;name:string;size:number;dx:number;dy:number})=><g>
 <path d={`M${X(at.x)-14} ${Y(at.y)+24}L${X(at.x)} ${Y(at.y)}L${X(at.x)+14} ${Y(at.y)+24}Z`} fill="var(--surface)" stroke="var(--ground)" strokeWidth="2"/>
 <circle cx={X(at.x)} cy={Y(at.y)} r="5" fill="var(--ground)"/>
 <text fontSize={size} x={X(at.x)+dx} y={Y(at.y)+dy}>{name}</text>
</g>;
const Rail=()=><>
 <path d={seg({x:run.ramMin/MM-HALF-12,y:L-HALF/2-6},{x:run.ramMax/MM+HALF+12,y:L-HALF/2-6})} stroke="var(--ground)" strokeWidth="3"/>
 <path d={seg({x:run.ramMin/MM-HALF-12,y:L+HALF/2+6},{x:run.ramMax/MM+HALF+12,y:L+HALF/2+6})} stroke="var(--ground)" strokeWidth="3"/>
</>;
const Frame=({label,children,svgRef}:{label:string;children:ReactNode;svgRef:RefObject<SVGSVGElement|null>})=>
 <svg ref={svgRef} viewBox={`0 0 ${VB.w} ${VB.h}`} role="img" aria-label={label}>{children}</svg>;
const Swatch=({kind}:{kind:'cut'|'back'|'crank'|'lever'|'rod'})=><svg className="shaper-swatch" width="30" height="12" viewBox="0 0 30 12" aria-hidden="true">
 <path d="M2 6H28" strokeWidth="5" strokeLinecap="round" stroke={kind==='crank'?'var(--moving)':kind==='lever'?'var(--coupler)':kind==='rod'?'var(--output)':'var(--marker)'} {...(kind==='back'?{strokeDasharray:'2 7'}:{})}/>
</svg>;

/** The parts, drawn at a crank angle of 30 degrees (the tool is cutting, the ram moving left). */
export function PartsFigure(){
 const [ref,size]=useLabel();
 const p=cslPose(run,Math.PI/6),B=mm(p.B),P=mm(p.P),Rp=mm(p.R);
 const reach=Math.max(p.slotDistance/MM,L)+22,tip={x:reach*Math.cos(p.slotAngle),y:reach*Math.sin(p.slotAngle)};
 return <figure className="shaper-figure" data-testid="shaper-parts-figure">
  <Frame svgRef={ref} label="The drive of a shaper. The crank C B turns about the fixed pivot C. Its pin B slides in the slotted lever, which swings about the fixed pivot O. The rod from pin P on the lever pushes the ram R along a straight rail.">
   <Rail/>
   <circle cx={X(C.x)} cy={Y(C.y)} r={R} fill="none" stroke="var(--grid)" strokeWidth="2" strokeDasharray="6 5"/>
   <path d={seg(O,tip)} stroke="var(--coupler)" strokeWidth="9" strokeLinecap="round"/>
   <path d={seg(P,Rp)} stroke="var(--output)" strokeWidth="6" strokeLinecap="round"/>
   <rect x={X(Rp.x)-HALF} y={Y(Rp.y)-HALF/2} width={2*HALF} height={HALF} rx="4" fill="var(--surface)" stroke="var(--output)" strokeWidth="4"/>
   <circle cx={X(P.x)} cy={Y(P.y)} r="6" fill="var(--surface)" stroke="var(--output)" strokeWidth="3"/>
   <path d={seg(C,B)} stroke="var(--moving)" strokeWidth="7" strokeLinecap="round"/>
   <circle cx={X(B.x)} cy={Y(B.y)} r="8" fill="var(--moving)"/>
   <Ground at={O} name="O" size={size} dx={20} dy={size*0.8}/>
   <Ground at={C} name="C" size={size} dx={-20-size*0.7} dy={-10}/>
   <text fontSize={size} x={X(B.x)+16} y={Y(B.y)+size*0.35}>B</text>
   <text fontSize={size} x={X(P.x)+14} y={Y(P.y)+size*1.05}>P</text>
   <text fontSize={size} x={X(Rp.x)} y={Y(Rp.y)-HALF/2-14} textAnchor="middle">R</text>
  </Frame>
  <ul className="shaper-figure-key" aria-label="Key">
   <li><Swatch kind="crank"/>Crank C B</li><li><Swatch kind="lever"/>Slotted lever through O, B and P</li><li><Swatch kind="rod"/>Rod P R and the ram</li>
  </ul>
 </figure>;
}

/** The two turn-back positions: the lever touching the crank-pin circle on each side, the two arcs of the crank and the stroke. */
export function EndsFigure(){
 const [ref,size]=useLabel();
 const t=run.timing;
 if(!('ratio' in t)||run.thetaMax===null||run.thetaMin===null)return null;
 const ends=[run.thetaMax,run.thetaMin].map(theta=>{const p=cslPose(run,theta),B=mm(p.B),P=mm(p.P),Rp=mm(p.R),reach=L+22;
  // Small square in the corner at B, between the directions to C and to O.
  const u={x:(C.x-B.x)/R,y:(C.y-B.y)/R},rho=Math.hypot(B.x,B.y),v={x:-B.x/rho,y:-B.y/rho},q=13;
  const corner=`M${X(B.x+u.x*q)} ${Y(B.y+u.y*q)}L${X(B.x+(u.x+v.x)*q)} ${Y(B.y+(u.y+v.y)*q)}L${X(B.x+v.x*q)} ${Y(B.y+v.y*q)}`;
  // The label B sits outside the circle, on the line from C through the pin.
  const name={x:B.x-u.x*(12+size*0.6),y:B.y-u.y*(12+size*0.6)};
  return {B,P,Rp,corner,name,tip:{x:reach*Math.cos(p.slotAngle),y:reach*Math.sin(p.slotAngle)}};});
 const right=ends[0]!,left=ends[1]!,alpha=run.alpha,a=46;
 const top=onCircle(Math.PI/2),bottom=onCircle(-Math.PI/2),dimY=L+HALF/2+34;
 const cut=n(t.cutAngle*TO_DEG,1),back=n(t.returnAngle*TO_DEG,1);
 return <figure className="shaper-figure" data-testid="shaper-ends-figure">
  <Frame svgRef={ref} label={`The two turn-back positions of the shaper drive. The lever touches the circle of the crank pin on the right and on the left. The crank pin B is shown at both positions. At each one the crank is at right angles to the lever. The lever makes the angle alpha with the line O C. The crank pin moves along the long arc, ${cut} degrees, during the cut and along the short arc nearest to O, ${back} degrees, during the return. The ram is shown at both ends of its stroke S.`}>
   <Rail/>
   <path d={seg(O,C)} stroke="var(--ground)" strokeWidth="1.5" strokeDasharray="5 5"/>
   {ends.map((e,i)=><g key={i}>
    <path d={seg(O,e.tip)} stroke="var(--coupler)" strokeWidth="7" strokeLinecap="round"/>
    <path d={seg(e.P,e.Rp)} stroke="var(--output)" strokeWidth="4" strokeLinecap="round" opacity="0.85"/>
    <rect x={X(e.Rp.x)-HALF} y={Y(e.Rp.y)-HALF/2} width={2*HALF} height={HALF} rx="4" fill="var(--surface)" stroke="var(--output)" strokeWidth="3"/>
    <circle cx={X(e.P.x)} cy={Y(e.P.y)} r="5" fill="var(--surface)" stroke="var(--output)" strokeWidth="3"/>
    <path d={seg(C,e.B)} stroke="var(--moving)" strokeWidth="5" strokeLinecap="round"/>
    <path d={e.corner} fill="none" stroke="var(--text)" strokeWidth="1.5"/>
    <circle cx={X(e.B.x)} cy={Y(e.B.y)} r="6" fill="var(--moving)"/>
    <text fontSize={size} x={X(e.name.x)} y={Y(e.name.y)+size*0.35} textAnchor="middle" data-pin="B">B</text>
   </g>)}
   {/* long arc: the cut; short arc: the return; the arrow heads show the counter-clockwise turn */}
   <path data-arc="cut" d={arc(run.thetaMax,run.thetaMin)} fill="none" stroke="var(--marker)" strokeWidth="5"/>
   <path data-arc="return" d={arc(run.thetaMin,run.thetaMax)} fill="none" stroke="var(--marker)" strokeWidth="5" strokeDasharray="2 9" strokeLinecap="round"/>
   <path d={`M${X(top.x)-11} ${Y(top.y)}l15 -9v18Z`} fill="var(--marker)"/>
   <path d={`M${X(bottom.x)+11} ${Y(bottom.y)}l-15 -9v18Z`} fill="var(--marker)"/>
   {/* alpha at O, between the line OC and the lever on the right */}
   <path d={`M${X(0)} ${Y(a)}A${a} ${a} 0 0 1 ${X(a*Math.sin(alpha))} ${Y(a*Math.cos(alpha))}`} fill="none" stroke="var(--text)" strokeWidth="1.5"/>
   <text fontSize={size} x={X((a+size*0.75)*Math.sin(alpha/2))} y={Y((a+size*0.75)*Math.cos(alpha/2))+size*0.35} textAnchor="middle">α</text>
   {/* stroke S between the two positions of the ram pin */}
   <path d={seg({x:left.Rp.x,y:dimY},{x:right.Rp.x,y:dimY})+seg({x:left.Rp.x,y:dimY-8},{x:left.Rp.x,y:dimY+8})+seg({x:right.Rp.x,y:dimY-8},{x:right.Rp.x,y:dimY+8})} stroke="var(--text)" strokeWidth="1.5"/>
   <text fontSize={size} x={X((left.Rp.x+right.Rp.x)/2)} y={Y(dimY)-8} textAnchor="middle">S</text>
   <Ground at={O} name="O" size={size} dx={20} dy={size*0.8}/>
   <Ground at={C} name="C" size={size} dx={-size*0.35} dy={-12}/>
  </Frame>
  <ul className="shaper-figure-key" aria-label="Key">
   <li><Swatch kind="cut"/>Long arc: the cut, {cut}°</li><li><Swatch kind="back"/>Short arc: the return, {back}°</li><li><Swatch kind="crank"/>The crank at the two turn-back positions</li>
  </ul>
 </figure>;
}
