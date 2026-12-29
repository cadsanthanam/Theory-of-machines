// @vitest-environment jsdom
// The governor drawings, the three activities, the hints of a question and each section of the lesson drawing itself. Expected numbers come from
// draft/fixtures.json, which the Python reference writes without the model, and from the sentences of the manuscript.
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import file from '../draft/fixtures.json';
import { BandPlot, PRACTICE_DRAWING, figures } from '../Figures';
import Lab from '../Lab';
import { ACTIVITIES, FIGURES, lesson } from '../lesson';
import { PorterView } from '../Rig';
import { TryGovernor } from '../TryGovernor';
import { HARTNELL, PORTER, WATT_SAME_ARMS, controllingLine, pointOf, spring, springSettings } from '../view';

afterEach(() => { cleanup(); resetGearProblems(); vi.unstubAllGlobals(); });
const fx = (id: string) => file.fixtures.find((f) => f.id === 'D11-' + id)!.expected as unknown;
const at = (id: string, ...path: (string | number)[]) => (path.reduce((o, k) => (o as Record<string | number, unknown>)[k], fx(id)) as { value: number }).value;

const open = () => render(createElement(MemoryRouter, null, createElement(TryGovernor)));
const says = () => screen.getByTestId('d11-says').textContent;
const readout = () => [...screen.getByTestId('d11-readouts').querySelectorAll('dd')].map((d) => d.textContent);
const rows = () => [...screen.getByTestId('d11-points').querySelectorAll('tbody tr')].map((tr) => [...tr.children].map((c) => c.textContent));
const governor = () => screen.getByTestId('d11-governor');
const radius = () => Number(governor().querySelector('[data-governor]')!.getAttribute('data-radius'));
const activity = (n: 1 | 2 | 3) => fireEvent.click(screen.getByRole('button', { name: `${n}. ${ACTIVITIES[n].title}` }));
const more = () => { const d = document.querySelector('.d11-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const speed = (rpm: number) => fireEvent.change(screen.getByTestId('d11-speed'), { target: { value: String(rpm) } });

describe('the radius cursor of the third activity', () => {
  const reading = () => screen.getByTestId('d11-cursor-read').textContent;
  const values = (id: 'F12' | 'F14', key: 'speed' | 'controllingForceN') => (fx(id) as Record<string, { value: number[] }>)[key]!.value;

  it('waits for a guess or for the strongest setting to be run', () => {
    open(); activity(3); more();
    expect(screen.queryByTestId('d11-cursor')).toBeNull();
  });
  it('reads the model at the inner stop, half way and the outer stop, and steps by one interval', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    open(); activity(3); more();
    fireEvent.click(screen.getByRole('radio', { name: '1000 N' }));
    fireEvent.click(screen.getByTestId('d11-run'));
    expect(screen.queryByTestId('d11-cursor')).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: '1500 N' }));
    fireEvent.click(screen.getByTestId('d11-run'));
    fireEvent.click(screen.getByRole('radio', { name: '1000 N' }));
    const [low, middle] = values('F12', 'speed');
    expect(reading()).toContain(`With 1000 N at 100.0 mm: ${low!.toFixed(1)} rev/min`);
    fireEvent.click(screen.getByTestId('d11-cursor-plus'));
    expect(reading()).toContain('at 100.8 mm');
    fireEvent.change(screen.getByTestId('d11-cursor'), { target: { value: '25' } });
    expect(reading()).toContain(`at 120.0 mm: ${middle!.toFixed(1)} rev/min`);
    // The fixture gives the controlling force at the two stops; it is a straight line, so half way it is their mean.
    const [atLow, atHigh] = values('F12', 'controllingForceN');
    expect(reading()).toContain(`${((atLow! + atHigh!) / 2).toFixed(1)} N.`);
    // The cursor stays where it is when another setting is chosen.
    fireEvent.click(screen.getByRole('radio', { name: '1500 N' }));
    expect(reading()).toContain(`With 1500 N at 120.0 mm: ${values('F14', 'speed')[1]!.toFixed(1)} rev/min`);
    fireEvent.change(screen.getByTestId('d11-cursor'), { target: { value: '50' } });
    fireEvent.click(screen.getByTestId('d11-cursor-plus'));
    expect(reading()).toContain(`at 140.0 mm`);
    expect(reading()).toContain(`${values('F14', 'speed')[2]!.toFixed(1)} rev/min`);
    fireEvent.click(screen.getByTestId('d11-reset'));
    expect(screen.queryByTestId('d11-cursor')).toBeNull();
  });
});

