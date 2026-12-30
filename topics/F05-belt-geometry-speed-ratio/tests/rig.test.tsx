// @vitest-environment jsdom
// The belt drawing, the three activities and each section drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import Lab from '../Lab';
import { askFor, askedFor } from '../labCase';
import { figures } from '../Figures';
import { solveBeltDrive } from '../model';
import { arcPath, covered, DriveDrawing } from '../Rig';
import { TryBelt } from '../TryBelt';
import { DRIVE_STAGE, dataOf, driveScene, fitInput, stepInput, CENTRE_STEPS_MM } from '../view';
import file from '../draft/fixtures.json';

afterEach(() => { cleanup(); resetGearProblems(); });

const numbers = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

describe('the drawing agrees with the model', () => {
  it('ends each curve where the next straight part starts', () => {
    for (const p of [stepInput(1200), stepInput(1200, 'crossed'), stepInput(400, 'crossed'), fitInput()]) {
      const belt = driveScene(p)!.belt!, [s1, s2] = belt.spans;
      const ends = belt.arcs.map((a) => numbers(arcPath(a)).slice(-2));
      expect(ends[0]![0]).toBeCloseTo(s2!.from[0], 1);
      expect(ends[0]![1]).toBeCloseTo(s2!.from[1], 1);
      expect(ends[1]![0]).toBeCloseTo(s1!.from[0], 1);
      expect(ends[1]![1]).toBeCloseTo(s1!.from[1], 1);
    }
  });
  it('lays the four parts down one after another', () => {
    const p = stepInput(1200), d = dataOf(p);
    expect(covered(p, 0)).toEqual([0, 0, 0, 0]);
    expect(covered(p, d.spanLengthM)).toEqual([1, 0, 0, 0]);
    expect(covered(p, d.beltLengthM)).toEqual([1, 1, 1, 1]);
  });
  it('keeps every step inside the frame', () => {
    for (const c of CENTRE_STEPS_MM) for (const drive of ['open', 'crossed'] as const) {
      const scene = driveScene(stepInput(c, drive));
      for (const q of scene?.pulleys ?? []) {
        expect(q.centre[0] - q.radius).toBeGreaterThanOrEqual(0);
        expect(q.centre[0] + q.radius).toBeLessThanOrEqual(DRIVE_STAGE.width);
        expect(q.centre[1] - q.radius).toBeGreaterThanOrEqual(0);
        expect(q.centre[1] + q.radius).toBeLessThanOrEqual(DRIVE_STAGE.height);
      }
    }
  });
  it('draws the Overview with its sizes, an arrow on the driver alone and no shaded wrap', () => {
    const { container } = render(createElement(MemoryRouter, null, figures.drive));
    const svg = container.querySelector('svg')!;
    expect(svg.querySelectorAll('[data-turn]')).toHaveLength(1);
    expect(svg.querySelector('[data-wrap]')).toBeNull();
    expect([...svg.querySelectorAll('text')].map((t) => t.textContent)).toEqual(
      ['driver (motor)', 'driven (machine)', '200 mm', '500 mm', '1.2 m', '900 rev/min anticlockwise']);
  });
  it('draws the pulleys and no belt when they would touch', () => {
    const { container } = render(createElement(DriveDrawing, { p: stepInput(340), label: 'no belt', values: true, speed: true }));
    expect(container.querySelectorAll('[data-pulley]')).toHaveLength(2);
    expect(container.querySelector('[data-belt]')).toBeNull();
    expect(container.querySelector('[data-wrap]')).toBeNull();
  });
});

