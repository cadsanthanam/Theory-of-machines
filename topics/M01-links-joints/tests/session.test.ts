import {it,expect} from 'vitest';
import {createRun} from '../../../src/shared/scientific-run';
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
  for(let i=0;i<200;i++)s.tick();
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
      await s.editCoordinate(h.drive!,q);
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

it('moves the handle along the admitted run without a new run or history entry',async()=>{
  const s=new JointSession();await s.start();
  const before=s.getSnapshot(),run=before.run;
  s.setCursor(.5);
  const moved=s.getSnapshot();
  expect(moved.run).toBe(run);expect(moved.history).toEqual([]);expect(moved.settings.q).toBe(.5);
  expect(moved.query?.data.effective.gRad).toBe(.5);
  s.setCursor(99);expect(s.getSnapshot().settings.q).toBe(bound('R','gRad'));
  s.setCursor(Number.NaN);expect(s.getSnapshot().settings.q).toBe(bound('R','gRad'));
  s.togglePlay();s.setCursor(0);expect(s.getSnapshot().playing).toBe(false);
  s.setInvalid('gRad',true);s.setCursor(.2);expect(s.getSnapshot().settings.q).toBe(0);
  s.stop();
});

it('holds a bolted joint still: the handle, Play and Step change nothing, and its pose can still be captured',async()=>{
  const s=new JointSession(build,home('F'));await s.start();
  const before=s.getSnapshot();expect(before.phase).toBe('ready');expect(before.query?.data.f).toBe(0);
  s.setCursor(.5);s.togglePlay();expect(s.getSnapshot().playing).toBe(false);s.tick();await s.step(1);await s.step(-1);
  expect(s.getSnapshot().settings).toEqual(home('F'));expect(s.getSnapshot().query?.data).toEqual(before.query?.data);
  expect(s.getSnapshot().history).toHaveLength(0);
  expect(s.capture().query.data.c).toBe(6);
  await s.commit(home('R'));s.togglePlay();expect(s.getSnapshot().playing).toBe(true);s.stop(); // a joint with a freedom does play
});
