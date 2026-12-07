import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {canonicalJson,snapshotIdentity} from '../../../src/shared/scientific-run';
import {cases} from '../catalogue';
import {inventory,mobilityModel,snapshot,validateSnapshot} from '../model';
import {runCase} from '../run';
import {MobilitySession} from '../session';
const reference=JSON.parse(readFileSync(new URL('../draft/fixtures.json',import.meta.url),'utf8')) as {fixtures:{id:string;expected:{status:string;data:Record<string,unknown>;fieldStatus:Record<string,unknown>;diagnostics:string[]}}[]};
describe('M02 independent fixture comparison',()=>{
 for(const fixture of reference.fixtures)it(fixture.id+' exact reference fields',()=>{
  const outcome=mobilityModel.solve(snapshot(fixture.id));
  expect(outcome.status).toBe(fixture.expected.status);
  expect(outcome.data).toEqual({...fixture.expected.data,fieldStatus:fixture.expected.fieldStatus});
  expect(outcome.diagnostics.map(d=>d.code)).toEqual(fixture.expected.diagnostics);
 });
 for(const c of cases)it(c.id+' independent incidence and relabel invariance',()=>{
  // Independent union-of-sets traversal and consecutive-member equalities.
  const groups=Array.from({length:c.n},(_,i)=>new Set([i]));
  let lower=0,higher=0;for(const j of c.joints){
   const hits=groups.filter(g=>j.members.some(m=>g.has(m)));
   const joined=new Set(hits.flatMap(g=>[...g]));
   for(const g of hits)groups.splice(groups.indexOf(g),1);groups.push(joined);
   if(j.type==='H')higher++;else for(let i=1;i<j.members.length;i++)lower++;
  }
  const components=groups.map(g=>[...g].sort((a,b)=>a-b)).sort((a,b)=>a[0]!-b[0]!);
  const v=inventory({n:c.n,ground:0,joints:c.joints});
  expect([v.j1,v.j2,v.Cnom,v.freeCoordinates]).toEqual([lower,higher,2*lower+higher,3*(c.n-1)]);
  expect(v.components).toEqual(components);
  const reversed=inventory({n:c.n,ground:0,joints:[...c.joints].reverse().map(j=>({...j,members:[...j.members].reverse().map(i=>i===0?0:c.n-i)}))});
  expect([reversed.j1,reversed.j2,reversed.Cnom,reversed.connected]).toEqual([v.j1,v.j2,v.Cnom,v.connected]);
 });
 it('strict snapshot and no arbitrary topology admission',()=>{
  const s=snapshot();for(const bad of [null,[],{}, {...s,extra:1},{...s,modelVersion:'0.1.0-draft'},{...s,solverConfig:{x:1}},{...s,parametersSI:{caseId:'F01'}},{...s,parametersSI:{caseId:'M02-F01',n:4}},{...s,parametersSI:{caseId:NaN}},{...s,parametersSI:{caseId:undefined}},{...s,parametersSI:new Date()},{...s,parametersSI:new Array(1)}]){
   expect(()=>validateSnapshot(bad)).toThrow();
   expect(mobilityModel.solve(bad as ReturnType<typeof snapshot>).status).toBe('invalid-input');
  }
 });
 it('rejects malformed incidence records',()=>{
  const joint={id:'J1',type:'R',members:[0,1]};
  for(const bad of [{n:0,ground:0,joints:[]},{n:13,ground:0,joints:[]},{n:2,ground:1,joints:[]},{n:2,ground:0,joints:[{...joint,members:[0,0]}]},{n:2,ground:0,joints:[{...joint,members:[0,2]}]},{n:2,ground:0,joints:[joint,joint]},{n:3,ground:0,joints:[{...joint,type:'P',members:[0,1,2]}]},{n:2,ground:0,joints:[{...joint,type:'X'}]},{n:2,ground:0,joints:new Array(1)}])expect(()=>inventory(bad)).toThrow();
 });
 it('immutable static identity, no cursor/query',async()=>{
  const run=await runCase('M02-F01');
  expect(run.runId).toBe(await snapshotIdentity(run.input));expect(Object.isFrozen(run.result.data)).toBe(true);
  expect(canonicalJson(run.input)).toBe(canonicalJson(snapshot('M02-F01')));
  expect('query' in mobilityModel).toBe(false);expect('cursorSI' in run).toBe(false);
 });
 it('latest request wins and diagnostics cannot be saved as runs',async()=>{
  const session=new MobilitySession();await session.start();
  await Promise.all([session.select('M02-F02',['M02-F02']),session.select('M02-F15',['M02-F15'])]);
  expect(session.getSnapshot().caseId).toBe('M02-F15');expect(session.getSnapshot().phase).toBe('diagnostic');expect(session.getSnapshot().run).toBeNull();
  await session.select('M02-F01',['M02-F01']);expect(session.getSnapshot().phase).toBe('ready');
  await session.select('F01',['M02-F01']);expect(session.getSnapshot().run).toBeNull();session.stop();
 });
});
