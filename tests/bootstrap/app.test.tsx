// @vitest-environment jsdom
import { it,expect,afterEach } from 'vitest';
import { render,screen,cleanup } from '@testing-library/react';
import { App } from '../../src/app/App';
const build={commit:'a'.repeat(40),buildId:'b'.repeat(64),lockSha256:'c'.repeat(64),catalogueSha256:'d'.repeat(64),mode:'production'} as const;
afterEach(()=>cleanup());
it('shows honest bootstrap state and zero eligible topics',()=>{
  window.location.hash='#/';
  render(<App build={build}/>);
  expect(screen.getByRole('heading',{name:'Platform bootstrap'})).toBeTruthy();
  expect(screen.getByTestId('catalogue-count').textContent).toBe('52');
  expect(screen.getByTestId('registry-count').textContent).toBe('0');
});
it('provides explicit recovery for unknown route',()=>{
  window.location.hash='#/unknown';
  render(<App build={build}/>);
  expect(screen.getByRole('heading',{name:'Page not found'})).toBeTruthy();
  expect(screen.getByRole('link',{name:'Return to platform home'}).getAttribute('href')).toBe('#/');
});
