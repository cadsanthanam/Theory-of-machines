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
const evidence=await import('../../topics/M01-links-joints/evidence');
const {questions,questionIds}=await import('../../topics/M01-links-joints/lesson');

const title:string=m01.metadata.title;
const current={schemaVersion:3,topicId:m01.metadata.id,modelVersion:m01.metadata.modelApiVersion,contentVersion:m01.metadata.contentVersion,appCommit:'a'.repeat(40)};
let n=0;
const record=(note:string,data:unknown,topic=title):ReviewRecord=>({id:'00000000-0000-4000-8000-'+String(++n).padStart(12,'0'),topic,created:'2026-12-22T12:00:00.000Z',kind:'attempt',note,data});
const answer=(q:number)=>questions[q-1]!.fields.map(f=>String(f.value));
const attempt=(q:number,extra:Record<string,unknown>={},topic=title)=>record('Question '+q+': Correct',{...current,problemId:questionIds[q-1],question:q,response:answer(q),correct:true,...extra},topic);
const wrong=(q:number)=>questions[q-1]!.fields[0]!.options!.find(o=>o!==questions[q-1]!.fields[0]!.value)!;

// The manifest the ring loads, with a log of every record the topic validator has finished with: a real signal to wait on.
const inspected:string[]=[];
const manifest={...m01,loadNotebookEvidence:async()=>({inspectNotebookRecord:async(r:ReviewRecord)=>{
  try{return await evidence.inspectNotebookRecord(r);}finally{inspected.push(r.id);}
}})};
const entry=(load:()=>Promise<unknown>=()=>Promise.resolve(manifest))=>({metadata:m01.metadata,load});
// The ring is an image named by its count. It starts as "Checking", so each assertion below holds only after a count has
// actually finished.
const named=(text:string)=>screen.getByRole('img',{name:text});
const label=(text:string)=>waitFor(()=>expect(named(text)).toBeTruthy());
const ring=(count:number)=>label(count+' of 8 questions answered correctly');
const unknown=()=>label('Questions answered correctly could not be checked');
const show=(mode:'preview'|'production'='preview')=>render(<MemoryRouter><CourseNav mode={mode} activeId="M01"/></MemoryRouter>);
const changed=()=>act(()=>{window.dispatchEvent(new Event('tomm-notebook-changed'));});
const deferred=<T,>()=>{let resolve!:(v:T)=>void;const promise=new Promise<T>(r=>{resolve=r;});return {promise,resolve};};
// Lets the promise callbacks queued after a settled step run; no timer is involved.
const flush=()=>act(async()=>{for(let i=0;i<20;i++)await Promise.resolve();});
// With setTimeout faked, waitFor cannot run; this waits for a real condition on macrotasks that are not faked.
const until=async(done:()=>boolean)=>{for(let i=0;i<500&&!done();i++)await act(()=>new Promise<void>(r=>{setImmediate(r);}));expect(done()).toBe(true);};

beforeEach(()=>{
  registry.splice(0,registry.length,entry());
  vi.stubGlobal('indexedDB',{});
  store.listRecords.mockReset();inspected.length=0;
});
afterEach(()=>{cleanup();vi.useRealTimers();vi.unstubAllGlobals();localStorage.clear();});

it('starts as checking and credits current-version correct answers once each, through the topic validator',async()=>{
  const records=deferred<ReviewRecord[]>();store.listRecords.mockReturnValue(records.promise);
  show();
  expect(named('Checking questions answered correctly')).toBeTruthy();
  records.resolve([attempt(1),attempt(2),attempt(1)]);
  await ring(2);
  expect(inspected).toHaveLength(3);
});

