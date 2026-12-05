import { describe, expect, it } from 'vitest';
import { DEG } from '../model';
import { buildRun, defaults, SpecialSession } from '../session';
describe('M07 admitted session',()=>{
 it('cursor keeps run identity; reset and undo retain exact inputs',async()=>{const s=new SpecialSession(defaults.T);await s.start();const id=s.getSnapshot().run!.runId;s.setCursor(0);expect(s.getSnapshot().run!.runId).toBe(id);expect(s.capture().query.status).toBe('event-limited');await s.commit({parameters:{linkSI:.12},q:20*DEG});expect(s.getSnapshot().run!.runId).not.toBe(id);await s.undo();expect(s.getSnapshot().run!.runId).toBe(id);s.stop();});
 it('invalid edit immediately withdraws current result and capture',async()=>{const s=new SpecialSession(defaults.P);await s.start();s.invalidate();expect(s.getSnapshot().run).toBeNull();expect(()=>s.capture()).toThrow();await s.reset();expect(s.capture().query.status).toBe('valid');s.stop();});
 it('exact tangent is diagnostic only',async()=>{const s=new SpecialSession(defaults.P);await s.open({parameters:{crankSI:.12},q:0});expect(()=>s.capture()).toThrow();expect(s.capture(true).query.status).toBe('underdetermined');s.stop();});
 it('obsolete async request cannot be admitted',async()=>{const s=new SpecialSession(defaults.P,async(input,signal)=>{const r=await buildRun(input,signal);await new Promise(resolve=>setTimeout(resolve,'crankSI' in input.parametersSI&&input.parametersSI.crankSI===.1?30:0));return r;});const first=s.start();await s.open(defaults.S);await first;expect(s.getSnapshot().run?.input.modelId).toBe('M07-ideal-steering');s.stop();});
 it('step stops exactly at toggle alignment and playback cannot capture',async()=>{const s=new SpecialSession(defaults.T);await s.open({parameters:{linkSI:.1},q:.5*DEG});s.step(-1);expect(s.getSnapshot().current.q).toBe(0);s.setCursor(20*DEG);s.play();expect(()=>s.capture()).toThrow();s.pause();expect(s.capture().query.status).toBe('valid');s.stop();});
});
