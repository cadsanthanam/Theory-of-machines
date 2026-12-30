// @vitest-environment jsdom
import { it,expect,afterEach,beforeEach,vi } from 'vitest';
import { render,screen,cleanup,fireEvent,waitFor } from '@testing-library/react';
import type { ComponentType,ReactNode } from 'react';
import { Link,MemoryRouter } from 'react-router-dom';
import { App } from '../../src/app/App';
import { topicRegistry } from '../../src/topic-registry';
// These tests read the whole repository or load large modules. On a machine busy with other work they have
// overrun the default 5 s limit and passed on a re-run, so the limit here is 30 s. It bounds a hang; it is not a speed check.
vi.setConfig({testTimeout:30_000});
const build={commit:'a'.repeat(40),buildId:'b'.repeat(64),lockSha256:'c'.repeat(64),catalogueSha256:'d'.repeat(64),mode:'production'} as const;
beforeEach(()=>{
  localStorage.clear();
  vi.stubGlobal('matchMedia',vi.fn(()=>({matches:false,addEventListener:vi.fn(),removeEventListener:vi.fn()})));
  vi.spyOn(window,'scrollTo').mockImplementation(()=>{});
});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();});
it('shows honest scaffold state and zero eligible topics',()=>{
  window.location.hash='#/';
  render(<App build={build}/>);
  expect(screen.getByRole('heading',{name:'Theory of Machines Virtual Laboratory'})).toBeTruthy();
  expect(screen.getByTestId('catalogue-count').textContent).toBe('52');
  // Pinned on purpose: production has no eligible topic, preview exactly these owner-authorized draft reviews.
  const preview=process.env.TOMM_BUILD_MODE==='preview';
  expect(topicRegistry.map(x=>x.metadata.id)).toEqual(preview?['M01','M02','M03','M04','M05','M06','M07','M08','K01','K02','K03','K04','K05','K06','K07','G01','G02','G03','G04','G05','G06','G07','C01','C02','C03','C04','C05','F01','F02','F03','F04','F05','F06','F07','F08','D01','D02','D03','D04','D05','D06','D07','D08','D09','D10','D11','D12','V01','V02','V03','V04','V05']:[]);
  expect(screen.getByTestId('registry-count').textContent).toBe(preview?'52':'0');
});
it('provides explicit recovery for unknown route',()=>{
  window.location.hash='#/unknown';
  render(<App build={build}/>);
  expect(screen.getByRole('heading',{name:'Page not found'})).toBeTruthy();
  expect(screen.getByRole('link',{name:'Return to platform home'}).getAttribute('href')).toBe('#/');
});
it('renders planned assessment without scientific inputs or grading',()=>{
  window.location.hash='#/lab/M01/assessment';
  render(<App build={build}/>);
  expect(screen.getByRole('heading',{level:1,name:'Links, joints and constrained motion'})).toBeTruthy();
  expect(screen.getByTestId('current-section').textContent).toBe('Assessment');
  expect(screen.getByTestId('topic-status').textContent).toBe('Coming soon');
  expect(screen.getByTestId('topic-placeholder').querySelector('input,button,select,textarea,canvas')).toBeNull();
  expect(localStorage.length).toBe(0);
});
it('exposes the frozen M03 review link only in preview mode',async()=>{
  window.location.hash='#/lab/M03/experiment';
  const first=render(<App build={build}/>);
  expect(screen.queryByTestId('legacy-review-link')).toBeNull();first.unmount();
  render(<App build={{...build,mode:'preview'}}/>);
  // In the preview build M03 has a lazy lesson that carries the link (inside More); without it the placeholder carries it.
  expect((await screen.findByTestId('legacy-review-link')).getAttribute('href')).toBe('./review/m03/#experiment');
  expect(screen.getByTestId('topic-status').textContent).toBe('Preview');
});
it('shows no Plant visit link and recovers from sub=plant where no station is declared (G01 has none in any build)',()=>{
  window.location.hash='#/lab/G01/experiment';
  const first=render(<App build={build}/>);
  expect(screen.getAllByRole('link').filter(a=>a.closest('nav[aria-label="Learning sections"]')).map(a=>a.textContent)).toEqual(['Overview','Concepts','Experiment','Solved problems','Assessment','Recap']);
  first.unmount();
  window.location.hash='#/lab/G01/experiment?sub=plant';
  render(<App build={build}/>);
  expect(screen.getByRole('heading',{name:'Page not found'})).toBeTruthy();
});