it('gives no credit to historical, wrong, tampered or other-topic records',async()=>{
  const records=[
    // Earlier preview records (content 0.1.0) are kept but never credited, whatever they claim.
    record('Question 3: Correct',{modelVersion:'0.1.0',contentVersion:'0.1.0',question:3,response:answer(3),correct:true}),
    record('Question 4: Correct',{...current,schemaVersion:2,contentVersion:'0.1.0',question:4,response:answer(4),correct:true}),
    // A wrong answer, a stored score that disagrees with regrading, and an unsupported content version.
    record('Question 5: Try again',{...current,problemId:questionIds[4],question:5,response:[wrong(5)],correct:false}),
    attempt(6,{response:[wrong(6)]}),
    attempt(1,{contentVersion:'9.9.9'}),
    attempt(2,{},'Some other topic'),
  ];
  store.listRecords.mockResolvedValue(records);
  show();
  await ring(0);
  // Every M01 attempt went through the validator; the other topic's record never did.
  expect(inspected).toHaveLength(5);
});

it('shows zero for an empty store and for a build without the topic, and unknown for a failing store',async()=>{
  store.listRecords.mockResolvedValue([]);
  const first=show();await ring(0);first.unmount();
  store.listRecords.mockRejectedValue(new Error('storage unavailable'));
  const second=show();await unknown();second.unmount();
  registry.splice(0,registry.length);
  store.listRecords.mockResolvedValue([attempt(1)]);
  show();await ring(0);
  expect(inspected).toHaveLength(0);
});

it('shows unknown, not zero, when the validator cannot be fetched, and counts again on the next change',async()=>{
  let online=false;
  registry.splice(0,registry.length,entry(()=>online?Promise.resolve(manifest):Promise.reject(new TypeError('Failed to fetch dynamically imported module'))));
  store.listRecords.mockResolvedValue([attempt(1),attempt(2)]);
  show();
  await unknown();
  expect(inspected).toHaveLength(0);
  online=true;changed();
  await ring(2);
});

it('keeps the latest count when an earlier, slower count finishes last',async()=>{
  const slow=deferred<ReviewRecord[]>(),fast=deferred<ReviewRecord[]>();
  store.listRecords.mockReturnValueOnce(slow.promise).mockReturnValueOnce(fast.promise);
  show();changed();
  expect(store.listRecords).toHaveBeenCalledTimes(2);
  fast.resolve([attempt(1),attempt(2)]);
  await ring(2);
  const stale=attempt(3);
  slow.resolve([stale]);
  // The earlier count has really run to the end (its record was validated and credited) and still changes nothing.
  await waitFor(()=>expect(inspected).toContain(stale.id));
  await flush();
  expect(named('2 of 8 questions answered correctly')).toBeTruthy();
});

it('recounts when the notebook changes and has no ring in production',async()=>{
  store.listRecords.mockResolvedValue([]);
  const view=show();await ring(0);
  store.listRecords.mockResolvedValue([attempt(1),attempt(3)]);
  changed();
  await ring(2);view.unmount();
  store.listRecords.mockClear();
  show('production');
  expect(screen.queryByLabelText(/questions answered correctly/i)).toBeNull();
  expect(store.listRecords).not.toHaveBeenCalled();
});

it('falls from checking to could not be checked after ten seconds, and takes a late count that is still the latest',async()=>{
  vi.useFakeTimers({toFake:['setTimeout','clearTimeout']});
  const never=deferred<ReviewRecord[]>();store.listRecords.mockReturnValue(never.promise);
  show();
  await act(()=>vi.advanceTimersByTimeAsync(9_999));
  expect(named('Checking questions answered correctly')).toBeTruthy();
  await act(()=>vi.advanceTimersByTimeAsync(1));
  expect(named('Questions answered correctly could not be checked')).toBeTruthy();
  never.resolve([attempt(1)]);
  await until(()=>inspected.length===1);await flush();
  expect(named('1 of 8 questions answered correctly')).toBeTruthy();
});

it('keeps a count that finished in time when the ten seconds run out',async()=>{
  vi.useFakeTimers({toFake:['setTimeout','clearTimeout']});
  store.listRecords.mockResolvedValue([attempt(1),attempt(2)]);
  show();
  await until(()=>inspected.length===2);await flush();
  expect(named('2 of 8 questions answered correctly')).toBeTruthy();
  await act(()=>vi.advanceTimersByTimeAsync(20_000));
  expect(named('2 of 8 questions answered correctly')).toBeTruthy();
});
