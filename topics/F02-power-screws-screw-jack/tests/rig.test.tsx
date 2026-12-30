// @vitest-environment jsdom
// The labels of the jack and of the unrolled turn on a phone and on a wide stage, the steps of the three activities, and each section of the
// lesson drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import { solved } from '../content';
import Lab from '../Lab';
import { Jack, Ramp, pointerAt } from '../Rig';
import { TryScrew } from '../TryScrew';
import { DEG, JACK_STAGE, RAMP_STAGE, curveRows, figureTexts, jackScene, moreLines, rampScene, screwScene, stageText, torqueArrow } from '../view';
import type { Case } from '../view';

afterEach(() => { cleanup(); resetGearProblems(); });

interface Box { name: string; x0: number; x1: number; y0: number; y1: number }
/** Text boxes in screen pixels for a stage of `px` pixels showing the box of the view. A letter of the 14 px bold label is at most 8 px wide on average. */
function boxes(px: number, [vx, vy, vw]: readonly number[], node: (u: number) => ReturnType<typeof createElement>): Box[] {
  const u = vw! / px, { container } = render(<svg>{node(u)}</svg>);
  const all = [...container.querySelectorAll('text')].map((t): Box => {
    const size = Number(t.getAttribute('font-size')) / u, w = t.textContent!.length * 8 * (size / 14), x = (Number(t.getAttribute('x')) - vx!) / u, y = (Number(t.getAttribute('y')) - vy!) / u;
    const anchor = t.getAttribute('text-anchor'), left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    return { name: t.textContent!, x0: left, x1: left + w, y0: y - 0.72 * size, y1: y + 0.2 * size };
  });
  cleanup();
  return all;
}
function faults(all: Box[], width: number, height: number, where: string): string[] {
  const bad = all.filter((b) => b.x0 < -1 || b.x1 > width + 1 || b.y0 < -1 || b.y1 > height + 1).map((b) => `${b.name} outside: ${where}`);
  all.forEach((a, i) => all.slice(i + 1).forEach((b) => { if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) bad.push(`${a.name} on ${b.name}: ${where}`); }));
  return bad;
}
const CASES: readonly Case[] = [1, 2, 3].flatMap((starts) => [false, true].flatMap((collar) => (['let-go', 'raise', 'lower'] as const).map((operation) => ({ starts, collar, operation }))));
const FIGURE = figureTexts().screwJack!.labels!;
/** What the lab draws: a jack at rest with one to three starts, or the single-start jack being raised or lowered. */
const SHOWN = CASES.filter((c) => c.operation === 'let-go' || c.starts === 1);