describe('the pictures of the written pages and the links from solved problems', () => {
  const page = (path: string, section: 'concepts' | 'solve' | 'experiment') => render(createElement(MemoryRouter, { initialEntries: [path] }, createElement(Lab, { section })));
  it('draws the speed between the stops and the three spring settings', () => {
    const { container } = page('/lab/D11/concepts', 'concepts');
    expect(container.querySelector('[data-testid=d11-range]')!.textContent).toContain('outer stop');
    expect([...screen.getByTestId('d11-three-curves').querySelectorAll('[data-series]')]).toHaveLength(3);
    expect(container.querySelector('.d11-read summary')!.textContent).toBe('More: the controlling force of the three settings');
  });
  it('sends worked problem 2 and practice problem 3 to their activities', () => {
    page('/lab/D11/solve', 'solve');
    const href = (id: string) => within(screen.getByTestId(`gear-${id}`)).getByRole('link', { name: /in the Experiment/ }).getAttribute('href');
    expect(href('D11-P002')).toBe('/lab/D11/experiment?activity=2');
    expect(href('D11-P006')).toBe('/lab/D11/experiment?activity=3');
  });
  it('opens the activity that was asked for, with a way back', () => {
    page('/lab/D11/experiment?activity=3', 'experiment');
    expect(screen.getByTestId('d11-experiment').getAttribute('data-activity')).toBe('3');
    expect(screen.getByTestId('d11-back').getAttribute('href')).toBe('/lab/D11/solve');
  });
});

describe('the drawn governors', () => {
  it('puts the balls, the sleeve and its stops where the model says', () => {
    const { container } = render(<svg><PorterView p={PORTER} radiusM={0.15} u={1} /></svg>);
    const balls = [...container.querySelectorAll('[data-ball]')].map((b) => [Number(b.getAttribute('cx')), Number(b.getAttribute('cy'))]);
    expect(balls).toEqual([[-150, 200], [150, 200]]);
    // The sleeve hangs 2h below the top pivot, and the two stops are its places with the balls at 150 and 200 mm.
    expect(Number(container.querySelector('[data-sleeve]')!.getAttribute('data-sleeve'))).toBeCloseTo(-400, 6);
    const stops = [...new Set([...container.querySelectorAll('[data-stop]')].map((l) => Number(l.getAttribute('y1'))))];
    expect(stops[0]).toBeCloseTo(400, 6); expect(stops[1]).toBeCloseTo(300, 6);
  });
  it('draws a Watt governor without a sleeve', () => {
    const { container } = render(<svg><PorterView p={WATT_SAME_ARMS} radiusM={0.15} u={1} /></svg>);
    expect(container.querySelector('[data-sleeve]')).toBeNull();
    expect(container.querySelector('[data-governor]')!.getAttribute('data-governor')).toBe('watt');
  });
  it('carries the controlling-force line through the model’s own points', () => {
    for (const force of springSettings()) {
      const [[x0, f0], [x1, f1]] = controllingLine(force) as [readonly [number, number], readonly [number, number]];
      for (const r of [HARTNELL.radiusLowM, 0.12, HARTNELL.radiusHighM]) expect(f0 + ((f1 - f0) * (r * 1000 - x0)) / (x1 - x0)).toBeCloseTo(pointOf(spring(force), r).controllingForceN, 8);
    }
    // The isochronous line passes through the spindle axis; the weaker spring's does not reach zero until further out.
    expect(controllingLine(springSettings()[1]!)[0]![1]).toBeCloseTo(0, 6);
    expect(controllingLine(1000)[0]![1]).toBeLessThan(0);
    expect(controllingLine(1500)[0]![1]).toBeGreaterThan(0);
  });
  it('shades the gap between the rising and the falling speeds', () => {
    const { container } = render(<BandPlot />);
    expect(container.querySelector('[data-area] [data-side=above]')!.getAttribute('d')!.match(/L/g)!.length).toBeGreaterThan(90);
    expect(container.textContent).toContain('dead band');
  });
});