// Route failures (master U5, U6). A failed download offers a reload, and after one every later route opens by a full page
// load; an error inside a loaded route, or a defect thrown while its code evaluates, offers a retry and still reaches window
// error listeners. Either way the shell stays usable and no internal identifiers appear.
const offline=()=>new TypeError('Failed to fetch dynamically imported module');
const noInternals=/\b[MKGCFDV]\d\d\b|chunk|import|TypeError/;
const inRouter=(node:ReactNode,path='/a')=><MemoryRouter initialEntries={[path]}><main id="main" tabIndex={-1}><Link to="/b">Next page</Link>{node}</main></MemoryRouter>;
const meta=(extra:Record<string,unknown>={})=>({id:'M01',title:'Links, joints and constrained motion',family:'Mechanisms',slug:'links-joints',prerequisites:[],objectives:[],difficulty:'introductory',estimatedMinutes:1,synonyms:[],modelDependencies:[],modelApiVersion:'0.1.0',contentVersion:'0.1.0',status:'draft',sections:['intro','concepts','experiment','solve','assessment','summary'],workspaceLayout:'simulation-first',visualizationPolicy:'2d-only',...extra});
// The boundary remembers a failed download for the whole page, so each test takes a fresh copy of the module.
async function boundary(){
  vi.resetModules();
  const mod=await import('../../src/app/RouteBoundary');
  return {...mod,reload:vi.spyOn(mod.routePage,'reload').mockImplementation(()=>{})};
}
// A fresh App over a stand-in registry, with the reload of that same fresh boundary module observed.
async function appWith(registry:unknown[],loadKinematics:unknown=null){
  vi.resetModules();
  vi.doMock('../../src/topic-registry',()=>({loadKinematics,topicRegistry:registry}));
  const {App:Fresh}=await import('../../src/app/App'),{routePage}=await import('../../src/app/RouteBoundary');
  return {Fresh,reload:vi.spyOn(routePage,'reload').mockImplementation(()=>{})};
}
afterEach(()=>{vi.doUnmock('../../src/topic-registry');});