const open = () => render(createElement(MemoryRouter, null, createElement(TryBelt)));
const says = () => screen.getByTestId('f05-says').textContent;
const state = () => screen.getByTestId('f05-state').textContent;
const drive = () => screen.getByTestId('f05-drive');
const belt = (name: 'Open' | 'Crossed') => fireEvent.click(within(screen.getByRole('group', { name: 'The belt' })).getByRole('radio', { name }));
const more = () => { const d = document.querySelector('details.vel-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const to = (step: number) => fireEvent.change(screen.getByTestId('f05-slider'), { target: { value: String(step) } });
const guess = (name: string) => fireEvent.click(within(screen.getByRole('group', { name: /^My guess/ })).getByRole('radio', { name }));

describe('open or crossed', () => {
  it('shows no numbers until the learner does something', () => {
    open();
    expect(drive().getAttribute('aria-label')).toContain('no values are shown yet');
    expect(drive().textContent).toBe('driver (motor)driven (machine)');
    expect(screen.queryByTestId('f05-tiles')).toBeNull();
    expect(state()).toBe('');
    expect(says()).toBe('');
  });
  it('says what it found once both belts have been played', () => {
    open();
    fireEvent.click(screen.getByTestId('f05-play'));
    expect(state()).toContain('Open belt: both pulleys turn the same way.');
    expect(state()).toContain('354.4 rev/min anticlockwise');
    expect(drive().querySelector('[data-mark]')).not.toBeNull();
    expect(says()).toBe('');
    belt('Crossed');
    expect(state()).toContain('Both are wrapped 213.9°.');
    expect(drive().querySelector('[data-over]')).not.toBeNull();
    fireEvent.click(screen.getByTestId('f05-play'));
    expect(says()).toBe('Open: both pulleys turn the same way, and the small one is wrapped 165.6°. Crossed: they turn opposite ways, and both are wrapped 213.9°.');
    expect(screen.getByTestId('f05-turns').textContent).toContain('Machine pulley: clockwise.');
  });
  it('with motion reduced, says how far each pulley has turned at the joint the mark is on', () => {
    const still = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: q.includes('reduce') })) as typeof window.matchMedia;
    try {
      open();
      fireEvent.click(screen.getByTestId('f05-play'));
      // The first joint is the end of the first straight part; the motor pulley has a radius of 0.1 m.
      const preset = file.fixtures.find((f) => f.id === 'F05-F1')!;
      const out = (name: string) => (preset.expected as { output: string; value?: unknown }[]).find((e) => e.output === name)!.value as number;
      const motor = out('spanLengthM') / 0.1, machine = motor * Math.abs(out('velocityRatio.withBoth'));
      const deg = (rad: number) => ((rad * 180) / Math.PI).toFixed(0);
      expect(screen.getByTestId('f05-turned').textContent).toBe(`The motor pulley has turned ${deg(motor)}° and the machine pulley ${deg(machine)}°.`);
    } finally { window.matchMedia = still; }
  });
  it('moves the mark along the belt from More', () => {
    open();
    guess('The opposite way to the motor');
    more();
    fireEvent.change(screen.getByTestId('f05-scrub'), { target: { value: '1.2' } });
    expect(drive().querySelector('[data-mark]')!.getAttribute('data-piece')).toBe('arc-driver');
    expect(screen.getByTestId('f05-more').textContent).toContain('9.42 m/s');
  });
  it('takes a typed distance along the belt, and says why it cannot take a wrong one', () => {
    open();
    more();
    const box = () => screen.getByTestId('f05-exact') as HTMLInputElement, piece = () => drive().querySelector('[data-mark]')!.getAttribute('data-piece');
    expect(box().value).toBe('0.000');
    fireEvent.change(box(), { target: { value: '1,2' } });
    expect([piece(), screen.getByTestId('f05-experiment').getAttribute('data-along')]).toEqual(['arc-driver', '1.200']);
    expect(box().value).toBe('1,2');
    for (const [typed, message] of [['4', 'That point is not on this belt.'], ['-1', 'That point is not on this belt.'], ['abc', 'Enter a number for the distance along the belt.']] as const) {
      fireEvent.change(box(), { target: { value: typed } });
      expect([screen.getByTestId('f05-exact-error').textContent, box().getAttribute('aria-invalid'), piece()]).toEqual([message, 'true', 'arc-driver']);
    }
    fireEvent.change(box(), { target: { value: '' } });
    expect(screen.queryByTestId('f05-exact-error')).toBeNull();
    fireEvent.change(screen.getByTestId('f05-scrub'), { target: { value: '0' } });
    expect(box().value).toBe('0.000');
  });
  it('marks the joints and γ on the belt once it has been used, and not on entry', () => {
    open();
    const marks = () => [drive().querySelectorAll('[data-joint]').length, drive().querySelectorAll('[data-gamma-mark]').length];
    expect(marks()).toEqual([0, 0]);
    fireEvent.click(screen.getByTestId('f05-play'));
    expect(marks()).toEqual([4, 1]);
    belt('Crossed');
    expect(marks()).toEqual([4, 1]);
  });
  it('opens at the drive a worked example asks for, once', () => {
    askFor('crossed');
    open();
    expect(screen.getByTestId('f05-experiment').getAttribute('data-drive')).toBe('crossed');
    expect(state()).toContain('Crossed belt');
    expect(askedFor()).toBeNull();
  });
});

