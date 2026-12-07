import { describe, expect, it } from 'vitest';
import { content, problems, activities, figures } from '../lesson';
import { buildRun } from '../session';
import { snapshot, query } from '../model';
import { grade } from '../learning';
import { attemptData, revalidateCapture, runCSV, inspectNotebookRecord } from '../evidence';
describe('M07 lesson and evidence contracts',()=>{
 it('exact B06 inventory and role mapping',()=>{expect(content).toHaveLength(54);expect(problems).toHaveLength(12);expect(activities).toHaveLength(4);expect(Object.keys(figures)).toHaveLength(14);expect(new Set(problems.map(x=>x.id)).size).toBe(12);
  for(const p of problems){expect(content.find(x=>x.id===p.questionBlock)?.role).toBe('learner');expect(content.find(x=>x.id===p.solutionBlock)?.role).toBe('reveal-only');expect(content.find(x=>x.id===p.hintsBlock)?.role).toBe('reveal-only');const question=content.find(x=>x.id===p.questionBlock)!;for(const block of question.blocks)if(block.kind==='figure')expect(block.file).toMatch(/M07-F1[0-3]-/);}
 });
 it('independent known toggle answer, malformed and nonmatching response',async()=>{const p=problems.find(x=>x.id==='M07-P011')!,r=await buildRun(snapshot(p.case.parameters),new AbortController().signal),values=['154.548132','-20.705524','1.866025','1.866025','A'];expect(grade(p,values,r,p.case.q).kind).toBe('correct');expect(grade(p,values,r,0).kind).toBe('blocked');expect(grade(p,['154.548132','20.705524','1.866025','1.866025','A'],r,p.case.q).kind).toBe('incorrect');expect(grade(p,[],r,p.case.q).kind).toBe('incomplete');});
 it('re-solve and reject altered evidence; CSV keeps undefined ratio',async()=>{const p=problems.find(x=>x.id==='M07-P011')!,r=await buildRun(snapshot(p.case.parameters),new AbortController().signal),capture={run:r,cursorSI:p.case.q,query:query(r,p.case.q)};expect((await revalidateCapture(capture)).run.runId).toBe(r.runId);await expect(revalidateCapture({...capture,cursorSI:0})).rejects.toThrow();expect(runCSV(r,0)).toContain('singular');const data=attemptData(p.id,['154.548132','-20.705524','1.866025','1.866025','A'],capture,'a'.repeat(40),'test-build',true);const record={id:'00000000-0000-4000-8000-000000000001',topic:'Special linkages',kind:'attempt' as const,created:'2026-12-05T00:00:00.000Z',note:'Correct formative response',data};expect((await inspectNotebookRecord(record)).summary).toContain('formative');await expect(inspectNotebookRecord({...record,data:{...data,correct:false}})).rejects.toThrow();});
});

describe('P2-R Watt learning and restored notebook',()=>{
 it('checks exact Watt P009 and rejects wrong sign or nonmatching case',async()=>{
  const p=problems.find(x=>x.id==='M07-P009')!,r=await buildRun(snapshot(p.case.parameters),new AbortController().signal);
  const pose=query(r,p.case.q);expect(pose.status).toBe('valid');
  if(pose.status!=='valid')throw Error('Watt unavailable');
  const values=p.fields.map(f=>String(({s:0.01310208962448422,e:-0.0001311217023474582,E:0.0001929104555613063} as Record<string,number>)[f.key]!/f.toSI)).concat(['No','Yes','B']);
  expect(grade(p,values,r,p.case.q).kind).toBe('correct');
  const wrong=values.slice();wrong[0]=String(-Number(wrong[0]));expect(grade(p,wrong,r,p.case.q).kind).toBe('incorrect');expect(grade(p,values,r,0).kind).toBe('blocked');
 });
});
