// M03 lattice domain predicates. No continuous-profile admission is provided.
// All length arguments below are exact integer millimetres, not rounded SI inputs.
export const TAU = 2 * Math.PI;
const DELTA = 1e-10;
const bits = new DataView(new ArrayBuffer(8));
function encoded(x: number): bigint {
  bits.setFloat64(0, x); return bits.getBigUint64(0);
}
function decoded(x: bigint): number {
  bits.setBigUint64(0, x); return bits.getFloat64(0);
}
// Positive binary64, scaled exactly by 2^1074, including subnormals.
function dyadic(x: number): bigint {
  const raw = encoded(x), exponent = Number((raw >> 52n) & 2047n);
  const fraction = raw & ((1n << 52n) - 1n);
  return exponent === 0 ? fraction : ((1n << 52n) | fraction) << BigInt(exponent - 1);
}
const T = dyadic(TAU), GUARD = dyadic(DELTA);
export function nearEvent(theta: number, event: number): boolean {
  const difference = dyadic(theta) - dyadic(event);
  const d = difference < 0n ? -difference : difference;
  return d <= GUARD || T - d <= GUARD;
}
function firstAtLeast(target: bigint): bigint {
  let lo = 0n, hi = encoded(TAU);
  while (lo < hi) {
    const mid = (lo + hi) >> 1n;
    if (dyadic(decoded(mid)) < target) lo = mid + 1n; else hi = mid;
  }
  return lo;
}
const SCALE = 1n << 192n;
const ceilDiv = (a: bigint, b: bigint) => (a + b - 1n) / b;
// Outward fixed-point enclosure of cos of a nonnegative represented radian.
// Each term is enclosed by integer floor/ceil; the alternating tail after
// 48 terms is bounded by the next term (ratios < 1 for k >= 3 on [0,2pi]).
// This does not rely on an assumed JavaScript libm error bound.
function cosineBounds(theta: number): [bigint, bigint] {
  const numerator = dyadic(theta), denominator = 1n << 1074n;
  const x2lo = numerator * numerator * SCALE / (denominator * denominator);
  const x2hi = ceilDiv(numerator * numerator * SCALE, denominator * denominator);
  let low = SCALE, high = SCALE, termLo = SCALE, termHi = SCALE;
  for (let k = 1; k <= 49; k++) {
    const denom = SCALE * BigInt((2*k-1)*(2*k));
    termLo = termLo * x2lo / denom;
    termHi = ceilDiv(termHi * x2hi, denom);
    if (k === 49) { low -= termHi; break; }
    if (k % 2) { low -= termHi; high -= termLo; }
    else { low += termLo; high += termHi; }
  }
  return [low, high];
}
export type LengthRoles = {g:number;a:number;b:number;c:number};
export type EventKind = 'inner-tangent' | 'outer-tangent' | 'coincident';
export type FourBarEvent = {thetaRad:number;kind:EventKind;feasibleBefore:boolean;feasibleAfter:boolean};
export type RegularInterval = {startRad:number;endRad:number;startIncluded:boolean;endIncluded:boolean};
export type RotationFlags = {fullAngularCoverage:boolean;geometricFullRotation:boolean;uninterruptedRotation:boolean};
export type FourBarDomain = RotationFlags & {
  alphaRad:number;betaRad:number;candidateIntervals:[number,number][];
  regularIntervals:RegularInterval[];queryValidIntervals:RegularInterval[];
  events:FourBarEvent[];seamAdjacent:boolean;seamRegular:boolean;
};
export function distances({g,a,b,c}:LengthRoles) {
  return {min:Math.abs(g-a),max:g+a,lo:Math.abs(b-c),hi:b+c};
}
export function eventAngle(t:number,min:number,max:number):number {
  if(t===min)return 0;
  if(t===max)return Math.PI;
  return 2*Math.atan2(Math.sqrt(t*t-min*min),Math.sqrt(max*max-t*t));
}
function squaredDistanceBounds({g,a}:LengthRoles,theta:number):[bigint,bigint] {
  if(theta===0||theta===TAU||theta===Math.PI){
    const d=theta===Math.PI?g+a:g-a, v=BigInt(d*d)*SCALE;return [v,v];
  }
  const [cl,ch]=cosineBounds(theta), center=BigInt(g*g+a*a)*SCALE, factor=BigInt(2*g*a);
  return [center-factor*ch,center-factor*cl];
}
// Exact physical side of non-event represented coordinates; endpoint sentinels
// have their mathematical meanings. Unresolved comparisons fail closed.
export function physicalSide(r:LengthRoles,theta:number):'inside'|'outside'|'unresolved' {
  const {min,max,lo,hi}=distances(r);
  if(lo<=min&&hi>=max)return 'inside';
  const [l,h]=squaredDistanceBounds(r,theta), lower=BigInt(lo*lo)*SCALE, upper=BigInt(hi*hi)*SCALE;
  if(h<lower||l>upper)return 'outside';
  if((lo<=min||l>=lower)&&(hi>=max||h<=upper))return 'inside';
  return 'unresolved';
}
// The numerical distance guard uses the same reduced angle as the kernel.
// With unequal integer radii or centres, feasible d is at least 1 mm.
export function distanceAllowed(r:LengthRoles,theta:number):boolean|null {
  if(r.g!==r.a||r.b!==r.c)return true;
  const reduced=Math.min(theta,TAU-theta);
  const [l,h]=squaredDistanceBounds(r,reduced);
  const threshold=dyadic(1e-12)*1000n;
  const target=threshold*threshold*SCALE, denom=1n<<2148n;
  if(l*denom>target)return true;
  if(h*denom<=target)return false;
  return null;
}
function distanceBoundary(r:LengthRoles,reflected:boolean):bigint {
  // Find the first admitted coordinate on [0,pi], or the last on [pi,T].
  let lo=reflected?encoded(Math.PI):0n,hi=reflected?encoded(TAU):encoded(Math.PI);
  while(lo<hi){
    const mid=reflected?(lo+hi+1n)>>1n:(lo+hi)>>1n;
    const ok=distanceAllowed(r,decoded(mid));
    if(ok===null)throw Error('Unresolved distance guard');
    if(reflected){if(ok)lo=mid;else hi=mid-1n;}
    else{if(ok)hi=mid;else lo=mid+1n;}
  }
  if(distanceAllowed(r,decoded(lo))!==true)throw Error('Missing regular distance boundary');
  const neighbor=reflected?lo+1n:lo-1n;
  if(distanceAllowed(r,decoded(neighbor))!==false)throw Error('Unverified distance boundary neighbor');
  return lo;
}
function interval(a:number,b:number):RegularInterval {
  return {startRad:a,endRad:b,startIncluded:true,endIncluded:true};
}
export function contains(i:RegularInterval,t:number):boolean {
  return (t>i.startRad||(i.startIncluded&&t===i.startRad))&&(t<i.endRad||(i.endIncluded&&t===i.endRad));
}
export function buildDomain(r:LengthRoles):FourBarDomain {
  const {min,max,lo,hi}=distances(r);
  const alpha=lo<=min?0:eventAngle(lo,min,max), beta=hi>=max?Math.PI:eventAngle(hi,min,max);
  if(!(alpha<beta))throw Error('Unresolved geometric domain');
  const candidateIntervals:[number,number][]=beta===Math.PI?[[alpha,TAU-alpha]]:[[alpha,beta],[TAU-beta,TAU-alpha]];
  const events:FourBarEvent[]=[];
  for(const [t,kind] of [[lo,lo===0?'coincident':'inner-tangent'],[hi,'outer-tangent']] as const){
    if(t<min||t>max)continue;
    const thetaRad=eventAngle(t,min,max),extreme=t===min||t===max;
    const inner=kind!=='outer-tangent';
    events.push({thetaRad,kind,feasibleBefore:extreme||!inner,feasibleAfter:extreme||inner});
    if(!extreme)events.push({thetaRad:TAU-thetaRad,kind,feasibleBefore:inner,feasibleAfter:!inner});
  }
  events.sort((x,y)=>x.thetaRad-y.thetaRad);
  if(new Set(events.map(e=>e.thetaRad)).size!==events.length)throw Error('Overlapping event coordinates');
  // Represent each closed exclusion by its first/last excluded binary64 values.
  // Keep separate components even if two admitted endpoints are adjacent floats.
  let ranges=candidateIntervals.map(([a,b])=>[encoded(a),encoded(b)] as [bigint,bigint]);
  for(const e of events)for(const shift of [-T,0n,T]){
    const center=dyadic(e.thetaRad)+shift, low=center-GUARD, high=center+GUARD;
    if(high<0n||low>T)continue;
    const first=firstAtLeast(low<0n?0n:low), next=firstAtLeast(high>T?T:high);
    const last=dyadic(decoded(next))>high?next-1n:next;
    if(first>last)continue;
    if(!nearEvent(decoded(first),e.thetaRad)||!nearEvent(decoded(last),e.thetaRad))throw Error('Unverified event guard');
    ranges=ranges.flatMap(([a,b])=>{
      if(last<a||first>b)return [[a,b]];
      const parts:[bigint,bigint][]=[];
      if(a<first)parts.push([a,first-1n]);if(last<b)parts.push([last+1n,b]);return parts;
    });
  }
  if(r.g===r.a&&r.b===r.c){
    const first=distanceBoundary(r,false),last=distanceBoundary(r,true);
    ranges=ranges.map(([a,b])=>[a<first?first:a,b>last?last:b] as [bigint,bigint]).filter(([a,b])=>a<=b);
  }
  const regularIntervals=ranges.map(([a,b])=>interval(decoded(a),decoded(b)));
  if(!regularIntervals.length)throw Error('No resolved regular component');
  for(const i of regularIntervals)for(const t of [i.startRad,i.endRad]){
    if(physicalSide(r,t)!=='inside'||events.some(e=>nearEvent(t,e.thetaRad))||distanceAllowed(r,t)!==true)
      throw Error('Unverified regular endpoint');
  }
  const tangents=events.filter(e=>e.kind!=='coincident').flatMap(e=>e.thetaRad===0?[interval(0,0),interval(TAU,TAU)]:[interval(e.thetaRad,e.thetaRad)]);
  const queryValidIntervals=[...regularIntervals,...tangents].sort((x,y)=>x.startRad-y.startRad);
  const fullAngularCoverage=lo<=min&&hi>=max,geometricFullRotation=lo<min&&hi>max;
  const seamRegular=regularIntervals.some(i=>contains(i,0))&&regularIntervals.some(i=>contains(i,TAU));
  return {alphaRad:alpha,betaRad:beta,candidateIntervals,regularIntervals,queryValidIntervals,events,
    seamAdjacent:alpha===0,seamRegular,fullAngularCoverage,geometricFullRotation,uninterruptedRotation:geometricFullRotation};
}
