// The common part of the Chapter 2 run adapters (master S2): one length rule, coordinate bounds, reachable ranges, solver settings and
// upstream model versions in the run ID, and recorded settings that must be the ones the models really use.
import {readFileSync} from 'node:fs';
import {beforeEach,describe,expect,it,vi} from 'vitest';
// Every angle at which a model asks for a position, in order. The answers are untouched.
const asked=vi.hoisted(()=>[] as number[]);
vi.mock('../../topics/M03-four-bar/model',async original=>{const m=await original<typeof import('../../topics/M03-four-bar/model')>();return {...m,queryAt:(x:Parameters<typeof m.queryAt>[0],t:number)=>{asked.push(t);return m.queryAt(x,t);}};});
vi.mock('../../topics/M04-single-slider-crank-inversions/model',async original=>{const m=await original<typeof import('../../topics/M04-single-slider-crank-inversions/model')>();return {...m,queryAt:(x:Parameters<typeof m.queryAt>[0],t:number)=>{asked.push(t);return m.queryAt(x,t);}};});
vi.mock('../../topics/M05-quick-return-mechanisms/model',async original=>{const m=await original<typeof import('../../topics/M05-quick-return-mechanisms/model')>();return {...m,cslPose:(r:Parameters<typeof m.cslPose>[0],t:number)=>{asked.push(t);return m.cslPose(r,t);}};});
import {defineSweptRun,millimetres,recordedMetres,wholeRange} from '../../src/shared/plant/bench/runAdapter';
import type {RunSource,Upstream} from '../../src/shared/plant/bench/runAdapter';
import {metadata as m03} from '../../topics/M03-four-bar/topic';
import {metadata as m04} from '../../topics/M04-single-slider-crank-inversions/topic';
import {metadata as m05} from '../../topics/M05-quick-return-mechanisms/topic';
import {metadata as m07} from '../../topics/M07-special-linkages/topic';
import {metadata as k01} from '../../topics/K01-relative-velocity-four-bar/topic';
import {metadata as k02} from '../../topics/K02-slider-crank-velocity/topic';
import {metadata as k03} from '../../topics/K03-compound-linkage-velocity/topic';
import {metadata as k04} from '../../topics/K04-instantaneous-centres/topic';
import {metadata as k05} from '../../topics/K05-four-bar-acceleration/topic';
import {metadata as k06} from '../../topics/K06-slider-crank-acceleration/topic';
import {metadata as k07} from '../../topics/K07-coriolis-acceleration/topic';
import {queryAt as fourBarPosition,runOf} from '../../topics/M03-four-bar/model';
import {peakRockerEndSpeed,velocitiesAt} from '../../topics/K01-relative-velocity-four-bar/model';
import {peakPistonSpeed,stationaryAngle} from '../../topics/K02-slider-crank-velocity/model';
import {peakRamSpeeds,PRESET} from '../../topics/K03-compound-linkage-velocity/model';
import {fourBarCentres} from '../../topics/K04-instantaneous-centres/model';
import {fourBarVelocityRun} from '../../topics/K01-relative-velocity-four-bar/run';
import {sliderCrankVelocityRun} from '../../topics/K02-slider-crank-velocity/run';
import {shaperVelocityRun} from '../../topics/K03-compound-linkage-velocity/run';
import {clampCentresRun,engineCentresRun,fourBarCentresRun,wheelRun} from '../../topics/K04-instantaneous-centres/run';
import {fourBarAccelerationRun} from '../../topics/K05-four-bar-acceleration/run';
import {sliderCrankAccelerationRun} from '../../topics/K06-slider-crank-acceleration/run';
import {armRun,shaperAccelerationRun} from '../../topics/K07-coriolis-acceleration/run';

