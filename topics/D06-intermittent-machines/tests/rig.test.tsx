// @vitest-environment jsdom
// The drawings' labels on a phone and on a wide stage, the sharp edges of the pulse and the nine turns on its axis, the steps of the time
// cursor, the three activities and Explore, the hints and each section of the lesson drawing itself. Expected numbers come from
// draft/fixtures.json.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import file from '../draft/fixtures.json';
import Lab from '../Lab';
import { D06_PRESET } from '../model';
import { TorqueChart } from '../Plots';
import { CycleLine, EnergyBars, PressDrawing, PunchSection } from '../Rig';
import { TryPress } from '../TryPress';
import { ACTIVITIES } from '../lesson';
import { anglePlot, energyBars, moreObservation, observation, pressPose, sig } from '../view';

afterEach(() => { cleanup(); resetGearProblems(); vi.unstubAllGlobals(); });
type Fixture = { id: string; expected: Record<string, unknown> };
function value(id: string, path: string): number {
  let node: unknown = (file.fixtures as unknown as Fixture[]).find((c) => c.id === 'D06-' + id)!.expected;
  for (const step of path.split('.')) node = (node as Record<string, unknown>)[step];
  if (node && typeof node === 'object') node = (node as { value: unknown }).value;
  return node as number;
}
const DEG = Math.PI / 180, RPM = Math.PI / 30;
const energy = () => `${sig(value('F1', 'energyPerOperationJ'))} J`;
const share = () => `${sig(value('F1', 'flywheelEnergyJ'))} J`;

/** The boxes of the labels of a drawing `px` wide. jsdom measures nothing: the drawing keeps its first scale of 700 px, so they are worked out. */
function boxes(svg: SVGSVGElement, px: number) {
  const [, , w] = svg.getAttribute('viewBox')!.split(' ').map(Number) as [number, number, number, number], u = w / px, drawn = w / 700;
  return [...svg.querySelectorAll('text')].map((t) => {
    const x = Number(t.getAttribute('x')), y = Number(t.getAttribute('y')), size = Number(t.getAttribute('font-size')) / drawn;
    const width = t.textContent!.length * size * 0.56 * u, anchor = t.getAttribute('text-anchor') ?? 'start';
    const x0 = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
    return { name: t.textContent!, x0, x1: x0 + width, y0: y - size * 0.8 * u, y1: y + size * 0.2 * u };
  });
}
function inside(svg: SVGSVGElement, px: number) {
  const [x0, y0, w, h] = svg.getAttribute('viewBox')!.split(' ').map(Number) as [number, number, number, number], all = boxes(svg, px);
  for (const b of all) { expect(b.x0, b.name).toBeGreaterThanOrEqual(x0); expect(b.x1, b.name).toBeLessThanOrEqual(x0 + w); expect(b.y0, b.name).toBeGreaterThanOrEqual(y0); expect(b.y1, b.name).toBeLessThanOrEqual(y0 + h); }
  all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${a.name} on ${b.name}`).toBe(false)));
}

describe('labels of the drawings', () => {
  for (const px of [260, 320, 380]) it(`the press's labels stay inside and apart at ${px} px`, () => {
    for (const angle of [0, value('F1', 'punchAngleRad'), 9]) {
      const { container } = render(<PressDrawing label="A press" pose={pressPose(D06_PRESET, angle)} />);
      inside(container.querySelector('svg')!, px);
      cleanup();
    }
  });
  for (const px of [260, 320, 540]) it(`the labels of the punch section and of the time line stay inside and apart at ${px} px`, () => {
    const { container } = render(<><PunchSection holeMm={20} thicknessMm={12} label="A punch" /><CycleLine punchS={0.12} cycleS={2} label="A cycle" /></>);
    for (const svg of container.querySelectorAll('svg')) inside(svg, px);
  });
  it('turns the flywheel nine times while the crank turns once, and drives the punch through the plate', () => {
    const { container, rerender } = render(<PressDrawing label="A press" pose={pressPose(D06_PRESET, value('F1', 'punchAngleRad'))} />);
    const press = container.querySelector('svg')!;
    expect(Number(press.getAttribute('data-crank-angle'))).toBeCloseTo(value('F1', 'punchAngleRad') / 9 / DEG, 6);
    expect(Number(container.querySelector('[data-ram]')!.getAttribute('data-ram'))).toBeCloseTo(12, 6);
    rerender(<PressDrawing label="A press" pose={pressPose(D06_PRESET, 4 * Math.PI)} />);
    expect(container.querySelector('[data-disc=flywheel]')!.getAttribute('data-angle')).toBe('720');
    expect(container.querySelector('[data-disc=crank]')!.getAttribute('data-angle')).toBe('80');
  });
  it('writes the bars in joules on one scale, and can hold two of them back', () => {
    const bars = energyBars(D06_PRESET)!;
    const { container, rerender } = render(<EnergyBars bars={bars.bars} maxJ={bars.maxJ} hidden={['motor', 'flywheel']} />);
    const widths = () => [...container.querySelectorAll<HTMLElement>('.d06-fill')].map((e) => parseFloat(e.style.width));
    expect(container.textContent).toContain(energy());
    expect(container.textContent).not.toContain(share());
    expect(widths()).toEqual([100, 0, 0]);
    rerender(<EnergyBars bars={bars.bars} maxJ={bars.maxJ} />);
    expect(container.textContent).toContain(share());
    expect(widths()[1]).toBeCloseTo(6, 6);
    expect(widths()[2]).toBeCloseTo(94, 6);
  });
});