describe('measuring the belt', () => {
  it('lays the belt on the ruler and reads its four parts', () => {
    const still = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: q.includes('reduce') })) as typeof window.matchMedia;
    try {
      open();
      fireEvent.click(screen.getByRole('button', { name: '2. Measure the belt' }));
      expect(screen.queryByTestId('f05-parts')).toBeNull();
      fireEvent.click(screen.getByTestId('f05-unroll'));
      expect(screen.getByTestId('f05-parts').textContent).toContain('straight part 1: 1190.59 mm');
      expect(screen.getByTestId('f05-parts').textContent).toContain('3518.33 mm, that is 3.518 m');
      expect(screen.getByTestId('f05-strip').querySelectorAll('[data-laid]')).toHaveLength(4);
      expect(screen.getByTestId('f05-strip').querySelector('[data-end]')!.textContent).toBe('3518.33 mm');
      expect([...drive().querySelectorAll('[data-number]')].map((n) => n.textContent)).toEqual(['1', '2', '3', '4']);
      expect(drive().querySelector('[data-speed], [data-turn], [data-span]')).toBeNull();
      expect(says()).toBe('Two straight parts of 1.191 m and two curved parts make 3.518 m of belt.');
    } finally { window.matchMedia = still; }
  });
});

describe('moving the shafts closer', () => {
  const start = () => { open(); fireEvent.click(screen.getByRole('button', { name: '3. Move the shafts closer' })); };
  it('follows the wrap down and refuses the pulleys that would touch', () => {
    start();
    expect(state()).toBe('');
    to(2);
    expect(says()).toBe('');
    to(3);
    expect(says()).toBe('The closer the shafts, the less the open belt wraps the small pulley. At 400 mm it wraps only 136.0°.');
    to(5);
    expect(state()).toBe('The pulleys would touch. Move the shafts apart: they must be more than 350 mm apart.');
    expect(drive().querySelector('[data-belt]')).toBeNull();
    expect(screen.queryByTestId('f05-tiles')).toBeNull();
  });
  it('reads a press from inside the border of the drawing', () => {
    start();
    const svg = drive() as unknown as SVGSVGElement;
    // A border far wider than the page's 1 px, so that a press read from the border box lands on another step.
    svg.style.border = '40px solid';
    svg.getBoundingClientRect = () => ({ left: 100, width: DRIVE_STAGE.width + 80 }) as DOMRect;
    svg.setPointerCapture = () => {};
    const clientX = 100 + 40 + DRIVE_STAGE.originX + DRIVE_STAGE.unitsPerMm * 360;
    fireEvent(svg, new MouseEvent('pointerdown', { bubbles: true, clientX }));
    expect((screen.getByTestId('f05-slider') as HTMLInputElement).value).toBe(String(CENTRE_STEPS_MM.indexOf(360)));
  });
  it('does not count the crossed belt of More as a shaft distance, and switches the slider off beside it', () => {
    start();
    to(2);
    more();
    const slider = () => screen.getByTestId('f05-slider') as HTMLInputElement;
    expect(slider().disabled).toBe(false);
    fireEvent.click(screen.getByTestId('f05-crossed'));
    expect(says()).toBe('');
    expect([slider().disabled, slider().getAttribute('aria-valuetext')]).toEqual([true, '400 mm apart']);
    fireEvent.click(screen.getByTestId('f05-fit'));
    expect(slider().getAttribute('aria-valuetext')).toBe('938.20 mm apart');
    fireEvent.click(screen.getByTestId('f05-fit'));
    expect([slider().disabled, slider().getAttribute('aria-valuetext')]).toEqual([false, '600 mm apart']);
  });
  it('shows the crossed belt and the belt from stock under More', () => {
    start();
    guess('Less');
    more();
    expect(screen.getByTestId('f05-table').querySelectorAll('tbody tr')).toHaveLength(5);
    const short = () => screen.getByTestId('f05-short').textContent;
    expect(short()).toBe('The short formula gives 3.518 m, 0.02 mm short of the exact length.');
    fireEvent.click(screen.getByTestId('f05-crossed'));
    expect(state()).toContain('302.1°');
    expect(short()).toBe('The short formula gives 2.206 m, 26.9 mm short of the exact length.');
    fireEvent.click(screen.getByTestId('f05-fit'));
    expect(state()).toContain('A 3.000 m belt fits with the shafts 938.20 mm apart.');
    expect(screen.getByTestId('f05-distance').textContent).toBe('938.20 mm');
  });
});

