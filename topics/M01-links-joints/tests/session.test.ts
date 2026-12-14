import {it,expect} from 'vitest';
import {createRun,immutableJson} from '../../../src/shared/scientific-run';
import {LatestRunAdmission} from '../../../src/shared/run-admission';
import type {RunBuilder} from '../../../src/shared/run-admission';
import {JointSession} from '../session';
import {home,makeCase,pose,jointKeys,bound} from '../model';
import {jointModel,jointSnapshot,validateJointSnapshot} from '../run';
import type {JointParameters,JointDomain} from '../run';

const build:RunBuilder<JointParameters,JointDomain>=(input)=>createRun(input,validateJointSnapshot,jointModel.solve);
function deferred(){
  const pending:{signal:AbortSignal;release:()=>void}[]=[];
  const loader:RunBuilder<JointParameters,JointDomain>=(input,signal)=>new Promise((resolve,reject)=>{
    pending.push({signal,release:()=>{void build(input,signal).then(resolve,reject);}});
  });
  return {pending,loader};
}
it('admits only latest physical request even when obsolete computation ignores abort',async()=>{
  const {pending,loader}=deferred(),s=new JointSession(loader);
  const first=s.start(),second=s.commit(home('H')),third=s.commit(home('P'));
  expect(pending.map(x=>x.signal.aborted)).toEqual([true,true,false]);
  expect(s.getSnapshot().query).toBeNull();
  pending[2]!.release();await third;
  const ready=s.getSnapshot();expect(ready.settings.joint).toBe('P');expect(ready.query?.data.pM).toEqual([0,0,0]);
  pending[0]!.release();pending[1]!.release();await Promise.all([first,second]);
  expect(s.getSnapshot()).toBe(ready);
  s.stop();
});
it('rejects returned identity or input mismatch and permits explicit recovery',async()=>{
  const gate=new LatestRunAdmission<JointParameters,JointDomain>(),input=jointSnapshot(home());
  const wrong:RunBuilder<JointParameters,JointDomain>=async(i,signal)=>({...await build(i,signal),runId:'0'.repeat(64)});
  expect((await gate.request(input,wrong)).kind).toBe('failed');
  expect((await gate.request(input,async(_,signal)=>build(jointSnapshot(home('H')),signal))).kind).toBe('failed');
  expect((await gate.request(input,build)).kind).toBe('admitted');
  let fail=true;
  const s=new JointSession(async(i,signal)=>{if(fail)throw Error('Synthetic calculation failure');return build(i,signal);});
  await s.start();expect(s.getSnapshot().phase).toBe('failed');expect(s.getSnapshot().query).toBeNull();
  fail=false;await s.reset();expect(s.getSnapshot().phase).toBe('ready');s.stop();
});
it('uses one admitted run across cursor edits, playback frames and saved captures',async()=>{
  let builds=0;const s=new JointSession((i,signal)=>{builds++;return build(i,signal);},home('H'));
  await s.start();const id=s.getSnapshot().run?.runId;
  await s.editCoordinate('gRad',Math.PI/2);
  expect(s.capture().query.data.pM[2]).toBeCloseTo(.003,12);
  s.togglePlay();const history=s.getSnapshot().history.length;
  const epoch=s.getSnapshot().playbackEpoch;
  for(let i=1;i<=200;i++)s.tick(i*40,epoch);
  expect(s.getSnapshot().history.length).toBe(history);
  expect(s.getSnapshot().run?.runId).toBe(id);expect(builds).toBe(1);
  expect(()=>s.capture()).toThrow();
  s.pause();const capture=s.capture();
  expect(capture.cursorSI).toBe(s.getSnapshot().settings.q);
  expect(capture.query.data).toEqual(s.getSnapshot().query?.data);
  expect(capture.run.runId).toBe(id);s.stop();
});
it('suppresses every current query during invalid drafts and restores only after all are resolved',async()=>{
  const s=new JointSession(build,home('C'));await s.start();const id=s.getSnapshot().run?.runId;
  s.togglePlay();s.setInvalid('gRad',true);s.setInvalid('sM',true);
  expect(s.getSnapshot().playing).toBe(false);expect(s.getSnapshot().query).toBeNull();
  expect(()=>s.capture()).toThrow();s.togglePlay();expect(s.getSnapshot().playing).toBe(false);
  await s.editCoordinate('gRad',.5);
  expect(s.getSnapshot().invalid).toEqual(['sM']);expect(s.getSnapshot().query).toBeNull();
  s.setInvalid('sM',false);expect(s.getSnapshot().run?.runId).toBe(id);
  expect(s.getSnapshot().query?.data.pM).toEqual([0,0,0]);
  expect(s.getSnapshot().query?.data.R[0][0]).toBeCloseTo(Math.cos(.5),12);
  expect(Object.isFrozen(s.getSnapshot().query)).toBe(true);
  expect(Object.isFrozen(s.getSnapshot().query?.diagnostics)).toBe(true);
  s.stop();
});
it('caps undo history at 30 committed cases, excludes rejected drafts and restores exact cursor',async()=>{
  const s=new JointSession(build,home('H'));await s.start();
  for(let i=1;i<=35;i++)await s.editCoordinate('gRad',i/10);
  expect(s.getSnapshot().history).toHaveLength(30);
  await s.editCoordinate('gRad',100);
  expect(s.getSnapshot().history).toHaveLength(30);expect(s.getSnapshot().query).toBeNull();
  await s.undo();expect(s.getSnapshot().settings.q).toBe(3.4);expect(s.getSnapshot().invalid).toEqual([]);
  for(let i=0;i<29;i++)await s.undo();
  expect(s.getSnapshot().settings.q).toBe(.5);expect(s.getSnapshot().history).toHaveLength(0);
  await s.reset();expect(s.getSnapshot().settings.q).toBe(0);s.stop();
});
it('cancels work on disposal and supports a clean effect restart without stale admission',async()=>{
  const {pending,loader}=deferred(),s=new JointSession(loader);
  const first=s.start();s.stop();expect(pending[0]!.signal.aborted).toBe(true);
  const again=s.start();pending[0]!.release();await first;
  expect(s.getSnapshot().query).toBeNull();
  pending[1]!.release();await again;expect(s.getSnapshot().query).not.toBeNull();s.stop();
  expect(s.getSnapshot().query).toBeNull();expect(s.getSnapshot().playing).toBe(false);
});
it('preserves exact pose through all joint boundary commits and a cylindrical drive switch',async()=>{
  const s=new JointSession();await s.start();
  for(const j of jointKeys){
    const h=home(j);await s.commit(h);
    for(const q of [-bound(j,h.drive),bound(j,h.drive)]){
      await s.editCoordinate(h.drive,q);
      const actual=s.capture().query.data,expected=pose({...h,q});
      actual.pM.forEach((v,i)=>expect(v).toBeCloseTo(expected.pM[i]!,12));
      actual.R.forEach((row,i)=>row.forEach((v,k)=>expect(v).toBeCloseTo(expected.R[i]![k]!,12)));
    }
  }
  await s.commit(makeCase('C',{gRad:1,sM:.013}));
  const before=s.capture();await s.setDrive('sM');const after=s.capture();
  expect(after.query.data).toEqual(before.query.data);expect(after.run.runId).not.toBe(before.run.runId);
  s.stop();
});

