// @vitest-environment jsdom
// The drawings, the three activities, the hints and each section of the lesson drawing itself. Expected sentences are those of the
// manuscript, which tests/content.test.ts and tests/view.test.ts hold to the Python reference.
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import { figures } from '../Figures';
import Lab from '../Lab';
import { ACTIVITIES, FIGURES, lesson } from '../lesson';
import { TryGyro } from '../TryGyro';

afterEach(() => { cleanup(); resetGearProblems(); vi.unstubAllGlobals(); });
const open = () => render(createElement(MemoryRouter, null, createElement(TryGyro)));
const root = () => screen.getByTestId('d12-experiment');
const says = () => [...screen.getByTestId('d12-says').querySelectorAll('p')].map((p) => p.textContent);
const activity = (n: 1 | 2 | 3) => fireEvent.click(screen.getByRole('button', { name: `${n}. ${ACTIVITIES[n].title}` }));
const pick = (name: string) => fireEvent.click(screen.getByRole('radio', { name }));
const more = () => { const d = document.querySelector('.d12-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const view = (name: 'above' | 'side') => document.querySelector(`.d12-views svg[data-view=${name}]`)!;
const drawn = (name: 'above' | 'side') => [...view(name).querySelectorAll('text')].map((t) => t.textContent);
const table = (testId: string) => [...screen.getByTestId(testId).querySelectorAll('tbody tr')].map((r) => [...r.children].map((c) => c.textContent));
/** A clock that the test turns by hand, a quarter of a second a frame. */
function clock() {
  const frames: FrameRequestCallback[] = [];
  let now = 0;
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f));
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
  return (count: number) => { for (let i = 0; i < count && frames.length; i++) { const f = frames.shift()!; now += 250; act(() => f(now)); } };
}

describe('activity 1: the wheel that does not fall', () => {
  it('shows no turn before the wheel is let go, then says what it does at one spin and at two', () => {
    const run = clock();
    open();
    expect(says()).toEqual([]);
    expect(drawn('above')).toContain('H');
    expect(drawn('above')).not.toContain('Ω');
    fireEvent.click(screen.getByTestId('d12-release'));
    run(5);
    expect(Number(root().getAttribute('data-time'))).toBe(1);
    expect(drawn('above')).toContain('Ω');
    expect(says()).toEqual(['It does not fall. It goes round the stand once every 3.62 s, anticlockwise seen from above: 16.6 rev/min.']);
    fireEvent.click(screen.getByTestId('d12-release'));
    expect(screen.getByTestId('d12-release').textContent).toBe('Release');
    pick('6000 rev/min');
    expect(root().getAttribute('data-time')).toBe('0.00');
    fireEvent.click(screen.getByTestId('d12-release'));
    expect(says()).toEqual([
      'It does not fall. It goes round the stand once every 7.25 s, anticlockwise seen from above: 8.28 rev/min.',
      'At 3000 rev/min it went round at 16.6 rev/min, at 6000 rev/min at 8.28 rev/min. More spin, slower turning: twice the spin, half the turning.',
    ]);
  });
  it('stops after a minute and counts the turns', () => {
    const run = clock();
    open();
    fireEvent.click(screen.getByTestId('d12-release'));
    run(300);
    expect(root().getAttribute('data-time')).toBe('60.00');
    expect(says()).toContain('The wheel has been round the stand 16 times in a minute. Press Reset this to start again.');
    expect(screen.getByTestId('d12-release').textContent).toBe('Release');
    fireEvent.click(screen.getByTestId('d12-reset'));
    expect(root().getAttribute('data-time')).toBe('0.00');
    expect(says()).toEqual([]);
  });
  it('turns the wheel by hand, the other way, and without spin, under More', () => {
    open();
    more();
    expect(screen.getByTestId('d12-formula').textContent).toBe('Ω = m g d / (I ω), with m g d = 1.18 N·m and I = 0.00216 kg·m².');
    expect(table('d12-wheel-table')).toEqual([['Angular momentum H', 'N·m·s', '0.679', '0', '0', '0.679'], ['Weight couple', 'N·m', '0', '1.18', '0', '1.18']]);
    fireEvent.change(screen.getByRole('slider', { name: /Where the wheel is/ }), { target: { value: '90' } });
    expect(Number(view('above').getAttribute('data-azimuth'))).toBeCloseTo(Math.PI / 2, 3);
    expect(table('d12-wheel-table')[0]!.slice(2, 4)).toEqual(['0', '0.679']);
    fireEvent.click(screen.getByTestId('d12-other-way'));
    expect(root().textContent).toContain('Now it goes round clockwise seen from above.');
    fireEvent.click(screen.getByTestId('d12-no-spin'));
    expect(says()).toEqual(['Without spin, nothing holds the wheel up: it falls off the stand.']);
    expect(drawn('above')).not.toContain('H');
  });
});

