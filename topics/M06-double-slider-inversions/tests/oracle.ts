// Independent test-only vector construction. No import of model implementation.
import type {Parameters, Rows} from '../model';
type V=readonly [number,number];
const add=(a:V,b:V):V=>[a[0]+b[0],a[1]+b[1]],sub=(a:V,b:V):V=>[a[0]-b[0],a[1]-b[1]],mul=(a:V,k:number):V=>[a[0]*k,a[1]*k];
const J=(a:V):V=>[-a[1],a[0]],cross=(a:V,b:V)=>a[0]*b[1]-a[1]*b[0];
const rotate=(a:V,q:number):V=>[a[0]*Math.cos(q)-a[1]*Math.sin(q),a[0]*Math.sin(q)+a[1]*Math.cos(q)];
export function oracle(p:Parameters,q:number):Rows{
 const w=p.omega;
 if('a'in p){const L=p.a+p.b,d=rotate([L,0],Math.PI-q);return [d,mul(J(d),-w),mul(d,-w*w)].map(z=>{const A:V=[-z[0],0],B=add(A,z),P=add(A,mul(z,p.b/L));return [...A,...B,...P];}) as unknown as Rows;}
 if('r'in p){const Q=rotate([p.r,0],q);return [Q,mul(J(Q),w),mul(Q,-w*w)];}
 const u=rotate([1,0],q),v=J(u),B:V=[p.e,0],ud=mul(J(u),w),vd=mul(J(v),w),udd=mul(u,-w*w),vdd=mul(v,-w*w);
 const intersection=(b:V):V=>[cross(b,mul(v,-1))/cross(u,mul(v,-1)),cross(u,b)/cross(u,mul(v,-1))];
 const z=intersection(B),z1=intersection(sub(mul(vd,z[1]),mul(ud,z[0]))),z2=intersection(add(sub(mul(vdd,z[1]),mul(udd,z[0])),mul(sub(mul(vd,z1[1]),mul(ud,z1[0])),2)));
 return [[...mul(u,z[0]),...z],[...add(mul(u,z1[0]),mul(ud,z[0])),...z1],[...add(add(mul(u,z2[0]),mul(ud,2*z1[0])),mul(udd,z[0])),...z2]];
}
export function finiteDifference(p:Parameters,q:number,h=.00025):readonly [number[],number[]]{const x=[-2,-1,0,1,2].map(n=>oracle(p,q+n*p.omega*h)[0]);return [x[2]!.map((_,i)=>(x[0]![i]!-8*x[1]![i]!+8*x[3]![i]!-x[4]![i]!)/(12*h)),x[2]!.map((_,i)=>(-x[0]![i]!+16*x[1]![i]!-30*x[2]![i]!+16*x[3]![i]!-x[4]![i]!)/(12*h*h))];}
export function closure(p:Parameters,x:readonly number[]):number{
 if('a'in p){const L=p.a+p.b,A:V=[x[0]!,x[1]!],B:V=[x[2]!,x[3]!],P:V=[x[4]!,x[5]!],d=sub(B,A);return Math.max(Math.abs(Math.hypot(...d)-L),Math.abs(A[1]),Math.abs(B[0]),Math.abs(Math.hypot(...sub(P,A))-p.b),Math.abs(Math.hypot(...sub(P,B))-p.a),Math.hypot(...sub(P,add(A,mul(d,p.b/L)))))/L;}
 if('r'in p)return Math.abs(Math.hypot(x[0]!,x[1]!)-p.r)/p.r;
 return 0; // Oldham directed-slot constraints checked separately with query u/v below.
}