describe('the drawn rig', () => {
  for (const px of [260, 300, 400]) it(`keeps the labels of the jack inside the stage and apart at ${px} px`, () => {
    const view = [0, 0, JACK_STAGE.width, 456], bad: string[] = [];
    const check = (node: (u: number) => ReturnType<typeof createElement>, where: string) => bad.push(...faults(boxes(px, view, node), px, (456 * px) / JACK_STAGE.width, where));
    for (const c of SHOWN) for (const psi of c.operation === 'let-go' ? [0] : [0, 90, 180, 360]) check((u) => <Jack s={jackScene(c, psi)} u={u} weight="W" turning={torqueArrow(c)} />, `${JSON.stringify(c)} ${psi}`);
    check((u) => <Jack s={jackScene({ starts: 1, collar: true })} u={u} weight={FIGURE[0]!} named={FIGURE} />, 'the figure with names');
    expect(bad.slice(0, 12)).toEqual([]);
  });
  for (const px of [270, 320, 520]) it(`keeps the labels of the unrolled turn inside the stage and apart at ${px} px`, () => {
    const bad: string[] = [], at = (view: readonly number[], node: (u: number) => ReturnType<typeof createElement>, where: string) => bad.push(...faults(boxes(px, view, node), px, (view[3]! * px) / view[2]!, where));
    for (const c of CASES) {
      const where = JSON.stringify(c);
      at([0, 25, RAMP_STAGE.width, 450], (u) => <Ramp s={rampScene(c)} u={u} frictionLine />, where);
      at([0, 140, RAMP_STAGE.width, 210], (u) => <Ramp s={rampScene(c)} u={u} forces={false} />, where + ' no forces');
    }
    at([0, 200, 640, 225], (u) => <Ramp s={rampScene({ starts: 1 })} u={u} forces={false} dims="full" />, 'figure of one turn');
    for (const operation of ['raise', 'lower'] as const) at([0, 0, 640, 480], (u) => <Ramp s={rampScene({ starts: 1, operation }, 18 * DEG)} u={u} dims="none" />, 'figure of the forces, ' + operation);
    expect(bad.slice(0, 12)).toEqual([]);
  });
  it('runs the curved torque arrow the way a right-hand thread in a fixed nut needs, with its words, and draws none when no torque acts that way', () => {
    // The thread drawn is right-hand: across the front it rises to the right. Such a screw rises when its front moves to the right.
    for (const { points } of jackScene({ starts: 1 }).bands) expect(points[1]![1]).toBeLessThan(points[0]![1]);
    for (const operation of ['raise', 'lower'] as const) {
      const c: Case = { starts: 1, operation }, arrow = torqueArrow(c)!, first = arrow.points[0]!, last = arrow.points[arrow.points.length - 1]!;
      expect(arrow.words).toBe('torque to ' + operation);
      expect(arrow.says).toBe(`A curved arrow round the screw shows the torque to ${operation}.`);
      // Across the front, raising goes from left to right and lowering from right to left. The handle starts at the right, so raising
      // takes its end behind the screw first, and lowering brings it in front.
      expect(Math.sign(last[0] - first[0])).toBe(operation === 'raise' ? 1 : -1);
      expect(Math.sign(jackScene(c, 90).handle.to[1] - jackScene(c).handle.from[1])).toBe(operation === 'raise' ? -1 : 1);
      for (const [x, y] of arrow.points) { expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(JACK_STAGE.width); expect(y).toBeGreaterThan(280); expect(y).toBeLessThan(JACK_STAGE.nutTopY); }
    }
    expect(torqueArrow({ starts: 1 })).toBeNull();
    expect(torqueArrow({ starts: 1, operation: 'let-go' })).toBeNull();
    expect(torqueArrow({ starts: 3, operation: 'lower' })).toBeNull(); // this load is held back, against the way the handle turns
    expect(torqueArrow({ starts: 3, operation: 'lower', collar: true })!.words).toBe('torque to lower');
  });
  it('turns the handle one way to raise and the other way to lower', () => {
    const up = jackScene({ starts: 1, operation: 'raise' }, 30).handle.to, down = jackScene({ starts: 1, operation: 'lower' }, 30).handle.to, rest = jackScene({ starts: 1 }).handle.from;
    expect(up[0]).toBeCloseTo(down[0], 9);
    expect(up[1] - rest[1]).toBeCloseTo(rest[1] - down[1], 9);
  });
  it('draws only the weight after letting go', () => {
    const { container } = render(<svg><Ramp s={rampScene({ starts: 3 })} u={1} frictionLine /></svg>);
    expect([...container.querySelectorAll('[data-arrow]')].map((a) => a.getAttribute('data-arrow'))).toEqual(['W']);
    expect(container.querySelector('[data-friction-line]')).not.toBeNull();
  });
});

const says = () => screen.getByTestId('f02-says').textContent;
const open = (state?: unknown) => render(createElement(MemoryRouter, { initialEntries: [{ pathname: '/lab/F02/experiment', state }] }, createElement(TryScrew)));
const activity = (n: number) => fireEvent.click(within(screen.getByRole('navigation', { name: 'Activities' })).getAllByRole('button')[n - 1]!);
const starts = (n: number) => fireEvent.click(within(screen.getByRole('group', { name: 'Starts of the thread' })).getByRole('radio', { name: String(n) }));
const action = () => fireEvent.click(screen.getByTestId('f02-action'));
const handle = () => screen.getByRole('slider', { name: 'Turn of the handle' }) as HTMLInputElement;
const turn = (v: number) => fireEvent.change(handle(), { target: { value: String(v) } });
const more = () => fireEvent.click(document.querySelector('details.vel-more > summary')!);
const rig = () => screen.getByTestId('f02-rig');

