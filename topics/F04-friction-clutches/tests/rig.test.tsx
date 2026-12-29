// @vitest-environment jsdom
// The drawings, the three activities, the hints and each section of the lesson drawing itself. Expected sentences are those of the
// manuscript, which tests/content.test.ts and tests/view.test.ts hold to the independent reference.
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import { items, solved } from '../content';
import { figures } from '../Figures';
import Lab from '../Lab';
import { lesson } from '../lesson';
import { TryClutch } from '../TryClutch';
import { ACTIVITIES, figureTexts } from '../view';

afterEach(() => { cleanup(); resetGearProblems(); vi.unstubAllGlobals(); });
const open = (state?: unknown) => render(createElement(MemoryRouter, { initialEntries: [{ pathname: '/', state }] }, createElement(TryClutch)));
const section = (name: 'intro' | 'concepts' | 'experiment' | 'solve' | 'assessment' | 'summary') => render(createElement(MemoryRouter, null, createElement(Lab, { section: name })));
const root = () => screen.getByTestId('f04-experiment');
const says = () => [...screen.getByTestId('f04-says').querySelectorAll('p')].map((p) => p.textContent);
const press = (testId: string) => fireEvent.click(screen.getByTestId(testId));
const activity = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const more = () => { const d = document.querySelector('.f04-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const stage = () => document.querySelector('.f04-stage')!;
const rows = (testId: string) => screen.getByTestId(testId).querySelectorAll('tbody tr').length;
/** A clock that the test turns by hand, a quarter of a second a frame. */
function clock() {
  const frames: FrameRequestCallback[] = [];
  let now = 0;
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f));
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
  return (count: number) => { for (let i = 0; i < count && frames.length; i++) { const f = frames.shift()!; now += 250; act(() => f(now)); } };
}
const FOUND_PAIRS = 'What you found. Each pair of rubbing faces carries the full spring force. Two pairs: 192.0 N·m (uniform wear).';
const FOUND_SLIP = 'What you found. The speeds meet at 37.5 rad/s after 0.469 s. Three quarters of the starting energy became heat.';

