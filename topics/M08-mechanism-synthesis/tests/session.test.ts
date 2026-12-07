import {it,expect} from 'vitest';
import {DyadSession} from '../session';
import {buildDyadRun,dyadSnapshot,defaultDyad} from '../model';
import type {DyadSnapshot,DyadRun} from '../model';
it('masks prior results on edit and rejects obsolete async results',async()=>{
  const pending:{input:DyadSnapshot;resolve:(run:DyadRun)=>void}[]=[];
  const s=new DyadSession(input=>new Promise(resolve=>pending.push({input,resolve})));
  const first=s.start();await Promise.resolve();
  const second=s.commit(defaultDyad(3),'M08-dyad3-exact');await Promise.resolve();
  expect(s.getSnapshot().run).toBeNull();
  pending[1]!.resolve(await buildDyadRun(pending[1]!.input));await second;
  expect(s.capture().input.modelId).toBe('M08-dyad3-exact');
  pending[0]!.resolve(await buildDyadRun(pending[0]!.input));await first;
  expect(s.capture().input.modelId).toBe('M08-dyad3-exact');
  s.edit();expect(s.getSnapshot().run).toBeNull();expect(()=>s.capture()).toThrow();s.stop();
});
it('undo, reset, committed rejection and invalid inputs are distinct',async()=>{
  const s=new DyadSession();await s.start();const id=s.capture().runId;
  await s.commit({pointsSI:[[0,0],[.06,0],[.12,0]]},'M08-dyad3-exact');
  expect(s.getSnapshot().run?.result.status).toBe('infeasible');expect(()=>s.capture()).toThrow();
  await s.undo();expect(s.capture().runId).toBe(id);
  await s.commit({pointsSI:[[0,0],[3,0]],offsetSI:.04},'M08-dyad2-exact');
  expect(s.getSnapshot().phase).toBe('failed');expect(()=>s.capture()).toThrow();
  await s.reset();expect(s.capture().runId).toBe(id);s.stop();
});
it('strict static snapshots never carry a cursor',()=>{
  const s=dyadSnapshot(defaultDyad(2),'M08-dyad2-exact');
  expect(Object.hasOwn(s,'cursorSI')).toBe(false);
  expect(()=>dyadSnapshot({...s.parametersSI,cursorSI:0},'M08-dyad2-exact')).toThrow();
});

it('reset restores the selected exact named case, not the generic dyad default',async()=>{
 const initial=dyadSnapshot({pointsSI:[[.01,.02],[.07,.02],[.01,.1]]},'M08-dyad3-exact');
 const session=new DyadSession(buildDyadRun,initial);await session.start();const id=session.capture().runId;
 await session.commit(defaultDyad(3),'M08-dyad3-exact');expect(session.capture().runId).not.toBe(id);
 await session.reset();expect(session.capture().runId).toBe(id);expect(session.capture().input).toEqual(initial);session.stop();
});
