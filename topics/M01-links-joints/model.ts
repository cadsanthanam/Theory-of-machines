// Ideal relative rigid-body pose. All physical coordinates are SI.
// R, P, H, C, S and E are the six lower pairs. F is a bolted or welded joint: it leaves no freedom, so its two parts are one link and it is not a pair.
export type Joint='R'|'P'|'H'|'C'|'S'|'E'|'F';
export type Coordinate='gRad'|'sM'|'aRad'|'bRad'|'xM'|'yM';
export type Vec=[number,number,number];
export type Mat=[Vec,Vec,Vec];
export const joints:Readonly<Record<Joint,{name:string;coords:readonly Coordinate[];description:string}>>={
 R:{name:'Revolute',coords:['gRad'],description:'Turn about a fixed axis; no axial travel.'},
 P:{name:'Prismatic',coords:['sM'],description:'Slide along a guide; orientation stays fixed.'},
 H:{name:'Helical',coords:['gRad'],description:'Turn and advance together at a fixed lead.'},
 C:{name:'Cylindrical',coords:['gRad','sM'],description:'Turn and slide independently along the same axis.'},
 S:{name:'Spherical',coords:['aRad','bRad','gRad'],description:'Three rotations about a fixed centre.'},
 E:{name:'Planar',coords:['xM','yM','gRad'],description:'Two in-plane translations and one normal rotation.'},
 F:{name:'Fixed',coords:[],description:'No relative motion: the two parts move together as one link.'}
};
export const lead=.012;
/** The six lower pairs. The fixed joint is left out because it allows no motion; `connectionKeys` has all seven. */
export const jointKeys:readonly Joint[]=['R','P','H','C','S','E'];
export const connectionKeys:readonly Joint[]=[...jointKeys,'F'];
/** `drive` is null, and `q` is zero, only for a joint without coordinates (the fixed joint). */
export interface JointCase {joint:Joint;drive:Coordinate|null;fixedSI:Partial<Record<Coordinate,number>>;q:number}
export interface Pose {pM:Vec;R:Mat;anchorsM:Vec[];f:number;c:number;effective:Partial<Record<Coordinate,number>>}
export function bound(j:Joint,k:Coordinate|null){if(k===null&&joints[j]?.coords.length===0)return 0;if(k===null||!joints[j]?.coords.includes(k))throw Error('That motion is not available for this joint.');return k==='sM'?.04:k==='xM'||k==='yM'?.03:j==='H'?2*Math.PI:j==='S'?Math.PI/4:Math.PI;}
export const angular=(k:Coordinate|null)=>k!==null&&k.endsWith('Rad');
export const display=(k:Coordinate,v:number)=>angular(k)?v*180/Math.PI:v*1000;
export const toSI=(k:Coordinate,v:number)=>angular(k)?v*Math.PI/180:v/1000;
export const coordLabel:Record<Coordinate,string>={gRad:'Rotation about z',aRad:'Rotation about x',bRad:'Rotation about y',sM:'Axial travel',xM:'Travel along x',yM:'Travel along y'};
const exact=(o:unknown,keys:readonly string[]):boolean=>o!==null&&typeof o==='object'&&Object.getPrototypeOf(o)===Object.prototype&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
export function home(j:Joint='R'):JointCase {if(!Object.hasOwn(joints,j))throw Error('Choose a joint.');const [drive,...rest]=joints[j].coords;return {joint:j,drive:drive??null,fixedSI:Object.fromEntries(rest.map(k=>[k,0])),q:0};}
export function validate(s:JointCase){if(!exact(s,['joint','drive','fixedSI','q'])||!Object.hasOwn(joints,s.joint))throw Error('Invalid joint settings.');const {joint:j,drive:d,fixedSI:f,q}=s;const keys=joints[j].coords;
 if(d===null){if(keys.length!==0||!exact(f,[])||q!==0)throw Error('Invalid motion settings.');return {};}
 if(!keys.includes(d)||!exact(f,keys.filter(k=>k!==d)))throw Error('Invalid motion settings.');const result={...f,[d]:q};for(const k of keys){const v=result[k];if(typeof v!=='number'||!Number.isFinite(v)||Math.abs(v)>bound(j,k))throw Error('Enter a value within the indicated range.');}return result;}
export function switchDrive(s:JointCase,d:Coordinate):JointCase {const c=validate(s);if(!Object.hasOwn(c,d))throw Error('Choose an available motion.');const q=c[d]!;delete c[d];return {joint:s.joint,drive:d,fixedSI:c,q};}
export function setCoordinate(s:JointCase,k:Coordinate,v:number):JointCase{const next=k===s.drive?{...s,q:v}:{...s,fixedSI:{...s.fixedSI,[k]:v}};validate(next);return next;}
export function makeCase(j:Joint,c:Partial<Record<Coordinate,number>>):JointCase{const h=home(j);return {...h,q:h.drive===null?0:c[h.drive]??0,fixedSI:Object.fromEntries(Object.keys(h.fixedSI).map(k=>[k,c[k as Coordinate]??0]))};}
const mul=(a:Mat,b:Mat):Mat=>a.map(r=>[0,1,2].map(i=>r.reduce((v,x,k)=>v+x*b[k]![i]!,0))) as Mat;
const rx=(t:number):Mat=>[[1,0,0],[0,Math.cos(t),-Math.sin(t)],[0,Math.sin(t),Math.cos(t)]];
const ry=(t:number):Mat=>[[Math.cos(t),0,Math.sin(t)],[0,1,0],[-Math.sin(t),0,Math.cos(t)]];
const rz=(t:number):Mat=>[[Math.cos(t),-Math.sin(t),0],[Math.sin(t),Math.cos(t),0],[0,0,1]];
export function pose(s:JointCase):Pose{const c=validate(s),j=s.joint,g=c.gRad??0;const pM:Vec=[c.xM??0,c.yM??0,j==='H'?lead*g/(2*Math.PI):c.sM??0];const R=j==='S'?mul(mul(rz(g),ry(c.bRad!)),rx(c.aRad!)):rz(g);const anchorsM=[0,1,2].map(k=>pM.map((x,i)=>x+.025*R[i]![k]!) as Vec);const f=joints[j].coords.length;return {pM,R,anchorsM,f,c:6-f,effective:c};}
export function transform(p:Pose,v:Vec):Vec{return p.pM.map((x,i)=>x+p.R[i]!.reduce((n,r,k)=>n+r*v[k]!,0)) as Vec;}
