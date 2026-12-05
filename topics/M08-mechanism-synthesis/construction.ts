import {canonicalJson,immutableJson} from '../../src/shared/scientific-run';
import type {DyadParameters,DyadRun,Point} from './model';
export type Line=Readonly<{point:Point;direction:Point}>;
export type Chord=Readonly<{ends:readonly [number,number];midpoint:Point|null;line:Line|null}>;
export type Construction=Readonly<{caseKey:string;chords:readonly Chord[];center:Readonly<{point:Point;parents:readonly number[]}>|null;circle:Readonly<{center:Point;radiusM:number;target:number}>|null}>;
export type ConstructionCheck={ok:boolean;message:string};
// Learner geometry, never a second scientific inverse solver. All positions in SI metres.
const length=(a: Point )=>Math.hypot(a[0],a[1]);
const delta=(a: Point ,b: Point ): Point =>[a[0]-b[0],a[1]-b[1]];
const dot=(a: Point ,b: Point )=>a[0]*b[0]+a[1]*b[1];
const cross=(a: Point ,b: Point )=>a[0]*b[1]-a[1]*b[0];
const midpoint=(a: Point ,b: Point ): Point =>[a[0]/2+b[0]/2,a[1]/2+b[1]/2];
const finitePoint=(a: unknown ): a is Point =>Array.isArray(a)&&a.length===2&&a.every(v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=4);
const unit=(a: Point ): Point =>{
  const l=length(a);
  if(!Number.isFinite(l)||l===0)throw Error('Choose a nonzero line direction.');
  return [a[0]/l,a[1]/l];
};
const exact=(a: unknown ,keys: readonly string[] ): a is Record<string,unknown> =>a!==null&&typeof a==='object'&&Object.getPrototypeOf(a)===Object.prototype&&Object.keys(a).length===keys.length&&keys.every(k=>Object.hasOwn(a,k));
const requirePoint=(a: unknown ): Point =>{if(!finitePoint(a))throw Error('Enter finite drawing coordinates within ±4000 mm.');return a;};
const copy=(s: Construction ): Construction =>immutableJson(s);
const index=(p: DyadParameters ,i: number ): Point =>{
  if(!Number.isInteger(i)||i<0||i>=p.pointsSI.length)throw Error('Select a required point.');
  return p.pointsSI[i]!;
};
const sameCase=(s: Construction ,p: DyadParameters )=>{if(s.caseKey!==canonicalJson(p))throw Error('Start a new construction for the current positions.');};
const selected=(s: Construction ,i: number ): Chord =>{
  const c=s.chords[i];if(!Number.isInteger(i)||!c)throw Error('Select a constructed chord.');return c;
};
const chordNormal=(p: DyadParameters ,c: Chord ): Point =>{
  const u=delta(index(p,c.ends[1]),index(p,c.ends[0]));return unit([-u[1],u[0]]);
};
export function beginConstruction(p: DyadParameters ): Construction {
  return copy({caseKey:canonicalJson(p),chords:[],center:null,circle:null});
}
export function addChord(s: Construction ,p: DyadParameters ,i: number ,j: number ): Construction {
  sameCase(s,p);const a=index(p,i),b=index(p,j);
  if(i===j||length(delta(a,b))===0)throw Error('Choose two distinct positions.');
  if(s.chords.length>=p.pointsSI.length-1)throw Error('The required number of chords is already drawn.');
  if('offsetSI' in p&&(i!==0||j!==1))throw Error('For a signed offset, draw X1 to X2.');
  if(s.chords.some(c=>(c.ends[0]===i&&c.ends[1]===j)||(c.ends[0]===j&&c.ends[1]===i)))throw Error('Choose a different chord.');
  return copy({...s,chords:[...s.chords,{ends:[i,j],midpoint:null,line:null}],center:null,circle:null});
}
function replaceChord(s: Construction ,i: number ,c: Chord ): Construction {
  return copy({...s,chords:s.chords.map((old,j)=>j===i?c:old),center:null,circle:null});
}
export function setMidpoint(s: Construction ,p: DyadParameters ,i: number ,at?: Point ): Construction {
  sameCase(s,p);const c=selected(s,i);
  return replaceChord(s,i,{...c,midpoint:at===undefined?midpoint(index(p,c.ends[0]),index(p,c.ends[1])):requirePoint(at),line:null});
}
export function setPerpendicular(s: Construction ,p: DyadParameters ,i: number ): Construction {
  sameCase(s,p);const c=selected(s,i);
  if(!c.midpoint)throw Error('Construct the chord midpoint first.');
  return replaceChord(s,i,{...c,line:{point:c.midpoint,direction:chordNormal(p,c)}});
}
export function setLineEquation(s: Construction ,p: DyadParameters ,i: number ,a: number ,b: number ,cM: number ): Construction {
  sameCase(s,p);const c=selected(s,i);if(!c.midpoint)throw Error('Construct the chord midpoint first.');
  if(![a,b,cM].every(Number.isFinite))throw Error('Enter finite line coefficients.');
  const n=unit([a,b]),constant=cM/Math.hypot(a,b);
  // Select the point on the typed line nearest to the learner's midpoint.
  const shift=constant-dot(n,c.midpoint),point=requirePoint([c.midpoint[0]+shift*n[0],c.midpoint[1]+shift*n[1]]);
  return replaceChord(s,i,{...c,line:{point,direction:[-n[1],n[0]]}});
}
export function selectOffsetCenter(s: Construction ,p: DyadParameters ,t: number ): Construction {
  sameCase(s,p);if(!('offsetSI' in p)||!Number.isFinite(t))throw Error('Choose a finite signed offset for two positions.');
  const c=selected(s,0);if(!c.midpoint||!c.line)throw Error('Construct the perpendicular bisector first.');
  const n=chordNormal(p,c),v=c.line.direction,sign=dot(v,n)>=0?1:-1;
  // Project the learner midpoint to the learner line before traversing it.
  const along=dot(delta(c.midpoint,c.line.point),v);
  const point=requirePoint([c.line.point[0]+(along+sign*t)*v[0],c.line.point[1]+(along+sign*t)*v[1]]);
  return copy({...s,center:{point,parents:[0]},circle:null});
}
export function intersectLines(s: Construction ,p: DyadParameters ): Construction {
  sameCase(s,p);if('offsetSI' in p||s.chords.length!==2)throw Error('Construct two independent chord bisectors first.');
  const l=s.chords[0]!.line,m=s.chords[1]!.line;
  if(!l||!m)throw Error('Construct both perpendicular bisectors first.');
  const d=cross(l.direction,m.direction);if(d===0)throw Error('The constructed lines are parallel.');
  const t=cross(delta(m.point,l.point),m.direction)/d;
  const point=requirePoint([l.point[0]+t*l.direction[0],l.point[1]+t*l.direction[1]]);
  return copy({...s,center:{point,parents:[0,1]},circle:null});
}
export function placeCenter(s: Construction ,p: DyadParameters ,point: Point ): Construction {
  sameCase(s,p);const n=p.pointsSI.length-1;
  if(s.chords.length!==n||s.chords.some(c=>!c.line))throw Error('Construct the required bisectors first.');
  if(n===2&&cross(s.chords[0]!.line!.direction,s.chords[1]!.line!.direction)===0)throw Error('The constructed lines are parallel.');
  return copy({...s,center:{point:requirePoint(point),parents:n===1?[0]:[0,1]},circle:null});
}
export function drawCircle(s: Construction ,p: DyadParameters ,target: number ,radiusM?: number ): Construction {
  sameCase(s,p);if(!s.center)throw Error('Locate the centre first.');
  const radius=radiusM===undefined?length(delta(s.center.point,index(p,target))):radiusM;
  index(p,target);
  if(!Number.isFinite(radius)||radius<=0||radius>4)throw Error('Enter a positive radius no larger than 4000 mm.');
  return copy({...s,circle:{center:s.center.point,radiusM:radius,target}});
}
export function validateConstruction(raw: unknown ,p: DyadParameters ): Construction {
  const s=immutableJson(raw);
  if(!exact(s,['caseKey','chords','center','circle'])||s.caseKey!==canonicalJson(p)||!Array.isArray(s.chords)||s.chords.length>p.pointsSI.length-1)throw Error('Invalid construction identity.');
  const keys=new Set<string>();
  for(const c of s.chords){
    if(!exact(c,['ends','midpoint','line'])||!Array.isArray(c.ends)||c.ends.length!==2||!c.ends.every(i=>typeof i==='number'&&Number.isInteger(i)&&i>=0&&i<p.pointsSI.length)||c.ends[0]===c.ends[1])throw Error('Invalid chord parents.');
    const i=c.ends[0] as number ,j=c.ends[1] as number ,key=[i,j].sort().join(',');
    if(keys.has(key)||length(delta(index(p,i),index(p,j)))===0||('offsetSI' in p&&(i!==0||j!==1)))throw Error('Invalid or duplicate chord.');
    keys.add(key);
    if(c.midpoint!==null&&!finitePoint(c.midpoint))throw Error('Invalid midpoint.');
    if(c.line!==null&&(!c.midpoint||!exact(c.line,['point','direction'])||!finitePoint(c.line.point)||!finitePoint(c.line.direction)||Math.abs(length(c.line.direction)-1)>1e-12))throw Error('Invalid perpendicular object.');
  }
  const n=p.pointsSI.length-1;
  if(s.center!==null&&(!exact(s.center,['point','parents'])||!finitePoint(s.center.point)||canonicalJson(s.center.parents)!==canonicalJson(n===1?[0]:[0,1])||s.chords.length!==n||s.chords.some(c=>!c.line)))throw Error('Invalid centre parents.');
  if(s.circle!==null&&(!s.center||!exact(s.circle,['center','radiusM','target'])||!finitePoint(s.circle.center)||typeof s.circle.radiusM!=='number'||!Number.isFinite(s.circle.radiusM)||s.circle.radiusM<=0||s.circle.radiusM>4||typeof s.circle.target!=='number'||!Number.isInteger(s.circle.target)||s.circle.target<0||s.circle.target>=p.pointsSI.length))throw Error('Invalid circle.');
  return s as unknown as Construction ;
}
const LINEAR=.0001,ANGLE=.2*Math.PI/180;
const lineDistance=(l: Line ,p: Point )=>Math.abs(cross(l.direction,delta(p,l.point)));
const incorrect=(message: string ): ConstructionCheck =>({ok:false,message});
export function checkConstruction(raw: unknown ,run: DyadRun ,guided=false): ConstructionCheck {
  if(run.result.status!=='valid')return incorrect('A reliable static pivot is required before checking a circle.');
  const p=run.input.parametersSI;
  let s: Construction ;
  try{s=validateConstruction(raw,p);}catch{return incorrect('Check the construction belongs to the current positions.');}
  if(s.chords.length!==p.pointsSI.length-1)return incorrect('Draw the required distinct chords.');
  if(guided&&s.chords.some((c,i)=>c.ends[0]!==0||c.ends[1]!==i+1))return incorrect('Use the requested chords from X1.');
  for(const [i,c] of s.chords.entries()){
    const a=index(p,c.ends[0]),b=index(p,c.ends[1]),m=midpoint(a,b),dir=unit(delta(b,a));
    if(!c.midpoint||length(delta(c.midpoint,m))>LINEAR)return incorrect('Check the midpoint of chord '+(i+1)+'.');
    if(!c.line)return incorrect('Draw the perpendicular to chord '+(i+1)+'.');
    if(Math.abs(dot(dir,c.line.direction))>Math.sin(ANGLE))return incorrect('Check the perpendicular direction for chord '+(i+1)+'.');
    if(lineDistance(c.line,c.midpoint)>LINEAR||lineDistance(c.line,m)>LINEAR)return incorrect('The perpendicular must pass through its midpoint.');
  }
  if(s.chords.length===2&&cross(s.chords[0]!.line!.direction,s.chords[1]!.line!.direction)===0)return incorrect('Use two independent bisectors.');
  if(!s.center)return incorrect('Locate the centre on the bisector or at the intersection.');
  if(s.chords.some(c=>lineDistance(c.line!,s.center!.point)>LINEAR))return incorrect('Check that the centre lies on each required bisector.');
  const expected=run.result.data,point=s.center.point;
  if('offsetSI' in p&&Math.abs(dot(delta(point,midpoint(p.pointsSI[0],p.pointsSI[1])),chordNormal(p,s.chords[0]!))-p.offsetSI)>LINEAR)return incorrect('Check the signed offset from the chord midpoint.');
  if(Math.abs(point[0]-expected.centerSI[0])>LINEAR||Math.abs(point[1]-expected.centerSI[1])>LINEAR)return incorrect('Check the centre coordinates.');
  if(!s.circle)return incorrect('Draw the circle about your constructed centre.');
  if(length(delta(s.circle.center,point))>LINEAR)return incorrect('Check the circle centre.');
  if(Math.abs(s.circle.radiusM-expected.radiusSI)>LINEAR)return incorrect('Check the circle radius.');
  if(p.pointsSI.some(x=>Math.abs(length(delta(x,s.circle!.center))-s.circle!.radiusM)>LINEAR))return incorrect('The circle must pass through every required position.');
  return {ok:true,message:'The construction satisfies the required geometric checks.'};
}
export function measuredDistances(s: Construction ,p: DyadParameters ): readonly number[] {
  sameCase(s,p);const circle=s.circle;if(!circle)return [];
  return p.pointsSI.map(x=>length(delta(x,circle.center)));
}

