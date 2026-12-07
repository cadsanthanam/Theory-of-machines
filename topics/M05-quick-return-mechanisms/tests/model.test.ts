import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {solve,query,snapshot,grid,phaseAt,targetDimension,designAccept,TAU} from '../model';
import type {Mode,Parameters,MechanismRun} from '../model';
import type {Snapshot} from '../../../src/shared/scientific-run';
type RefValue=number|string|null|readonly number[];
type RefCase={id:string;snapshot:Snapshot<Parameters>;expected:Record<string,RefValue>;queries:(Record<string,RefValue>&{theta:number;phase:string})[]};
type BadCase={id:string;snapshot:Snapshot<Parameters>;expectedStatus:string};
const f=JSON.parse(readFileSync(new URL('../draft/fixtures.json',import.meta.url),'utf8')) as {
 cases:RefCase[];admissionCases:BadCase[];reachBoundaryCases:BadCase[];
 nonFiniteAndSchemaCases:{baseSnapshot:Snapshot<Parameters>;scalarRecords:{id:string;inputRepresentation:string;expected:string}[];metadataRecords:{id:string;input:Record<string,unknown>;expected:string}[]};
 queryRangeCases:{records:{id:string;inputRepresentation:string;inputType:string;expected:string}[]};
 designAcceptance:{id:string;target:number;tolerance:number;accepted:boolean;actualQ:number;stroke_m:number}[];
 timingCase:{inputs:{cutAngle:number;returnAngle:number;omega:number;stroke:number};expected:Record<string,number>};
};
const mode=(s:Snapshot<Parameters>)=>s.modelId as Mode;
function fixture(id:string):RefCase{const c=f.cases.find(x=>x.id===id);if(!c)throw Error(id);return c;}
function run(c:RefCase):MechanismRun{return {input:c.snapshot,runId:'test-only',result:solve(mode(c.snapshot),c.snapshot)};}
function data(r:MechanismRun){if(r.result.status!=='valid')throw Error(r.result.status);return r.result.data;}
function at(r:MechanismRun,t:number){const q=query(mode(r.input),r,t);if(q.status!=='valid')throw Error(q.status);return q.data;}
function unwrap(x:unknown):unknown{return x!==null&&typeof x==='object'&&'valueSI' in x?x.valueSI:x;}
function cmp(actual:unknown,expected:RefValue,key:string):void{
 actual=unwrap(actual);
 if(Array.isArray(expected)){expect(Array.isArray(actual)).toBe(true);expect((actual as unknown[]).length).toBe(expected.length);expected.forEach((v,i)=>cmp((actual as unknown[])[i],v,key));return;}
 if(typeof expected!=='number'){expect(actual??null).toBe(expected);return;}
 expect(typeof actual).toBe('number');const n=actual as number;
 const angle=/theta|Angle/.test(key),atol=angle||/Velocity|normalizedClosure/.test(key)?1e-9:1e-10;
 if(key==='normalizedClosure'){expect(n).toBeGreaterThanOrEqual(0);expect(n).toBeLessThanOrEqual(1e-9);return;}
 if(key==='slotAngle'){expect(n).toBeGreaterThanOrEqual(-Math.PI);expect(n).toBeLessThan(Math.PI);const diff=Math.atan2(Math.sin(n-expected),Math.cos(n-expected));expect(Math.abs(diff)).toBeLessThanOrEqual(atol+1e-8*Math.abs(expected));return;}
 expect(Math.abs(n-expected),key).toBeLessThanOrEqual(atol+1e-8*Math.abs(expected));
}
// Independent oracle: solve the two scalar constraints by bisection, not the model's closed forms.
function bisect(lo:number,hi:number,fn:(x:number)=>number):number{
 for(let j=0;j<80;j++){const mid=(lo+hi)/2;if(fn(mid)>0)hi=mid;else lo=mid;}return (lo+hi)/2;
}
function independent(p:Parameters,m:Mode,t:number){
 const cy=m==='M05-CSL'?p.d:-p.d,bx=p.r*Math.cos(t),by=cy+p.r*Math.sin(t);
 const a=bisect(0,2*p.L/Math.hypot(bx,by),z=>(z*bx)**2+(z*by)**2-p.L**2)*(m==='M05-CSL'?1:-1);
 const px=a*bx,py=a*by,h=m==='M05-CSL'?p.L:0;
 const horizontal=bisect(0,p.rodLength,z=>z*z+(h-py)**2-p.rodLength**2);
 return {B:[bx,by],P:[px,py],R:[px+horizontal,h]};
}
describe('M05 pinned scientific references',()=>{
 it('preserves the exact reference inventory',()=>{expect(f.cases).toHaveLength(35);expect(f.cases.reduce((n,c)=>n+c.queries.length,0)).toBe(241);expect(f.admissionCases).toHaveLength(20);expect(f.reachBoundaryCases).toHaveLength(8);expect(f.designAcceptance).toHaveLength(6);});
 for(const c of f.cases)it(c.id+' cycle and every reference query',()=>{
  const r=run(c),d=data(r);
  for(const [k,v] of Object.entries(c.expected))cmp(d[k as keyof typeof d],v,k);
  for(const p of c.queries){
   const t=p.phase==='reversal-min'&&p.theta!==TAU?d.thetaMin!.valueSI:p.phase==='reversal-max'?d.thetaMax!.valueSI:p.theta;
   const q=at(r,t);
   for(const [k,v] of Object.entries(p))cmp(q[k as keyof typeof q],v,k);
   const oracle=independent(c.snapshot.parametersSI,mode(c.snapshot),p.theta);
   for(const k of ['B','P','R'] as const)cmp(q[k],oracle[k],k);
  }
 });
 for(const c of [...f.admissionCases,...f.reachBoundaryCases])it(c.id+' exact admission classification',()=>expect(solve(mode(c.snapshot),c.snapshot).status).toBe(c.expectedStatus));
 for(const c of f.nonFiniteAndSchemaCases.scalarRecords)it('scalar '+c.id,()=>{
  const p=JSON.parse(c.inputRepresentation) as Record<string,unknown>;
  if(c.id==='NaN')p.r=NaN;if(c.id==='Infinity')p.omega=Infinity;
  expect(solve('M05-CSL',{...f.nonFiniteAndSchemaCases.baseSnapshot,parametersSI:p}).status).toBe(c.expected);
 });
 for(const c of f.nonFiniteAndSchemaCases.metadataRecords)it('metadata '+c.id,()=>expect(solve('M05-CSL',{...f.nonFiniteAndSchemaCases.baseSnapshot,...c.input}).status).toBe(c.expected));
 for(const c of f.queryRangeCases.records)it('query '+c.inputType+' '+c.inputRepresentation,()=>{
  const t=c.inputType==='number'?Number(c.inputRepresentation):c.inputType==='null'||c.inputType==='object'?null:c.inputRepresentation;
  expect(query('M05-CSL',run(fixture('F-C1')),t as number).status).toBe(c.expected);
 });
 it('rejects accessor, unknown and non-plain input shapes',()=>{
  const s=fixture('F-C1').snapshot,p={...s.parametersSI};Object.defineProperty(p,'r',{get:()=>.12,enumerable:true});
  expect(solve('M05-CSL',{...s,parametersSI:p}).status).toBe('invalid-input');
  expect(solve('M05-CSL',{...s,extra:true}).status).toBe('invalid-input');
  expect(solve('M05-CSL',{...s,parametersSI:Object.assign(Object.create(null),s.parametersSI)}).status).toBe('invalid-input');
 });
});
describe('M05 exact events, independent geometry and properties',()=>{
 for(const c of f.cases)it(c.id+' refined grids, closure, monotonicity and seam',()=>{
  const r=run(c),d=data(r);
  for(const count of [360,720,1440]){
   const g=grid(d.thetaMin?.valueSI??null,d.thetaMax?.valueSI??null,count);
   expect(g[0]).toBe(0);expect(g.at(-1)).toBe(TAU);expect(g.length).toBeGreaterThanOrEqual(count+1);expect(g.length).toBeLessThanOrEqual(count+3);
   for(const e of d.events)expect(g.includes(e.coordinateSI)).toBe(true);
   let lo=Infinity,hi=-Infinity,previous:number|undefined;
   for(let i=0;i<g.length;i++){
    const t=g[i]!,q=at(r,t),x=q.ramX.valueSI;
    expect(q.normalizedClosure.valueSI).toBeLessThanOrEqual(1e-9);
    lo=Math.min(lo,x);hi=Math.max(hi,x);
    if(previous!==undefined){expect(t).toBeGreaterThan(g[i-1]!);const phase=phaseAt(d,(t+g[i-1]!)/2);if(phase==='cutting')expect(x-previous).toBeLessThanOrEqual(1e-10);if(phase==='returning')expect(previous-x).toBeLessThanOrEqual(1e-10);}
    previous=x;
   }
   cmp(hi-lo,d.stroke.valueSI,'stroke');
  }
  cmp(at(r,0).R,at(r,TAU).R,'seam');
  cmp(at(r,TAU).elapsed,d.period.valueSI,'time');
  for(const e of d.events){expect(at(r,e.coordinateSI).phase).toBe(e.kind);for(const t of [e.coordinateSI-1e-13,e.coordinateSI+1e-13])if(t>=0&&t<=TAU)expect(at(r,t).phase).not.toMatch(/^reversal/);}
 });
 it('F-P1 speed invariance and radius sensitivity',()=>{
  const a=run(fixture('F-C1')),b=run(fixture('F-C1N')),c=run(fixture('F-C1R'));
  for(const t of [0,.3,1,2,4,TAU])cmp(at(a,t).R,at(b,t).R,'R');
  cmp(data(a).stroke,data(b).stroke.valueSI,'stroke');cmp(data(a).ratio,data(b).ratio.valueSI,'ratio');cmp(data(a).cutTime.valueSI!/2,data(b).cutTime.valueSI,'time');cmp(data(a).returnTime.valueSI!/2,data(b).returnTime.valueSI,'time');expect(data(c).stroke.valueSI).not.toBe(data(a).stroke.valueSI);
 });
 it('F-P2 scaling both mechanisms',()=>{for(const [base,scaled] of [['F-C1','F-Cscale'],['F-W1','F-Wscale']] as const){
  const a=run(fixture(base)),b=run(fixture(scaled));for(const t of [0,.5,2,4,TAU])for(const k of ['O','C','B','P','R'] as const)cmp(at(b,t)[k],at(a,t)[k].map(x=>1.5*x),k);
  cmp(data(b).ratio,data(a).ratio.valueSI,'ratio');cmp(data(b).period,data(a).period.valueSI,'period');cmp(data(b).slotDistanceMax,1.5*data(a).slotDistanceMax.valueSI,'slotDistanceMax');
 }});
 it('F-P4 ideal and typed inverse solutions remain different snapshots',()=>{for(const [ideal,typed] of [['F-C4','F-C4typed'],['F-W4','F-W4typed']] as const){const a=run(fixture(ideal)),b=run(fixture(typed));expect(a.input.parametersSI).not.toEqual(b.input.parametersSI);expect(Math.abs(data(b).ratio.valueSI!-1.8)).toBeLessThanOrEqual(.01);const x=targetDimension(mode(a.input),a.input.parametersSI,1.8);expect(x.status).toBe('valid');if(x.status==='valid')cmp(x.data.parametersSI[mode(a.input)==='M05-CSL'?'r':'d'],a.input.parametersSI[mode(a.input)==='M05-CSL'?'r':'d'],'length');}});
 for(const c of f.designAcceptance)it(c.id+' unrounded design acceptance',()=>{const r=run(fixture(c.id));cmp(data(r).ratio,c.actualQ,'ratio');cmp(data(r).stroke,c.stroke_m,'stroke');expect(designAccept(r,mode(r.input),{},c.target,c.tolerance)).toBe(c.accepted);});
 it('F-T1 independent arithmetic',()=>{const {cutAngle,returnAngle,omega,stroke}=f.timingCase.inputs,e=f.timingCase.expected,tc=cutAngle/omega,tr=returnAngle/omega;for(const [k,v] of Object.entries({period:(cutAngle+returnAngle)/omega,ratio:tc/tr,cutTime:tc,returnTime:tr,meanCutVelocity:-stroke/tc,meanReturnVelocity:stroke/tr}))cmp(v,e[k]!,k);});
 it('zero states, excluded rate and original Whitworth replacement',()=>{
  const c=data(run(fixture('F-C0'))),w=data(run(fixture('F-W0')));expect(c.stroke.valueSI).toBe(0);expect(c.ratio.status).toBe('underdetermined');expect(c.events).toHaveLength(0);expect(w.ratio.valueSI).toBe(1);expect(w.stroke.valueSI).toBeGreaterThan(0);
  const original=data(run(fixture('F-W1')));cmp(original.stroke,.12,'stroke');
  expect(()=>snapshot('M05-CSL',{...fixture('F-C1').snapshot.parametersSI,omega:0})).toThrow();
 });
});

