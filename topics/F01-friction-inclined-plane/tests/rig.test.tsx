// @vitest-environment jsdom
// The labels of the drawn rig on a phone and on a wide stage, the steps of the three activities, and each section of the lesson drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import Lab from '../Lab';
import { Scene, pointerAt } from '../Rig';
import type { SceneProps } from '../Rig';
import { TryFriction } from '../TryFriction';
import { ACTIVITIES, CONTACT_LOST, FIGURE_SLOPE_DEG, LIFT_PULL_N, STAGE, dataOf, stateSentence } from '../view';

afterEach(() => { cleanup(); resetGearProblems(); });

interface Box { name: string; x0: number; x1: number; y0: number; y1: number }
/** Text boxes in screen pixels for a stage of `px` pixels. A letter of the 14 px bold label is at most 8 px wide on average. */
function boxes(px: number, props: Omit<SceneProps, 'u'>): Box[] {
  const u = STAGE.width / px, { container } = render(<svg><Scene {...props} u={u} /></svg>);
  const all = [...container.querySelectorAll('text')].map((t): Box => {
    const size = Number(t.getAttribute('font-size')) / u, w = t.textContent!.length * 8 * (size / 14), x = Number(t.getAttribute('x')) / u, y = Number(t.getAttribute('y')) / u;
    const anchor = t.getAttribute('text-anchor'), left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    return { name: t.textContent!, x0: left, x1: left + w, y0: y - 0.72 * size, y1: y + 0.2 * size };
  });
  cleanup();
  return all;
}
const END = { 'sliding-up': 2, 'sliding-down': -2 } as const;
/** Every setting of the three handles, at rest and, for a sliding crate, half way and at the end of its run, with and without R. */
function cases(): Omit<SceneProps, 'u'>[] {
  return Object.values(ACTIVITIES).flatMap((a) => {
    const all: Omit<SceneProps, 'u'>[] = [];
    for (let v = a.handle.min; v <= a.handle.max; v += a.handle.step) {
      const c = a.at(v), state = dataOf(c).state, end = state === 'sliding-up' || state === 'sliding-down' ? END[state] : 0;
      for (const slidM of end && a.play ? [0, end / 2, end] : [0]) for (const showR of [false, true]) all.push({ c, slidM, showR });
    }
    return all;
  });
}

describe('the drawn rig', () => {
  for (const px of [270, 320, 520]) it(`keeps its labels inside the stage and apart at ${px} px`, () => {
    const height = (STAGE.height * px) / STAGE.width, bad: string[] = [];
    for (const props of cases()) {
      const all = boxes(px, props), where = `${JSON.stringify(props.c)} slid ${props.slidM} R ${props.showR}`;
      for (const b of all) if (b.x0 < -1 || b.x1 > px + 1 || b.y0 < -1 || b.y1 > height + 1) bad.push(`${b.name} outside: ${where}`);
      all.forEach((a, i) => all.slice(i + 1).forEach((b) => { if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) bad.push(`${a.name} on ${b.name}: ${where}`); }));
    }
    expect(bad.slice(0, 12)).toEqual([]);
  });
  it('marks zero friction by a ring, not an arrow, and draws R only on request', () => {
    const { container } = render(<svg><Scene c={ACTIVITIES.A001.at(0)} u={1} /></svg>);
    expect(container.querySelector('[data-zero]')).not.toBeNull();
    expect(container.querySelector('[data-arrow=Ff]')).toBeNull();
    expect(container.querySelector('[data-arrow=R]')).toBeNull();
    expect(container.querySelector('[data-arrow=F]')).toBeNull();
    expect(container.querySelectorAll('[data-arrow]')).toHaveLength(2);
  });
});