describe('activity 2: turn the ship', () => {
  it('says which way the bow is pushed in each turn', () => {
    open();
    activity(2);
    expect(says()).toEqual(['Going straight, the rotor’s axis is not turned, so there is no gyroscopic couple.']);
    expect(view('side').querySelector('[data-push]')).toBeNull();
    pick('Turn to port');
    expect(says()).toEqual(['Turning to port, the rotor pushes the bow up.']);
    expect(view('side').querySelector('[data-push=pitch-up]')).not.toBeNull();
    expect(view('above').querySelector('[data-vector=turn]')!.getAttribute('data-through')).toBe('out');
    expect(view('side').querySelector('[data-vector=couple]')!.getAttribute('data-through')).toBe('in');
    pick('Turn to starboard');
    expect(says()).toEqual(['Turning to starboard, the rotor pushes the bow down.']);
  });
  it('gives the other motions, the couple, the bearing loads and the components under More', () => {
    open();
    activity(2);
    more();
    expect(table('d12-components')[2]!.at(-1)).toBe('Not defined: the axis is not being turned.');
    pick('Turn to port');
    expect(screen.getByTestId('d12-couple').textContent).toBe('4160 N·m on the rotor about +y and 4160 N·m on the ship about −y.');
    expect(screen.getByTestId('d12-bearings').textContent).toBe('Going straight, each bearing carries 8830 N. Turning to port, the front bearing carries 6060 N and the back one 11 600 N.');
    expect(table('d12-components')).toHaveLength(6);
    pick('Bow rising');
    expect(says()).toEqual(['As the bow rises, the rotor swings the bow to starboard.']);
    expect(view('above').querySelector('[data-push=yaw-starboard]')).not.toBeNull();
    pick('Bow falling');
    expect(says()).toEqual(['As the bow falls, the rotor swings the bow to port.']);
    pick('Rolling');
    expect(says()).toEqual(['Rolling turns the rotor about its own axis. Its axis keeps its direction, so there is no gyroscopic couple.']);
    expect(screen.getByTestId('d12-bearings').textContent).toBe('Going straight, each bearing carries 8830 N. ');
  });
});

describe('activity 3: reverse the spin', () => {
  it('reverses the effect, says what two reversals do, and fills the table of four cases', () => {
    open();
    activity(3);
    expect(says()).toEqual(['Turning to port, the rotor pushes the bow up.']);
    pick('Anticlockwise from the stern');
    expect(says()).toEqual(['Now the bow goes down. Reversing the spin reverses the couple.']);
    more();
    expect(table('d12-cases').map((r) => r.at(-1))).toEqual(['bow up', 'bow down', 'not tried', 'not tried']);
    pick('Turn to starboard');
    expect(says()).toEqual(['Reverse both, and the bow rises again.']);
    pick('Clockwise from the stern (as built)');
    expect(says()).toEqual(['Turning to starboard, the rotor pushes the bow down.', 'Reversing either the spin or the turn reverses the effect.']);
    expect(table('d12-cases').map((r) => r.at(-1))).toEqual(['bow up', 'bow down', 'bow down', 'bow up']);
    expect(screen.getByTestId('d12-next').getAttribute('href')).toBe('/lab/D12/solve');
  });
});

describe('the problems', () => {
  it('show a practice problem its drawing and open its hints one at a time', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    const card = screen.getByTestId('gear-D12-P1');
    expect(card.querySelectorAll('svg[role=img]').length).toBeGreaterThan(0);
    fireEvent.click(within(card).getByTestId('d12-hint'));
    fireEvent.click(within(card).getByTestId('d12-hint'));
    expect(within(card).getByTestId('d12-hints').querySelectorAll('li')).toHaveLength(2);
    expect(within(card).queryByTestId('d12-hint')).toBeNull();
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
    for (const svg of container.querySelectorAll('svg[role=img]')) expect(svg.getAttribute('aria-label')!.length).toBeGreaterThan(20);
  });
  it('has a drawing for every figure the lesson names', () => {
    const keys = [lesson.overview.figure, ...lesson.concepts.flatMap((c) => (c.figure ? [c.figure] : []))];
    for (const key of keys) { expect(figures[key], key).toBeTruthy(); expect(FIGURES[key], key).toBeTruthy(); }
  });
});
