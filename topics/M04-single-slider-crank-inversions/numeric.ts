// M04 candidate interval arithmetic. Exact dyadic inputs, outward BigInt endpoints.
// No claim of approved numerical method or runtime qualification.
export type Interval = Readonly<{lo:bigint;hi:bigint}>;
export class Uncertified extends Error {}
const min=(xs:bigint[])=>xs.reduce((a,b)=>a<b?a:b);
const max=(xs:bigint[])=>xs.reduce((a,b)=>a>b?a:b);
const abs=(a:bigint)=>a<0n?-a:a;
const floor=(a:bigint,b:bigint)=>{if(b<=0n)throw new Uncertified('Invalid divisor');const q=a/b;return a<0n&&a%b!==0n?q-1n:q;};
const ceil=(a:bigint,b:bigint)=>-floor(-a,b);
const bitLength=(a:bigint)=>abs(a).toString(2).length;
const buffer=new DataView(new ArrayBuffer(8));
function dyadic(x:number):[bigint,number]{
 if(!Number.isFinite(x))throw new Uncertified('Nonfinite input');
 buffer.setFloat64(0,x,false);const b=buffer.getBigUint64(0,false),e=Number((b>>52n)&2047n),f=b&((1n<<52n)-1n);
 return [(b>>63n? -1n:1n)*(e===0?f:(1n<<52n)+f),e===0?-1074:e-1075];
}
export function adjacent(x:number,direction:1|-1):number{
 if(!Number.isFinite(x))throw new Uncertified('Nonfinite coordinate');
 if(x===0)return direction*Number.MIN_VALUE;
 buffer.setFloat64(0,x,false);const b=buffer.getBigUint64(0,false);buffer.setBigUint64(0,b+(x>0?BigInt(direction):-BigInt(direction)),false);return buffer.getFloat64(0,false);
}
function sqrtFloor(a:bigint):bigint{
 if(a<0n)throw new Uncertified('Negative square root');if(a<2n)return a;
 let x=1n<<BigInt(Math.ceil(bitLength(a)/2));
 for(let i=0;i<64;i++){const y=(x+a/x)>>1n;if(y>=x)return x;x=y;}
 throw new Uncertified('Square-root iteration limit');
}
export class Arithmetic{
 readonly scale:bigint;
 private piCache:Interval|undefined;
 constructor(readonly bits=224){if(bits!==224&&bits!==2304)throw new Uncertified('Unsupported precision');this.scale=1n<<BigInt(bits);}
 integer(n:number):Interval{const x=BigInt(n)*this.scale;return {lo:x,hi:x};}
 from(x:number):Interval{const [m,e]=dyadic(x),s=e+this.bits;if(s>=0){const n=m<<BigInt(s);return {lo:n,hi:n};}const d=1n<<BigInt(-s);return {lo:floor(m,d),hi:ceil(m,d)};}
 neg(a:Interval):Interval{return {lo:-a.hi,hi:-a.lo};}
 add(a:Interval,b:Interval):Interval{return {lo:a.lo+b.lo,hi:a.hi+b.hi};}
 sub(a:Interval,b:Interval):Interval{return this.add(a,this.neg(b));}
 mul(a:Interval,b:Interval):Interval{const v=[a.lo*b.lo,a.lo*b.hi,a.hi*b.lo,a.hi*b.hi];return {lo:floor(min(v),this.scale),hi:ceil(max(v),this.scale)};}
 div(a:Interval,b:Interval):Interval{
  if(b.hi<0n)return this.div(this.neg(a),this.neg(b));if(b.lo<=0n)throw new Uncertified('Divisor sign not certified');
  const n=[a.lo*this.scale,a.hi*this.scale],d=[b.lo,b.hi];return {lo:min(n.flatMap(x=>d.map(y=>floor(x,y)))),hi:max(n.flatMap(x=>d.map(y=>ceil(x,y))))};
 }
 square(a:Interval):Interval{const l=a.lo<=0n&&a.hi>=0n?0n:min([a.lo*a.lo,a.hi*a.hi]),h=max([a.lo*a.lo,a.hi*a.hi]);return {lo:floor(l,this.scale),hi:ceil(h,this.scale)};}
 sqrt(a:Interval):Interval{if(a.lo<0n)throw new Uncertified('Nonnegative radicand not certified');const l=sqrtFloor(a.lo*this.scale),n=a.hi*this.scale,h=sqrtFloor(n);return {lo:l,hi:h*h===n?h:h+1n};}
 sign(a:Interval): -1|0|1{if(a.lo>0n)return 1;if(a.hi<0n)return -1;if(a.lo===0n&&a.hi===0n)return 0;throw new Uncertified('Sign not certified');}
 upperAbs(a:Interval):bigint{return max([abs(a.lo),abs(a.hi)]);}
 private tail(a:Interval,b:Interval):Interval{const u=this.upperAbs(b);return {lo:a.lo-u,hi:a.hi+u};}
 // Taylor recurrence, alternating remainder after terms decrease; x is bounded by 7 rad.
 trig(x:Interval,cosine=false):Interval{
  if(this.upperAbs(x)>7n*this.scale)throw new Uncertified('Angle outside Taylor range');
  let term=cosine?this.integer(1):x,sum=term;const negativeSquare=this.neg(this.square(x));
  for(let n=1;n<=600;n++){
   const d=cosine?(2*n-1)*(2*n):(2*n)*(2*n+1);
   term=this.div(this.mul(term,negativeSquare),this.integer(d));
   if(n>=8&&this.upperAbs(term)<=8n)return this.tail(sum,term);
   sum=this.add(sum,term);
  }throw new Uncertified('Trigonometric iteration limit');
 }
 private atanSeries(x:Interval):Interval{
  if(this.upperAbs(x)*2n>this.scale)throw new Uncertified('Arctangent series outside range');
  let power=x,sum=x;const minus=this.neg(this.square(x));
  for(let n=1;n<=900;n++){power=this.mul(power,minus);const term=this.div(power,this.integer(2*n+1));if(this.upperAbs(term)<=8n)return this.tail(sum,term);sum=this.add(sum,term);}
  throw new Uncertified('Arctangent iteration limit');
 }
 // Machin identity; pi interval is computed, not taken from a rounded library constant.
 pi():Interval{
  if(!this.piCache){const one=this.integer(1);this.piCache=this.sub(this.mul(this.integer(16),this.atanSeries(this.div(one,this.integer(5)))),this.mul(this.integer(4),this.atanSeries(this.div(one,this.integer(239)))));}
  return this.piCache;
 }
 atan(x:Interval):Interval{
  // Three half-angle reductions: atan x = 2 atan(x/(1+sqrt(1+x^2))).
  let a=x;const one=this.integer(1);for(let i=0;i<3;i++)a=this.div(a,this.add(one,this.sqrt(this.add(one,this.square(a)))));
  return this.mul(this.integer(8),this.atanSeries(a));
 }
 atan2(y:Interval,x:Interval):Interval{
  const zero=this.integer(0),p=this.pi(),half=this.div(p,this.integer(2));
  if(y.lo===0n&&y.hi===0n){const sx=this.sign(x);if(sx===0)throw new Uncertified('Zero direction');return sx>0?zero:p;}
  if(x.lo>0n)return this.atan(this.div(y,x));
  if(y.lo>0n)return this.sub(half,this.atan(this.div(x,y)));
  if(y.hi<0n)return this.sub(this.neg(half),this.atan(this.div(x,y)));
  throw new Uncertified('Principal-angle side not certified');
 }
 // Correctly round an exact scaled integer to nearest binary64 (ties to even).
 round(n:bigint):number{
  if(n===0n)return 0;const a=abs(n),shift=Math.max(0,bitLength(a)-53,this.bits-1074),d=1n<<BigInt(shift);
  let m=a/d;const rem=a%d;if(rem*2n>d||(rem*2n===d&&(m&1n)!==0n))m++;
  const v=Number(m)*2**(shift-this.bits);if(!Number.isFinite(v))throw new Uncertified('Output overflow');return n<0n?-v:v;
 }
 alias(a:Interval):number{const l=this.round(a.lo),h=this.round(a.hi);if(l!==h)throw new Uncertified('Event representative not uniquely rounded');return l===0?0:l;}
 bound(a:Interval):{loNumerator:string;hiNumerator:string;fractionBits:number}{return {loNumerator:a.lo.toString(),hiNumerator:a.hi.toString(),fractionBits:this.bits};}
 value(a:Interval,atol:number,requireSigned=false):{value:number;error:number}{
  const n=this.round((a.lo+a.hi)/2n);if(requireSigned){const s=this.sign(a);if((s!==0&&n===0)||(s!==0&&Math.sign(n)!==s))throw new Uncertified('Signed nonzero quantity not representable');}
  const d=this.sub(this.from(n),a),u=this.upperAbs(d);const v=this.round(u),error=v===0&&u!==0n?Number.MIN_VALUE: v===0?0:adjacent(v,1);
  const minAbs=a.lo<=0n&&a.hi>=0n?0n:min([abs(a.lo),abs(a.hi)]);
  const tol=this.add(this.from(atol),this.mul(this.from(1e-8),{lo:minAbs,hi:minAbs}));
  if(u>tol.lo)throw new Uncertified('Quantity error bound exceeds tolerance');
  return {value:n===0?0:n,error};
 }
}