beforeEach(()=>{asked.length=0;});
const bars={crankM:0.03,couplerM:0.06,rockerM:0.07,frameM:0.08,omega2RadS:10},shaper={centreDistanceM:0.2,crankM:0.1,leverM:0.18,rodM:0.27,omegaRadS:Math.PI};
type Input=Record<string,number>;
interface Swept{run(p:Input):Promise<{runId:string;input:{parametersSI:Input;solverConfig:Record<string,unknown>}}>;source(p:Input):RunSource;model:{query(r:unknown,x:number):{status:string;data?:unknown;diagnostics:{code:string;message:string}[]}}}
const swept=(a:unknown)=>a as Swept;
const ANGLE:{name:string;adapter:Swept;input:Input}[]=[
  {name:'K01',adapter:swept(fourBarVelocityRun),input:{...bars,branch:1,couplerFraction:0.5}},
  {name:'K02',adapter:swept(sliderCrankVelocityRun),input:{crankM:0.04,rodM:0.14,omegaRadS:100}},
  {name:'K03',adapter:swept(shaperVelocityRun),input:shaper},
  {name:'K04 engine',adapter:swept(engineCentresRun),input:{crankM:0.04,rodM:0.14,omegaRadS:100}},
  {name:'K04 four-bar',adapter:swept(fourBarCentresRun),input:bars},
  {name:'K05',adapter:swept(fourBarAccelerationRun),input:{...bars,branch:1,alpha2RadS2:0}},
  {name:'K06',adapter:swept(sliderCrankAccelerationRun),input:{crankM:0.04,rodM:0.14,omegaRadS:100,alphaRadS2:0}},
  {name:'K07 shaper',adapter:swept(shaperAccelerationRun),input:shaper},
];
/** The next double above a positive number. */
const above=(x:number)=>{const v=new DataView(new ArrayBuffer(8));v.setFloat64(0,x);v.setBigUint64(0,v.getBigUint64(0)+1n);return v.getFloat64(0);};

describe('one rule for lengths a model takes in millimetres',()=>{
  it('the same millimetres always mean the same recorded metres, and the other way round',()=>{
    let seed=1;const random=()=>(seed=(seed*48271)%2147483647)/2147483647;
    const metres=[...Array.from({length:3000},(_,i)=>i/10/1000),...Array.from({length:20000},()=>0.001+random()*2)];
    for(const m of metres)for(const x of [m,above(m||0.1)]){
      const kept=recordedMetres(x);
      expect(recordedMetres(kept)).toBe(kept);expect(millimetres(kept)).toBe(millimetres(x));
      expect(Math.abs(kept-x)).toBeLessThanOrEqual(5e-15*x);
    }
    for(let i=0;i<2000;i++){const a=metres[3000+i]!,b=above(a);expect(millimetres(a)===millimetres(b)).toBe(recordedMetres(a)===recordedMetres(b));}
    for(let i=100;i<=3000;i++)expect(millimetres(i/10/1000)).toBe(i/10);
  });
  it.each(ANGLE)('$name: a length one step of rounding away gives the same run ID, and the run records what the model received',async({adapter,input})=>{
    const id=(await adapter.run(input)).runId,lengths=Object.keys(input).filter(k=>k.endsWith('M'));
    expect(lengths.length).toBeGreaterThan(1);
    for(const key of lengths){
      const near=above(input[key]!);expect(near).not.toBe(input[key]);
      const run=await adapter.run({...input,[key]:near});
      expect(run.runId,key).toBe(id);expect(run.input.parametersSI).toEqual(input);
    }
  });
  it('0.043 m and the next double above it, the pair the review found',async()=>{
    const input={...ANGLE[0]!.input,crankM:0.043},other=await fourBarVelocityRun.run({...input,crankM:0.043000000000000003} as never);
    expect(0.043000000000000003).not.toBe(0.043);
    expect(other.runId).toBe((await fourBarVelocityRun.run(input as never)).runId);expect(other.input.parametersSI.crankM).toBe(0.043);
  });
});

describe('coordinate bounds',()=>{
  it.each(ANGLE)('$name: an angle just outside 0 to 2 pi is refused for the angle, not for the lengths; both ends are accepted',async({adapter,input})=>{
    const run=await adapter.run(input);
    for(const x of [above(2*Math.PI),-1e-15,-Number.MIN_VALUE]){
      const q=adapter.model.query(run,x);
      expect(q.status).toBe('invalid-input');expect(q).not.toHaveProperty('data');
      expect(q.diagnostics).toHaveLength(1);expect(q.diagnostics[0]!.code).toBe('outside-coordinate-range');expect(q.diagnostics[0]!.message).toMatch(/^The crank angle/);
    }
    for(const x of [0,2*Math.PI])expect(adapter.model.query(run,x).status).toBe('valid');
  });
  it('K07 arm: the block distance found by subtraction may miss its bound by a rounding step, and by no more',async()=>{
    const run=await armRun.run({omegaRadS:2,slideMS:-0.5}),x=0.3-0.25;
    expect(x).toBeLessThan(0.05);
    expect(armRun.model.query(run,x).status).toBe('valid');
    for(const far of [0.05-1e-12,1+1e-12])expect(armRun.model.query(run,far).diagnostics[0]!.code).toBe('outside-coordinate-range');
  });
  it('K07 arm: the speed limits hold just above them',async()=>{
    for(const p of [{omegaRadS:100,slideMS:10},{omegaRadS:-100,slideMS:-10}])expect((await armRun.run(p)).result.status).toBe('valid');
    for(const p of [{omegaRadS:above(100),slideMS:1},{omegaRadS:-above(100),slideMS:1},{omegaRadS:100.9,slideMS:1}])await expect(armRun.run(p)).rejects.toMatchObject({status:'invalid-input',message:'The arm speed must be at most 100 rad/s in size.'});
    for(const p of [{omegaRadS:1,slideMS:above(10)},{omegaRadS:1,slideMS:-above(10)}])await expect(armRun.run(p)).rejects.toMatchObject({status:'invalid-input',message:'The sliding speed must be at most 10 m/s in size.'});
  });
});

