// @vitest-environment jsdom
// The labels of the drawings on a phone and on a wide stage, the arrows against the model, the three activities, and each section.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import { solved } from '../content';
import { figures } from '../Figures';
import Lab from '../Lab';
import { lesson } from '../lesson';
import { SHIP_H, SHIP_W, STAND_H, STAND_W, ShipDrawing, StandDrawing } from '../Rig';
import type { ShipDrawingProps, StandDrawingProps } from '../Rig';
import { TryGyro } from '../TryGyro';
import { MANOEUVRES } from '../view';

afterEach(cleanup);
interface Box { name: string; x0: number; x1: number; y0: number; y1: number }
/** Text boxes in screen pixels for a drawing shown `px` pixels wide. A letter of the 14 px label is at most 8 px wide on average. */
function boxes(px: number, width: number, drawing: (u: number) => ReactElement): Box[] {
  const u = width / px, { container } = render(<svg>{drawing(u)}</svg>);
  const all = [...container.querySelectorAll('text')].map((t): Box => {
    const size = Number(t.getAttribute('font-size')) / u, w = (t.textContent!.length * 7.8 * size) / 14, x = Number(t.getAttribute('x')) / u, y = Number(t.getAttribute('y')) / u;
    const anchor = t.getAttribute('text-anchor'), left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    return { name: t.textContent!, x0: left, x1: left + w, y0: y - 0.75 * size, y1: y + 0.22 * size };
  });
  cleanup();
  return all;
}
function clear(px: number, width: number, height: number, name: string, drawing: (u: number) => ReactElement) {
  const all = boxes(px, width, drawing), tall = (height * px) / width;
  for (const b of all) { expect(b.x0, `${name}: ${b.name}`).toBeGreaterThanOrEqual(0); expect(b.x1, `${name}: ${b.name}`).toBeLessThanOrEqual(px); expect(b.y0, `${name}: ${b.name}`).toBeGreaterThanOrEqual(0); expect(b.y1, `${name}: ${b.name}`).toBeLessThanOrEqual(tall); }
  all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${name}: ${a.name} on ${b.name}, ${px} px`).toBe(false)));
}
const SHIPS: Omit<ShipDrawingProps, 'u'>[] = [
  ...(['above', 'starboard'] as const).flatMap((view) => MANOEUVRES.flatMap((manoeuvre) => ([1, -1] as const).map((sense) => ({ view, manoeuvre, sense })))),
  ...(['above', 'starboard'] as const).map((view) => ({ view, manoeuvre: 'port', momentum: false, couple: false, turn: 'turn to port', curved: true, span: '1.5 m' }) as const),
  { view: 'starboard', manoeuvre: 'bow-rising', turn: null, couple: false, rising: true, span: '1.5 m' },
];
const STANDS: Omit<StandDrawingProps, 'u'>[] = [
  ...Array.from({ length: 24 }, (_, i) => ({ view: 'above', psi: (i * Math.PI) / 12, sense: i % 2 ? -1 : 1, momentum: true, couple: true, turn: i % 2 ? -1 : 1 }) as const),
  { view: 'side', momentum: true, couple: true, turn: 1, spin: true },
  { view: 'side', sense: -1, momentum: true, couple: true, turn: -1, spin: true },
  { view: 'side', momentum: true, couple: true, turn: 1, spin: true, length: 'd = 100 mm' },
  { view: 'side', hung: true, spin: true, length: '0.18 m' },
  { view: 'side', turn: -1, turnText: '0.5 rev/s', length: '40 mm' },
];
describe('labels of the drawings', () => {
  for (const px of [270, 296, 520]) it(`stay inside the drawing and apart at ${px} px`, () => {
    for (const s of SHIPS) clear(px, SHIP_W, SHIP_H, `${s.view} ${s.manoeuvre} ${s.sense ?? 1}`, (u) => <ShipDrawing {...s} u={u} />);
    for (const s of STANDS) clear(px, STAND_W, STAND_H, `stand ${s.view} ${(s.psi ?? 0).toFixed(2)}`, (u) => <StandDrawing {...s} u={u} />);
  });
});

/** Where an arrow ends, on screen. */
function tip(container: Element, name: string) {
  const line = container.querySelector(`[data-arrow="${name}"] line`);
  return line ? { dx: Number(line.getAttribute('x2')) - Number(line.getAttribute('x1')), dy: Number(line.getAttribute('y2')) - Number(line.getAttribute('y1')) } : null;
}
const mark = (container: Element, name: string) => container.querySelector(`[data-arrow="${name}"][data-head]`)?.getAttribute('data-head') ?? null;
const ship = (p: Omit<ShipDrawingProps, 'u'>) => render(<svg><ShipDrawing {...p} u={1} /></svg>).container;

describe('the arrows follow the model', () => {
  it('a turn to port: Ω out of the view from above, M to port, the bow pushed up in the side view', () => {
    const above = ship({ view: 'above', manoeuvre: 'port' });
    expect(tip(above, 'H')!.dx).toBeGreaterThan(0);
    expect(mark(above, 'turn')).toBe('toward');
    expect(tip(above, 'couple')!.dy).toBeLessThan(0);
    expect(above.querySelector('[data-push]')).toBeNull();
    cleanup();
    const side = ship({ view: 'starboard', manoeuvre: 'port' });
    expect(tip(side, 'turn')!.dy).toBeLessThan(0);
    expect(mark(side, 'couple')).toBe('away');
    expect(tip(side, 'push')!.dy).toBeLessThan(0);
    expect(side.querySelector('[data-push]')!.getAttribute('data-push')).toBe('pitch-up');
    expect(side.textContent).toContain('bow up');
  });
  it('reversing the spin turns H and M round; bow rising swings the bow to starboard', () => {
    const above = ship({ view: 'above', manoeuvre: 'port', sense: -1 });
    expect(tip(above, 'H')!.dx).toBeLessThan(0);
    expect(tip(above, 'couple')!.dy).toBeGreaterThan(0);
    cleanup();
    const rising = ship({ view: 'above', manoeuvre: 'bow-rising' });
    expect(tip(rising, 'turn')!.dy).toBeGreaterThan(0);
    expect(mark(rising, 'couple')).toBe('toward');
    expect(rising.textContent).toContain('bow to starboard');
  });
  it('rolling and straight ahead draw no couple', () => {
    for (const manoeuvre of ['rolling', 'straight'] as const) {
      const c = ship({ view: 'above', manoeuvre });
      expect(c.querySelector('[data-arrow="couple"]')).toBeNull();
      expect(c.querySelector('[data-push]')).toBeNull();
      cleanup();
    }
  });
  it('the wheel is carried anticlockwise, with H outward', () => {
    const c = render(<svg><StandDrawing view="above" psi={Math.PI / 2} momentum couple turn={1} u={1} /></svg>).container;
    expect(tip(c, 'H')!.dy).toBeLessThan(0);
    expect(tip(c, 'couple')!.dx).toBeLessThan(0);
    expect(mark(c, 'turn')).toBe('toward');
  });
});

// The direction table of the specification, from the reference: [spin sense, turn axis] to the couple on the rotor and what the vehicle does.
const table = (file.fixtures.find((f) => f.id === 'D12-F28')!.expected as unknown as { rows: { sense: number; axis: string; M_active_axis: string; tendency: string }[] }).rows;
const row = (sense: 1 | -1, axis: string) => table.find((r) => r.sense === sense && r.axis === axis)!;
const moves = (sense: 1 | -1, axis: string) => ({ 'pitch-up': 'rises', 'pitch-down': 'falls', 'yaw-port': 'swings to port', 'yaw-starboard': 'swings to starboard', none: 'nothing' })[row(sense, axis).tendency]!;

describe('the directions written into the lesson and its drawings', () => {
  const words = (id: string) => lesson.concepts.find((c) => c.id === id)!.body.join(' ');
  it('agree with the table for the ship', () => {
    expect([moves(1, '+z'), moves(1, '-z'), moves(1, '-y'), moves(1, '+y'), moves(1, '+x')]).toEqual(['rises', 'falls', 'swings to starboard', 'swings to port', 'nothing']);
    expect(words('ships')).toContain(`Turning to port, the bow ${moves(1, '+z')}. Turning to starboard, it ${moves(1, '-z')}.`);
    expect(words('ships')).toContain(`As the bow rises, it ${moves(1, '-y')}. As it falls, it ${moves(1, '+y')}.`);
    expect(lesson.recap.ideas.join(' ')).toContain(`turning to port the bow ${moves(1, '+z')}; turning to starboard it ${moves(1, '-z')}.`);
    expect(lesson.recap.ideas.join(' ')).toContain(`as the bow rises it ${moves(1, '-y')}, as it falls it ${moves(1, '+y')}`);
    expect(row(1, '+z').M_active_axis).toBe('+y');
    expect(lesson.recap.recall.find((r) => r.objective === 'LO3')!.answer).toContain('about the port side axis');
  });
  it('agree with the table for the aircraft', () => {
    // A right turn is about −z, a left turn about +z, and pulling the nose up about −y. The nose moves as the bow does.
    expect([moves(1, '-z'), moves(1, '+z'), moves(1, '-y')]).toEqual(['falls', 'rises', 'swings to starboard']);
    expect(words('aircraft')).toContain('Turning right, the nose drops. Turning left, the nose rises. Pulling the nose up, the nose swings to the right.');
  });
  it('draw the turn, the change of H and the two couples that way', () => {
    const draw = (key: string) => render(createElement(MemoryRouter, null, figures[key])).container;
    const turn = draw('turn');
    expect(tip(turn, 'change')!.dy).toBeLessThan(0);
    expect(tip(turn, 'couple')!.dy).toBeLessThan(0);
    expect(mark(turn, 'turn')).toBe('toward');
    cleanup();
    const [rotor, hull] = [...draw('bodies').querySelectorAll('svg')];
    expect(tip(rotor!, 'couple')!.dy).toBeLessThan(0);
    expect(rotor!.getAttribute('aria-label')).toContain('toward port');
    expect(tip(hull!, 'couple')!.dy).toBeGreaterThan(0);
    expect(hull!.getAttribute('aria-label')).toContain('toward starboard');
    cleanup();
    const [from, above] = [...draw('case-aircraft').querySelectorAll('svg')];
    expect(mark(from!, 'turn')).toBe('away');
    expect(tip(above!, 'turn')!.dy).toBeGreaterThan(0);
    cleanup();
    for (const key of ['setup', 'case-turbine']) {
      expect(draw(key).querySelector('[data-curve]')!.getAttribute('data-curve'), key).toBe('anticlockwise');
      cleanup();
    }
  });
  it('draw each bearing’s push on the rotor against the rotor’s push on it', () => {
    const c = render(createElement('div', null, figures['bearings'])).container, [turning, rising] = [...c.querySelectorAll('svg')];
    const pushed = (id: string, i: number) => (file.fixtures.find((f) => f.id === id)!.expected as unknown as { rotorOnFront: { value: number[] } }).rotorOnFront.value[i]!;
    // Turning to port the rotor lifts on the front bearing: its push there, without the weight, is up, so the bearing pushes it down.
    const pair = pushed('D12-F6', 2) + (file.fixtures.find((f) => f.id === 'D12-F6')!.expected as unknown as { weightShare: { value: number } }).weightShare.value;
    expect(Math.sign(tip(turning!, 'pair-front')!.dy)).toBe(Math.sign(pair));
    expect(Math.sign(tip(turning!, 'pair-back')!.dy)).toBe(-Math.sign(pair));
    expect(turning!.getAttribute('aria-label')).toContain('the front one down and the back one up');
    // Bow rising: the rotor pushes the front bearing to starboard, so the bearing pushes it to port, which is up in the view from above.
    expect(pushed('D12-F15', 1)).toBeLessThan(0);
    expect(tip(rising!, 'pair-front')!.dy).toBeLessThan(0);
    expect(rising!.getAttribute('aria-label')).toContain('the front one to port and the back one to starboard');
  });
  it('draws the spin by the right-hand rule, and the arrow H with it', () => {
    for (const sense of [1, -1] as const) {
      // Turning about +x, the near side of the wheel moves down.
      const c = render(<svg><StandDrawing view="side" sense={sense} momentum spin u={1} /></svg>).container;
      expect(Math.sign(tip(c, 'spin')!.dy)).toBe(sense);
      expect(Math.sign(tip(c, 'H')!.dx)).toBe(sense);
      cleanup();
    }
  });
});

const says = () => screen.getByTestId('d12-says').textContent;
const root = () => screen.getByTestId('d12-experiment');
const open = () => render(createElement(MemoryRouter, null, createElement(TryGyro)));
const step = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const click = (id: string) => fireEvent.click(screen.getByTestId(id));
const pick = (group: string, name: string) => fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('radio', { name }));
const openMore = () => { const d = document.querySelector('details.vel-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };

describe('the wheel that does not fall', () => {
  it('speaks only once the wheel is let go, and counts as explored after two spins', () => {
    open();
    expect(says()).toBe('');
    expect(screen.getByTestId('d12-held').textContent).toContain('has not been let go');
    expect(screen.queryByRole('group', { name: /guess/ })).toBeNull();
    click('d12-release');
    expect(says()).toBe('It does not fall. It goes round the stand once every 3.62 s, anticlockwise seen from above: 16.6 rev/min.');
    expect(screen.getByTestId('d12-release').textContent).toBe('Pause');
    click('d12-release');
    expect(screen.getByTestId('d12-release').textContent).toBe('Play');
    expect(root().getAttribute('data-explored')).toBe('false');
    pick('My guess: at another spin it will go round', 'slower');
    pick('Spin (rev/min)', '6000');
    expect(says()).toBe('');
    expect(root().getAttribute('data-time')).toBe('0.000');
    click('d12-release');
    expect(says()).toBe('At 3000 rev/min it went round at 16.6 rev/min, at 6000 rev/min at 8.28 rev/min. More spin, slower turning: twice the spin, half the turning.');
    expect(root().getAttribute('data-explored')).toBe('true');
    click('d12-reset');
    expect(says()).toBe('');
    expect(root().getAttribute('data-explored')).toBe('false');
  });
  it('in More: steps the angle by 5°, spins it the other way and shows the arrows', () => {
    open();
    expect(screen.queryByTestId('d12-table')).toBeNull();
    openMore();
    expect(screen.queryByTestId('d12-formula')).toBeNull();
    click('d12-forward');
    expect(Number(root().getAttribute('data-time'))).toBeCloseTo(3.62 / 72, 2);
    expect(within(screen.getByTestId('d12-angle')).getByRole('textbox')).toHaveProperty('value', '5');
    click('d12-other-way');
    expect(screen.getByTestId('d12-release').textContent).toBe('Release');
    click('d12-release');
    expect(says()).toBe('Now it goes round clockwise seen from above.');
    expect(screen.getByTestId('d12-table').textContent).toContain('down (−z)');
    expect(screen.getByTestId('d12-nod').textContent).toContain('15° at 1500');
  });
});

describe('turning the ship', () => {
  it('starts straight, says which way the bow is pushed and counts both turns', () => {
    open();
    step('2. Turn the ship');
    expect(says()).toBe('Going straight, the rotor’s axis is not turned, so there is no gyroscopic couple.');
    expect(screen.queryByTestId('d12-table')).toBeNull();
    pick('The ship', 'Turn to port');
    expect(says()).toBe('Turning to port, the rotor pushes the bow up.');
    expect(screen.getByTestId('d12-table').textContent).toContain('4160');
    expect(root().getAttribute('data-explored')).toBe('false');
    pick('The ship', 'Turn to starboard');
    expect(says()).toBe('Turning to starboard, the rotor pushes the bow down.');
    expect(root().getAttribute('data-explored')).toBe('true');
    openMore();
    expect(screen.getByTestId('d12-bearings').textContent).toBe('Going straight, each bearing carries 8830 N. Turning to starboard, the front bearing carries 11 600 N and the back one 6060 N.');
    pick('Other motions', 'Rolling');
    expect(says()).toContain('Rolling turns the rotor about its own axis.');
    click('d12-undo');
    expect(says()).toBe('Turning to starboard, the rotor pushes the bow down.');
  });
});

describe('reversing the spin', () => {
  it('starts at the turn to port, reverses, and fills the four cases', () => {
    open();
    step('3. Reverse the spin');
    expect(says()).toBe('Turning to port, the rotor pushes the bow up.');
    expect(screen.queryByTestId('d12-table')).toBeNull();
    pick('Rotor spin, seen from the stern', 'Anticlockwise');
    expect(says()).toBe('Now the bow goes down. Reversing the spin reverses the couple.');
    expect(root().getAttribute('data-explored')).toBe('true');
    expect(screen.queryByTestId('d12-either')).toBeNull();
    openMore();
    expect(screen.getByTestId('d12-four').textContent).toContain('not tried yet');
    click('d12-other-turn');
    expect(says()).toBe('Reverse both, and the bow rises again.');
    pick('Rotor spin, seen from the stern', 'Clockwise');
    expect(screen.getByTestId('d12-either').textContent).toBe('Reversing either the spin or the turn reverses the effect.');
    expect(screen.getByTestId('d12-four').textContent).not.toContain('not tried yet');
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
    expect(container.innerHTML).not.toMatch(/NaN/);
  });
  it('has a drawing for every figure the lesson and the problems name', () => {
    const named = [lesson.overview.figure, ...lesson.concepts.flatMap((c) => (c.figure ? [c.figure] : [])), ...solved.flatMap((p) => (p.figure ? [p.figure] : []))];
    for (const key of named) expect(figures[key], key).toBeTruthy();
    expect(solved.every((p) => p.figure?.startsWith('case-'))).toBe(true);
  });
  it('draws no couple, push or force on the drawing of a problem', () => {
    for (const p of solved) {
      const { container } = render(createElement(MemoryRouter, null, figures[p.figure!]));
      for (const name of ['couple', 'push', 'pair-front', 'weight']) expect(container.querySelector(`[data-arrow="${name}"]`), `${p.id} ${name}`).toBeNull();
      expect(container.querySelector('[data-push]'), p.id).toBeNull();
      // The toy gyroscope is asked for its spin: its drawing has no spin arrow of either kind.
      if (p.id === 'D12-P006') { expect(container.querySelector('[data-spin]')).toBeNull(); expect(container.querySelector('[data-arrow="H"]')).toBeNull(); }
      cleanup();
    }
  });
});

describe('the right hand, the Recap table and the link from worked problem 1', () => {
  it('draws the thumb along the arrow and the fingers in front of the axle, moving down with the near side', () => {
    const { container } = render(createElement(MemoryRouter, null, figures['arrow']));
    const hand = container.querySelector('svg')!;
    expect(hand.getAttribute('aria-label')).toContain('the thumb points along the axis');
    expect(hand.querySelectorAll('[data-hand=finger]')).toHaveLength(4);
    expect(hand.querySelector('[data-hand=thumb]')).not.toBeNull();
    const tip2 = (name: string) => hand.querySelector(`[data-arrow="${name}"] line`)!;
    expect(Number(tip2('H').getAttribute('x2'))).toBeGreaterThan(Number(tip2('H').getAttribute('x1')));
    expect(Number(tip2('spin').getAttribute('y2'))).toBeGreaterThan(Number(tip2('spin').getAttribute('y1')));
  });
  it('gives the directions in a table that says what the sentences of the lesson say', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'summary' })));
    const rows = [...screen.getByTestId('d12-directions').querySelectorAll('tbody tr')].map((tr) => [...tr.children].map((c) => c.textContent).join(': '));
    expect(rows).toEqual(['Turn to port: rises', 'Turn to starboard: falls', 'Bow rising: swings to starboard', 'Bow falling: swings to port', 'Rolling: nothing']);
  });
  it('links worked problem 1 to its ship turning to port, and no practice problem', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    const links = [...document.querySelectorAll('a[href="/lab/D12/experiment?case=port"]')];
    expect(links).toHaveLength(1);
    expect(links[0]!.closest('[data-testid^=gear-D12-]')!.getAttribute('data-testid')).toBe('gear-D12-P001');
  });
  it('opens on activity 2 with the ship going straight, so that the turn is the learner’s action, with a way back', () => {
    render(createElement(MemoryRouter, { initialEntries: ['/lab/D12/experiment?case=port'] }, createElement(Lab, { section: 'experiment' })));
    const sentence = () => screen.getByTestId('d12-says').textContent;
    expect(screen.getByTestId('d12-experiment').getAttribute('data-step')).toBe('2');
    expect(sentence()).not.toContain('bow up');
    expect(within(screen.getByTestId('d12-experiment')).queryByRole('table')).toBeNull();
    expect(screen.getByTestId('d12-to-solved').getAttribute('href')).toBe('/lab/D12/solve');
    fireEvent.click(within(screen.getByRole('group', { name: 'The ship' })).getByRole('radio', { name: 'Turn to port' }));
    expect(sentence()).toBe('Turning to port, the rotor pushes the bow up.');
  });
});

describe('what answers a guess waits for the guess or the action', () => {
  const formula = () => screen.queryByTestId('d12-formula');
  it('activity 1: the formula comes with a guess, or with a second spin let go', () => {
    open();
    openMore();
    expect(formula()).toBeNull();
    click('d12-release');
    expect(formula()).toBeNull();
    pick('My guess: at another spin it will go round', 'slower');
    expect(formula()!.textContent).toContain('1.18 N·m');
    cleanup();
    open();
    openMore();
    click('d12-release');
    pick('Spin (rev/min)', '6000');
    expect(formula()).toBeNull();
    click('d12-release');
    expect(formula()!.textContent).toContain('1.18 N·m');
  });
  it('activity 3: the rule comes with a guess, or with a changed case', () => {
    const rule = () => screen.queryByTestId('d12-rule');
    open();
    step('3. Reverse the spin');
    openMore();
    expect(rule()).toBeNull();
    pick('My guess with the spin reversed', 'bow down');
    expect(rule()).not.toBeNull();
    cleanup();
    open();
    step('3. Reverse the spin');
    openMore();
    pick('Rotor spin, seen from the stern', 'Anticlockwise');
    expect(rule()).not.toBeNull();
  });
});
