import {test,expect} from 'vitest';
import {Vector3} from 'three';
import {jointKeys,joints,bound,home,makeCase,pose,transform} from '../model';
import type {Vec} from '../model';
import {poseMatrix} from '../poseMatrix';
import {geometry} from '../jointGeometry';
test('actual Three matrix matches all six model transforms and anchors at signed boundaries',()=>{
 for(const joint of jointKeys){
  const states=[home(joint),...[-1,1].map(sign=>makeCase(joint,Object.fromEntries(joints[joint].coords.map(k=>[k,sign*bound(joint,k)]))))];
  for(const s of states){
   const p=pose(s),m=poseMatrix(p);
   expect(m.determinant()).toBeCloseTo(1,12);
   const samples:Vec[]=[[0,0,0],[.025,0,0],[0,.025,0],[0,0,.025],...geometry(joint).filter(f=>f.role==='moving').flatMap(f=>f.points)];
   for(const v of samples){const actual=new Vector3(...v).applyMatrix4(m).toArray();transform(p,v).forEach((n,i)=>expect(actual[i]).toBeCloseTo(n,12));}
   p.anchorsM.forEach((anchor,k)=>{const v:Vec=[0,0,0];v[k]=.025;new Vector3(...v).applyMatrix4(m).toArray().forEach((n,i)=>expect(n).toBeCloseTo(anchor[i]!,12));});
  }
 }
});
test('shared procedural geometry is finite and stays below the triangle target for all joints',()=>{
 for(const j of jointKeys){const f=geometry(j);expect(f.some(x=>x.role==='fixed')).toBe(true);expect(f.some(x=>x.role==='moving')).toBe(true);expect(f.flatMap(x=>x.points.flat()).every(Number.isFinite)).toBe(true);expect(f.reduce((n,x)=>n+x.points.length-2,0)).toBeLessThan(50000);}
});