describe('reachable range of a four-bar whose crank cannot turn fully (50, 40, 30, 100 mm)',()=>{
  const partial={crankM:0.05,couplerM:0.04,rockerM:0.03,frameM:0.1,omega2RadS:10},input={lengthsMm:[50,40,30,100],groundIndex:4,inputIndex:1,branch:1,couplerU:0.5,couplerV:0} as const;
  it.each([['K01',swept(fourBarVelocityRun),{...partial,branch:1,couplerFraction:0.5}],['K04',swept(fourBarCentresRun),partial],['K05',swept(fourBarAccelerationRun),{...partial,branch:1,alpha2RadS2:0}]] as [string,Swept,Input][])('%s: not periodic, and the ends belong to the range because M03 has a position there',async(_n,adapter,p)=>{
    const domain=runOf(input).domain!,run=await adapter.run(p) as unknown as {result:{status:string;data:unknown}};
    expect(domain.fullAngularCoverage).toBe(false);expect(domain.intervals.length).toBeGreaterThan(0);
    for(const end of domain.intervals.flat())expect(['valid','event-limited']).toContain(fourBarPosition(input,end).status);
    expect(run.result.status).toBe('event-limited');
    expect(run.result.data).toEqual({coordinate:'crank angle',unitSI:'rad',periodic:false,
      intervals:domain.intervals.map(([minSI,maxSI])=>({minSI,maxSI,includeMin:true,includeMax:true})),events:domain.events.map(e=>({atSI:e.theta,kind:e.kind}))});
  });
});

describe('the run ID follows the solver settings and the upstream models',()=>{
  const place={label:'place',unitSI:'rad',minSI:0,maxSI:1} as const;
  const make=(grid:number,upstream:Upstream)=>defineSweptRun({topicId:'K99',modelId:'typed',modelVersion:'0.1.0',conventionId:'K-xy-ccw-v1',parameters:{gapM:{label:'gap',unitSI:'m'}},
    solver:{grid:{label:'grid',unitSI:'1',value:grid}},upstream,coordinate:place,refuse:()=>null,solve:()=>wholeRange(place,false),at:()=>({status:'valid',data:{},diagnostics:[]})});
  it('an adapter with another setting or another upstream version gives another run ID for the same input',async()=>{
    const id=async(grid:number,upstream:Upstream)=>(await make(grid,upstream).run({gapM:0.1})).runId,M03={topicId:'M03',apiVersion:'0.1.0'};
    const ids=await Promise.all([id(9,[M03]),id(10,[M03]),id(9,[{...M03,apiVersion:'0.1.1'}]),id(9,[{...M03,topicId:'M04'}]),id(9,[])]);
    expect(new Set(ids).size).toBe(ids.length);expect(await id(9,[M03])).toBe(ids[0]);
  });
  // topics may import only each other's model, so the adapters read the declared versions; here they are compared with the owners' own manifests
  const own:Record<string,string>=Object.fromEntries([m03,m04,m05,m07,k01,k02,k03].map(m=>[m.id,m.modelApiVersion]));
  const arm=swept(armRun),wheel=wheelRun as unknown as Swept;
  it.each([
    [k01,[[ANGLE[0]!,['M03']]]],[k02,[[ANGLE[1]!,['M04']]]],[k03,[[ANGLE[2]!,['M05']]]],
    [k04,[[ANGLE[3]!,['M04']],[ANGLE[4]!,['M03']],[{adapter:wheel,input:{radiusM:0.1,centreSpeedMS:1}},[]],[{adapter:swept(clampCentresRun),input:{}},['M07']]]],
    [k05,[[ANGLE[5]!,['K01','M03']]]],[k06,[[ANGLE[6]!,['K02','M04']]]],[k07,[[ANGLE[7]!,['K03','M05']],[{adapter:arm,input:{omegaRadS:2,slideMS:0.5}},[]]]],
  ] as [{id:string;modelDependencies:readonly {topicId:string}[]},[{adapter:Swept;input:Input},string[]][]][])('$id records the version each upstream topic gives itself, and covers all it declares',async(meta,runs)=>{
    const seen=new Set<string>();
    for(const [{adapter,input},owners] of runs){
      const {solverConfig}=(await adapter.run(input)).input,found=Object.entries(solverConfig).filter(([k])=>/^model[A-Z]\d\d$/.test(k));
      expect(Object.fromEntries(found)).toEqual(Object.fromEntries(owners.map(o=>['model'+o,own[o]])));
      owners.forEach(o=>seen.add(o));
      for(const o of owners)expect(adapter.source(input).solver['model'+o]!.label).toBe(`version of the ${o} model used`);
    }
    expect([...seen].sort()).toEqual(meta.modelDependencies.map(d=>d.topicId).sort());
  });
});

