import type {Failure,Outcome,Diagnostic} from '../../src/shared/scientific-run';
export type Point=readonly [number,number];
type BigPoint=readonly [bigint,bigint];
export type Dyad2=Readonly<{pointsSI:readonly [Point,Point];offsetSI:number}>;
export type Dyad3=Readonly<{pointsSI:readonly [Point,Point,Point]}>;
export type DyadParameters=Dyad2|Dyad3;
export type DyadResult={
  pointsSI:readonly Point[];rank:0|1|2;augmentedRank:0|1|2;distinctCount:number;
  conditionQ?:number;chordRatio?:number;centerSI:Point;radiusSI:number;
  distanceResidualM:number;linearResidualM:number;offsetResidualM?:number;residualM:number;diagnostics:Diagnostic[];
};
// M08 SSOT 2.3–2.4: static inverse geometry only. SI metres; +x right, +y up.
// Exact predicates use the represented binary64 coordinates, never display rounding.
const bits = new DataView(new ArrayBuffer(8));
function dyadic(x: number ): bigint  {
  bits.setFloat64(0,x,false);
  const w=bits.getBigUint64(0,false), exponent=Number((w>>52n)&2047n);
  const fraction=w&((1n<<52n)-1n);
  const magnitude=exponent===0?fraction:((1n<<52n)+fraction)<<BigInt(exponent-1);
  return w>>63n?-magnitude:magnitude; // units of 2^-1074
}
const ONE=dyadic(1), SHORT=dyadic(.001), BOUND=dyadic(4), GUARD=dyadic(.001);
const sub=(a: Point ,b: Point ): Point =>[a[0]-b[0],a[1]-b[1]];
const norm=(p: Point )=>Math.hypot(p[0],p[1]);
const dot=(a: Point ,b: Point )=>a[0]*b[0]+a[1]*b[1];
const cross=(a: Point ,b: Point )=>a[0]*b[1]-a[1]*b[0];
const midpoint=(a: Point ,b: Point ): Point =>[a[0]/2+b[0]/2,a[1]/2+b[1]/2];
const exactPoint=(a: Point ): BigPoint =>[dyadic(a[0]),dyadic(a[1])];
const minus=(a: BigPoint ,b: BigPoint ): BigPoint =>[a[0]-b[0],a[1]-b[1]];
const square=(a: BigPoint )=>a[0]*a[0]+a[1]*a[1];
const determinant=(a: BigPoint ,b: BigPoint )=>a[0]*b[1]-a[1]*b[0];
const sq=(a: bigint )=>a*a;
// Sign-aware comparison of x > y*sqrt(s), s>0; squaring alone would reverse negative comparisons.
function aboveRadical(x: bigint ,y: bigint ,s: bigint ) {
  if(x>=0n&&y<0n)return true;
  if(x<0n&&y>=0n)return false;
  return x>=0n?sq(x)>sq(y)*s:sq(x)<sq(y)*s;
}
function fail(status: Failure ,code: string ,message: string ,data: Partial<DyadResult> ={}): Outcome<DyadResult>  {
  return {status,data,diagnostics:[{code,message,fields:['pointsSI']}]};
}
const rankFailure=(data: Partial<DyadResult> )=>fail('underdetermined','M08_RANK','These positions do not determine one fixed pivot. Supply another distinct position.',data);
const conditionFailure=(data: Partial<DyadResult> )=>fail('singular','M08_CONDITION','The positions are too close or nearly aligned for a reliable pivot. Spread them farther apart.',data);
const boundsFailure=(data: Partial<DyadResult> )=>fail('unsupported','M08_BOUNDS','This candidate is outside the model’s supported size range.',data);
const residualFailure=(data: Partial<DyadResult> )=>fail('nonconverged','M08_RESIDUAL','The calculated pivot did not pass its distance check. Change the positions.',data);
export function solveDyad(p: DyadParameters ): Outcome<DyadResult>  {
  const points=p.pointsSI, a=points[0],b=points[1];
  const q=points.map(exactPoint),qa=q[0]!,qb=q[1]!;
  const distinctCount=new Set(q.map(v=>v.join(','))).size;
  const rank: 0|1|2 =distinctCount===1?0:distinctCount===2?1:2;
  const info: Partial<DyadResult> ={pointsSI:points,distinctCount,rank,augmentedRank:rank};
  if(distinctCount<points.length)return rankFailure(info);
  const u=sub(b,a),U=minus(qb,qa),u2=square(U),l=norm(u);
  let center: Point ,radius: number ,linearResidualM: number ,offsetResidualM: number|undefined ;
  let scale: number ;
  if('offsetSI' in p){
    if(u2<sq(SHORT))return conditionFailure(info);
    const t=p.offsetSI,T=dyadic(t),fourR2=u2+4n*sq(T);
    if(fourR2<4n*sq(SHORT)||fourR2>4n*sq(BOUND))return boundsFailure(info);
    // 2*C = qa+qb + 2*T*J(U)/sqrt(u2). Compare each exact component to ±4 m.
    const sums: BigPoint =[qa[0]+qb[0],qa[1]+qb[1]];
    const j: BigPoint =[-U[1],U[0]];
    for(const k of [0,1] as const ){
      for(const side of [-1n,1n]){
        if(aboveRadical(side*2n*T*j[k],2n*BOUND-side*sums[k],u2))return boundsFailure(info);
      }
    }
    const m=midpoint(a,b),n: Point =[-u[1]/l,u[0]/l];
    center=[m[0]+t*n[0],m[1]+t*n[1]];
    radius=Math.hypot(l/2,t);
    const z=sub(center,m);
    linearResidualM=Math.abs(dot(u,z))/l;
    offsetResidualM=Math.abs(dot(z,n)-t);
    scale=Math.max(l,radius,Math.abs(t));
  }else{
    const c=points[2]!,V=minus(q[2]!,qa),v2=square(V),w2=square(minus(q[2]!,qb));
    const det=determinant(U,V),v=sub(c,a),w=sub(c,b),lv=norm(v),lw=norm(w);
    const lengths=[l,lv,lw],L=Math.max(...lengths);
    const lo=[u2,v2,w2].reduce((x,y)=>x<y?x:y);
    const hi=[u2,v2,w2].reduce((x,y)=>x>y?x:y);
    if(det===0n)return fail('infeasible','M08_COLLINEAR','Three distinct points on one straight line cannot lie on a finite circle.',{...info,rank:1,augmentedRank:2,conditionQ:0,chordRatio:Math.min(...lengths)/L});
    const us: Point =[u[0]/L,u[1]/L],vs: Point =[v[0]/L,v[1]/L];
    const d=cross(us,vs),conditionQ=Math.abs(d)/(norm(us)*norm(vs));
    const chordRatio=Math.min(...lengths)/L;
    // Short, distinct canonical chords can underflow after scaling. Never emit NaN diagnostics.
    if(Number.isFinite(conditionQ))Object.assign(info,{conditionQ});
    if(Number.isFinite(chordRatio))Object.assign(info,{chordRatio});
    if(lo<sq(SHORT)||sq(det)*sq(ONE)<sq(GUARD)*u2*v2||lo*sq(ONE)<sq(GUARD)*hi)return conditionFailure(info);
    // The exact centre is rational. Compare its coordinates and squared radius without rounding.
    const den=2n*det,nx=u2*V[1]-v2*U[1],ny=U[0]*v2-V[0]*u2;
    const cx=qa[0]*den+nx,cy=qa[1]*den+ny,r2=sq(nx)+sq(ny),den2=sq(den);
    if(sq(cx)>sq(BOUND)*den2||sq(cy)>sq(BOUND)*den2||r2<sq(SHORT)*den2||r2>sq(BOUND)*den2)return boundsFailure(info);
    const uu=dot(us,us),vv=dot(vs,vs);
    if(!Number.isFinite(d)||d===0)return residualFailure(info);
    const z: Point =[L*(uu*vs[1]-vv*us[1])/(2*d),L*(us[0]*vv-vs[0]*uu)/(2*d)];
    center=[a[0]+z[0],a[1]+z[1]];
    radius=norm(z);
    const actual=sub(center,a);
    linearResidualM=Math.max(Math.abs(dot(u,actual)-dot(u,u)/2)/l,Math.abs(dot(v,actual)-dot(v,v)/2)/lv);
    scale=Math.max(L,radius);
  }
  const distanceResidualM=Math.max(...points.map(x=>Math.abs(norm(sub(x,center))-radius)));
  const residualM=Math.max(distanceResidualM,linearResidualM,offsetResidualM??0);
  if(![...center,radius,linearResidualM,distanceResidualM,residualM,scale].every(Number.isFinite)||residualM>1e-10+1e-9*scale)return residualFailure(info);
  const data: DyadResult ={...info,pointsSI:points,rank,augmentedRank:rank,distinctCount,centerSI:center,radiusSI:radius,distanceResidualM,linearResidualM,residualM,diagnostics:[],...(offsetResidualM===undefined?{}:{offsetResidualM})};
  return {status:'valid',data,diagnostics:[]};
}
