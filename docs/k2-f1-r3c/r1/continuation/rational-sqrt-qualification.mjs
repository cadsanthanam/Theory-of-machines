import {rat,ra,rn,rs,rm,rd,cmp,eq,fmt,exact,interval,idiv} from '../reference-primitives.mjs';
const Q=exact,Z=rat(0n),one=rat(1n);
function isqrt(n){if(n<0n)throw Error("negative radicand");if(n<2n)return n;let x=1n<<BigInt(Math.ceil(n.toString(2).length/2));for(;;){let y=(x+n/x)/2n;if(y>=x)return x;x=y}}
function sqrtBound(x,digits){if(!Number.isInteger(digits)||digits<1||digits>200||cmp(x,Z)<0)throw Error("invalid sqrt policy");const S=10n**BigInt(digits),k=isqrt(x[0]*S*S/x[1]),lo=rat(k,S),hi=eq(rm(lo,lo),x)?lo:rat(k+1n,S);if(cmp(rm(lo,lo),x)>0||cmp(rm(hi,hi),x)<0)throw Error("invalid outward bound");return [lo,hi]}
function withinRounded(enclosure,center,decimalPlaces){const c=Q(center),half=rat(1n,2n*10n**BigInt(decimalPlaces));return cmp(enclosure[0],rs(c,half))>=0&&cmp(enclosure[1],ra(c,half))<=0}
function qualify(){
 const results=[],tests=[],test=(id,p)=>{tests.push({id,pass:!!p});if(!p)throw Error(id)};
 for(const [id,slope,sourceToken,places] of [["F16","1/500",".001999996",9],["V04.eps001",".001",".0009999995",10],["V04.eps1e8","1e-8",null,null],["V04.neg001","-.001",null,null]]){
  const k=Q(slope),sq=rd(rm(k,k),ra(one,rm(k,k))),all=[30,60,100].map(n=>({digits:n,bounds:sqrtBound(sq,n)}));
  for(const {digits,bounds:[lo,hi]} of all){test(id+".squared-bound."+digits,cmp(rm(lo,lo),sq)<=0&&cmp(rm(hi,hi),sq)>=0);test(id+".width."+digits,cmp(rs(hi,lo),rat(1n,10n**BigInt(digits)))<=0)}
  for(let j=1;j<all.length;j++)test(id+".nested."+all[j].digits,cmp(all[j].bounds[0],all[j-1].bounds[0])>=0&&cmp(all[j].bounds[1],all[j-1].bounds[1])<=0);
  const final=all.at(-1).bounds;
  if(sourceToken)test(id+".source-rounded",withinRounded(final,sourceToken,places));
  // Unit normal of y=offset+slope*x: canonical first nonzero coefficient positive.
  const norm=sqrtBound(ra(one,rm(k,k)),100),sign=cmp(k,Z)>0?one:rn(one),offset=id==="F16"?Q(".05"):Q(".1"),coefs=[rm(sign,k),rn(sign),rm(sign,offset)],normalized=coefs.map(c=>idiv([c,c],norm).map(fmt));
  results.push({id,slope,sineSquared:fmt(sq),enclosures:all.map(x=>({digits:x.digits,bounds:x.bounds.map(fmt)})),normalizedLineCoefficients:normalized,coordinateFrame:"world metres normalized by L=1 m",sourceToken,decimalPlaces:places,rounding:sourceToken?"proved inside decimal half-last-place; candidate reference comparison, not approved grading policy":"no explicit rounding budget claimed"});
 }
 test("perfect-square",sqrtBound(Q("4/9"),100).every((x,i)=>i===0?cmp(x,Q("2/3"))<=0:cmp(x,Q("2/3"))>=0));
 test("zero-singleton",sqrtBound(Z,60).every(x=>eq(x,Z)));
 let negative=false;try{sqrtBound(Q("-1"),30)}catch(e){negative=e.message==="invalid sqrt policy"}test("reject-negative",negative);
 return {method:"Integer square-root of floor(rational*10^(2p)); prove lower²<=q<=upper² exactly. Positive rational denominator interval division. No transcendental claim.",results,tests};
}
export {sqrtBound,qualify};