const says = () => screen.getByTestId('f01-says').textContent;
const handle = () => screen.getByRole('slider', { name: /^(Slope of the ramp|Push along the ramp|Angle of the rope above the ramp)$/ }) as HTMLInputElement;
const set = (v: number) => fireEvent.change(handle(), { target: { value: String(v) } });
const open = (state?: unknown) => render(createElement(MemoryRouter, { initialEntries: [{ pathname: '/lab/F01/experiment', state }] }, createElement(TryFriction)));
const activity = (n: number) => fireEvent.click(within(screen.getByRole('navigation', { name: 'Activities' })).getAllByRole('button')[n - 1]!);
const more = () => fireEvent.click(screen.getByText('More'));
const rig = () => screen.getByTestId('f01-rig');

describe('the three activities', () => {
  it('open on the held crate on the gentle ramp, with no sentence, no badge and no number on an arrow', () => {
    open();
    expect(handle().value).toBe('15');
    expect(says()).toBe('');
    expect(screen.queryByTestId('f01-badge')).toBeNull();
    expect([...rig().querySelectorAll('text')].map((t) => t.textContent)).not.toContain('101.6 N');
    expect(rig().getAttribute('aria-label')).toBe('Ramp at 15.0°. The crate is held. Weight 392.4 N down; the ramp pushes 379.0 N at right angles; friction 101.6 N up the slope, of a possible 113.7 N.');
    expect(screen.getByTestId('f01-play').textContent).toBe('Play');
  });
  it('tilts the ramp: the state sentence, what was found, the held and the sliding crate', () => {
    open();
    set(10);
    expect(says()).toBe('Held. Friction 68.1 N up the slope, of a possible 115.9 N.');
    expect(screen.getByTestId('f01-badge').textContent).toBe('Held');
    fireEvent.click(screen.getByTestId('f01-play'));
    expect(screen.getByTestId('f01-note').textContent).toBe('Nothing moves: the crate is held.');
    expect(screen.getByTestId('f01-found').textContent).toBe('');
    set(17);
    expect(says()).toBe('Sliding down the slope. Friction 93.8 N up the slope.');
    expect(screen.getByTestId('f01-badge').textContent).toBe('Sliding');
    expect(screen.getByTestId('f01-found').textContent).toContain('Up to 16.7° friction grows only as much as it must.');
  });
  it('scrubs a released crate to the end of its run, and Reset this puts it back', () => {
    open();
    set(20);
    more();
    const box = screen.getByTestId('f01-time').querySelector('input[type=text]') as HTMLInputElement;
    fireEvent.change(box, { target: { value: '1.95' } });
    expect(Number(rig().getAttribute('data-slid'))).toBeCloseTo(-2, 1);
    expect(screen.getByTestId('f01-slide').textContent).toBe('Acceleration 1.05 m/s² down the slope. After 2 m, reached in 1.95 s, the speed is 2.05 m/s.');
    fireEvent.click(screen.getByTestId('f01-reset'));
    expect(rig().getAttribute('data-slid')).toBe('0.000');
    expect([handle().value, says()]).toEqual(['15', '']);
  });
  it('pushes it up: friction turns round, and the runs tried stand in a table', () => {
    open();
    activity(2);
    expect([handle().value, says()]).toEqual(['0', '']);
    set(50);
    expect(says()).toBe(`Held. Friction 84.2 N up the slope, of a possible 110.6 N.`);
    set(200);
    expect(says()).toBe('Held. Friction 65.8 N down the slope, of a possible 110.6 N.');
    set(250);
    expect(says()).toBe('Sliding up the slope. Friction 92.2 N down the slope.');
    expect(screen.getByTestId('f01-found').textContent).toContain('The crate starts up at 244.8 N.');
    more();
    expect(screen.getByTestId('f01-table').querySelectorAll('tbody tr')).toHaveLength(3);
    fireEvent.click(screen.getByTestId('f01-undo'));
    expect(handle().value).toBe('200');
  });
  it('commits a drag only at its release', () => {
    open();
    activity(2);
    more();
    fireEvent.pointerDown(handle());
    set(30); set(60);
    expect(screen.queryByTestId('f01-table')).toBeNull();
    fireEvent.pointerUp(handle());
    expect(screen.getByTestId('f01-table').querySelectorAll('tbody tr')).toHaveLength(1);
  });
  it('finds the easiest pull, keeps the least so far, and has nothing to play', () => {
    open();
    activity(3);
    expect(screen.queryByTestId('f01-play')).toBeNull();
    expect(screen.getByTestId('f01-pull').textContent).toBe('Pull needed to start it up: 244.8 N');
    expect(says()).toBe('About to slip up the slope. Friction 110.6 N down the slope, at its limit.');
    set(10);
    expect(screen.getByTestId('f01-found').textContent).toBe('');
    set(30);
    expect(screen.getByTestId('f01-mark').textContent).toBe('Least so far: 236.1 N at 10° (dotted line)');
    expect(screen.getByTestId('f01-found').textContent).toContain('The least pull is 234.5 N, with the rope 16.7° above the ramp');
    expect(rig().querySelector('[data-mark]')!.getAttribute('data-mark')).toBe('10');
    expect(screen.getByTestId('f01-next').getAttribute('href')).toBe('/lab/F01/solve');
  });
  it('marks an activity explored once what was tried shows its finding, and keeps the mark for the visit', () => {
    open();
    const marked = () => within(screen.getByRole('navigation', { name: 'Activities' })).getAllByRole('button').map((b) => b.textContent!.endsWith('✓ (explored)'));
    expect(marked()).toEqual([false, false, false]);
    fireEvent.click(screen.getByRole('radio', { name: 'Slides' }));
    set(10);
    expect(marked()).toEqual([false, false, false]); // a guess and one held slope are not yet an exploration
    set(17);
    expect(marked()).toEqual([true, false, false]);
    fireEvent.click(screen.getByTestId('f01-reset'));
    activity(2);
    set(50); set(200);
    expect(marked()).toEqual([true, false, false]);
    set(250);
    activity(3);
    set(10); set(30);
    expect(marked()).toEqual([true, true, true]);
    activity(1);
    expect([marked(), handle().value]).toEqual([[true, true, true], '15']);
  });
  it('lists under More the settings the learner does not choose', () => {
    open();
    activity(3);
    more();
    const numbers = screen.getByTestId('f01-numbers').textContent;
    expect(numbers).toContain('Run length2 m');
    expect(numbers).toContain('Push or pullset by the lab to just start the crate up');
  });
  it('opens at the push activity from the link of the first worked example', () => {
    open({ activity: 'A002' });
    expect(screen.getByRole('button', { name: '2. Push it up' }).getAttribute('aria-current')).toBe('step');
    expect(handle().value).toBe('0');
  });
  it('keeps a guess without marking it', () => {
    open();
    // the guess stands before the action: above the stage and its handle, and above the slider
    const guess = document.querySelector('.f01-guess')!;
    for (const after of [rig(), handle()]) expect(guess.compareDocumentPosition(after) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'Slides' }));
    expect((screen.getByRole('radio', { name: 'Slides' }) as HTMLInputElement).checked).toBe(true);
    expect(document.body.textContent).not.toMatch(/correct|wrong/i);
  });
});

