// Independent reference operations, test-only. No imports from production model.
export function generatedTopology(index:number){
 let state=(index+1)*7919>>>0;
 const rand=(max:number)=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%max;};
 const n=1+rand(12),count=n===1?0:rand(21),joints:{id:string;type:'R'|'P'|'H';members:number[]}[]=[];
 for(let k=0;k<count;k++){
  const type=(['R','P','H'] as const)[rand(3)]!,size=type==='R'?2+rand(Math.min(n,4)-1):2;
  const members=Array.from({length:n},(_,i)=>i);
  for(let j=n-1;j>0;j--){const q=rand(j+1);[members[j],members[q]]=[members[q]!,members[j]!];}
  joints.push({id:'J'+(k+1),type,members:members.slice(0,size)});
 }
 return {n,ground:0 as const,joints};
}
export function independentInventory(t:ReturnType<typeof generatedTopology>){
 const parent=Array.from({length:t.n},(_,i)=>i);
 const root=(i:number):number=>parent[i]===i?i:root(parent[i]!);
 let j1=0,j2=0,pinLocations=0,prismaticLocations=0,contactLocations=0;
 for(const j of t.joints){
  for(let i=1;i<j.members.length;i++)parent[root(j.members[i]!)]=root(j.members[i-1]!);
  if(j.type==='R'){pinLocations++;j1+=j.members.length-1;}else if(j.type==='P'){prismaticLocations++;j1++;}else{contactLocations++;j2++;}
 }
 const groups=new Map<number,number[]>();for(let i=0;i<t.n;i++){const r=root(i);if(!groups.has(r))groups.set(r,[]);groups.get(r)!.push(i);}
 const components=[...groups.values()].sort((x,y)=>x[0]!-y[0]!);
 return {n:t.n,movingBodies:t.n-1,physicalJoints:t.joints.length,pinLocations,prismaticLocations,contactLocations,j1,j2,Cnom:2*j1+j2,freeCoordinates:3*(t.n-1),connected:components.length===1,components,reachableBodies:components[0]!};
}
export function exactRank(matrix:number[][]):number{
 const a=matrix.map(row=>row.map(BigInt));let rank=0;
 for(let col=0;col<(a[0]?.length??0)&&rank<a.length;col++){
  const pivot=a.findIndex((row,i)=>i>=rank&&row[col]!==0n);if(pivot<0)continue;
  [a[pivot],a[rank]]=[a[rank]!,a[pivot]!];const p=a[rank]![col]!;
  for(let r=rank+1;r<a.length;r++){const factor=a[r]![col]!;if(factor!==0n)a[r]=a[r]!.map((v,k)=>p*v-factor*a[rank]![k]!);}
  rank++;
 }
 return rank;
}
export const reasonToChoice:Readonly<Record<string,string>>=Object.freeze({
 'feasible-regular-independent':'independent','common-pin-star':'star','maintained-normal-only':'normal-only','open-chain-valid':'open-valid','disconnected-from-ground':'ground-path','repeated-constraints':'repeat','incompatible-offsets':'conflict','singular-tangent-not-finite':'singular','ground-one-added':'one-added'
});
