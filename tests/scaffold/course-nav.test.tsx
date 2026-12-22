// @vitest-environment jsdom
// The sidebar progress ring takes credit only from the topic's own validator (master E1, S3).
import {it,expect,beforeEach,afterEach,vi} from 'vitest';
import {render,screen,cleanup,waitFor,act} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import type {ReviewRecord} from '../../src/shared/notebook-codec';

// The real M01 manifest and validator, in both build modes. Production builds have an empty registry; one test empties it.
const registry=vi.hoisted(()=>[] as unknown[]);
vi.mock('../../src/topic-registry',()=>({topicRegistry:registry,loadKinematics:null}));
const store=vi.hoisted(()=>({listRecords:vi.fn<()=>Promise<ReviewRecord[]>>()}));
vi.mock('../../src/shared/review-notebook',async original=>({...await original<object>(),listRecords:store.listRecords}));

const {CourseNav}=await import('../../src/app/CourseNav');
const m01=await import('../../topics/M01-links-joints/topic');
const {questions,questionIds}=await import('../../topics/M01-links-joints/lesson');

const title:string=m01.metadata.title;
const current={schemaVersion:3,topicId:m01.metadata.id,modelVersion:m01.metadata.modelApiVersion,contentVersion:m01.metadata.contentVersion,appCommit:'a'.repeat(40)};
let n=0;
const record=(note:string,data:unknown,topic=title):ReviewRecord=>({id:'00000000-0000-4000-8000-'+String(++n).padStart(12,'0'),topic,created:'2026-12-22T12:00:00.000Z',kind:'attempt',note,data});
const answer=(q:number)=>questions[q-1]!.fields.map(f=>String(f.value));
const attempt=(q:number,extra:Record<string,unknown>={},topic=title)=>record('Question '+q+': Correct',{...current,problemId:questionIds[q-1],question:q,response:answer(q),correct:true,...extra},topic);

const ring=async(count:number)=>waitFor(()=>expect(screen.getByLabelText(count+' of 8 questions answered correctly')).toBeTruthy());
const show=(mode:'preview'|'production'='preview')=>render(<MemoryRouter><CourseNav mode={mode} activeId="M01"/></MemoryRouter>);

beforeEach(()=>{
  registry.splice(0,registry.length,{metadata:m01.metadata,load:()=>Promise.resolve(m01)});
  vi.stubGlobal('indexedDB',{});
  store.listRecords.mockReset();
});
afterEach(()=>{cleanup();vi.unstubAllGlobals();localStorage.clear();});

it('credits current-version correct answers once each, through the topic validator',async()=>{
  store.listRecords.mockResolvedValue([attempt(1),attempt(2),attempt(1)]);
  show();
  await ring(2);
});

it('gives no credit to historical, wrong, tampered or other-topic records',async()=>{
  store.listRecords.mockResolvedValue([
    // Earlier preview records (content 0.1.0) are kept but never credited, whatever they claim.
    record('Question 3: Correct',{modelVersion:'0.1.0',contentVersion:'0.1.0',question:3,response:answer(3),correct:true}),
    record('Question 4: Correct',{...current,schemaVersion:2,contentVersion:'0.1.0',question:4,response:answer(4),correct:true}),
    // A wrong answer, a record whose stored score disagrees with regrading, and an unsupported content version.
    record('Question 5: Try again',{...current,problemId:questionIds[4],question:5,response:[questions[4]!.fields[0]!.options!.find(o=>o!==questions[4]!.fields[0]!.value)!],correct:false}),
    attempt(6,{response:[questions[5]!.fields[0]!.options!.find(o=>o!==questions[5]!.fields[0]!.value)!]}),
    attempt(1,{contentVersion:'9.9.9'}),
    attempt(2,{},'Some other topic'),
  ]);
  show();
  // Wait until the recount has actually run before asserting zero.
  await waitFor(()=>expect(store.listRecords).toHaveBeenCalled());
  await act(async()=>{await new Promise(r=>setTimeout(r,50));});
  await ring(0);
});

it('shows zero for an empty store, a failing store and a build that cannot validate the topic',async()=>{
  store.listRecords.mockResolvedValue([]);
  const first=show();await ring(0);first.unmount();
  store.listRecords.mockRejectedValue(new Error('storage unavailable'));
  const second=show();await waitFor(()=>expect(store.listRecords).toHaveBeenCalledTimes(2));await ring(0);second.unmount();
  registry.splice(0,registry.length);
  store.listRecords.mockResolvedValue([attempt(1)]);
  show();await waitFor(()=>expect(store.listRecords).toHaveBeenCalledTimes(3));
  await act(async()=>{await new Promise(r=>setTimeout(r,50));});
  await ring(0);
});

it('recounts when the notebook changes and has no ring in production',async()=>{
  store.listRecords.mockResolvedValue([]);
  const view=show();await ring(0);
  store.listRecords.mockResolvedValue([attempt(1),attempt(3)]);
  act(()=>{window.dispatchEvent(new Event('tomm-notebook-changed'));});
  await ring(2);view.unmount();
  store.listRecords.mockClear();
  show('production');
  expect(screen.queryByLabelText(/questions answered correctly/)).toBeNull();
  expect(store.listRecords).not.toHaveBeenCalled();
});
