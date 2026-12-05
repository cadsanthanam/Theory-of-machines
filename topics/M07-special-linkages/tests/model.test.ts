import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRun } from '../../../src/shared/scientific-run';
import { DEG, query, sampleRun, snapshot, solve, validateSnapshot, specialModel } from '../model';
import type { Parameters, Pose } from '../model';

type Fixture = {caseId:string; mode:string; snapshot:{parametersSI:Parameters};queryRad:number;expectedRunStatus:string;expectedQueryStatus:string;expectedOutputsSI:Record<string,unknown>};
type GridRef={stepRad:number;totalRows:number;regularRows:number;S:number|null;segmentSpansM:(number|null)[]};
type Reference={records:Fixture[];additionalActivityCases:Fixture[];referenceSweeps:{peaucellier:{crankSI:number;grids:GridRef[]}[]};adversarialReference:{eventSideCases:{cm:number;requestedRad:number;referenceStatus:string}[];selectedCoordinateCases:{cm:number;qRad:number;h:number;sep:number}[];nearestGuard:{rows:number[][]};toggleNearAlignment:{qRad:number;ratio:number|null}[];steeringNearZero:{qRad:number;outerRad:number;stableDifferenceRad:number;R:number|null;mismatch:number|null}[]}};
const refs=JSON.parse(readFileSync(new URL('../draft/fixtures.json',import.meta.url),'utf8')) as Reference;
const run=(p:Parameters)=>createRun(snapshot(p),validateSnapshot,solve);
function close(actual:number|null|undefined,expected:number,atol=1e-10){expect(typeof actual).toBe('number');expect(Math.abs(actual!-expected)).toBeLessThanOrEqual(atol+1e-8*Math.abs(expected));}
function checkOutput(p:Pose,key:string,value:unknown){
 if(Array.isArray(value)&&p.anchors[key]){value.forEach((n,i)=>{if(typeof n==='number')close(p.anchors[key]![i],n);});return;}
 const n=p.quantities[key];if(n){if(value===null)expect(n.valueSI).toBeNull();else if(typeof value==='number')close(n.valueSI,value,n.unitSI==='rad'||n.unitSI==='1'?1e-9:n.unitSI==='m²'?1e-12:1e-10);return;}
 if(key==='radii'||key==='intercepts'){if(Array.isArray(value))value.forEach((x,i)=>{if(typeof x==='number')close(p[key][i]?.valueSI,x);else if(x===null)expect(p[key][i]?.valueSI).toBeNull();});}
}
describe('M07 pinned independent reference cases',()=>{
 it('retains 32 current and six activity records',()=>{expect(refs.records).toHaveLength(32);expect(refs.additionalActivityCases).toHaveLength(6);});
 for(const f of [...refs.records,...refs.additionalActivityCases])it(f.caseId,async()=>{
  const r=await run(f.snapshot.parametersSI),p=query(r,f.queryRad);
  if(f.mode==='W'){expect(r.result.status).toBe('unsupported');expect(p.status).toBe('unsupported');expect(p.data).toBeUndefined();return;}
  expect(r.result.status).toBe(f.expectedRunStatus);expect(p.status).toBe(f.expectedQueryStatus);
  if(p.status==='valid'||p.status==='event-limited')for(const [k,v] of Object.entries(f.expectedOutputsSI))checkOutput(p.data,k,v);
  else expect(p.data).toBeUndefined();
 });
 it('canonical event sides, exact guard boundaries and geometry separation',async()=>{
  const runs=new Map<number,Awaited<ReturnType<typeof run>>>();
  for(const e of refs.adversarialReference.eventSideCases){if(!runs.has(e.cm))runs.set(e.cm,await run({crankSI:e.cm/1000}));expect(query(runs.get(e.cm)!,e.requestedRad).status).toBe(e.referenceStatus);}
  for(const e of refs.adversarialReference.selectedCoordinateCases){const r=await run({crankSI:e.cm/1000}),p=query(r,e.qRad);expect(p.status).toBe('valid');if(p.status==='valid'){close(p.data.quantities.h?.valueSI,e.h);close(p.data.quantities.separation?.valueSI,e.sep);}}
  for(const row of refs.adversarialReference.nearestGuard.rows){const [mm,q,,,h,sep]=row;const r=await run({crankSI:mm!/1000}),p=query(r,q!);expect(p.status).toBe('valid');if(p.status==='valid'){close(p.data.quantities.h?.valueSI,h!);close(p.data.quantities.separation?.valueSI,sep!);}}
 });
 it('Peaucellier all three grids retain regular counts and sampled spans; excluded-side guard rows are explicitly separate',async()=>{
  for(const f of refs.referenceSweeps.peaucellier){const r=await run({crankSI:f.crankSI});if(f.crankSI===.06){expect(r.result.status).toBe('infeasible');expect(sampleRun(r)).toHaveLength(0);continue;}
   if(r.result.status!=='valid'&&r.result.status!=='event-limited')throw Error('Expected admitted run');
   for(const [i,ref] of f.grids.entries()){const g=r.result.data.grids[i]!;expect(g.regularCount).toBe(ref.regularRows);expect(g.count).toBeLessThanOrEqual(750);expect(g.count).toBeGreaterThanOrEqual(ref.totalRows);if(ref.S!==null)close(g.S.valueSI,ref.S);for(const [k,s] of ref.segmentSpansM.entries())if(s!==null)close(g.segmentSpans[k]?.valueSI,s);}
  }
 });
 it('toggle and steering tiny-angle validity',async()=>{
  const t=await run({linkSI:.1}),s=await run({trackSI:1.5,wheelbaseSI:3,turnSide:'left'});
  for(const f of refs.adversarialReference.toggleNearAlignment){const p=query(t,f.qRad);expect(p.status).toBe(f.ratio===null?'event-limited':'valid');if(p.status==='valid'||p.status==='event-limited'){if(f.ratio===null)expect(p.data.quantities.signedRatio?.valueSI).toBeNull();else close(p.data.quantities.signedRatio?.valueSI,f.ratio,1e-9);}}
  for(const f of refs.adversarialReference.steeringNearZero){const p=query(s,f.qRad);expect(p.status).toBe('valid');if(p.status==='valid'){close(p.data.quantities.outerRad?.valueSI,f.outerRad,1e-9);if(f.R===null)expect(p.data.quantities.R?.valueSI).toBeNull();else close(p.data.quantities.R?.valueSI,f.R);if(f.qRad>0&&f.stableDifferenceRad===0)expect(p.data.quantities.differenceRad?.status).toBe('singular');else close(p.data.quantities.differenceRad?.valueSI,f.stableDifferenceRad,1e-9);}}
 });
 it('strict SI and snapshot metadata rejection',async()=>{for(const invalid of [{crankSI:.059},{crankSI:.1001},{crankSI:.1,extra:0},{linkSI:.049},{linkSI:NaN},{trackSI:.7,wheelbaseSI:0,turnSide:'left'},{rockerSI:.101,shape:'W1',halfWindowRad:10*DEG}])expect(specialModel.validate(invalid).ok).toBe(false);
  expect(()=>validateSnapshot({...snapshot({crankSI:.1}),modelVersion:'unknown'})).toThrow();expect(query(await run({crankSI:.1}),Infinity).status).toBe('invalid-input');
 });
});
