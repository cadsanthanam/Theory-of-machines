// @vitest-environment jsdom
import { it,expect,afterEach,beforeEach,vi } from 'vitest';
import { render,screen,cleanup } from '@testing-library/react';
import { App } from '../../src/app/App';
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
  expect(screen.getByTestId('registry-count').textContent).toBe(process.env.TOMM_BUILD_MODE==='preview'?'12':'0');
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
it('shows no Plant visit link and recovers from sub=plant where no station is declared (K01 has none in any build)',()=>{
  window.location.hash='#/lab/K01/experiment';
  const first=render(<App build={build}/>);
  expect(screen.getAllByRole('link').filter(a=>a.closest('nav[aria-label="Learning sections"]')).map(a=>a.textContent)).toEqual(['Overview','Concepts','Experiment','Solved problems','Assessment','Recap']);
  first.unmount();
  window.location.hash='#/lab/K01/experiment?sub=plant';
  render(<App build={build}/>);
  expect(screen.getByRole('heading',{name:'Page not found'})).toBeTruthy();
});