// What answers each guess under More: absent on entry, shown after a guess, shown after the activity's action without one.
describe('the guesses', () => {
  const activities = [
    { n: 1, tab: '1. Open or crossed', pick: 'The same way as the motor', held: ['f05-observe', 'f05-more', 'f05-two', 'f05-short'], act: () => belt('Crossed') },
    { n: 2, tab: '2. Measure the belt', pick: 'Shorter', held: ['f05-observe', 'f05-more'], act: () => fireEvent.click(screen.getByTestId('f05-unroll')) },
    { n: 3, tab: '3. Move the shafts closer', pick: 'More', held: ['f05-observe', 'f05-more', 'f05-table', 'f05-short'], act: () => { to(1); to(3); } },
  ];
  const enter = (tab: string) => { open(); fireEvent.click(screen.getByRole('button', { name: tab })); more(); };
  for (const a of activities) describe(`of activity ${a.n}`, () => {
    const absent = () => { for (const id of a.held) expect(screen.queryByTestId(id), id).toBeNull(); expect(screen.getByTestId('f05-waiting').textContent).toContain('after your guess'); };
    const present = () => { for (const id of a.held) expect(screen.queryByTestId(id), id).not.toBeNull(); expect(screen.queryByTestId('f05-waiting')).toBeNull(); };
    it('holds the answers on entry', () => { enter(a.tab); absent(); });
    it('shows them after a guess', () => { enter(a.tab); guess(a.pick); present(); });
    it('shows them after the action without a guess, until Reset', () => {
      const still = window.matchMedia;
      window.matchMedia = ((q: string) => ({ matches: q.includes('reduce') })) as typeof window.matchMedia;
      try {
        enter(a.tab); a.act(); present();
        fireEvent.click(screen.getByTestId('f05-reset'));
        more(); absent();
      } finally { window.matchMedia = still; }
    });
  });
  it('keeps them after the crossed belt is taken off again', () => {
    open(); more(); belt('Crossed'); belt('Open');
    expect(screen.queryByTestId('f05-more')).not.toBeNull();
  });
  it('asks above the drawing', () => {
    for (const a of activities) {
      enter(a.tab);
      const question = screen.getByRole('group', { name: /^My guess/ });
      expect(question.compareDocumentPosition(drive()) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
      cleanup();
    }
  });
});

describe('the mark of an explored activity', () => {
  const marked = () => within(screen.getByRole('navigation', { name: 'Activities' })).getAllByRole('button').map((b) => b.textContent!.endsWith('✓ (explored)'));
  const tab = (n: number) => fireEvent.click(within(screen.getByRole('navigation', { name: 'Activities' })).getAllByRole('button')[n - 1]!);
  it('comes after what the activity asks, not after a guess, and stays while the lab is open', () => {
    const still = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: q.includes('reduce') })) as typeof window.matchMedia;
    try {
      open();
      guess('The same way as the motor');
      fireEvent.click(screen.getByTestId('f05-play'));
      expect(marked()).toEqual([false, false, false]);
      belt('Crossed');
      fireEvent.click(screen.getByTestId('f05-play'));
      expect(marked()).toEqual([true, false, false]);
      fireEvent.click(screen.getByTestId('f05-reset'));
      expect(marked()).toEqual([true, false, false]);
      tab(2);
      fireEvent.click(screen.getByTestId('f05-unroll'));
      tab(3);
      expect(marked()).toEqual([true, true, false]);
      to(1); to(3);
      tab(1);
      expect(marked()).toEqual([true, true, true]);
    } finally { window.matchMedia = still; }
  });
});

