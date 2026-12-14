import type {Joint,Vec} from './model';
// Render-only faceted surfaces; the moving transform comes exclusively from model.ts.
const v=(x:number,y:number,z:number):Vec=>[x,y,z];
export type Face={points:Vec[];role:'fixed'|'moving';shade:number};
function prism(x:number,y:number,z:number,role:Face['role'],offset:Vec=[0,0,0]):Face[]{
 const p=[v(-x,-y,-z),v(x,-y,-z),v(x,y,-z),v(-x,y,-z),v(-x,-y,z),v(x,-y,z),v(x,y,z),v(-x,y,z)].map(a=>a.map((n,i)=>n+offset[i]!) as Vec);
 return [[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]].map((a,i)=>({points:a.map(k=>p[k]!),role,shade:[.9,.64,.84,.72,.62,.76][i]!}));
}
function tube(r:number,z1:number,z2:number,role:Face['role'],inner=0,cut=false):Face[]{
 const n=32,out:Face[]=[];
 const at=(radius:number,z:number,k:number)=>v(radius*Math.cos(k*2*Math.PI/n),radius*Math.sin(k*2*Math.PI/n),z);
 for(let i=0;i<n;i++){
  // Open section reveals shaft. Housing geometry is illustrative, not collision geometry.
  if(cut&&i>=1&&i<=10)continue;
  const a=at(r,z1,i),b=at(r,z1,i+1),c=at(r,z2,i+1),d=at(r,z2,i);
  out.push({points:[a,b,c,d],role,shade:.72+.2*Math.cos(i*2*Math.PI/n)});
  if(inner>0){const ia=at(inner,z1,i),ib=at(inner,z1,i+1),ic=at(inner,z2,i+1),id=at(inner,z2,i);
   out.push({points:[ia,id,ic,ib],role,shade:.57},{points:[a,ia,ib,b],role,shade:.86},{points:[d,c,ic,id],role,shade:.93});
  }else out.push({points:[a,b,v(0,0,z1)],role,shade:.76},{points:[d,v(0,0,z2),c],role,shade:.96});
 }
 return out;
}
function ball(radius:number,role:Face['role'],socket=false):Face[]{
 const out:Face[]=[],m=16,n=24;
 const point=(i:number,k:number)=>{const t=i*Math.PI/m,phi=k*2*Math.PI/n;return v(radius*Math.sin(t)*Math.cos(phi),radius*Math.sin(t)*Math.sin(phi),radius*Math.cos(t));};
 for(let i=socket?8:0;i<m;i++)for(let k=0;k<n;k++){if(socket&&k>=1&&k<=7)continue;out.push({points:[point(i,k),point(i+1,k),point(i+1,k+1),point(i,k+1)],role,shade:.68+.24*Math.cos(k*2*Math.PI/n)*Math.sin(i*Math.PI/m)});}
 return out;
}
export function geometry(j:Joint):Face[]{
 if(j==='E')return [...prism(.055,.055,.003,'fixed',[0,0,-.008]),...prism(.015,.012,.005,'moving')];
 if(j==='P')return [...[-1,1].flatMap(k=>prism(.004,.016,.045,'fixed',[k*.018,0,0])),...prism(.01,.01,.038,'moving')];
 if(j==='S')return [...ball(.024,'fixed',true),...ball(.019,'moving'),...tube(.006,0,.038,'moving')];
 const faces=[...tube(.019,-.016,.016,'fixed',.012,true),...tube(.01,-.048,.048,'moving')];
 if(j==='R')faces.push(...tube(.023,-.024,-.018,'moving',.01),...tube(.023,.018,.024,'moving',.01));
 return faces;
}

export const threadPoints:Vec[]=Array.from({length:321},(_,i)=>{const t=i*2*Math.PI/40;return v(.0115*Math.cos(t),.0115*Math.sin(t),-.048+i*.0003);});
