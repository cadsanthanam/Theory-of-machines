import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {model,snapshot,home,TURN,radians} from '../model';
import type {Parameters,PositionRun} from '../model';
import {adjacent} from '../numeric';
import {PositionAdmission,queryPosition,capturePosition,verifyCapture} from '../run';

type Reference={id:string;inputs?:{mode:Parameters['mode'];r_m:number;l_m:number;e_m:number;branch:1|-1;q_rad:number};runStatus?:string;queryStatus:string;expected?:Record<string,unknown>;eventIndex?:number};
const source=JSON.parse(readFileSync(new URL('../draft/fixtures.json',import.meta.url),'utf8')) as {groups:Record<string,{records:Reference[]}>};
const cache=new Map<string,PositionRun>();
function solved(p:Parameters):PositionRun{
 const input=snapshot(p),key=JSON.stringify(input);
 const found=cache.get(key);if(found)return found;
 const run={input,result:model.solve(input),runId:'owner-unit-test-only'};cache.set(key,run);return run;
}
function near(actual:number|null|undefined,expected:number){expect(typeof actual).toBe('number');expect(Math.abs(actual!-expected)).toBeLessThanOrEqual(1e-10+1e-8*Math.abs(expected));}
describe('Pinned reference status and signed travel projection',()=>{
 it('preserves the 35 groups and 120 original grouped records',()=>{expect(Object.keys(source.groups)).toHaveLength(35);expect(Object.values(source.groups).reduce((n,g)=>n+g.records.length,0)).toBe(120);});
 for(const [group,g] of Object.entries(source.groups))for(const [index,ref] of g.records.entries()){
  const v=ref.inputs;if(!v)continue;
  it(group+' '+ref.id+' row '+index,()=>{
   const p={mode:v.mode,r:v.r_m,l:v.l_m,e:v.e_m,branch:v.branch},run=solved(p);
   if(ref.runStatus)expect(run.result.status).toBe(ref.runStatus);
   if(ref.runStatus==='infeasible'){expect(run.result.status).toBe('infeasible');return;}
   let q=v.q_rad;
   if(group==='F06'){
    expect(run.result.status).toBe('event-limited');if(run.result.status!=='event-limited')throw Error('Missing event catalogue');
    const event=run.result.data.events.filter(e=>e.kinds.includes('branch-meeting'))[(ref.eventIndex??0)-1];expect(event).toBeDefined();q=event!.qRad;
    expect(Math.abs(q-v.q_rad)).toBeLessThanOrEqual(1e-10);
   }
   const outcome=model.query(run,q);
   if(ref.queryStatus.startsWith('valid only if'))expect(['valid','nonconverged']).toContain(outcome.status);
   else expect(outcome.status).toBe(ref.queryStatus);
   const e=ref.expected??{},s=e.s_m??e.x_m;
   const reference=typeof s==='number'?s:s&&typeof s==='object'&&'value' in s?s.value:null;
   if(typeof reference==='number'&&outcome.status!=='nonconverged')near(outcome.data?.s,reference);
   if(group==='F06'){expect(outcome.data?.D).toBe(0);expect(outcome.data?.p).toBe(0);expect(outcome.data?.eventId).toBeTruthy();}
   if(group==='F35'&&ref.id==='F35-negative-underflow')expect(outcome.data?.D).toBeNull();
   if(outcome.status==='valid')expect(outcome.data.normalizedClosure).toBeLessThanOrEqual(1e-9);
  },20000);
 }
});
describe('Independent regular geometry and policy adversaries',()=>{
 for(const mode of ['frame','crank','rod','slider'] as const)it('agrees with independent Cartesian closure in '+mode,()=>{
  const r=.04,l=.12,e=mode==='frame'?.025:0,run=solved({mode,r,l,e,branch:1});
  expect(run.result.status).toBe('valid');if(run.result.status!=='valid')throw Error('No regular run');
  for(const deg of [13,37,81,139,211,307]){
   const q=radians(deg),out=model.query(run,q);expect(out.status).toBe('valid');if(out.status!=='valid')throw Error('Invalid pose');
   const {O,A,B,s}=out.data;if(!O||!A||!B)throw Error('Missing anchors');
   near(Math.hypot(A[0]-O[0],A[1]-O[1]),r);near(Math.hypot(B[0]-A[0],B[1]-A[1]),l);
   if(mode==='rod'){near(s,Math.hypot(l-r*Math.cos(q),r*Math.sin(q)));near(B[0],l);}
   else{const h=e-r*Math.sin(q),x=r*Math.cos(q)+Math.sqrt(l*l-h*h);near(s,x);if(mode==='frame'){near(B[0],x);near(B[1],e);}else if(mode==='crank'){near(B[0],x*Math.cos(q));near(B[1],x*Math.sin(q));}else{near(O[0],-x);near(B[0],0);}}
  }
 });
 it('rejects malformed dimensions, incompatible mode and invalid cursor',()=>{
  for(const p of [{...home(),r:0},{...home(),l:-.15},{...home(),r:NaN},{...home(),mode:'crank',e:.01},{...home(),mode:'rod',branch:-1},{...home(),extra:1}])expect(model.validate(p).ok).toBe(false);
  const run=solved(home());for(const q of [NaN,Infinity,-1,TURN+1])expect(model.query(run,q).status).toBe('invalid-input');
 });
 it('keeps adjacent ordinary queries distinct from an admitted event',()=>{
  const run=solved({mode:'frame',r:.1,l:.06,e:0,branch:1});
  if(run.result.status!=='event-limited')throw Error('Missing catalogue');
  const e=run.result.data.events.find(v=>v.kinds.includes('branch-meeting'))!;
  expect(model.query(run,e.qRad).data?.D).toBe(0);
  expect(model.query(run,adjacent(e.qRad,-1)).status).toBe('valid');
  expect(model.query(run,adjacent(e.qRad,1)).status).toBe('infeasible');
 });
 it('admission is latest-only; captures are immutable and imports recomputed',async()=>{
  const service=new PositionAdmission(),old=service.request(home()),current=service.request({...home(),mode:'slider'});
  expect((await old).kind).toBe('obsolete');const result=await current;
  if(result.kind!=='admitted')throw Error('No admitted run');
  expect(queryPosition(result.run,Math.PI/2).status).toBe('valid');
  expect(queryPosition({...result.run},0).status).toBe('invalid-input');
  const capture=capturePosition(result.run,Math.PI/2);expect(capture).not.toBeNull();
  expect(Object.isFrozen(capture!.pose)).toBe(true);
  expect(await verifyCapture(capture)).toEqual(capture);
  expect(await verifyCapture({...capture,runId:'forged'})).toBeNull();
 },20000);
});