it('tells a download failure from a code error as far as the platform allows',async()=>{
  const {isDownloadFailure}=await boundary();
  expect(isDownloadFailure(offline())).toBe(true);
  expect(isDownloadFailure(new TypeError('error loading dynamically imported module: https://x/a.js'))).toBe(true);
  expect(isDownloadFailure(new TypeError('Importing a module script failed.'))).toBe(true);
  expect(isDownloadFailure(Error('Unable to preload CSS for https://x/lab.css'))).toBe(true);
  expect(isDownloadFailure(new TypeError('undefined is not a function'))).toBe(false);
  expect(isDownloadFailure(Error('Failed to fetch dynamically imported module'))).toBe(false);
  expect(isDownloadFailure('offline')).toBe(false);
});
it('explains a failed download, offers only a reload, and opens the next route by a full page load',async()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{});
  const {RouteBoundary,reload}=await boundary();
  const Body:ComponentType<{word:string}>=({word})=><p>Route body {word}</p>;
  const load=vi.fn().mockRejectedValueOnce(offline()).mockResolvedValue({default:Body});
  render(inRouter(<RouteBoundary load={load} props={{word:'ready'}} loading="Loading lesson…" what="lesson"/>));
  expect(screen.getByRole('status').textContent).toBe('Loading lesson…');
  const alert=await screen.findByRole('alert');
  const heading=screen.getByRole('heading',{name:'This lesson could not be opened'});
  expect(alert.contains(heading)).toBe(true);
  await waitFor(()=>expect(document.activeElement).toBe(heading));
  expect(alert.textContent).not.toMatch(noInternals);
  // A stylesheet that failed to preload is never requested again in this page, so only a reload is offered.
  expect(screen.queryByRole('button',{name:'Try again'})).toBeNull();
  fireEvent.click(screen.getByRole('button',{name:'Reload the page'}));
  expect(reload).toHaveBeenCalledTimes(1);
  // Moving on does not fetch in this page either: the next route is a full page load.
  fireEvent.click(screen.getByRole('link',{name:'Next page'}));
  await waitFor(()=>expect(reload).toHaveBeenCalledTimes(2));
  expect(screen.getByRole('status').textContent).toBe('Opening the page again…');
  expect(load).toHaveBeenCalledTimes(1);
  expect(screen.queryByText('Route body ready')).toBeNull();
});
it('reports a render error to window error listeners, offers a retry and returns focus to the content',async()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{});
  const {RouteBoundary,reload}=await boundary();
  const reported=vi.fn();vi.stubGlobal('reportError',reported);
  let broken=true;
  const Body:ComponentType<{word:string}>=({word})=>{if(broken)throw Error('lesson bug');return <p>Route body {word}</p>;};
  const load=vi.fn().mockResolvedValue({default:Body});
  render(inRouter(<RouteBoundary load={load} props={{word:'fixed'}} loading="Loading lesson…" what="lesson"/>));
  const heading=await screen.findByRole('heading',{name:'Something went wrong while showing this lesson'});
  await waitFor(()=>expect(document.activeElement).toBe(heading));
  expect(screen.getByRole('alert').textContent).not.toMatch(noInternals);
  expect(reported).toHaveBeenCalledWith(expect.objectContaining({message:'lesson bug'}));
  broken=false;
  fireEvent.click(screen.getByRole('button',{name:'Try again'}));
  expect(await screen.findByText('Route body fixed')).toBeTruthy();
  await waitFor(()=>expect(document.activeElement?.id).toBe('main'));
  expect(load).toHaveBeenCalledTimes(1);
  expect(reload).not.toHaveBeenCalled();
});
it('treats a defect thrown while the route code evaluates as a code error, and reports it',async()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{});
  const {RouteBoundary,reload}=await boundary();
  const reported=vi.fn();vi.stubGlobal('reportError',reported);
  const defect=new TypeError('undefined is not a function');
  const Body:ComponentType<object>=()=><p>Route body</p>;
  const load=vi.fn().mockRejectedValueOnce(defect).mockResolvedValue({default:Body});
  render(inRouter(<RouteBoundary load={load} props={{}} loading="Loading lesson…" what="lesson"/>));
  expect(await screen.findByRole('heading',{name:'Something went wrong while showing this lesson'})).toBeTruthy();
  expect(reported).toHaveBeenCalledWith(defect);
  // A code error leaves no download failure behind: Try again fetches the code again in this page.
  fireEvent.click(screen.getByRole('button',{name:'Try again'}));
  expect(await screen.findByText('Route body')).toBeTruthy();
  expect(load).toHaveBeenCalledTimes(2);
  expect(reload).not.toHaveBeenCalled();
});
it('does not pull focus to the content after a retry that failed again',async()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{});
  const {RouteBoundary}=await boundary();
  vi.stubGlobal('reportError',vi.fn());
  let broken=true;
  const Body:ComponentType<object>=()=>{if(broken)throw Error('lesson bug');return <p>Route body</p>;};
  render(inRouter(<RouteBoundary load={()=>Promise.resolve({default:Body})} props={{}} loading="Loading lesson…" what="lesson"/>));
  await screen.findByRole('heading',{name:'Something went wrong while showing this lesson'});
  fireEvent.click(screen.getByRole('button',{name:'Try again'}));
  await waitFor(()=>expect(document.activeElement?.textContent).toBe('Something went wrong while showing this lesson'));
  broken=false;
  const next=screen.getByRole('link',{name:'Next page'});
  next.focus();fireEvent.click(next);
  expect(await screen.findByText('Route body')).toBeTruthy();
  expect(document.activeElement).toBe(next);
});
it('dispatches a window error event where reportError is missing',async()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{});
  const {RouteBoundary}=await boundary();
  vi.stubGlobal('reportError',undefined);
  const seen:unknown[]=[],listen=(e:ErrorEvent)=>{seen.push(e.error);e.preventDefault();};
  window.addEventListener('error',listen);
  try{
    const Body:ComponentType<object>=()=>{throw Error('lesson bug');};
    render(inRouter(<RouteBoundary load={()=>Promise.resolve({default:Body})} props={{}} loading="Loading…" what="lesson"/>));
    await screen.findByRole('alert');
    expect(seen).toEqual([expect.objectContaining({message:'lesson bug'})]);
  }finally{window.removeEventListener('error',listen);}
});
it('keeps the shell usable while a lesson has failed, and opens the next section by a full page load',async()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{});
  const Lesson:ComponentType<{section:string}>=({section})=><p>Lesson body for {section}</p>;
  const topic=vi.fn().mockRejectedValueOnce(offline()).mockResolvedValue({load:()=>Promise.resolve({default:Lesson})});
  const {Fresh,reload}=await appWith([{load:topic,metadata:meta()}]);
  window.location.hash='#/lab/M01/concepts';
  render(<Fresh build={{...build,mode:'preview'}}/>);
  expect(await screen.findByRole('heading',{name:'This lesson could not be opened'})).toBeTruthy();
  // The topic heading, section links, header and footer are all still there.
  expect(screen.getByRole('heading',{level:1,name:'Links, joints and constrained motion'})).toBeTruthy();
  expect(screen.getByRole('navigation',{name:'Project information'})).toBeTruthy();
  fireEvent.click(screen.getByRole('link',{name:'Help'}));
  expect(await screen.findByRole('heading',{level:1,name:'Help'})).toBeTruthy();
  expect(reload).not.toHaveBeenCalled();
  window.location.hash='#/lab/M01/experiment';
  await waitFor(()=>expect(reload).toHaveBeenCalledTimes(1));
  expect(topic).toHaveBeenCalledTimes(1);
});
it('catches a failed plant visit and a failed chapter map inside the shell',async()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{});
  const manifest={load:()=>new Promise(()=>{}),loadPlant:()=>Promise.reject(offline())};
  const plant=[{load:()=>Promise.resolve(manifest),metadata:meta({plantVisit:{visualizationPolicy:'3d-primary'}})}];
  const first=await appWith(plant);
  window.location.hash='#/lab/M01/experiment?sub=plant';
  const view=render(<first.Fresh build={{...build,mode:'preview'}}/>);
  expect(await screen.findByRole('heading',{name:'This plant visit could not be opened'})).toBeTruthy();
  expect(screen.getByRole('navigation',{name:'Learning sections'})).toBeTruthy();
  view.unmount();
  const chapter=vi.fn(()=>Promise.reject(offline()));
  const second=await appWith(plant,chapter);
  window.location.hash='#/chapter/K';
  render(<second.Fresh build={{...build,mode:'preview'}}/>);
  expect(await screen.findByRole('heading',{name:'This chapter map could not be opened'})).toBeTruthy();
  expect(screen.getByRole('navigation',{name:'Project information'})).toBeTruthy();
  expect(chapter).toHaveBeenCalledTimes(1);
});
it('shows every open station on the plant map in preview and recovers in production',()=>{
  window.location.hash='#/plant';
  const preview=process.env.TOMM_BUILD_MODE==='preview';
  render(<App build={{...build,mode:preview?'preview':'production'}}/>);
  if(preview)expect(screen.getByRole('list',{name:'Plant stations'}).querySelectorAll('a')).toHaveLength(8);
  else expect(screen.getByRole('heading',{name:'Page not found'})).toBeTruthy();
});