describe('the three activities', () => {
  it('open on the jack at rest, with no ramp, no sentence, no badge and no number on the drawing', () => {
    open();
    expect(screen.queryByTestId('f02-ramp')).toBeNull();
    expect(says()).toBe('');
    expect(screen.queryByTestId('f02-badge')).toBeNull();
    expect([...rig().querySelectorAll('text')].map((t) => t.textContent)).toEqual(['W', 'nut (fixed)']);
    expect(rig().getAttribute('aria-label')).toBe('Screw jack, one start. One turn of the thread is picked out. At rest, carrying its load.');
  });
  it('unwraps one turn, then another number of starts', () => {
    open();
    action();
    expect(says()).toBe('One turn of the thread is a ramp that rises 6 mm over a run of 84.8 mm: a slope of 4.0°.');
    expect(screen.getByTestId('f02-found').textContent).toBe('');
    starts(3);
    expect(screen.queryByTestId('f02-ramp')).toBeNull();
    action();
    expect(says()).toBe('With 3 starts the thread climbs 18 mm in one turn: 3 times the pitch. The slope is 12.0°.');
    expect(screen.getByTestId('f02-found').textContent).toBe('The run stays 84.8 mm in every case. Only the rise changes.');
    starts(1);
    action();
    expect(says()).toBe('With one start the thread climbs 6 mm in one turn, the same as the pitch. The slope is 4.0°.');
  });
  it('lets the first turn of the handle choose raising, and keeps that way until Reset this', () => {
    open();
    activity(2);
    fireEvent.click(screen.getByTestId('f02-play'));
    expect(screen.getByTestId('f02-note').textContent).toContain('Turn the handle first');
    turn(90);
    expect(says()).toBe('Raising needs 24.10 N·m at the thread.');
    expect(screen.getByTestId('f02-travel').textContent).toContain('Handle turned 90°: the load has risen 1.5 mm.');
    expect(rig().getAttribute('data-travel')).toBe('1.500');
    turn(-90);
    expect([handle().value, says()]).toEqual(['0', 'Raising needs 24.10 N·m at the thread.']);
    turn(360);
    expect(rig().getAttribute('data-travel')).toBe('6.000');
    expect(screen.getByTestId('f02-note').textContent).toBe('One turn done. Press Reset this to start again.');
    expect(screen.getByTestId('f02-found').textContent).toBe('');
    fireEvent.click(screen.getByTestId('f02-reset'));
    expect([handle().value, says()]).toEqual(['0', '']);
    turn(-180);
    expect(says()).toBe('Lowering still needs 8.47 N·m, because friction holds the load. Turn the handle the lowering way.');
    expect(rig().getAttribute('data-travel')).toBe('-3.000');
    expect(screen.getByTestId('f02-found').textContent).toBe('Lowering takes less torque than raising, but it still takes torque.');
  });
  it('adds the collar in More, and shows the work, the handle push and Undo', () => {
    open();
    activity(2);
    turn(360);
    fireEvent.click(screen.getByRole('radio', { name: 'Less' }));
    more();
    const lines = () => screen.getAllByTestId('f02-more-line').map((e) => e.textContent).join(' ');
    expect(lines()).toContain('Raising: 151.4 J in, 48 J to the load, 103.4 J to friction.');
    expect(lines()).toContain('The push on the 400 mm handle: 60.2 N raising, 21.2 N lowering.');
    expect(lines()).not.toContain('collar');
    fireEvent.click(screen.getByTestId('f02-collar'));
    expect(says()).toBe('Raising needs 43.30 N·m at the screw: 108.2 N on the end of the 400 mm handle.');
    expect(lines()).toContain('lowering 27.67 N·m (69.2 N), overall efficiency 17.6 %');
    expect(lines()).toContain('Raising: 272 J in, 48 J to the load, 224 J to friction.');
    expect(lines()).not.toContain('60.2 N');
    fireEvent.click(screen.getByTestId('f02-undo'));
    expect(says()).toBe('Raising needs 24.10 N·m at the thread.');
    const box = screen.getByTestId('f02-scrub').querySelector('input[type=text]') as HTMLInputElement;
    fireEvent.change(box, { target: { value: '45' } });
    expect(rig().getAttribute('data-psi')).toBe('45.00');
  });
  it('lets go: one start holds, three starts run down, and the collar holds them', () => {
    open();
    activity(3);
    expect(screen.queryByTestId('f02-play')).toBeNull();
    expect(screen.queryByTestId('f02-badge')).toBeNull();
    action();
    expect(says()).toBe("It holds. The thread's slope (4.0°) is gentler than the friction angle (8.5°), so friction stops the load running down.");
    expect(screen.getByTestId('f02-badge').textContent).toBe('Holds its load');
    starts(2);
    action();
    expect(says()).toContain('(8.1°) is gentler');
    expect(says()).toContain('It is close to the edge.');
    starts(3);
    expect(says()).toBe('');
    action();
    expect(says()).toBe("The load runs down by itself. The thread's slope (12.0°) is steeper than the friction angle (8.5°).");
    expect(screen.getByTestId('f02-badge').textContent).toBe('Runs down');
    expect(rig().querySelector('[data-runs-down]')).not.toBeNull();
    expect(screen.getByTestId('f02-found').textContent).toContain('The thread no longer holds the load by itself.');
    more();
    fireEvent.click(screen.getByTestId('f02-collar'));
    expect(says()).toBe("The thread alone would not hold the load, but the collar's friction does. Lowering needs 12.69 N·m.");
    expect(rig().querySelector('[data-runs-down]')).toBeNull();
    expect(screen.getByTestId('f02-starts-table').querySelectorAll('tbody tr')).toHaveLength(3);
    expect(screen.getByTestId('f02-next').getAttribute('href')).toBe('/lab/F02/solve');
  });
  it('marks a load that runs down on the jack only once the learner has let go, with a guess or without', () => {
    open();
    const mark = () => rig().querySelector('[data-runs-down]');
    starts(3); // the first activity, three starts: the jack does not yet say what letting go will do
    expect(mark()).toBeNull();
    activity(3);
    starts(3);
    expect(mark()).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: 'It runs down' }));
    expect(mark()).toBeNull();
    action();
    expect(mark()).not.toBeNull();
    fireEvent.click(screen.getByTestId('f02-reset'));
    starts(3);
    action(); // the guess stays optional
    expect(mark()).not.toBeNull();
  });
  it('asks above the jack, before the action', () => {
    open();
    for (const n of [1, 2, 3]) {
      activity(n);
      expect(document.querySelector('.f02-guess')!.compareDocumentPosition(rig()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });
  it('opens at the case of a worked problem from its link', () => {
    open({ problemId: 'F02-P002' });
    expect(screen.getByRole('button', { name: '3. Will it run back?' }).getAttribute('aria-current')).toBe('step');
    expect((within(screen.getByRole('group', { name: 'Starts of the thread' })).getByRole('radio', { name: '3' }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByTestId('f02-collar') as HTMLInputElement).checked).toBe(true);
    expect((document.querySelector('details.vel-more') as HTMLDetailsElement).open).toBe(true);
  });
  it('draws the curved torque arrow only once the handle has chosen raising or lowering', () => {
    open();
    const arrow = () => rig().querySelector('[data-turning]');
    expect(arrow()).toBeNull();
    activity(2);
    fireEvent.click(screen.getByRole('radio', { name: 'Less' }));
    expect(arrow()).toBeNull(); // a guess draws nothing
    turn(90);
    expect(arrow()!.textContent).toBe('torque to raise');
    expect(rig().getAttribute('aria-label')).toContain('A curved arrow round the screw shows the torque to raise. Handle turned 90°.');
    fireEvent.click(screen.getByTestId('f02-reset'));
    expect(arrow()).toBeNull();
    turn(-90);
    expect(arrow()!.textContent).toBe('torque to lower');
    activity(3);
    action();
    expect(arrow()).toBeNull();
  });
  it('marks an activity explored after its action, not after a guess, and keeps the mark while the lab is open', () => {
    open();
    const marked = () => within(screen.getByRole('navigation', { name: 'Activities' })).getAllByRole('button').map((b) => b.textContent!.endsWith('✓ (explored)'));
    fireEvent.click(screen.getByRole('radio', { name: 'Steeper' }));
    action();
    expect(marked()).toEqual([false, false, false]); // one number of starts is not yet an exploration
    starts(2);
    action();
    expect(marked()).toEqual([true, false, false]);
    activity(2);
    turn(360);
    expect(marked()).toEqual([true, false, false]);
    fireEvent.click(screen.getByTestId('f02-reset'));
    turn(-90);
    expect(marked()).toEqual([true, true, false]);
    activity(3);
    action();
    expect(marked()).toEqual([true, true, false]); // a holding thread only
    starts(3);
    action();
    expect(marked()).toEqual([true, true, true]);
    fireEvent.click(screen.getByTestId('f02-reset'));
    activity(1);
    expect(marked()).toEqual([true, true, true]);
    expect(screen.getByRole('button', { name: /^1\. Unwrap the thread ?\(explored\)$/ })).toBeTruthy();
  });
  it('keeps a guess without marking it', () => {
    open();
    fireEvent.click(screen.getByRole('radio', { name: 'Steeper' }));
    expect((screen.getByRole('radio', { name: 'Steeper' }) as HTMLInputElement).checked).toBe(true);
    expect(document.body.textContent).not.toMatch(/correct|wrong/i);
  });
});

// What answers each guess under More: absent on entry, shown after a guess, shown after the action without one.
describe('the guesses', () => {
  const panel = () => document.querySelector('details.vel-more')!.textContent!;
  const activities = [
    { n: 1, pick: 'The same', held: [/lead \d+ mm/, /sloping side/], act: () => { starts(3); action(); } },
    { n: 2, pick: 'More', held: [/Torque to lower/, /Raising: 151\.4 J/, /The push on the/], act: () => { turn(360); fireEvent.click(screen.getByTestId('f02-reset')); turn(-360); } },
    { n: 3, pick: 'On the edge', held: [/Torque to lower/, /Efficiency against lead angle/, /Points of the graph/, /Runs down/, /holds its load \(up to/], act: () => { starts(3); action(); } },
  ];
  const enter = (n: number) => { open(); if (n > 1) activity(n); more(); };
  const absent = (held: readonly RegExp[]) => { for (const x of held) expect(panel()).not.toMatch(x); expect(screen.getByTestId('f02-waiting').textContent).toContain('after your guess'); };
  const present = () => expect(screen.queryByTestId('f02-waiting')).toBeNull();
  for (const a of activities) describe(`of activity ${a.n}`, () => {
    it('holds the answer on entry', () => { enter(a.n); absent(a.held); });
    it('shows it after a guess', () => { enter(a.n); fireEvent.click(screen.getByRole('radio', { name: a.pick })); present(); expect(panel()).toMatch(a.held[0]!); });
    it('shows it after the action without a guess', () => { enter(a.n); a.act(); present(); expect(panel()).toMatch(a.held[0]!); });
  });
  it('waits for both ways of turning before it shows the torques', () => {
    enter(2);
    turn(360);
    absent(activities[1]!.held);
  });
  it('holds the answer also when a worked problem opens More', () => {
    open({ problemId: 'F02-P002' });
    absent(activities[2]!.held);
    action();
    present();
    expect(screen.getByTestId('f02-starts-table').textContent).toContain('Holds its load');
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
    for (const svg of container.querySelectorAll('svg[role=img]')) expect(svg.getAttribute('aria-label')!.length).toBeGreaterThan(20);
  });
  it('does not answer the guess on the Overview', () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section: 'intro' })));
    expect(container.textContent).toContain('Write your guess down. The experiment will show you.');
    expect(container.textContent).not.toContain('8.47');
    expect(container.textContent).not.toContain('By the end of this topic');
  });
  it('shows all four practice problems with two hints, and a solution only after a try', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    for (const id of ['F02-P004', 'F02-P005', 'F02-P006', 'F02-P007']) {
      const card = within(screen.getByTestId('gear-' + id));
      expect(card.getAllByTestId('f02-hint')).toHaveLength(2);
      expect(card.queryByTestId('gear-hint-button')).toBeNull();
      expect(card.queryByTestId('gear-solution-button')).toBeNull();
    }
    expect(within(screen.getByTestId('f02-extra')).getByRole('heading').textContent).toBe('Practice 4');
    expect(screen.getAllByRole('link', { name: 'Open this case in the lab' })).toHaveLength(3);
  });
  it('gives the points of the efficiency graph of Concepts in a table under it', () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section: 'concepts' })));
    const plot = container.querySelector('.f02-figplot')!;
    expect(plot.querySelector('details summary')!.textContent).toBe('Table of values');
    expect(plot.querySelectorAll('details tbody tr')).toHaveLength(curveRows().length);
  });
  it('after a try marks the answers, gives the note for one slip and offers the solution', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    const p = solved.find((x) => x.id === 'F02-P005')!, card = within(screen.getByTestId('gear-F02-P005'));
    const box = (label: string) => card.getByRole('textbox', { name: new RegExp('^' + label.replace(/[()]/g, '\\$&')) });
    for (const f of p.fields) {
      if (f.kind === 'number') fireEvent.change(box(f.label), { target: { value: f.expected.toFixed(f.decimals) } });
      else fireEvent.click(within(card.getByRole('group', { name: f.label })).getByRole('radio', { name: f.options[f.answer]! }));
    }
    fireEvent.click(card.getByTestId('gear-check'));
    expect(card.getByTestId('gear-result').textContent).toBe(`Right. ${p.explanation}`);
    const slip = (p.advice!.Mr as { slips: readonly { value: number; says: string }[] }).slips[0]!;
    fireEvent.change(box('Torque to raise'), { target: { value: slip.value.toFixed(2) } });
    fireEvent.click(card.getByTestId('gear-check'));
    expect(card.getByTestId('gear-result').textContent).toContain(slip.says);
    fireEvent.click(card.getByTestId('gear-solution-button'));
    expect(card.getByTestId('gear-solution').querySelectorAll('li')).toHaveLength(p.methods![0]!.steps.length);
  });
});