/** The points of one series of a plot, as the drawn path gives them. */
const pathOf = (root: Element, name: string) => [...root.querySelector(`[data-series="${name}"] path`)!.getAttribute('d')!.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const);

describe('the pulse on the flywheel shaft', () => {
  it('keeps the upright edges of the flat pulse', () => {
    const { container } = render(<TorqueChart plot={anglePlot(D06_PRESET)!} />);
    const punch = pathOf(container, 'Punch torque');
    // Five corners: up at the start, level, straight down at the end of the punch, level to the end of the cycle.
    expect(punch).toHaveLength(5);
    expect(punch[1]![0]).toBe(punch[0]![0]);
    expect(punch[1]![1]).toBeLessThan(punch[0]![1]);
    expect(punch[2]![1]).toBe(punch[1]![1]);
    expect(punch[3]![0]).toBe(punch[2]![0]);
    expect(punch[3]![1]).toBe(punch[0]![1]);
    expect((punch[3]![0] - punch[0]![0]) / (punch[4]![0] - punch[0]![0])).toBeCloseTo(0.06, 3);
  });
  it('labels every turn of the nine where there is room', () => {
    const { container } = render(<TorqueChart plot={anglePlot(D06_PRESET)!} />);
    expect([...container.querySelectorAll('[data-tick=x]')].map((t) => t.textContent)).toEqual(['0', '360', '720', '1080', '1440', '1800', '2160', '2520', '2880', '3240']);
  });
});