it('advances the same model-owned pose for equal elapsed time at 30, 60 and 120 Hz and irregular cadence',async()=>{
  const schedules=[Array.from({length:30},(_,i)=>(i+1)*1000/30),Array.from({length:60},(_,i)=>(i+1)*1000/60),Array.from({length:120},(_,i)=>(i+1)*1000/120),[8,41,55,128,295,370,777,999,1000]];
  for(const joint of jointKeys){
    const results:ReturnType<JointSession['capture']>['query']['data'][]=[];
    for(const times of schedules){
      const s=new JointSession(build,home(joint));await s.start();const original=s.getSnapshot(),b=bound(joint,original.settings.drive);
      s.togglePlay();const epoch=s.getSnapshot().playbackEpoch;
      for(const t of times)s.tick(t,epoch);
      s.pause();const c=s.capture();
      expect(c.cursorSI).toBeCloseTo(b/3.2,12);
      expect(c.run.runId).toBe(original.run?.runId);expect(s.getSnapshot().history).toEqual(original.history);
      expect(c.query.data).toEqual(immutableJson(pose({...original.settings,q:c.cursorSI})));
      results.push(c.query.data);s.stop();
    }
    expect(results.every(r=>JSON.stringify(r)===JSON.stringify(results[0]))).toBe(true);
  }
});
it('preserves closed display endpoints, overshoot and nominal playback rate for every joint',async()=>{
  for(const joint of jointKeys){
    const s=new JointSession(build,home(joint));await s.start();
    const h=s.getSnapshot().settings,b=bound(joint,h.drive);await s.editCoordinate(h.drive,-b);
    s.togglePlay();const epoch=s.getSnapshot().playbackEpoch;
    s.tick(3200,epoch);expect(s.getSnapshot().settings.q).toBeCloseTo(0,12);
    s.tick(6400,epoch);expect(s.getSnapshot().settings.q).toBe(b);
    s.tick(6401,epoch);expect(s.getSnapshot().settings.q).toBeCloseTo(-b+b/3200,12);
    s.tick(12800,epoch);expect(s.getSnapshot().settings.q).toBe(b);
    s.pause();expect(s.capture().query.data).toEqual(immutableJson(pose({...h,q:b})));s.stop();
  }
});
it('ignores invalid, duplicate, backwards and obsolete clock callbacks across pause, reset and drive changes',async()=>{
  const s=new JointSession(build,home('C'));await s.start();s.togglePlay();
  const first=s.getSnapshot().playbackEpoch;s.tick(100,first);const before=s.getSnapshot();
  for(const bad of [0,-1,NaN,Infinity,-Infinity,Number.MAX_VALUE,100,99]){s.tick(bad,first);expect(s.getSnapshot()).toBe(before);}
  s.pause();const paused=s.getSnapshot();s.tick(200,first);expect(s.getSnapshot()).toBe(paused);
  s.togglePlay();const second=s.getSnapshot().playbackEpoch;const resumed=s.getSnapshot();
  expect(second).not.toBe(first);s.tick(9999,first);expect(s.getSnapshot()).toBe(resumed);
  s.tick(40,second);expect(s.getSnapshot().settings.q).toBeCloseTo(resumed.settings.q+bound('C',resumed.settings.drive)/80,12);
  await s.setDrive('sM');const switched=s.getSnapshot();s.tick(80,second);expect(s.getSnapshot()).toBe(switched);
  s.togglePlay();const third=s.getSnapshot().playbackEpoch;await s.reset();const reset=s.getSnapshot();s.tick(100,third);expect(s.getSnapshot()).toBe(reset);
  s.stop();const stopped=s.getSnapshot();s.tick(120,third);expect(s.getSnapshot()).toBe(stopped);
});