/** Free placement derives only from the selected midpoint and the learner's pointer. */
export function setLineThroughPoint(s:Construction,p:DyadParameters,i:number,at:Point):Construction{
  sameCase(s,p);const c=selected(s,i);
  if(!c.midpoint)throw Error('Construct the chord midpoint first.');
  return replaceChord(s,i,{...c,line:{point:c.midpoint,direction:unit(delta(requirePoint(at),c.midpoint))}});
}
export function drawCircleThroughLocation(s:Construction,p:DyadParameters,at:Point):Construction{
  if(!s.center)throw Error('Locate the centre first.');
  return drawCircle(s,p,0,length(delta(requirePoint(at),s.center.point)));
}
// Measurements are tied to the full learner construction, not to a solved overlay.
// The key changes if any parent is edited, even when the resulting radius is unchanged.
export type Measurements=Readonly<{constructionKey:string;distancesSI:readonly number[]}>;
export function measureConstruction(s:Construction,p:DyadParameters):Measurements{
  const checked=validateConstruction(s,p);
  if(!checked.circle)throw Error('Draw the circle before measuring.');
  return immutableJson({constructionKey:canonicalJson(checked),distancesSI:measuredDistances(checked,p)});
}
export function validateMeasurements(raw:unknown,s:Construction,p:DyadParameters):Measurements{
  const value=immutableJson(raw),expected=measureConstruction(s,p);
  if(!exact(value,['constructionKey','distancesSI'])||value.constructionKey!==expected.constructionKey||
    !Array.isArray(value.distancesSI)||value.distancesSI.length!==expected.distancesSI.length||
    !value.distancesSI.every((v,i)=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v-expected.distancesSI[i]!)<=1e-12+1e-8*Math.abs(expected.distancesSI[i]!)))
    throw Error('Measure the current circle and all required positions again.');
  return expected;
}
export function checkMeasuredConstruction(raw:unknown,measurements:unknown,run:DyadRun,guided=false):ConstructionCheck{
  const checked=checkConstruction(raw,run,guided);
  if(!checked.ok)return checked;
  try{validateMeasurements(measurements,validateConstruction(raw,run.input.parametersSI),run.input.parametersSI);}
  catch{return incorrect('Measure the current circle before checking the construction.');}
  return checked;
}
