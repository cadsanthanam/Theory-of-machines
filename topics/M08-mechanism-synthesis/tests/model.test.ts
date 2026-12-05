import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {canonicalJson,snapshotIdentity} from '../../../src/shared/scientific-run';
import {buildDyadRun,dyadSnapshot,dyad2Model,dyad3Model,modelFor,validateDyadSnapshot} from '../model';
import type {ModelId,Point,DyadParameters} from '../model';
type Fixture={id:string;scope:string;modelId:ModelId;parametersSI:unknown;referenceStatus:string;expected:{rank?:number;augmentedRank?:number;distinctCount?:number;centerSI?:Point;radiusSI?:number;q?:number;ratio?:number}};
type SchemaCase={mode:string;case:string;inputRepresentation:string;expected:boolean};
const bank=JSON.parse(readFileSync(new URL('../draft/fixtures.json',import.meta.url),'utf8')) as {records:Fixture[];gridCases:unknown[];inventory:{families:string[]};additionalReferenceWitnesses:{parameterSchemaReference:{cases:SchemaCase[]}}};
const cases=bank.records.filter(r=>r.scope==='static-dyad');
const near=(a:number,b:number)=>expect(Math.abs(a-b)).toBeLessThanOrEqual(1e-10+1e-8*Math.abs(b));
describe('Pinned static reference cases',()=>{
  it('preserves the full historical/reference inventory',()=>{expect(bank.records).toHaveLength(89);expect(bank.gridCases).toHaveLength(21);expect(bank.inventory.families).toHaveLength(53);expect(cases).toHaveLength(51);});
  for(const c of cases)it(c.id,()=>{
    const s=dyadSnapshot(c.parametersSI,c.modelId),r=modelFor(c.modelId).solve(s),e=c.expected;
    expect(r.status).toBe(c.referenceStatus);
    if(e.rank!==undefined)expect(r.data?.rank).toBe(e.rank);
    if(e.augmentedRank!==undefined)expect(r.data?.augmentedRank).toBe(e.augmentedRank);
    if(e.distinctCount!==undefined)expect(r.data?.distinctCount).toBe(e.distinctCount);
    if(e.q!==undefined&&r.data?.conditionQ!==undefined)near(r.data.conditionQ,e.q);
    if(e.ratio!==undefined&&r.data?.chordRatio!==undefined)near(r.data.chordRatio,e.ratio);
    if(r.status==='valid'){
      expect(e.centerSI).toBeDefined();expect(e.radiusSI).toBeDefined();
      near(r.data.centerSI[0],e.centerSI![0]);near(r.data.centerSI[1],e.centerSI![1]);near(r.data.radiusSI,e.radiusSI!);
      for(const point of s.parametersSI.pointsSI)near(Math.hypot(point[0]-r.data.centerSI[0],point[1]-r.data.centerSI[1]),r.data.radiusSI);
    }else{expect(r.data?.centerSI).toBeUndefined();expect(r.data?.radiusSI).toBeUndefined();}
  });
});
describe('V052 static parameter schema',()=>{
  for(const c of bank.additionalReferenceWitnesses.parameterSchemaReference.cases.filter(c=>c.mode.startsWith('dyad')))it(c.mode+' '+c.case,()=>{
    const p=JSON.parse(c.inputRepresentation) as {pointsSI:number[][];offsetSI?:unknown};
    if(c.case==='NaN')p.offsetSI=NaN;
    if(c.case==='Infinity')p.offsetSI=Infinity;
    if(c.case==='sparse outer array')delete p.pointsSI[1];
    if(c.case==='sparse point')delete p.pointsSI[1]![1];
    expect((c.mode==='dyad2'?dyad2Model:dyad3Model).validate(p).ok).toBe(c.expected);
  });
});
it('snapshot identity is canonical and immutable, with no swept query',async()=>{
  const s=dyadSnapshot({pointsSI:[[0,0],[.06,0]],offsetSI:.04},'M08-dyad2-exact');
  const run=await buildDyadRun(s);
  expect(run.runId).toBe(await snapshotIdentity(s));expect(Object.isFrozen(run.result.data)).toBe(true);
  expect(Object.isFrozen(run.input.parametersSI.pointsSI[0])).toBe(true);
  expect(dyad2Model.kind).toBe('static');expect('query' in dyad2Model).toBe(false);
  expect(canonicalJson(run.input)).toBe(canonicalJson(s));
  for(const bad of [{...s,modelId:'M08-guide2-exact'},{...s,solverConfig:{...s.solverConfig,sampleStepRad:1}},{...s,extra:1},{...s,modelVersion:'unknown'},{...s,conventionId:'wrong'},{...s,schemaVersion:2}])expect(()=>validateDyadSnapshot(bad)).toThrow();
  expect(dyad3Model.solve(s).status).toBe('invalid-input');
});
// Independent coordinate-frame oracle: solve two global equal-distance equations via elimination,
// with exact rational test inputs deliberately far from rank guards.
function independentCentre(points:readonly [Point,Point,Point]):Point{
  const [a,b,c]=points;
  const u=2*(b[0]-a[0]),v=2*(b[1]-a[1]),w=2*(c[0]-a[0]),z=2*(c[1]-a[1]);
  const rhs1=b[0]**2+b[1]**2-a[0]**2-a[1]**2,rhs2=c[0]**2+c[1]**2-a[0]**2-a[1]**2;
  const y=(rhs2-w*rhs1/u)/(z-w*v/u),x=(rhs1-v*y)/u;
  return [x,y];
}
it('independent global oracle, translation, scale and reversal properties',()=>{
  for(let i=1;i<=100;i++){
    const x=(i-50)/128,y=(50-i)/256,k=(1+i%5)/128;
    const points=[[x,y],[x+4*k,y+k],[x+k,y+3*k]] as const;
    const p:DyadParameters={pointsSI:points};
    const a=dyad3Model.solve(dyadSnapshot(p,'M08-dyad3-exact'));
    expect(a.status).toBe('valid');if(a.status!=='valid')throw Error('Reference geometry rejected');
    const c=independentCentre(points);near(a.data.centerSI[0],c[0]);near(a.data.centerSI[1],c[1]);
    const b=dyad3Model.solve(dyadSnapshot({pointsSI:[points[2],points[1],points[0]]},'M08-dyad3-exact'));
    expect(b.status).toBe('valid');if(b.status!=='valid')throw Error('Reversed reference rejected');
    near(b.data.centerSI[0],c[0]);near(b.data.centerSI[1],c[1]);near(b.data.radiusSI,a.data.radiusSI);
    const f=dyad2Model.solve(dyadSnapshot({pointsSI:[points[0],points[1]],offsetSI:k},'M08-dyad2-exact'));
    const g=dyad2Model.solve(dyadSnapshot({pointsSI:[points[1],points[0]],offsetSI:-k},'M08-dyad2-exact'));
    expect(f.status).toBe('valid');expect(g.status).toBe('valid');
    if(f.status==='valid'&&g.status==='valid'){near(f.data.centerSI[0],g.data.centerSI[0]);near(f.data.centerSI[1],g.data.centerSI[1]);near(f.data.radiusSI,g.data.radiusSI);}
  }
});

it('subnormal distinct points fail the exact short-chord guard without nonfinite diagnostics',()=>{
  const p={pointsSI:[[0,0],[Number.MIN_VALUE,0],[2,2]]} as const;
  const r=dyad3Model.solve(dyadSnapshot(p,'M08-dyad3-exact'));
  expect(r.status).toBe('singular');expect(r.data?.rank).toBe(2);expect(r.data?.centerSI).toBeUndefined();
  expect(()=>canonicalJson(r)).not.toThrow();
});