// What answers each guess under More: absent on entry, shown after a guess, shown after the action without one.
describe('the guesses', () => {
  const lines = () => screen.queryAllByTestId('f01-more-line').map((p) => p.textContent).join(' ');
  const activities = [
    { n: 1, pick: 'Held', held: /φs = 16\.7°/, short: 18, enough: 20 },
    { n: 2, pick: 'No friction', held: /friction is zero at 134/, short: 130, enough: 200 },
    { n: 3, pick: 'The same', held: /N falls as the rope tilts up|horizontal push/, short: 10, enough: 15 },
  ];
  const enter = (n: number) => { open(); if (n > 1) activity(n); more(); };
  const absent = (held: RegExp) => { expect(lines()).not.toMatch(held); expect(screen.getByTestId('f01-waiting').textContent).toContain('after your guess'); };
  const present = (held: RegExp) => { expect(lines()).toMatch(held); expect(screen.queryByTestId('f01-waiting')).toBeNull(); };
  for (const a of activities) describe(`of activity ${a.n}`, () => {
    it('holds the answer on entry', () => { enter(a.n); absent(a.held); });
    it('shows it after a guess', () => { enter(a.n); fireEvent.click(screen.getByRole('radio', { name: a.pick })); present(a.held); });
    it('shows it after the action without a guess, and not before the asked setting is reached', () => {
      enter(a.n);
      // A001: 18° slides, but the guess asks about 20° and nothing held has been committed
      set(a.short);
      absent(a.held);
      set(a.enough);
      present(a.held);
    });
  });
  it('shows the friction angle once the finding is on screen', () => {
    enter(1);
    set(10);
    set(17);
    present(/φs = 16\.7°/);
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
    for (const svg of container.querySelectorAll('svg[role=img]')) expect(svg.getAttribute('aria-label')!.length).toBeGreaterThan(20);
  });
  it('reads each state drawing once: its name is heard, the same words under it are only seen', () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section: 'concepts' })));
    const cells = [...container.querySelectorAll('.f01-grid > div')];
    expect(cells).toHaveLength(4);
    for (const cell of cells) {
      const said = cell.querySelector('p')!;
      expect(said.getAttribute('aria-hidden')).toBe('true');
      expect(cell.querySelector('svg[role=img]')!.getAttribute('aria-label')).toBe(said.textContent);
    }
  });
  it('hears each friction-angle drawing once: the sentence under it is only seen', () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section: 'concepts' })));
    const wedges = [...container.querySelectorAll('[data-wedge]')].map((w) => w.closest('figure')!);
    expect(wedges).toHaveLength(2);
    for (const figure of wedges) {
      const seen = figure.querySelector('figcaption [aria-hidden=true]:not(svg)')!;
      expect(figure.querySelector('svg[role=img]')!.getAttribute('aria-label')).toBe(seen.textContent);
    }
  });
  it('shows all four practice problems with two hints, and a solution only after a try', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    for (const id of ['F01-P004', 'F01-P005', 'F01-P006', 'F01-P007']) {
      const card = within(screen.getByTestId('gear-' + id));
      expect(card.getAllByTestId('f01-hint')).toHaveLength(2);
      expect(card.queryByTestId('gear-hint-button')).toBeNull();
      expect(card.queryByTestId('gear-solution-button')).toBeNull();
    }
    expect(within(screen.getByTestId('f01-extra')).getByRole('heading').textContent).toBe('Practice 4');
    expect(screen.getByRole('link', { name: 'Open this case in the lab' }).getAttribute('href')).toBe('/lab/F01/experiment');
  });
});

