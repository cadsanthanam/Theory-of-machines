import {describe,it,expect,vi} from 'vitest';
import {determinism} from './r2-determinism.mjs';
import {comparisonChecks} from './r2-comparisons.mjs';
describe('R2 deterministic scientific owner contract',()=>{
 it('direct cold solve, all windows, concurrent requests, fresh-module replay and tampered runs',async()=>{
  vi.resetModules();
  const m=await import('../model'),session=await import('../session'),evidence=await import('../evidence');
  const shared={...await import('../../../src/shared/scientific-run'),...await import('../../M03-four-bar/model')};
  const report=await determinism(m,{...session,...evidence},shared,{fresh:async()=>{vi.resetModules();return import('../model');}});
  expect(report.failures).toEqual([]);expect(report.windows).toBe(72);expect(report.ownerGeometries).toBe(18);expect(report.adversarialMutations).toBe(13);
 },180000);
 it('persists exact saved comparison links without trusting a live view',async()=>{
  const m=await import('../model'),evidence=await import('../evidence'),lesson=await import('../lesson'),codec=await import('../../../src/shared/notebook-codec');
  const report=await comparisonChecks(m,{...evidence,...lesson,...codec});
  expect(report.failures).toEqual([]);expect(report.comparisons).toBe(2);
 },120000);
});
