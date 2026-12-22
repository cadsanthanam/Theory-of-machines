// @vitest-environment jsdom
import { it,expect,afterEach,beforeEach,vi } from 'vitest';
import { render,screen,cleanup,fireEvent,waitFor } from '@testing-library/react';
import type { ComponentType } from 'react';
import { App } from '../../src/app/App';
import { RouteBoundary } from '../../src/app/RouteBoundary';
import { topicRegistry } from '../../src/topic-registry';
import { REVIEW_AUTHORIZED } from '../../scripts/generate-catalogue.mjs';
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
  // Production has no eligible topic; preview has exactly the owner-authorized draft reviews, derived from the generated registry.
  const preview=process.env.TOMM_BUILD_MODE==='preview';
  expect(topicRegistry.map(x=>x.metadata.id).every(id=>REVIEW_AUTHORIZED.includes(id))).toBe(true);
  expect(topicRegistry.length>0).toBe(preview);
  expect(screen.getByTestId('registry-count').textContent).toBe(String(preview?topicRegistry.length:0));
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

// A route whose code cannot be fetched (offline, or a redeploy replaced its files) shows a plain message and a retry (master U5, U6).
const offline=()=>new TypeError('Failed to fetch dynamically imported module');
it('offers a retry that fetches a failed route again, with focus on the message',async()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{});
  const Body:ComponentType<{word:string}>=({word})=><p>Route body {word}</p>;
  const load=vi.fn().mockRejectedValueOnce(offline()).mockResolvedValue({default:Body});
  render(<RouteBoundary load={load} props={{word:'ready'}} loading="Loading lesson…" what="lesson"/>);
  expect(screen.getByRole('status').textContent).toBe('Loading lesson…');
  const alert=await screen.findByRole('alert');
  const heading=screen.getByRole('heading',{name:'This lesson could not be opened'});
  expect(alert.contains(heading)).toBe(true);
  await waitFor(()=>expect(document.activeElement).toBe(heading));
  expect(alert.textContent).not.toMatch(/\b[MKGCFDV]\d\d\b|chunk|import|TypeError/);
  expect(screen.getByRole('button',{name:'Reload the page'})).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'Try again'}));
  expect(await screen.findByText('Route body ready')).toBeTruthy();
  expect(load).toHaveBeenCalledTimes(2);
  expect(screen.queryByRole('alert')).toBeNull();
});
it('keeps the shell and navigation usable while a lesson has failed to load',async()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{});
  const Lesson:ComponentType<{section:string}>=({section})=><p>Lesson body for {section}</p>;
  const topic=vi.fn().mockRejectedValueOnce(offline()).mockResolvedValue({load:()=>Promise.resolve({default:Lesson})});
  vi.resetModules();
  vi.doMock('../../src/topic-registry',()=>({loadKinematics:null,topicRegistry:[{load:topic,metadata:{id:'M01',title:'Links, joints and constrained motion',family:'Mechanisms',slug:'links-joints',prerequisites:[],objectives:[],difficulty:'introductory',estimatedMinutes:1,synonyms:[],modelDependencies:[],modelApiVersion:'0.1.0',contentVersion:'0.1.0',status:'draft',sections:['intro','concepts','experiment','solve','assessment','summary'],workspaceLayout:'simulation-first',visualizationPolicy:'2d-only'}}]}));
  try{
    const {App:Fresh}=await import('../../src/app/App');
    window.location.hash='#/lab/M01/concepts';
    render(<Fresh build={{...build,mode:'preview'}}/>);
    expect(await screen.findByRole('heading',{name:'This lesson could not be opened'})).toBeTruthy();
    // The topic heading, section links, header and footer are all still there.
    expect(screen.getByRole('heading',{level:1,name:'Links, joints and constrained motion'})).toBeTruthy();
    expect(screen.getByRole('navigation',{name:'Learning sections'})).toBeTruthy();
    expect(screen.getByRole('navigation',{name:'Project information'})).toBeTruthy();
    fireEvent.click(screen.getByRole('button',{name:'Try again'}));
    expect(await screen.findByText('Lesson body for concepts')).toBeTruthy();
    expect(topic).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole('link',{name:'Help'}));
    expect(await screen.findByRole('heading',{level:1,name:'Help'})).toBeTruthy();
  }finally{vi.doUnmock('../../src/topic-registry');vi.resetModules();}
});
it('shows every open station on the plant map in preview and recovers in production',()=>{
  window.location.hash='#/plant';
  const preview=process.env.TOMM_BUILD_MODE==='preview';
  render(<App build={{...build,mode:preview?'preview':'production'}}/>);
  if(preview)expect(screen.getByRole('list',{name:'Plant stations'}).querySelectorAll('a')).toHaveLength(topicRegistry.filter(x=>x.metadata.plantVisit&&/^M0[1-8]$/.test(x.metadata.id)).length);
  else expect(screen.getByRole('heading',{name:'Page not found'})).toBeTruthy();
});