describe('activity 1: change the load', () => {
  it('starts at full load with one point and nothing said, and the guess is never marked', () => {
    open();
    expect(screen.getByTestId('d11-experiment').getAttribute('data-activity')).toBe('1');
    expect(says()).toBe('');
    expect(rows()).toHaveLength(1);
    expect(radius()).toBeCloseTo(150, 6);
    expect(readout()[2]).toContain('201 rev/min');
    fireEvent.click(screen.getByRole('radio', { name: 'Slower' }));
    expect(document.body.textContent).not.toMatch(/Right\.|Not quite|correct answer/);
    expect(says()).toBe('');
  });
  it('moves the balls out and reads the sentences of the manuscript as the load comes off', () => {
    open();
    fireEvent.click(screen.getByRole('radio', { name: '50 %' }));
    expect(says()).toBe('At half load the balls move out, the sleeve rises 50 mm and the engine settles at 214 rev/min.');
    fireEvent.click(screen.getByRole('radio', { name: '0 %' }));
    expect(says()).toContain('With no load the balls move out to the top stop, the sleeve rises 100 mm and the engine settles at 232 rev/min instead of 201.');
    expect(says()).toContain('all three loads');
    expect(radius()).toBeCloseTo(200, 6);
    expect(rows().map((r) => r[0])).toEqual(['100\u00a0%', '50\u00a0%', '0\u00a0%']);
    expect(screen.getByTestId('d11-graph').querySelectorAll('[data-dot]')).toHaveLength(3);
    more();
    expect(screen.getByTestId('d11-curves').querySelectorAll('[data-series]')).toHaveLength(2);
    expect(document.body.textContent).toContain('Range: 31.0 rev/min. Sensitiveness: 0.144.');
    expect(document.body.textContent).toContain('66.9 to 77.2 rev/min');
    expect(screen.getByTestId('d11-read').textContent).toContain('At 200 mm');
    fireEvent.click(screen.getByTestId('d11-reset'));
    expect(rows()).toHaveLength(1);
    expect(says()).toBe('');
  });
});

describe('activity 2: the sticky sleeve', () => {
  it('holds the sleeve, lets it rise and fall where the reference says, and can undo a step', () => {
    open();
    activity(2);
    const held = 'The sleeve stays put: friction holds it.';
    expect(screen.queryByTestId('d11-state')).toBeNull();
    expect(says()).toBe('');
    speed(227);
    expect(screen.getByTestId('d11-state').textContent).toBe(held);
    expect(radius()).toBeCloseTo(175, 2);
    speed(240);
    expect(says()).toContain('Going up, the sleeve did not move until 228 rev/min.');
    speed(196);
    expect(says()).toContain('Coming down, it stayed put until 206 rev/min.');
    expect(says()).toContain('At 175 mm the sleeve does not move at all between 196 and 228 rev/min.');
    expect(rows()).toHaveLength(4);
    more();
    expect(document.body.textContent).toContain('Dead band at 175 mm: 32.2 rev/min, 0.152');
    expect(screen.getByTestId('d11-squares').textContent).toContain('rad²/s²');
    fireEvent.click(screen.getByTestId('d11-undo'));
    expect(rows()).toHaveLength(3);
    fireEvent.click(screen.getByTestId('d11-reset'));
    expect(rows()).toHaveLength(1);
    expect(screen.queryByTestId('d11-state')).toBeNull();
  });
  it('steps one rev/min with the buttons and ten with Page Up, and follows every change without friction', () => {
    open();
    activity(2);
    fireEvent.click(screen.getByTestId('d11-plus'));
    expect(screen.getByTestId('d11-speed').getAttribute('aria-valuetext')).toBe('213 rev/min');
    fireEvent.keyDown(screen.getByTestId('d11-speed'), { key: 'PageUp' });
    expect(screen.getByTestId('d11-speed').getAttribute('aria-valuetext')).toBe('223 rev/min');
    fireEvent.click(screen.getByTestId('d11-friction'));
    expect(screen.getByTestId('d11-state').textContent).toContain('Without friction the sleeve follows every change of speed.');
    fireEvent.click(screen.getByTestId('d11-minus'));
    expect(screen.getByTestId('d11-state').textContent).toContain('the sleeve falls');
  });
});