describe('recorded solver settings are the ones the models use',()=>{
  const settings=(a:Swept,input:Input)=>Object.fromEntries(Object.entries(a.source(input).solver).map(([k,s])=>[k,s.value])) as Record<string,number>;
  const G=(Math.sqrt(5)-1)/2,steps=(width:number,tolerance:number)=>{let n=0;for(let w=width;w>tolerance;w*=G)n++;return n;};
  /** A cap that never takes effect changes no result, so only the model's text can show it. */
  const caps=(path:string,s:Record<string,number>)=>expect(readFileSync(path,'utf8')).toMatch(new RegExp(`for \\(let i = 0; i < ${s.peakIterations} && b - a > ${s.peakTolerance}; i\\+\\+\\)`));
  const spacing=(count:number,step:number)=>{for(let i=1;i<count;i++)expect(asked[i]!-asked[i-1]!).toBeCloseTo(step,12);};
  it('K01: the grid and every refinement step of the search for the greatest speed',()=>{
    const s=settings(ANGLE[0]!.adapter,ANGLE[0]!.input),peak=peakRockerEndSpeed([30,60,70,80],10)!;
    // the grid, two first points, one per refinement step, and the answer itself
    expect(asked).toHaveLength(s.peakGrid!+2+s.peakIterations!+1);spacing(s.peakGrid!,2*Math.PI/s.peakGrid!);
    expect(peak).toEqual(peakRockerEndSpeed([30,60,70,80],10,s.peakGrid));
    expect(velocitiesAt([30,60,70,80],peak.theta,10).status).toBe('valid');
  });
  it('K02: the grid over half a turn, the stopping width, the cap, and the analytic angle that replaces the refined one',()=>{
    const s=settings(ANGLE[1]!.adapter,ANGLE[1]!.input),half=s.peakGrid!/2; peakPistonSpeed(41,140,99); // lengths no other call has cached
    spacing(half+1,2*Math.PI/s.peakGrid!);expect(asked[half]).toBeCloseTo(Math.PI,12);
    const n=steps(4*Math.PI/s.peakGrid!,s.peakTolerance!);
    expect(n).toBeLessThan(s.peakIterations!);
    // the grid, two first points, the steps, the lengths check inside stationaryAngle, and the answer itself
    expect(asked).toHaveLength(half+1+2+n+1+1);caps('topics/K02-slider-crank-velocity/model.ts',s);
    expect(s.peakAngle).toMatch(/^analytic stationary angle/);
    for(const [r,l] of [[41,140],[40,100],[40,280],[60,61]] as const)expect(peakPistonSpeed(r,l,99)!.theta).toBe(stationaryAngle(r,l,99));
  });
  it('K03: the grid, the stopping width and the cap of the two searches',()=>{
    const s=settings(ANGLE[2]!.adapter,ANGLE[2]!.input);
    peakRamSpeeds(PRESET,Math.PI);
    spacing(s.peakGrid!,2*Math.PI/s.peakGrid!);
    const n=steps(4*Math.PI/s.peakGrid!,s.peakTolerance!);
    expect(n).toBeLessThan(s.peakIterations!);
    expect(asked).toHaveLength(s.peakGrid!+2*(2+n)+2);caps('topics/K03-compound-linkage-velocity/model.ts',s);
  });
  it('K04: the recorded assembly is the one the four-bar centres are found for',()=>{
    const recorded=settings(ANGLE[4]!.adapter,ANGLE[4]!.input).assembly as unknown as string,sign=({open:1,crossed:-1} as Record<string,1|-1>)[recorded]!;
    const at=(branch:1|-1)=>fourBarPosition({lengthsMm:[30,60,70,80],groundIndex:4,inputIndex:1,branch,couplerU:0.5,couplerV:0},1).B;
    expect(fourBarCentres([30,60,70,80],1,10).B).toEqual(at(sign));expect(at(sign===1?-1:1)).not.toEqual(at(sign));
  });
});