describe('what the screens ask of the view', () => {
  it('draws the screw with one, two and three starts of one pitch, with the lead that goes with them', () => {
    for (const starts of [1, 2, 3]) {
      const s = screwScene(starts);
      expect([s.pitch.label, s.lead.label]).toEqual(['pitch 6 mm', `lead ${6 * starts} mm`]);
      expect(s.lead.to - s.lead.from).toBeCloseTo(starts * (s.pitch.to - s.pitch.from), 9);
      expect(new Set(s.numbers.map((n) => n.text)).size).toBe(starts);
    }
  });
  it('ends the push at the face of the block and starts friction under the surface', () => {
    for (const operation of ['raise', 'lower'] as const) {
      const s = rampScene({ starts: 1, operation });
      expect(Math.abs(s.push!.to[0] - s.block.centre[0])).toBeCloseTo(s.block.side / 2, 6);
      expect(s.friction!.from).not.toEqual(s.block.centre);
    }
  });
  it('does not give away the result on the drawing before the learner has acted', () => {
    expect(stageText({ starts: 3 }, { ramp: true, released: false })).not.toMatch(/steeper|runs down/);
    expect(stageText({ starts: 3 }, { ramp: false })).not.toMatch(/°/);
  });
  it('leaves the collar out of More until it is added', () => {
    for (const id of ['A001', 'A002', 'A003'] as const) expect(moreLines(id, { starts: 1 }).join(' ')).not.toContain('collar');
  });
});

describe('F02 pointer positions on a bordered drawing', () => {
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