describe('activity 3: set the spring', () => {
  const matches = (matches: boolean) => vi.stubGlobal('matchMedia', () => ({ matches }));
  it('draws no curve until a setting is run, then reads the class of each of the three', () => {
    matches(true);
    open();
    activity(3);
    expect(rows()).toHaveLength(0);
    expect(says()).toBe('');
    expect(screen.getByTestId('d11-graph').querySelector('svg')!.getAttribute('aria-label')).toContain('No setting has been run yet');
    fireEvent.click(screen.getByTestId('d11-run'));
    expect(says()).toBe('The faster it runs, the further out the balls go: stable. 399 to 414 rev/min.');
    fireEvent.click(screen.getByRole('radio', { name: /isochronous/ }));
    fireEvent.click(screen.getByTestId('d11-run'));
    expect(says()).toContain('One speed, 450 rev/min, holds the balls anywhere: isochronous.');
    fireEvent.click(screen.getByRole('radio', { name: '1500 N' }));
    fireEvent.click(screen.getByTestId('d11-run'));
    expect(says()).toContain('unstable. 485 down to 475 rev/min.');
    expect(says()).toContain('all three settings');
    expect(rows()).toHaveLength(3);
    expect(radius()).toBeCloseTo(140, 6);
    expect(Number(readout()[2]!.replace(' N', ''))).toBeGreaterThan(1500);
    more();
    expect(document.body.textContent).toContain(`S₁* = ${at('F11', 'isochronousSpringForceN').toFixed(1)} N`);
    expect(document.body.textContent).toContain('26.7 mm');
    expect(screen.getByTestId('d11-controlling').querySelectorAll('[data-series]')).toHaveLength(3);
    fireEvent.click(screen.getByRole('radio', { name: /isochronous/ }));
    expect(document.body.textContent).toContain('the engine hunts');
  });
  it('draws the run over time when motion is allowed', () => {
    matches(false);
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f));
    vi.stubGlobal('cancelAnimationFrame', () => undefined);
    open();
    activity(3);
    fireEvent.click(screen.getByTestId('d11-run'));
    expect(says()).toBe('');
    let now = 0;
    const step = () => { const f = frames.shift()!; now += 250; act(() => f(now)); };
    for (let i = 0; i < 40 && frames.length && !says(); i++) step();
    expect(says()).toContain('stable');
    expect(radius()).toBeCloseTo(140, 6);
  });
});

describe('the hints', () => {
  it('open one at a time on a question and on a practice problem, and a practice problem keeps its drawing', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'assessment' })));
    const card = screen.getByTestId('gear-D11-P101');
    expect(within(card).queryByTestId('gear-hint-button')).toBeNull();
    fireEvent.click(within(card).getByTestId('d11-hint'));
    expect(within(card).getByTestId('d11-hints').querySelectorAll('li')).toHaveLength(1);
    fireEvent.click(within(card).getByTestId('d11-hint'));
    expect(within(card).getByTestId('d11-hints').querySelectorAll('li')).toHaveLength(2);
    expect(within(card).queryByTestId('d11-hint')).toBeNull();
    cleanup();
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    for (const [id, key] of Object.entries(PRACTICE_DRAWING)) expect(screen.getByTestId('gear-' + id).querySelector(`[data-figure=${key}]`), id).not.toBeNull();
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

describe('what answers a guess waits for the guess or the action', () => {
  const guess = () => fireEvent.click(within(screen.getByRole('group', { name: /My guess/ })).getAllByRole('radio')[0]!);
  const acts = {
    1: () => fireEvent.click(screen.getByRole('radio', { name: '50 %' })),
    2: () => speed(213),
    3: () => { fireEvent.click(screen.getByRole('radio', { name: '1500 N' })); fireEvent.click(screen.getByTestId('d11-run')); },
  } as const;
  const gated = { 1: 'd11-read', 2: 'd11-squares', 3: 'd11-controlling' } as const;
  for (const n of [1, 2, 3] as const) {
    it(`activity ${n}: nothing under More on entry, then after a guess, or after the action`, () => {
      vi.stubGlobal('matchMedia', () => ({ matches: true }));
      const check = () => { more(); return screen.queryByTestId(gated[n]) !== null; };
      open();
      activity(n);
      expect(check()).toBe(false);
      guess();
      expect(check()).toBe(true);
      cleanup();
      open();
      activity(n);
      acts[n]();
      expect(check()).toBe(true);
    });
  }
  it('activity 2: says friction holds the sleeve only after a guess or a change of speed', () => {
    open();
    activity(2);
    expect(rows()[0]![3]).toBe('start');
    expect(governor().getAttribute('aria-label')).not.toContain('friction');
    guess();
    expect(screen.getByTestId('d11-state').textContent).toBe('The sleeve stays put: friction holds it.');
  });
});
