import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {inventory,mobilityModel,snapshot} from '../model';
import {findCase} from '../catalogue';
import {activities,problems,guidedNames,predictionPrompts,initialExplore,protectedCase} from '../lesson';
import {artwork,assetBlobs,teachingArtwork,assetUrls} from '../artwork';
import {anchors,allowFigure,selectLabel,selected,selectionFields} from '../presentation';
import {checkProblem,checkStar} from '../answers';
import {MobilitySession} from '../session';
import {buildRun} from '../run';
import {generatedTopology,independentInventory,exactRank,reasonToChoice} from './p2-oracle';
const fixture=JSON.parse(readFileSync(new URL('../draft/fixtures.json',import.meta.url),'utf8')) as {
 exactGeometry:{id:string;matrix:number[][];rankWitness:{rank:number};instantaneousDOF:number;finiteDOF:number;nullVector?:number[]|null;geometry?:{A_m:number[];B_m:number[];C_m:number[];squaredLengths_m2:number[]};solutions?:{point_m:number[]}[];samples?:{q:number[]}[]}[];
 guideIncompatibility:{matrix:number[][];augmentedScaledRhs:number[][];coefficientRank:number;augmentedRank:number};
 problemKeys:{id:string;case:string;expected:Record<string,unknown>;scored:boolean}[];
};
describe('M02 P2 scientific and response regression',()=>{
 for(let i=0;i<200;i++)it('independent topology '+i,()=>{
  const t=generatedTopology(i),v=inventory(t),oracle=independentInventory(t);
  for(const [k,w] of Object.entries(oracle))expect(v[k as keyof typeof v]).toEqual(w);
  const pairs=t.joints.flatMap(j=>{const members=[...j.members].sort((a,b)=>a-b);return j.type==='R'?members.slice(1).map(m=>({joint:j.id,type:j.type,members:[members[0]!,m],constraints:2})): [{joint:j.id,type:j.type,members,constraints:j.type==='P'?2:1}];});
  expect(v.equivalentPairs).toEqual(pairs);
  expect(v.equivalentPairs.reduce((s,x)=>s+x.constraints,0)).toBe(v.Cnom);
 });
 for(const f of fixture.exactGeometry)it(f.id+' independent rank and finite feasibility',()=>{
  const rank=exactRank(f.matrix),o=mobilityModel.solve(snapshot(f.id));
  expect(rank).toBe(f.rankWitness.rank);expect(o.status).toBe('valid');
  expect(o.data?.rank).toBe(rank);expect(o.data?.instantaneousDOF).toBe(f.instantaneousDOF);
  expect(o.data?.finiteDOF).toBe(f.finiteDOF);
  if(f.nullVector){const v=f.nullVector;expect(f.matrix.map(row=>row.reduce((sum,x,i)=>sum+x*v[i]!,0))).toEqual(f.matrix.map(()=>0));}
  if(f.geometry){const g=f.geometry,d=g.B_m[0]!-g.A_m[0]!,[a2,b2]=g.squaredLengths_m2;
   const x=(d*d+a2!-b2!)/(2*d),y2=a2!-x*x;
   expect(y2).toBeGreaterThanOrEqual(0);expect(f.solutions?.length).toBe(y2===0?1:2);
   for(const s of f.solutions??[]){const [X,Y]=s.point_m;expect(X).toBe(x);expect(Y!**2).toBe(y2);}
   expect(o.data?.finiteDOF).toBe(0);
  }else{for(const sample of f.samples??[])expect(f.matrix.map(row=>row.reduce((sum,x,i)=>sum+x*sample.q[i]!,0))).toEqual(f.matrix.map(()=>0));}
 });
 it('inconsistent guide has larger augmented rank; detached cases never have assembly mobility',()=>{
  const f=fixture.guideIncompatibility;
  expect(exactRank(f.matrix)).toBe(f.coefficientRank);expect(exactRank(f.augmentedScaledRhs)).toBe(f.augmentedRank);
  const g=mobilityModel.solve(snapshot('M02-F15'));expect(g.status).toBe('infeasible');expect(g.data?.finiteDOF).toBeUndefined();
  for(const id of ['M02-F12','M02-F20']){const o=mobilityModel.solve(snapshot(id));expect(o.status).toBe('unsupported');expect(o.data?.Mnom).toBeUndefined();expect(o.data?.finiteDOF).toBeUndefined();}
 });
 for(const k of fixture.problemKeys)it(k.id+' exact independent answer mapping and tamper rejection',()=>{
  const q=problems.find(p=>p.id===k.id)!;
  expect(q.caseId).toBe(k.case);
  if(!k.scored){expect(checkProblem(q,{})).toBe(false);return;}
  const response=Object.fromEntries(q.fields.map(f=>{const v=k.expected[f.key];return [f.key,Array.isArray(v)?v.map(String):f.kind==='reason'?reasonToChoice[String(v)]!:String(v)];}));
  expect(checkProblem(q,response)).toBe(true);
  expect(checkProblem({...q,fields:[]},{})).toBe(false);
  expect(checkProblem({...q,caseId:'M02-F01'},response)).toBe(false);
  for(const field of q.fields){if(field.kind==='reason')for(const other of field.options.filter(x=>x.id!==response[field.key]))expect(checkProblem(q,{...response,[field.key]:other.id})).toBe(false);
   if(field.kind==='bodies'||field.kind==='joints'){const arr=response[field.key] as string[];expect(checkProblem(q,{...response,[field.key]:[...arr].reverse()})).toBe(true);expect(checkProblem(q,{...response,[field.key]:[...arr,arr[0]!]})).toBe(false);}
  }
 });
 it('no protected case is in initial Explore; neutral guided names and prompts',()=>{
  expect(initialExplore.some(protectedCase)).toBe(false);
  for(const a of activities){expect(predictionPrompts[a.id]).toBeTruthy();for(const c of a.cases)expect(guidedNames[c]).toBeTruthy();}
  expect(guidedNames['M02-F07']).toBe('Guide arrangement A');expect(guidedNames['M02-F14']).toBe('Triangle B');
  expect(guidedNames['M02-F10']).not.toMatch(/quaternary|four/i);
 });
 it('synchronized selection, toggle and illegal IDs are separate from science',()=>{
  const a=activities[0]!,fields=selectionFields(a.observations[0]!.fields),ground=fields.find(f=>f.key==='ground')!,joints=fields.find(f=>f.key==='physicalJointSelection')!;
  const g=selectLabel('M02-F01',ground,{},'body','0');expect(selected(g,ground,'0')).toBe(true);
  const p=selectLabel('M02-F01',joints,g,'joint','J2');expect(selected(p,joints,'J2')).toBe(true);expect(selected(p,ground,'0')).toBe(true);
  expect(selectLabel('M02-F01',joints,p,'joint','J99')).toEqual(p);expect(selectLabel('M02-F01',joints,p,'body','0')).toEqual(p);
  expect(selected(selectLabel('M02-F01',joints,p,'joint','J2'),joints,'J2')).toBe(false);
 });
 for(const a of artwork)it(a.case+' exact original labels and role allowlist',()=>{
  expect(findCase(a.case)).toBeDefined();
  for(const file of [a.primary,a.incidence]){
   const src=readFileSync(new URL('../assets/'+file,import.meta.url),'utf8'),marks=anchors[file]!;
   expect(allowFigure(file,'prompt')).toBe(true);
   const expected=file==='m02-f15.svg'?0:Object.keys(a.bodyLabels).length+Object.keys(a.jointLabels).length;
   expect(marks).toHaveLength(expected);expect(new Set(marks.map(m=>m.kind+':'+m.id)).size).toBe(expected);
   for(const m of marks){const id=m.kind==='body'?a.bodyLabels[m.label]:a.jointLabels[m.label];expect(String(id)).toBe(m.id);expect(m.x).toBeGreaterThanOrEqual(0);expect(m.x).toBeLessThanOrEqual(640);expect(m.y).toBeGreaterThanOrEqual(0);expect(m.y).toBeLessThanOrEqual(340);
    const text=[...src.matchAll(/<text\b([^>]*)>([^<]*)<\/text>/g)].find(r=>r[2]===m.label||m.kind==='joint'&&r[2]?.startsWith(m.label+' '));expect(text).toBeDefined();expect(Number(text?.[1]?.match(/\bx="([^"]+)"/)?.[1])).toBe(m.x);expect(Number(text?.[1]?.match(/\by="([^"]+)"/)?.[1])-5).toBe(m.y);
   }
  }
 });
 it('all 53 assets explicitly mapped, seven instructional figures excluded from prompt routing',()=>{
  expect(Object.keys(anchors)).toHaveLength(46);expect(Object.keys(assetBlobs)).toHaveLength(53);expect(Object.keys(assetUrls)).toHaveLength(53);
  for(const file of Object.keys(teachingArtwork)){expect(allowFigure(file,'prompt')).toBe(false);expect(allowFigure(file,'solution')).toBe(true);}
  expect(allowFigure('https://example.invalid/answer.svg','solution')).toBe(false);
  for(const p of problems.filter(q=>q.kind!=='worked-not-scored'))expect(allowFigure(p.figure,'teaching')).toBe(false);
 });
 it('all alternative common-pin stars reject extra, duplicate, self and nonmember connections',()=>{
  for(const id of ['M02-F03','M02-F10']){const j=findCase(id)!.joints.find(x=>x.members.length>2)!;
   for(const anchor of j.members){const edges=j.members.filter(m=>m!==anchor).map(m=>[m,anchor].sort((a,b)=>a-b).join(':'));
    expect(checkStar(id,j.id,String(anchor),[...edges].reverse())).toBe(true);
    for(const extra of [edges[0]!,anchor+':'+anchor,'0:99'])expect(checkStar(id,j.id,String(anchor),[...edges,extra])).toBe(false);
    expect(checkStar(id,j.id,String(anchor),edges.slice(1))).toBe(false);
   }
  }
 });
 it('deferred stale admission, invalid recovery, undo and reset',async()=>{
  let release!:()=>void;const held=new Promise<void>(r=>{release=r;});
  const session=new MobilitySession('M02-F01',async(input)=>{if(input.parametersSI.caseId==='M02-F02')await held;return buildRun(input);});
  await session.start();const allowed=['M02-F01','M02-F02','M02-F03','M02-F15'];
  const old=session.select('M02-F02',allowed);expect(session.getSnapshot().run).toBeNull();expect(session.getSnapshot().phase).toBe('pending');
  await session.select('M02-F15',allowed);release();await old;
  expect(session.getSnapshot().phase).toBe('diagnostic');expect(session.getSnapshot().run).toBeNull();
  await session.select('not-a-case',allowed);expect(session.getSnapshot().phase).toBe('failed');
  await session.reset('M02-F01',allowed);expect(session.getSnapshot().run?.input.parametersSI.caseId).toBe('M02-F01');
  await session.select('M02-F03',allowed);await session.undo(allowed);expect(session.getSnapshot().run?.input.parametersSI.caseId).toBe('M02-F01');session.stop();
 });
});