describe('the figures print what the model gives', () => {
  it('draws the bars of needed and available friction to the model values', () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section: 'concepts' })));
    const need = [...container.querySelectorAll('[data-need]')].map((r) => Number(r.getAttribute('data-need')));
    expect(need).toEqual([68.1, 101.6, 134.2]);
  });
  it('the lifted crate of the badge figure is a case in which the model finds contact lost', () => {
    expect(stateSentence({ slopeDeg: FIGURE_SLOPE_DEG, pushN: LIFT_PULL_N, ropeDeg: 90 })).toBe(CONTACT_LOST);
  });
});

describe('F01 pointer positions on a bordered drawing', () => {
  it('are read from the content box, inside the CSS border', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.style.borderLeftWidth = svg.style.borderRightWidth = svg.style.borderTopWidth = '1px';
    svg.style.borderLeftStyle = svg.style.borderRightStyle = svg.style.borderTopStyle = 'solid';
    svg.getBoundingClientRect = () => ({ left: 10, top: 20, width: 322 }) as DOMRect;
    document.body.append(svg);
    expect(pointerAt(svg, { clientX: 11, clientY: 21 }, 640)).toEqual([0, 0]);
    expect(pointerAt(svg, { clientX: 331, clientY: 181 }, 640)).toEqual([640, 320]);
    svg.remove();
  });
});