const open = () => render(createElement(MemoryRouter, null, createElement(TryPress)));
const says = () => screen.getByTestId('d06-says').textContent;
const box = (id: string) => screen.getByTestId(id).querySelector('input[type=text]') as HTMLInputElement;
const type = (id: string, v: string) => fireEvent.change(box(id), { target: { value: v } });
const slide = (id: string, v: string) => fireEvent.change(screen.getByTestId(id).querySelector('input[type=range]')!, { target: { value: v } });
const row = (id: string, key: string) => screen.getByTestId(id).querySelector(`[data-row=${key}] dd`)?.textContent;
const more = () => { const d = document.querySelector('.d06-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const nav = (name: string) => fireEvent.click(within(screen.getByRole('navigation', { name: 'Activities' })).getByRole('button', { name }));
const toActivity = (n: 1 | 2 | 3) => nav(`${n}. ${ACTIVITIES[n].title}`);
const series = (id: string) => [...screen.getByTestId(id).querySelectorAll('[data-series]')].map((g) => g.getAttribute('data-series'));
const step = (id: string, name: string) => fireEvent.click(within(screen.getByTestId(id)).getByRole('button', { name, exact: true } as never));
const guess = (name: string) => fireEvent.click(screen.getByRole('radio', { name }));
const time = () => Number(screen.getByTestId('d06-experiment').getAttribute('data-time'));

describe('the activities', () => {
  it('starts at 0 s with who gives the energy hidden until an unmarked guess or the punch', () => {
    open();
    expect(time()).toBe(0);
    expect(row('d06-readouts', 'energy')).toBe(energy());
    expect(row('d06-readouts', 'share')).toBe('hidden until you guess or try it');
    const before = value('F1', 'experimentInitialState.speedBeforeRadS');
    expect(row('d06-readouts', 'before')).toBe(`${sig(before / RPM)} rev/min ${sig(before)} rad/s`);
    expect(screen.queryByTestId('d06-energy')).toBeNull();
    expect(screen.getByTestId('d06-bars').textContent).not.toContain(share());
    expect(row('d06-cursor', 'energy')).toBeUndefined();
    expect(says()).toBe('');
    slide('d06-timeS', '0.06');
    expect(says()).toBe('Guess, or run the punch, to see what you should see.');
    guess('Very little');
    expect(document.body.textContent).not.toMatch(/Right\.|Not quite|correct answer/);
    expect(says()).toBe(observation(1));
    expect(screen.getByTestId('d06-energy')).toBeTruthy();
    expect(row('d06-readouts', 'share')).toBe(share());
  });
  it('steps the time cursor by hundredths of a second through the nine turns', () => {
    open();
    const range = screen.getByTestId('d06-timeS').querySelector('input[type=range]') as HTMLInputElement;
    expect([range.min, range.max, range.step]).toEqual(['0', '2', '0.01']);
    expect(row('d06-cursor', 'turn')).toBe('1 of 9');
    expect(row('d06-cursor', 'torque')).toBe(`${sig(value('F1', 'pulseTorqueNm'))} N·m`);
    fireEvent.click(screen.getByTestId('d06-to-end'));
    expect(time()).toBeCloseTo(value('F1', 'punchTimeS'), 4);
    expect(row('d06-cursor', 'angle')).toBe(`${(value('F1', 'punchAngleRad') / DEG).toFixed(1)} °`);
    expect(row('d06-cursor', 'torque')).toBe('0 N·m');
    slide('d06-timeS', '1');
    expect(time()).toBe(1);
    expect(row('d06-cursor', 'turn')).toBe('5 of 9');
    slide('d06-timeS', '2');
    expect(row('d06-cursor', 'turn')).toBe('9 of 9');
    expect(screen.getByTestId('d06-speed').querySelector('[data-cursor]')!.getAttribute('data-cursor')).toBe('2');
    type('d06-timeS', '3');
    expect(screen.getByText('Enter a value from 0 to 2.')).toBeTruthy();
    expect(time()).toBe(2);
    type('d06-timeS', '0.5');
    expect(time()).toBe(0.5);
  });
  it('changes the plate, keeps a run beside the next one and names what changed', () => {
    open();
    fireEvent.click(screen.getByTestId('d06-next'));
    expect(row('d06-readouts', 'force')).toBe(`${sig(value('F1', 'largestForceN') / 1000)} kN`);
    expect(says()).toBe('');
    guess('More than twice as much');
    fireEvent.click(screen.getByTestId('d06-keep'));
    step('d06-thickness-steps', '16');
    expect(says()).toBe(observation(2));
    expect(screen.getByTestId('d06-compare').textContent).toContain('Changed: Plate thickness: 12 mm → 16 mm.');
    expect(series('d06-speed').sort()).toEqual(['Kept', 'Now']);
    expect(series('d06-energy').sort()).toEqual(['Kept', 'Now']);
    type('d06-thicknessMm', '40');
    expect(screen.getByTestId('d06-invalid').textContent).toContain('still show the previous values');
    expect(screen.getByText('Enter a value from 4 to 20.')).toBeTruthy();
    fireEvent.click(screen.getByTestId('d06-reset'));
    expect(screen.queryByTestId('d06-compare')).toBeNull();
    expect(screen.queryByTestId('d06-invalid')).toBeNull();
    expect(box('d06-thicknessMm').value).toBe('12');
  });
  it('makes the flywheel lighter, with the stall in More', () => {
    open();
    toActivity(3);
    expect(screen.queryByTestId('d06-timeS')).toBeNull();
    guess('Less than 1 kg·m²');
    step('d06-inertia-steps', '1');
    expect(says()).toBe(observation(3));
    expect(row('d06-readouts', 'coefficient')).toBe('1.596');
    expect(screen.queryByTestId('d06-stall')).toBeNull();
    more();
    expect(screen.getByTestId('d06-stall').textContent).toContain('stops here');
    expect(screen.getByTestId('d06-further').textContent).toContain(`${(value('F3', 'stallAngleRad') / DEG).toFixed(1)}°`);
    expect(screen.getByTestId('d06-table').querySelectorAll('tbody tr')).toHaveLength(11);
    fireEvent.click(screen.getByTestId('d06-next'));
    expect(screen.getByTestId('d06-experiment').getAttribute('data-activity')).toBe('explore');
    expect((document.querySelector('.d06-more') as HTMLDetailsElement).open).toBe(false);
  });
  it('explores a motor too small and too large, a flywheel that cannot run and a plate the model refuses', () => {
    open();
    nav('Explore');
    fireEvent.click(screen.getByTestId('d06-keep'));
    type('d06-motorW', '500');
    // Beside a stale case the kept curve would lie on a curve that is not the present one: it is left off.
    expect(series('d06-speed')).toEqual(['Speed']);
    expect(screen.getByTestId('d06-compare').textContent).toContain('just big enough → 500 W');
    expect(screen.getByTestId('d06-state').textContent).toContain('motor gives less energy');
    expect(screen.getByTestId('d06-stale').textContent).toContain('previous case');
    expect(row('d06-readouts', 'power')).toBe('500.0 W');
    expect(row('d06-readouts', 'before')).toBe('—');
    expect(screen.getByTestId('d06-speed')).toBeTruthy();
    more();
    expect(screen.getByTestId('d06-slowdown').textContent).toContain(`punches ${value('F4', 'holesBeforeStoppingFromSizedSpeed')} holes`);
    type('d06-motorW', '1000');
    expect(screen.queryByTestId('d06-stale')).toBeNull();
    expect(screen.queryByTestId('d06-slowdown')).toBeNull();
    expect(screen.getByTestId('d06-state').textContent).toContain('power to spare');
    // The cycle is now shorter than 2 s, and the cursor ends with it.
    const range = screen.getByTestId('d06-timeS').querySelector('input[type=range]') as HTMLInputElement;
    expect(range.max).toBe(value('F25', 'cycleTimeS').toFixed(2));
    fireEvent.click(screen.getByTestId('d06-motor-balanced'));
    type('d06-holesPerMinute', '10');
    type('d06-inertiaKgM2', '2');
    expect(screen.getByTestId('d06-state').textContent).toContain('no flywheel this light');
    expect(screen.getByTestId('d06-stale')).toBeTruthy();
    type('d06-inertiaKgM2', '16');
    type('d06-holeMm', '10');
    type('d06-thicknessMm', '20');
    expect(screen.getByTestId('d06-state').textContent).toContain('at least as wide as the plate is thick');
    expect(screen.getByTestId('d06-next').getAttribute('href')).toBe('/lab/D06/solve');
  });
});

const lab = (section: 'intro' | 'concepts' | 'experiment' | 'solve' | 'assessment' | 'summary') => render(createElement(MemoryRouter, null, createElement(Lab, { section })));

/** Everything on the Experiment, the closed blocks of More with it. */
const everything = () => screen.getByTestId('d06-experiment').textContent!;

describe('what answers a guess waits for the guess or for the action it is about', () => {
  const after = ['d06-further', 'd06-further-values', 'd06-table'] as const;
  /** Part of the way, and then what the guess is about, as each activity asks for it. */
  const part = (n: 1 | 2 | 3) => (n === 1 ? slide('d06-timeS', '0.06') : n === 2 ? step('d06-thickness-steps', '20') : step('d06-inertia-steps', '8'));
  const rest = (n: 1 | 2 | 3) => (n === 1 ? fireEvent.click(screen.getByTestId('d06-to-end')) : n === 2 ? step('d06-thickness-steps', '8') : step('d06-inertia-steps', '1'));
  const absent = (n: 1 | 2 | 3) => {
    for (const id of after) expect(screen.queryByTestId(id), id).toBeNull();
    expect(screen.queryByTestId('d06-stall')).toBeNull();
    expect(screen.queryByText('Why?')).toBeNull();
    expect(everything()).not.toContain(ACTIVITIES[n].why);
    expect(everything()).not.toContain(moreObservation(n));
    expect(everything()).not.toContain(observation(n));
    expect(everything()).not.toContain('Inertia the flywheel must exceed');
    expect(screen.getByTestId('d06-wait').textContent).toContain('once you guess or ');
  };
  const present = (n: 1 | 2 | 3) => {
    for (const id of after) expect(screen.getByTestId(id), id).toBeTruthy();
    expect(screen.getByText('Why?')).toBeTruthy();
    expect(everything()).toContain(ACTIVITIES[n].why);
    expect(screen.queryByTestId('d06-wait')).toBeNull();
  };
  for (const n of [1, 2, 3] as const) describe(`activity ${n}`, () => {
    const start = () => { open(); toActivity(n); more(); };
    it('shows none of it on entry, nor part of the way', () => {
      start();
      absent(n);
      expect(says()).toBe('');
      part(n);
      absent(n);
      expect(says()).toMatch(/^Guess, or .+, to see what you should see\.$/);
    });
    it('shows it after a guess alone', () => {
      start();
      fireEvent.click(document.querySelector('.d06-task input[type=radio]')!);
      present(n);
      part(n);
      expect(says()).toBe(observation(n));
    });
    it('shows it after the action alone, with no guess, until Reset', () => {
      start();
      part(n);
      rest(n);
      expect(document.querySelector('.d06-task input[type=radio]:checked')).toBeNull();
      present(n);
      expect(says()).toBe(observation(n));
      fireEvent.click(screen.getByTestId('d06-reset'));
      more();
      absent(n);
    });
  });
  it('takes a time typed past the punch for the punch run', () => {
    open();
    more();
    type('d06-timeS', '1');
    expect(says()).toBe(observation(1));
    expect(row('d06-readouts', 'share')).toBe(share());
  });
  it('holds back the energies of a thicker plate until the guess of the second activity', () => {
    open();
    toActivity(2);
    fireEvent.click(screen.getByTestId('d06-keep'));
    step('d06-thickness-steps', '16');
    const thick = sig(value('F1', 'energyPerOperationJ') * (16 / 12) ** 2);
    for (const key of ['energy', 'power', 'share', 'coefficient']) expect(row('d06-readouts', key), key).toBe('hidden until you guess or try it');
    expect(row('d06-cursor', 'energy')).toBeUndefined();
    expect(screen.queryByTestId('d06-energy')).toBeNull();
    expect(screen.getByTestId('d06-compare').querySelector('table')).toBeNull();
    expect(screen.getByTestId('d06-bars').textContent).not.toMatch(/\d J/);
    expect(everything()).not.toContain(thick);
    // What the learner has set is on the stage: the force and the speeds.
    expect(row('d06-readouts', 'force')).toBe(`${sig(value('F1', 'largestForceN') / 750)} kN`);
    guess('Twice as much');
    expect(row('d06-readouts', 'energy')).toBe(`${thick} J`);
    expect(screen.getByTestId('d06-compare').querySelector('table')).not.toBeNull();
    expect(screen.getByTestId('d06-energy')).toBeTruthy();
  });
});

/** A screen narrower than the two columns: only the answer to the width question is needed. */
const narrow = () => vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
/** The order of these parts in the page. */
const inOrder = (...parts: Element[]) => parts.every((p, i) => i === 0 || Boolean(parts[i - 1]!.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING));
const the = (id: string) => screen.getByTestId(id);
const once = (...ids: string[]) => { for (const id of ids) expect(screen.getAllByTestId(id), id).toHaveLength(1); };

describe('the order of the Experiment on a phone', () => {
  it('puts Play and the press it moves under the time cursor, before the bars and the readouts', () => {
    narrow();
    open();
    expect(inOrder(the('d06-speed'), the('d06-timeS'), the('d06-to-end'), the('d06-play'), the('d06-press'), the('d06-says'), the('d06-bars'), the('d06-cursor'), the('d06-readouts'), the('d06-next'))).toBe(true);
    once('d06-play', 'd06-reset', 'd06-press', 'd06-says', 'd06-state', 'd06-bars');
    fireEvent.click(the('d06-play'));
    expect(the('d06-play').textContent).toContain('Pause');
  });
  it('puts Play and Compare under the handle of the other activities, and the bars before the press', () => {
    narrow();
    open();
    toActivity(2);
    expect(inOrder(the('d06-speed'), the('d06-thickness-steps'), the('d06-play'), the('d06-keep'), the('d06-bars'), the('d06-readouts'), the('d06-says'), the('d06-press'), the('d06-cursor'), the('d06-next'))).toBe(true);
    fireEvent.click(the('d06-keep'));
    step('d06-thickness-steps', '16');
    expect(inOrder(the('d06-play'), the('d06-unkeep'), the('d06-bars'), the('d06-compare'), the('d06-says'))).toBe(true);
    toActivity(3);
    expect(inOrder(the('d06-speed'), the('d06-inertia-steps'), the('d06-play'), the('d06-bars'), the('d06-readouts'), the('d06-press'))).toBe(true);
    once('d06-play', 'd06-keep', 'd06-press', 'd06-says', 'd06-bars');
  });
  it('puts the inertia, the time and the press first in Explore, and what a case says under its controls', () => {
    narrow();
    open();
    nav('Explore');
    expect(inOrder(the('d06-speed'), the('d06-inertiaKgM2'), the('d06-timeS'), the('d06-play'), the('d06-press'), the('d06-thicknessMm'), the('d06-motorW'), the('d06-motor-balanced'), the('d06-state'), the('d06-bars'), the('d06-cursor'), the('d06-next'))).toBe(true);
    type('d06-motorW', '500');
    expect(inOrder(the('d06-motorW'), the('d06-stale'), the('d06-state'), the('d06-bars'))).toBe(true);
    type('d06-motorW', '50');
    expect(inOrder(the('d06-motorW'), the('d06-invalid'), the('d06-state'))).toBe(true);
  });
  it('keeps the two-column order from 800 px, with the press and the buttons after the readouts', () => {
    open();
    expect(inOrder(the('d06-timeS'), the('d06-bars'), the('d06-readouts'), the('d06-cursor'), the('d06-press'), the('d06-says'), the('d06-play'), the('d06-next'))).toBe(true);
    nav('Explore');
    expect(inOrder(the('d06-inertiaKgM2'), the('d06-timeS'), the('d06-thicknessMm'), the('d06-motorW'), the('d06-bars'), the('d06-press'), the('d06-play'))).toBe(true);
  });
});

describe('a motor with power to spare', () => {
  it('says what tells its line from the punch pulse, and draws it wide where the two lie on each other', () => {
    open();
    nav('Explore');
    expect(screen.queryByTestId('d06-motor-note')).toBeNull();
    expect(document.querySelector('.d06-follows')).toBeNull();
    type('d06-motorW', '1000');
    expect(the('d06-motor-note').textContent).toContain(`Dashed, the motor: ${sig(value('F25', 'motorTorqueNm'))} N·m up to ${sig(value('F25', 'motorStopsAtAngleRad') / DEG)}°`);
    expect(document.querySelector('.d06-follows')).toBeNull();
    type('d06-thicknessMm', '4');
    type('d06-holesPerMinute', '10');
    type('d06-motorW', '3000');
    expect(the('d06-motor-note').textContent).toContain('lies on the solid punch line');
    expect(document.querySelector('.d06-follows [data-series="Motor torque"] path')).not.toBeNull();
  });
});

describe('a case that cannot be drawn', () => {
  it('leaves the table out and keeps the further values of the case entered', () => {
    open();
    nav('Explore');
    more();
    expect(screen.getByTestId('d06-table')).toBeTruthy();
    expect(screen.queryByTestId('d06-further-of')).toBeNull();
    expect(screen.queryByTestId('d06-no-table')).toBeNull();
    type('d06-motorW', '500');
    expect(screen.queryByTestId('d06-table')).toBeNull();
    expect(screen.getByTestId('d06-no-table').textContent).toContain('no steady cycle to draw');
    expect(screen.getByTestId('d06-further-of').textContent).toContain('the case you have entered');
    expect(row('d06-further-values', 'most')).toBe(sig(60 * value('F4', 'fastestSteadyRatePerS')));
    expect(row('d06-further-values', 'short')).toBe(`${sig(value('F4', 'shortfallJ'))} J`);
    type('d06-motorW', '1000');
    expect(screen.getByTestId('d06-table')).toBeTruthy();
    expect(screen.queryByTestId('d06-no-table')).toBeNull();
    expect(row('d06-further-values', 'short')).toBeUndefined();
  });
});

describe('the exact values under the plots of the written pages', () => {
  it('stand closed under each plot that prints them nowhere else', () => {
    lab('concepts');
    const tables = (key: string) => [...document.querySelectorAll(`[data-figure=${key}] details`)];
    for (const [key, count] of [['press-plots', 1], ['cycle-share', 1], ['two-failures', 2]] as const) {
      expect(tables(key), key).toHaveLength(count);
      expect(tables(key).every((d) => !(d as HTMLDetailsElement).open), key).toBe(true);
    }
    expect(tables('press-plots')[0]!.textContent).toContain(`Motor torque ${sig(value('F1', 'motorTorqueNm'))} N·m, steady`);
    expect(tables('press-plots')[0]!.querySelectorAll('tbody tr')).toHaveLength(11);
    expect(tables('two-failures')[0]!.querySelectorAll('tbody tr')).toHaveLength(value('F4', 'holesBeforeStoppingFromSizedSpeed') + 1);
  });
});

describe('the hints', () => {
  it('offers hints only after a wrong check, one at a time, and then the full solution', async () => {
    lab('assessment');
    const card = screen.getByTestId('gear-D06-P101');
    expect(within(card).queryByTestId('d06-hint')).toBeNull();
    fireEvent.change(card.querySelector('input[type=text]')!, { target: { value: String(value('F17', 'slipWithoutHalfJ')) } });
    fireEvent.click(within(card).getByTestId('gear-check'));
    expect(within(card).getByTestId('gear-result').textContent).toContain('half the largest force');
    await waitFor(() => expect(within(card).getByTestId('d06-hint').textContent).toBe('Show a hint'));
    for (let i = 0; i < 3; i++) fireEvent.click(within(card).getByTestId('d06-hint'));
    expect(within(card).getByTestId('d06-full-solution')).toBeTruthy();
  });
  it('offers hints straight away on a practice problem, without the shared hint button', () => {
    lab('solve');
    const card = screen.getByTestId('gear-D06-P002');
    expect(within(card).queryByTestId('gear-hint-button')).toBeNull();
    fireEvent.click(within(card).getByTestId('d06-hint'));
    expect(within(card).getByTestId('d06-hints').querySelectorAll('li')).toHaveLength(1);
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = lab(section);
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity|D0\d/);
    for (const el of container.querySelectorAll('[aria-label]')) expect(el.getAttribute('aria-label')).not.toMatch(/NaN|undefined|D0\d/);
    for (const svg of container.querySelectorAll('svg[role=img]')) expect(svg.getAttribute('aria-label')!.length).toBeGreaterThan(20);
  });
  it('draws every figure the lesson and the worked examples name', () => {
    lab('concepts');
    for (const key of ['punch', 'force-travel', 'cycle-again', 'press-plots', 'cycle-share', 'two-failures']) expect(document.querySelector(`[data-figure=${key}] svg[role=img]`), key).not.toBeNull();
    expect(document.querySelectorAll('[data-figure=press-plots] .plot')).toHaveLength(3);
    cleanup();
    lab('solve');
    for (const key of ['force-travel', 'press-plots', 'two-failures']) expect(document.querySelector(`[data-figure=${key}] svg[role=img]`), key).not.toBeNull();
  });
  it('hides who gives the energy on the Overview', () => {
    lab('intro');
    const figure = document.querySelector('[data-figure=cycle]')!;
    expect(figure.textContent).toContain(energy());
    expect(figure.textContent).not.toContain(share());
    expect(figure.textContent!.match(/hidden until your guess in the Experiment/g)).toHaveLength(2);
  });
});