describe('the words written in the lab itself', () => {
  it('name no internal id in any activity, with More open and after the main action', () => {
    open();
    const read = () => [root().textContent, ...[...root().querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label'))].join(' ');
    for (const [name, main] of [['A001', 'f04-add'], ['A002', 'f04-smaller'], ['A003', 'f04-play']] as const) {
      if (name !== 'A001') activity(`${name === 'A002' ? 2 : 3}. ${ACTIVITIES[name].title}`);
      press(main);
      more();
      expect(read(), name).not.toMatch(/\bF0\d|\bLO\d|\bM-[a-e]\b|\bA00\d|\bP\d{3}\b|undefined|NaN/);
    }
  });
});

describe('activity 1: count the pairs', () => {
  it('shows no number on entry, then says the state after each change', () => {
    open();
    expect(says()).toEqual([]);
    expect(screen.queryByTestId('f04-metrics')).toBeNull();
    expect([...stage().querySelectorAll('text')].map((t) => t.textContent)).toEqual(['spring force', 'engine side', 'gearbox side']);
    press('f04-add');
    expect(says()).toEqual(['Three pairs of faces, each with the full spring force: 288.0 N·m (uniform wear). Now it holds.', FOUND_PAIRS]);
    expect(stage().querySelectorAll('[data-force=pair]')).toHaveLength(3);
    press('f04-remove');
    expect(says()[0]).toMatch(/^Slips\. The engine asks for 250 N·m/);
    press('f04-remove');
    expect(screen.getByTestId('f04-remove')).toHaveProperty('disabled', true);
    press('f04-pedal');
    expect(says()[0]).toBe('Disengaged: the pedal is down, the faces are apart, and nothing is passed on.');
    expect(stage().querySelectorAll('[data-force=pair]')).toHaveLength(0);
    press('f04-reset');
    expect(screen.queryByTestId('f04-metrics')).toBeNull();
    expect(screen.getByTestId('f04-pedal').textContent).toBe('Pedal down');
  });
  it('gives the force path, the table of packs and the fixed values under More', () => {
    open();
    more();
    press('f04-add');
    expect(rows('f04-packs')).toBe(6);
    expect(document.querySelector('.f04-more')!.textContent).toContain('Spring force 3200 N');
  });
});

describe('activity 2: flat or cone', () => {
  it('steps the half-angle down and says what it found after two angles', () => {
    open();
    activity(`2. ${ACTIVITIES.A002.title}`);
    expect(says()).toEqual([]);
    expect(screen.getByTestId('f04-larger')).toHaveProperty('disabled', true);
    press('f04-smaller');
    expect(screen.getByTestId('f04-beta').textContent).toBe('β = 60°');
    expect(says()[0]).toContain('The cone presses its faces with');
    expect(says()).toHaveLength(1);
    press('f04-smaller'); press('f04-smaller');
    expect(screen.getByTestId('f04-beta').textContent).toBe('β = 30°');
    expect(says()[0]).toContain('2.00 times');
    expect(says().at(-1)).toContain('At 12.5° the gain is 4.62.');
    expect(stage().querySelectorAll('[data-force=normal]')).toHaveLength(2);
    press('f04-smaller'); press('f04-smaller'); press('f04-smaller');
    expect(screen.getByTestId('f04-smaller')).toHaveProperty('disabled', true);
    expect(says().join(' ')).toContain('Whether it lets go by itself is not worked out here.');
    more();
    expect(rows('f04-cones')).toBe(7);
  });
});

describe('activity 3: let the clutch slip', () => {
  it('draws nothing ahead of Play, then runs to the meeting point and on to the end', () => {
    const run = clock();
    open();
    activity(`3. ${ACTIVITIES.A003.title}`);
    expect(screen.getByTestId('f04-speeds').textContent).not.toContain('speeds meet');
    press('f04-play');
    run(5);
    expect(says()[0]).toMatch(/^Slipping\. The engine side slows from 150\.0 rad\/s/);
    expect(says()).toHaveLength(1);
    run(10);
    expect(says()).toHaveLength(2);
    expect(says()[1]).toBe(FOUND_SLIP);
    expect(screen.getByTestId('f04-clock').textContent).toBe('t = 0.703 s, Slowed down');
    expect(screen.getByTestId('f04-play').textContent).toBe('Play');
    expect(screen.getByTestId('f04-speeds').textContent).toContain('speeds meet');
    press('f04-reset');
    expect(says()).toEqual([]);
  });
  it('holds the engine under More, and moves the time with the slider', () => {
    const run = clock();
    open({ activity: 'A003' });
    expect(root().getAttribute('data-activity')).toBe('A003');
    more();
    press('f04-hold');
    press('f04-play');
    run(20);
    expect(says()[0]).toMatch(/^The engine put in 33.?750 J; the load gained 16.?875 J and 16.?875 J became heat\.$/);
    fireEvent.change(screen.getByTestId('f04-scrub'), { target: { value: '0' } });
    expect(screen.getByTestId('f04-cursor').textContent).toContain('At 0.000 s');
    expect(rows('f04-slip-table')).toBe(7);
  });
  it('jumps instead of moving when the reader asks for less motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    open({ activity: 'A003' });
    press('f04-play');
    expect(screen.getByTestId('f04-clock').textContent).toBe('t = 0.469 s, Slowed down');
    press('f04-play');
    expect(screen.getByTestId('f04-clock').textContent).toBe('t = 0.703 s, Slowed down');
  });
  it('links on to the solved problems', () => {
    open({ activity: 'A003' });
    expect(screen.getByTestId('f04-next').getAttribute('href')).toBe('/lab/F04/solve');
  });
});

describe('the done mark of an activity', () => {
  const done = () => [...document.querySelectorAll('.f04-steps button')].slice(0, 3).map((b) => b.getAttribute('data-done') === 'true');
  it('comes once the activity has been explored, stays on changing activity, and goes with Reset this', () => {
    open();
    expect(done()).toEqual([false, false, false]);
    // A plate added from the clutch of the topic: one stack that slips and one that holds.
    press('f04-add');
    expect(done()).toEqual([true, false, false]);
    expect(document.querySelector('.f04-steps button')!.textContent).toBe(`1. ${ACTIVITIES.A001.title} ✓ (done)`);
    activity(`2. ${ACTIVITIES.A002.title}`);
    press('f04-smaller');
    expect(done()).toEqual([true, false, false]);
    press('f04-smaller');
    expect(done()).toEqual([true, true, false]);
    press('f04-reset');
    expect(done()).toEqual([true, false, false]);
  });
});

describe('the problems', () => {
  it('open the two hints one at a time, in place of the shared hint button', () => {
    section('solve');
    const card = screen.getByTestId('gear-F04-P004');
    expect(within(card).queryByTestId('gear-hint-button')).toBeNull();
    fireEvent.click(within(card).getByTestId('f04-hint'));
    expect(within(card).getByTestId('f04-hints').querySelectorAll('li')).toHaveLength(1);
    fireEvent.click(within(card).getByTestId('f04-hint'));
    expect(within(card).getByTestId('f04-hints').querySelectorAll('li')).toHaveLength(2);
    expect(within(card).queryByTestId('f04-hint')).toBeNull();
  });
  it('show every worked and practice problem, with the two links into the lab', () => {
    section('solve');
    for (const p of solved) expect(screen.getByTestId(`gear-${p.id}`), p.id).toBeTruthy();
    expect(screen.getAllByRole('link', { name: 'Open this case in the lab' })).toHaveLength(2);
  });
  it('name the engine’s whole work given as heat in the last question, and reply generally to any other wrong heat', () => {
    section('assessment');
    const p = items.at(-1)!, card = screen.getByTestId(`gear-${p.id}`), inputs = card.querySelectorAll('input[type=text]');
    const answers = p.fields.map((f) => (f.kind === 'number' ? f.expected.toFixed(f.decimals) : ''));
    expect(p.id).toBe('F04-P108');
    const general = 'Not yet. Heat: Heat = engine’s work minus the energy the load gains. The engine keeps its speed, but the faces slide all the time the load is speeding up.';
    for (const [typed, reply] of [['0', general], ['225', general], ['45000', 'Not yet. Heat: Half of the work goes into the load’s motion.']] as const) {
      answers.forEach((a, i) => fireEvent.change(inputs[i]!, { target: { value: i === 2 ? typed : a } }));
      fireEvent.click(within(card).getByTestId('gear-check'));
      expect(within(card).getByTestId('gear-result').textContent, typed).toBe(reply);
    }
  });
});

describe('each section draws itself', () => {
  for (const name of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(name, () => {
    const { container } = section(name);
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
    for (const svg of container.querySelectorAll('svg[role=img]')) expect(svg.getAttribute('aria-label')!.length).toBeGreaterThan(20);
  });
  it('has a drawing for every figure the text names', () => {
    for (const key of Object.keys(figureTexts())) expect(figures[key], key).toBeTruthy();
    for (const p of [...solved, ...items].filter((x) => x.kind !== 'worked')) expect(figures[`hints-${p.id}`], p.id).toBeTruthy();
    expect(figureTexts()[lesson.overview.figure]).toBeDefined();
  });
  it('asks for a guess without answering it', () => {
    section('intro');
    expect(screen.getByTestId('gear-intro').textContent).toContain('Write your guess down. The experiment will show you.');
    expect(screen.getByTestId('gear-intro').textContent).not.toContain('three quarters');
    expect(screen.getByTestId('gear-intro').textContent).not.toContain('By the end of this topic');
    // the choices of the guess are the only place the Overview may speak of heat
    expect(screen.getByTestId('gear-intro').textContent!.replace(lesson.overview.guess, '')).not.toMatch(/heat/i);
  });
});

describe('what answers a guess waits for the guess or the action', () => {
  const guess = () => fireEvent.click(screen.getAllByRole('radio')[0]!);
  const acts = { A001: () => press('f04-add'), A002: () => press('f04-smaller'), A003: () => press('f04-play') } as const;
  const gated = { A001: 'f04-packs', A002: 'f04-cones', A003: 'f04-slip-table' } as const;
  for (const id of ['A001', 'A002', 'A003'] as const) {
    it(`${id}: nothing on entry, then after a guess, or after the action`, () => {
      vi.stubGlobal('matchMedia', () => ({ matches: true }));
      const check = () => { more(); return [screen.queryByTestId(gated[id]) !== null, document.querySelector('.f04-more')!.textContent!.includes('What to observe')]; };
      open({ activity: id });
      expect(check()).toEqual([false, false]);
      guess();
      expect(check()).toEqual([true, true]);
      cleanup();
      open({ activity: id });
      acts[id]();
      expect(check()).toEqual([true, true]);
    });
  }
});
