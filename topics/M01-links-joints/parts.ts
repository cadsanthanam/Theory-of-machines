// "Name the parts" (chapter SSOT M01, working decision C1-31): the eight marks on the drawing of the engine, their names, and the feedback for each choice.
// Pure data and sentences, no React. The pose comes from this station's engine (station.ts), so the marks stand on the parts of the same drawing; the joint types
// come from the M01 joint model. Nothing is stored and nothing is scored (chapter SSOT X6, X7).

import type {Joint} from './model';
import {CONDITION,START_DEG,infoOf,poseMm} from './station';

export type PartId='frame'|'crank'|'rod'|'piston'|'bearing'|'crankpin'|'pistonpin'|'cylinder';
export type Pt=readonly [number,number];
export interface Part{
 readonly id:PartId;readonly kind:'link'|'joint';readonly name:string;
 /** What the mark points at, in words, without its name: the same help for a learner who cannot see the drawing. */
 readonly clue:string;
 /** What the part of this name is; used when the name is right and when it is chosen for another mark. */
 readonly is:string;
 /** For a joint: the two links it connects and its type in the joint model. */
 readonly joins?:readonly [PartId,PartId];readonly pair?:Joint;
 /** The point the mark's line ends on, and the centre of the numbered mark, both in the drawing's units (millimetres, y down). */
 readonly at:Pt;readonly chip:Pt;
}
export const NAME_DEG=START_DEG;
const pose=poseMm(NAME_DEG);
const down=(p:Pt):Pt=>[p[0],-p[1]];
const along=(p:Pt,q:Pt,t:number):Pt=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
const O:Pt=[0,0],A=down(pose.a),B=down(pose.b);
export const PARTS:readonly Part[]=[
 {id:'frame',kind:'link',name:'Frame',clue:'The part that stands still. It carries the fixed pivot and the straight guide.',is:'The frame is the fixed link. It holds the main bearing and the cylinder.',at:[B[0]+38,0],chip:[207,-26]},
 {id:'crank',kind:'link',name:'Crank',clue:'The short bar. One of its ends turns about the fixed pivot.',is:'The crank is the short link that turns right round.',at:along(O,A,.5),chip:[36,24]},
 {id:'rod',kind:'link',name:'Connecting rod',clue:'The long bar. Both of its ends move.',is:'The connecting rod is the long link between the crank and the piston.',at:along(A,B,.35),chip:[62,-52]},
 {id:'piston',kind:'link',name:'Piston',clue:'The block that moves to and fro along the guide.',is:'The piston is the link that slides to and fro in the cylinder.',at:[B[0]+9,-8],chip:[168,-44]},
 {id:'bearing',kind:'joint',name:'Main bearing',clue:'The place where the short bar meets the fixed part.',is:'The main bearing is the joint between the frame and the crank.',joins:['frame','crank'],pair:'R',at:O,chip:[-40,10]},
 {id:'crankpin',kind:'joint',name:infoOf('crankpin').name,clue:'The place where the short bar meets the long bar.',is:'The crank pin is the joint between the crank and the connecting rod.',joins:['crank','rod'],pair:infoOf('crankpin').pair,at:A,chip:[20,-53]},
 {id:'pistonpin',kind:'joint',name:infoOf('pistonpin').name,clue:'The place where the long bar meets the sliding block.',is:'The piston pin is the joint between the connecting rod and the piston.',joins:['rod','piston'],pair:infoOf('pistonpin').pair,at:B,chip:[138,40]},
 {id:'cylinder',kind:'joint',name:infoOf('cylinder').name,clue:'The place where the sliding block touches the guide.',is:'The piston in its cylinder is the joint between the piston and the frame.',joins:['piston','frame'],pair:infoOf('cylinder').pair,at:[B[0]+16,4],chip:[203,32]}
];
export const markOf=(id:PartId):number=>PARTS.findIndex(p=>p.id===id)+1;
export const partOf=(id:PartId):Part=>PARTS.find(p=>p.id===id)!;
const motion=(pair:Joint)=>pair==='P'?'sliding':'turning';
/** The sentence after a choice: what the mark is, or which slip the chosen name shows. */
export function nameFeedback(mark:PartId,pick:PartId):string{
 const m=partOf(mark),p=partOf(pick);
 if(mark===pick)return 'Correct. '+m.is+(m.pair?` It is a ${motion(m.pair)} pair${mark==='cylinder'?' in the assembled engine':''}.`:'');
 return 'Not quite. '+p.is+(m.kind==='link'&&p.kind==='joint'?` A joint is a place where two links meet, but mark ${markOf(mark)} is on a link.`
  :m.kind==='joint'&&p.kind==='link'?` A link is a body, but mark ${markOf(mark)} is on a joint, where two links meet.`
  :` Mark ${markOf(mark)} is on a different ${m.kind}.`);
}
export type Named=Readonly<Partial<Record<PartId,PartId>>>;
export const isNamed=(named:Named,id:PartId)=>named[id]===id;
export const namedCount=(named:Named)=>PARTS.filter(p=>isNamed(named,p.id)).length;
/** Shown when all eight marks are named. The counts come from the list above. */
export function namedAll(named:Named):string{
 if(namedCount(named)<PARTS.length)return '';
 const links=PARTS.filter(p=>p.kind==='link').length,js=PARTS.filter(p=>p.kind==='joint'),turning=js.filter(p=>p.pair==='R').length;
 return `You named ${links} links and ${js.length} joints: ${turning} turning pairs and ${js.length-turning} sliding pair. The frame counts as a link although it stands still. The links form a loop, so this is a closed kinematic chain. ${CONDITION}`;
}
/** The frame the shared drawing uses (src/shared/plant/engine/EngineSchematic.tsx); a test compares this with the drawing itself. */
export const FRAME={x:-66,y:-66,w:288,h:158} as const;
/** The mark whose number or point is nearest to a tap, within `reach`; all in the drawing's units. */
export function nearestMark(x:number,y:number,reach:number):PartId|null{
 let best:PartId|null=null,d=reach;
 for(const p of PARTS)for(const q of [p.chip,p.at]){const r=Math.hypot(x-q[0],y-q[1]);if(r<=d){d=r;best=p.id;}}
 return best;
}