describe('P2-R exact edge and inverse regression',()=>{
 it('tiny positive Whitworth separation preserves separate zero and reversal grid coordinates',()=>{
  const r=run(fixture('F-Wtiny')),d=data(r),min=d.thetaMin!.valueSI;
  expect(min).toBeGreaterThan(0);expect(min).toBeLessThan(1e-10);
  expect(d.sampleAngles).toContain(0);expect(d.sampleAngles).toContain(min);
  expect(at(r,0).phase).toBe('cutting');expect(at(r,min).phase).toBe('reversal-min');
  expect(at(r,min/2).phase).toBe('cutting');expect(at(r,min*1.5).phase).toBe('returning');
 });
 it('exact quarter-cycle and seam phases in coaxial Whitworth',()=>{
  const r=run(fixture('F-W0'));expect(at(r,0).phase).toBe('reversal-min');expect(at(r,TAU).phase).toBe('reversal-min');
  expect(at(r,Math.PI).phase).toBe('reversal-max');expect(at(r,Math.PI/2).direction).toBe(1);expect(at(r,3*Math.PI/2).direction).toBe(-1);
 });
 it('inverse target domain, fixed dimensions and unrounded P009 acceptance',()=>{
  for(const id of ['F-C5typed','F-W5typed','F-P009insideC','F-P009outsideC','F-P009outsideW']){
   const r=run(fixture(id)),modeId=mode(r.input),p=r.input.parametersSI,fixed=modeId==='M05-CSL'?{d:p.d,L:p.L,rodLength:p.rodLength,omega:p.omega}:{r:p.r,L:p.L,rodLength:p.rodLength,omega:p.omega};
   expect(designAccept(r,modeId,fixed,2.5,.01)).toBe(!id.includes('outside'));
   expect(designAccept(r,modeId,{...fixed,L:p.L+.001},2.5,.01)).toBe(false);
   expect(targetDimension(modeId,p,NaN).status).toBe('invalid-input');
   expect(targetDimension(modeId,p,.99).status).toBe('invalid-input');
   expect(targetDimension(modeId,p,100).status).not.toBe('valid');
  }
 });
});
