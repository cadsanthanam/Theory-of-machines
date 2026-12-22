import {it,expect} from 'vitest';
import {home,pose,makeCase,jointKeys,connectionKeys,bound,setCoordinate,switchDrive,joints,transform} from '../model';
import type {Joint,Coordinate,JointCase} from '../model';
const near=(a:number,b:number)=>expect(Math.abs(a-b)).toBeLessThanOrEqual(1e-12+1e-8*Math.abs(b));
it('matches signed screw, cylindrical, planar and local freedom benchmarks',()=>{
 const cases:[Joint,Partial<Record<Coordinate,number>>,number[],number][]=[
 ['R',{gRad:Math.PI/2},[0,0,0],1],['P',{sM:-.04},[0,0,-.04],1],
 ['H',{gRad:3*Math.PI/4},[0,0,.0045],1],['H',{gRad:-3*Math.PI/2},[0,0,-.009],1],['H',{gRad:2*Math.PI},[0,0,.012],1],
 ['C',{sM:.015,gRad:Math.PI/3},[0,0,.015],2],['C',{sM:-.018,gRad:-Math.PI/4},[0,0,-.018],2],
 ['S',{aRad:Math.PI/4},[0,0,0],3],['S',{aRad:Math.PI/6,bRad:Math.PI/6,gRad:Math.PI/4},[0,0,0],3],
 ['E',{xM:.02,yM:.01,gRad:Math.PI/6},[.02,.01,0],3],['H',{gRad:4*Math.PI/3},[0,0,.008],1]];
 for(const [j,c,p,f] of cases){const r=pose(makeCase(j,c));r.pM.forEach((v,i)=>near(v,p[i]!));expect(r.f).toBe(f);expect(r.c).toBe(6-f);}
 for(const j of jointKeys)expect(pose(home(j)).R.map(r=>r.map(x=>x===0?0:x))).toEqual([[1,0,0],[0,1,0],[0,0,1]]);
});
it('rejects invalid inputs and preserves cylindrical pose on drive switch',()=>{
 const bad:unknown[]=[{...home('P'),q:.0400001},{...home('S'),q:Math.PI/2},{...home('C'),fixedSI:{sM:.041}},{...home('R'),drive:'sM'},{...home('H'),fixedSI:{sM:0}},{...home('E'),fixedSI:{gRad:0}},{...home(),q:NaN},{...home(),q:Infinity},{...home(),unexpected:1},{...home(),q:'0'}];
 for(const b of bad)expect(()=>pose(b as JointCase)).toThrow();
 const s=makeCase('C',{gRad:Math.PI/3,sM:.015});expect(pose(switchDrive(s,'sM')).pM).toEqual(pose(s).pM);expect(pose(switchDrive(s,'sM')).R).toEqual(pose(s).R);
});
it('compares 600 boundary and seeded poses against quaternion sandwich oracle',()=>{
 type Q=[number,number,number,number];
 const mul=(a:Q,b:Q):Q=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
 const quat=(axis:number,t:number):Q=>[Math.cos(t/2),axis===0?Math.sin(t/2):0,axis===1?Math.sin(t/2):0,axis===2?Math.sin(t/2):0];
 let seed=20261203,count=0;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(const j of jointKeys)for(let n=0;n<100;n++){
 const h=home(j),keys=[h.drive!,...Object.keys(h.fixedSI) as Coordinate[]],c:Partial<Record<Coordinate,number>>={};
 for(const k of keys)c[k]=bound(j,k)*(n===0?-1:n===1?1:n===2?0:2*rand()-1);
 const out=pose(makeCase(j,c)),q=mul(mul(quat(2,c.gRad??0),quat(1,c.bRad??0)),quat(0,c.aRad??0)),qi:Q=[q[0],-q[1],-q[2],-q[3]];
 for(let k=0;k<3;k++){const v:Q=[0,0,0,0];v[k+1]=1;const col=mul(mul(q,v),qi).slice(1);out.R.forEach((r,i)=>near(r[k]!,col[i]!));near(Math.hypot(...out.anchorsM[k]!.map((x,i)=>x-out.pM[i]!)),.025);}
 const p=[c.xM??0,c.yM??0,j==='H'?.012*(c.gRad??0)/(2*Math.PI):c.sM??0];out.pM.forEach((v,i)=>near(v,p[i]!));expect(out.f+out.c).toBe(6);count++;
 }expect(count).toBe(600);
});

it('preserves orthogonality, handedness and rigid distance across joint limits',()=>{
  for(const j of jointKeys){
    const keys=joints[j].coords;
    for(const sign of [-1,0,1]){
      const coordinates=Object.fromEntries(keys.map(k=>[k,sign*bound(j,k)]));
      const p=pose(makeCase(j,coordinates));
      const R=p.R;
      for(let i=0;i<3;i++)for(let k=0;k<3;k++){
        const dot=R[i]!.reduce((sum,v,n)=>sum+v*R[k]![n]!,0);
        expect(Math.abs(dot-(i===k?1:0))).toBeLessThanOrEqual(1e-9);
      }
      const [a,b,c]=R;
      const det=a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]);
      expect(Math.abs(det-1)).toBeLessThanOrEqual(1e-9);
      const u:[number,number,number]=[.011,-.007,.014],v:[number,number,number]=[-.008,.004,.003];
      const x=transform(p,u),y=transform(p,v);
      expect(Math.abs(Math.hypot(...x.map((n,i)=>n-y[i]!))-Math.hypot(...u.map((n,i)=>n-v[i]!)))).toBeLessThanOrEqual(1e-12);
    }
  }
});

it('has a bolted joint that leaves no freedom: six restraints, one pose, and no coordinate that can be set',()=>{
  const s=home('F'),p=pose(s);
  expect(s).toEqual({joint:'F',drive:null,fixedSI:{},q:0});
  expect([p.f,p.c]).toEqual([0,6]);expect(p.effective).toEqual({});
  // Any point of the bolted part stays where it was on the other part.
  expect(transform(p,[.011,-.007,.014])).toEqual([.011,-.007,.014]);
  expect(bound('F',null)).toBe(0);
  const moved:unknown[]=[{...s,q:.001},{...s,drive:'gRad'},{...s,drive:'sM'},{...s,fixedSI:{sM:0}},{...home('R'),drive:null},{...home('P'),drive:null,fixedSI:{}}];
  for(const bad of moved)expect(()=>pose(bad as JointCase)).toThrow();
  expect(()=>setCoordinate(s,'sM',.01)).toThrow();expect(()=>switchDrive(s,'gRad')).toThrow();expect(()=>bound('R',null)).toThrow();
  // It is kept apart from the six lower pairs, each of which allows some motion.
  expect(jointKeys).toEqual(['R','P','H','C','S','E']);expect(connectionKeys).toEqual([...jointKeys,'F']);
  for(const j of jointKeys)expect(pose(home(j)).f).toBeGreaterThan(0);
});