describe('the labels the figures were specified with', () => {
  const texts = (name: string) => {
    const { container } = render(createElement(MemoryRouter, null, figures[name]));
    return [...container.querySelectorAll('figure text')].map((t) => t.textContent);
  };
  it('writes the speeds, the directions and the words of the arrow', () => {
    // The direction words are the model's: the sign of each pulley's speed, anticlockwise positive.
    const ways = (p: ReturnType<typeof stepInput>) => {
      const solved = solveBeltDrive(p), turns = (w: number) => (w > 0 ? 'anticlockwise' : 'clockwise');
      if (solved.status !== 'valid') throw Error(solved.status);
      return [turns(p.driverSpeedRadPerS), turns(solved.data.drivenSpeedRadPerS)];
    };
    const open = stepInput(1200), [motor, machine] = ways({ ...open, beltThicknessM: 0, slip: 0 });
    expect(texts('oneSpeed')).toEqual(['driver (motor)', 'driven (machine)', '900 rev/min', motor, '360.0 rev/min', machine, '9.42 m/s', '9.42 m/s', '5 m/s']);
    cleanup();
    expect(texts('directions')).toEqual([...ways(open), ...ways(stepInput(1200, 'crossed'))]);
    expect(new Set(ways(stepInput(1200, 'crossed'))).size).toBe(2);
    cleanup();
    expect(texts('moveApart')).toEqual(['shafts move apart']);
  });
  it('writes the sizes on the triangles and the stock belt, with a radius to each touching point', () => {
    expect(texts('p001')).toEqual(['C', 'R − r', 'γ', 'C = 1200 mm', 'R − r = 150 mm', 'γ = 7.18°']);
    expect(document.querySelectorAll('[data-radius]')).toHaveLength(4);
    expect(document.querySelectorAll('[data-square]')).toHaveLength(2);
    cleanup();
    expect(texts('p002')).toEqual(['C', 'R + r', 'γ', 'C = 1200 mm', 'R + r = 350 mm', 'γ = 16.96°']);
    cleanup();
    expect(texts('p005')).toEqual(['1039.38 mm', 'R − r', 'γ', 'driver (motor)', 'driven (machine)', 'L = 3.200 m']);
  });
  it('reads the end of the belt off the ruler once the whole belt is down', () => {
    expect(texts('unrolled')).toContain('3518.33 mm');
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
  });
  it('pairs each worked example with its practice, with two hints', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    expect(screen.getAllByTestId(/^gear-F05-P00\d$/)).toHaveLength(6);
    expect(screen.getAllByTestId('f05-hint')).toHaveLength(6);
    expect(screen.getAllByTestId('f05-find')).toHaveLength(6);
    expect(screen.getAllByTestId('f05-lab-link')).toHaveLength(2);
    for (const id of ['P001', 'P002', 'P005']) expect(screen.getByTestId('gear-F05-' + id).querySelector('figure svg')).not.toBeNull();
  });
});
