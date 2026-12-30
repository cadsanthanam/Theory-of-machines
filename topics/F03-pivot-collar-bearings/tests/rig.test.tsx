// @vitest-environment jsdom
// The labels of the face and of the cone on a phone and on a wide stage, the steps of the three activities, what the screens keep back until
// the learner has chosen, and each section of the lesson drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import { CASES, inputFor } from '../content';
import Lab from '../Lab';
import { CONE_VIEW, Cone, RING_VIEW, Ring, coneHeight, pointerAt } from '../Rig';
import { TryBearing } from '../TryBearing';
import {
  CHOOSE_FIRST, DEG, ENTRY_TEXT, HOLE_FOUND, RING_FOUND, SWEEP_RADII_M, coneRows, coneScene, inputOf, moreLines, rigLines, ringScene, stageText, stripSummary,
} from '../view';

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

describe('the drawn rig', () => {
  for (const px of [260, 300, 380]) it(`keeps the labels of the face inside the stage and apart at ${px} px`, () => {
    const bad: string[] = [];
    for (const innerRadiusM of SWEEP_RADII_M) bad.push(...faults(boxes(px, RING_VIEW, (u) => <Ring s={ringScene({ innerRadiusM }, Math.min(0.06, innerRadiusM + 0.004))} u={u} />), px, (RING_VIEW[3] * px) / RING_VIEW[2], `hole ${innerRadiusM}`));
    expect(bad.slice(0, 12)).toEqual([]);
  });
  for (const px of [270, 340, 480]) it(`keeps the labels of the cone inside the stage and apart at ${px} px`, () => {
    const bad: string[] = [];
    for (const deg of [60, 30]) for (const innerRadiusM of SWEEP_RADII_M) {
      const s = coneScene(deg * DEG, inputOf({ innerRadiusM, halfAngleRad: deg * DEG })), height = coneHeight(s);
      bad.push(...faults(boxes(px, [CONE_VIEW.x, 0, CONE_VIEW.width], (u) => <Cone s={s} u={u} halfAngleRad={deg * DEG} inner={innerRadiusM} outer={0.06} />), px, (height * px) / CONE_VIEW.width, `${deg}° hole ${innerRadiusM}`));
    }
    const c = inputFor(CASES.P003), a = CASES.P003.halfAngleDeg * DEG, s = coneScene(a, c);
    bad.push(...faults(boxes(px, [CONE_VIEW.x, 0, CONE_VIEW.width], (u) => <Cone s={s} u={u} halfAngleRad={a} inner={c.innerRadiusM} outer={c.outerRadiusM} unknown />), px, (coneHeight(s) * px) / CONE_VIEW.width, 'worked example 3'));
    expect(bad.slice(0, 12)).toEqual([]);
  });
});

const says = () => screen.getByTestId('f03-says').textContent;
const found = () => screen.getByTestId('f03-found').textContent;
const open = (state?: unknown) => render(createElement(MemoryRouter, { initialEntries: [{ pathname: '/lab/F03/experiment', state }] }, createElement(TryBearing)));
const activity = (n: number) => fireEvent.click(within(screen.getByRole('navigation', { name: 'Activities' })).getAllByRole('button')[n - 1]!);
const assume = (name: 'pressure' | 'wear') => fireEvent.click(screen.getByRole('radio', { name: new RegExp('^Uniform ' + name) }));
const slide = (v: number) => fireEvent.change(screen.getByRole('slider'), { target: { value: String(v) } });
const rig = () => screen.getByTestId('f03-rig');
const curves = () => screen.queryByTestId('f03-strip')?.getAttribute('data-curves') ?? null;
const faint = () => screen.queryByTestId('f03-strip')?.getAttribute('data-faint') ?? null;
const plot = () => screen.getByTestId('f03-strip').querySelector('.plot-svg')!.getAttribute('aria-label')!;
const keys = () => [...screen.getByTestId('f03-strip').querySelectorAll('.plot-legend li')].map((li) => li.textContent);
const BOTH = ['Uniform pressure (new faces)', 'Uniform wear (run-in faces)'];
const torques = () => screen.queryByTestId('f03-metrics')?.textContent ?? '';
const all = () => screen.getByTestId('f03-experiment').textContent!;
const table = () => screen.getByTestId('f03-strip-table').textContent!;

describe('the three activities', () => {
  it('open on the collar with no number, graph or value, and one instruction', () => {
    open();
    expect(rig().getAttribute('aria-label')).toBe(ENTRY_TEXT);
    expect([...rig().querySelectorAll('text')].map((t) => t.textContent)).toEqual(['turning']);
    expect(rig().querySelectorAll('[data-radius]')).toHaveLength(0);
    expect([curves(), torques(), says(), found()]).toEqual([null, '', '', '']);
    expect(screen.getByTestId('f03-instruction').textContent).toBe('Switch between new faces and run-in faces.');
    expect(screen.getAllByTestId('f03-more-line').map((e) => e.textContent)).toEqual([CHOOSE_FIRST]);
    expect(all()).not.toMatch(/MPa\.|28\.00|27\.00|1\.415|2\.122/);
  });
  it('shows the values of an assumption only after it is chosen', () => {
    open();
    assume('pressure');
    expect(says()).toBe('New faces press evenly: 1.415 MPa everywhere.');
    // The curve for run-in faces answers the guess: it is not drawn, listed or described yet.
    expect([curves(), faint()]).toEqual(['uniformPressure', null]);
    expect(plot()).toMatch(/Uniform pressure is a level line at 1\.415 MPa\./);
    expect(plot()).not.toMatch(/Uniform wear/);
    expect(screen.getByTestId('f03-strip').querySelectorAll('[data-faint="true"] path')).toHaveLength(0);
    expect(torques()).toContain('28.00 N·m');
    expect(all()).not.toMatch(/27\.00|2\.122|1\.061/);
    expect(table()).not.toMatch(/2\.122/);
    expect((screen.getByTestId('f03-strip').querySelector('details.plot-values') as HTMLDetailsElement).open).toBe(false);
    expect(rig().getAttribute('aria-label')).not.toMatch(/Uniform wear/);
    expect(rig().querySelectorAll('[data-radius]')).toHaveLength(1);
    assume('wear');
    expect(says()).toBe('Run-in faces press hardest at the inner edge, twice as hard there as at the outer edge: 2.122 MPa against 1.061 MPa.');
    expect([curves(), faint()]).toEqual(['uniformWear', 'uniformPressure']);
    expect(keys()).toEqual(BOTH);
    expect(plot()).toMatch(/Drawn faint, for comparison: Uniform pressure is a level line/);
    expect(torques()).toContain('27.00 N·m');
    expect(rig().querySelectorAll('[data-radius]')).toHaveLength(2);
  });
  it('puts the unmarked guess before the drawing and the controls, in every activity', () => {
    open();
    for (const n of [1, 2, 3]) {
      activity(n);
      const guess = document.querySelector('fieldset.f03-guess')!;
      expect(guess.compareDocumentPosition(rig()) & Node.DOCUMENT_POSITION_FOLLOWING, `activity ${n}`).toBeTruthy();
    }
  });
  it('closes the hole from More, and the drawing, the graph and More agree', () => {
    open();
    assume('wear');
    fireEvent.click(screen.getByTestId('f03-close'));
    expect(rig().querySelector('[data-inner]')).toBeNull();
    expect(says()).toContain('without limit');
    expect(screen.getByTestId('f03-strip').textContent).toContain('no limit');
    expect(rig().getAttribute('aria-label')).toContain('Solid face of 60 mm radius.');
    const more = screen.getAllByTestId('f03-more-line').map((e) => e.textContent).join(' ');
    expect(more).toContain('0.531 MPa at the outer edge');
    expect(more).not.toMatch(/2\.122|Twice as hard|New faces/);
    expect(all()).toContain('No hole.');
    fireEvent.click(screen.getByTestId('f03-reset'));
    expect([curves(), says()]).toEqual([null, '']);
    expect(rig().querySelector('[data-inner]')).not.toBeNull();
  });
  it('slides the thin ring, and shows the friction radius and what was found only after both sides', () => {
    open();
    activity(2);
    expect(says()).toBe('Uniform pressure (new faces): the ring at 30 mm carries 266.7 N and gives 0.40 N·m for each millimetre of its width.');
    expect([curves(), faint()]).toEqual(['uniformPressure', 'uniformWear']);
    expect(keys()).toEqual(BOTH);
    expect(rig().querySelectorAll('[data-radius]')).toHaveLength(0);
    expect(screen.getByTestId('f03-bars').querySelectorAll('[data-bar]')).toHaveLength(1);
    // More, which the learner has to open, lists both results here; the stage and what stands beside it show the chosen one only.
    expect([torques(), says(), rig().getAttribute('aria-label')].join(' ')).not.toMatch(/27\.00|Uniform wear/);
    slide(40);
    expect([found(), rig().querySelectorAll('[data-radius]').length]).toEqual(['', 0]);
    slide(55);
    expect(found()).toBe(RING_FOUND);
    expect(rig().querySelectorAll('[data-radius]')).toHaveLength(1);
    expect(Number(rig().querySelector('[data-thin]')!.getAttribute('data-thin'))).toBeCloseTo(137.5, 1);
    assume('wear');
    expect(says()).toContain('Uniform wear (run-in faces): the ring at 55 mm carries 400.0 N');
    expect(screen.getByTestId('f03-bars').querySelectorAll('[data-bar]')).toHaveLength(2);
    expect(screen.getByTestId('f03-ring-table').querySelectorAll('tbody tr')).toHaveLength(5);
  });
  it('changes the hole from the preset to none and to 55 mm, and makes the face a cone', () => {
    open();
    activity(3);
    expect(torques()).toContain('28.00 N·m');
    expect(torques()).toContain('27.00 N·m');
    expect(found()).toBe('');
    slide(0);
    expect(rig().querySelector('[data-inner]')).toBeNull();
    expect(screen.getAllByTestId('f03-more-line').map((e) => e.textContent).join(' ')).toContain('no limit');
    slide(55);
    expect(found()).toBe(HOLE_FOUND);
    slide(30);
    expect(screen.queryByTestId('f03-cone')).toBeNull();
    const flat = screen.getByTestId('f03-sweep-table').textContent;
    fireEvent.click(screen.getByRole('radio', { name: 'Half-angle 60°' }));
    expect(screen.getByTestId('f03-cone').getAttribute('aria-label')).toContain('half-angle 60°');
    expect(rig().getAttribute('aria-label')).toContain('Cone with a half-angle of 60°');
    expect(screen.getByTestId('f03-sweep-table').textContent).not.toBe(flat);
    expect(torques()).toContain('32.33 N·m');
    fireEvent.click(screen.getByRole('radio', { name: 'Flat face' }));
    expect(screen.queryByTestId('f03-cone')).toBeNull();
    expect(screen.getByTestId('f03-sweep-table').textContent).toBe(flat);
    expect(screen.getByTestId('f03-next').getAttribute('href')).toBe('/lab/F03/solve');
  });
  it('opens at the case of a worked problem from its link', () => {
    open({ problemId: 'F03-P002' });
    expect(screen.getByRole('button', { name: '1. See the pressure' }).getAttribute('aria-current')).toBe('step');
    expect((screen.getByTestId('f03-close') as HTMLInputElement).checked).toBe(true);
    expect((document.querySelector('details.vel-more') as HTMLDetailsElement).open).toBe(true);
    expect(screen.getByTestId('f03-link-note').textContent).toContain('not the numbers of this problem');
    cleanup();
    open({ problemId: 'F03-P001' });
    expect(screen.getByRole('button', { name: '2. Where does the torque come from?' }).getAttribute('aria-current')).toBe('step');
  });
  it('keeps a guess without marking it', () => {
    open();
    fireEvent.click(screen.getByRole('radio', { name: 'Near the hole' }));
    expect((screen.getByRole('radio', { name: 'Near the hole' }) as HTMLInputElement).checked).toBe(true);
    expect(document.body.textContent).not.toMatch(/correct|wrong/i);
  });
});

// The task contract of SSOT 3.3: an activity is marked once what was tried shows its finding, and by nothing else.
describe('the explored marks', () => {
  const marked = () => within(screen.getByRole('navigation', { name: 'Activities' })).getAllByRole('button').map((b) => b.textContent!.endsWith('✓ (explored)'));
  const reset = () => fireEvent.click(screen.getByTestId('f03-reset'));
  const guess = (name: string) => fireEvent.click(screen.getByRole('radio', { name }));
  it('are absent on entry and after a guess alone, in every activity', () => {
    open();
    for (const [n, name] of [[1, 'Near the hole'], [2, 'Both the same'], [3, 'Closer']] as const) {
      activity(n);
      guess(name);
      expect(marked(), `activity ${n}`).toEqual([false, false, false]);
    }
  });
  it('come after both assumptions, both halves of the face and both ends of the hole, with no guess, and stay after Reset', () => {
    open();
    assume('pressure');
    expect(marked()).toEqual([false, false, false]);
    assume('wear');
    expect(marked()).toEqual([true, false, false]);
    activity(2);
    slide(44);
    expect(marked()).toEqual([true, false, false]);
    slide(46);
    expect(marked()).toEqual([true, true, false]);
    activity(3);
    slide(55);
    expect(marked()).toEqual([true, true, false]);
    slide(0);
    expect(marked()).toEqual([true, true, true]);
    reset(); activity(1); reset();
    expect(marked()).toEqual([true, true, true]);
    // The mark stays, but what Reset took back is taken back.
    expect([curves(), found()]).toEqual([null, '']);
  });
});

describe('the sketches of the worked examples', () => {
  const sketches = (id: string) => [...within(screen.getByTestId('gear-' + id)).getByRole('figure').querySelectorAll('svg[role=img]')];
  it('show the face, a section with one arrow for the load, and an empty graph with the two radii', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    for (const [id, load, ends] of [['F03-P001', '12 kN', ['30 mm', '60 mm']], ['F03-P002', '20 kN', ['0 mm', '50 mm']]] as const) {
      const [face, section, graph] = sketches(id);
      expect(face, id).toBeDefined();
      expect([...section!.querySelectorAll('[data-arrow]')].map((a) => a.getAttribute('data-arrow'))).toEqual(['load']);
      expect([...section!.querySelectorAll('text')].map((t) => t.textContent)).toEqual([load]);
      expect(section!.getAttribute('aria-label')).toContain(`one arrow along the shaft for the load of ${load}`);
      expect([...graph!.querySelectorAll('text')].map((t) => t.textContent)).toEqual(['pressure', ...ends, 'radius']);
      // Given data only: no pressure, friction radius or torque.
      expect([face, section, graph].map((s) => s!.textContent + s!.getAttribute('aria-label')!).join(' ')).not.toMatch(/MPa|N·m|46\.67|45\.00|33\.33|25\.00/);
    }
  });
});

// What answers each guess: absent on entry, shown after a guess, shown after the action without one.
describe('the guesses', () => {
  const pick = (name: string) => fireEvent.click(screen.getByRole('radio', { name }));
  const more = () => { (document.querySelector('details.vel-more') as HTMLDetailsElement).open = true; };
  const panel = () => document.querySelector('details.vel-more')!.textContent!;
  const faintWear = () => faint() === 'uniformWear' && /Uniform wear falls/.test(plot());
  describe('of activity 1: the curve for run-in faces', () => {
    const absent = () => { expect(faint()).toBeNull(); expect(all()).not.toMatch(/2\.122/); expect(screen.getByTestId('f03-waiting').textContent).toContain('after your guess'); };
    it('is not there on entry, nor after new faces are chosen', () => {
      open();
      expect(curves()).toBeNull();
      expect(all()).not.toMatch(/2\.122/);
      assume('pressure');
      absent();
    });
    it('is drawn faint after a guess', () => { open(); pick('Near the outside'); assume('pressure'); expect(faintWear()).toBe(true); expect(screen.queryByTestId('f03-waiting')).toBeNull(); });
    it('stays after run-in faces have been chosen, without a guess', () => {
      open();
      assume('wear');
      expect(curves()).toBe('uniformWear');
      assume('pressure');
      expect(faintWear()).toBe(true);
    });
  });
  const later = [
    { n: 2, pick: 'Both the same', held: () => [screen.queryByTestId('f03-ring-table')], act: () => slide(55) },
    { n: 3, pick: 'Further apart', held: () => [screen.queryByTestId('f03-sweep-table'), screen.queryByTestId('f03-ratio'), screen.queryByTestId('f03-ratio-table'), /falls towards 1/.test(panel()) || null], act: () => slide(55) },
  ];
  for (const a of later) describe(`of activity ${a.n}`, () => {
    const enter = () => { open(); activity(a.n); more(); };
    const absent = () => { expect(a.held().filter(Boolean)).toEqual([]); expect(screen.getByTestId('f03-waiting').textContent).toContain('after your guess'); };
    const present = () => { expect(a.held().filter((x) => !x)).toEqual([]); expect(screen.queryByTestId('f03-waiting')).toBeNull(); };
    it('holds the answer on entry', () => { enter(); absent(); });
    it('shows it after a guess', () => { enter(); pick(a.pick); present(); });
    it('shows it after the action without a guess, until Reset', () => {
      enter(); a.act(); present();
      fireEvent.click(screen.getByTestId('f03-reset'));
      absent();
    });
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
    // R_f and n_c stay: Unicode has no subscript f or c.
    expect(container.textContent!.replace(/R_f|n_c/g, '')).not.toMatch(/\w_\w/);
    for (const svg of container.querySelectorAll('svg[role=img]')) expect(svg.getAttribute('aria-label')!.length).toBeGreaterThan(20);
  });
  it('does not answer the guess on the Overview', () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section: 'intro' })));
    expect(container.textContent).toContain('Write your guess down. The experiment will show you.');
    expect(container.textContent).not.toMatch(/28\.00|27\.00|run-in|By the end of this topic/);
  });
  it('shows all four practice problems with two hints, the fourth on its own, and a solution only after a try', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    for (const id of ['F03-P004', 'F03-P005', 'F03-P006', 'F03-P007']) {
      const card = within(screen.getByTestId('gear-' + id));
      expect(card.getAllByTestId('f03-hint')).toHaveLength(2);
      expect(card.queryByTestId('gear-hint-button')).toBeNull();
      expect(card.queryByTestId('gear-solution-button')).toBeNull();
    }
    expect(within(screen.getByTestId('f03-extra')).getByRole('heading').textContent).toBe('Practice 4');
    for (const name of ['Open this case in the lab', 'See a face with no hole in the lab']) expect(screen.getByRole('link', { name }).getAttribute('href')).toBe('/lab/F03/experiment');
  });
});

describe('what the screens ask of the view', () => {
  it('gives no value in the text of an assumption that has not been chosen', () => {
    expect(stageText({}, [])).toBe('Collar from 30 to 60 mm. No values are shown yet.');
    expect(stageText({}, ['uniformPressure'])).not.toMatch(/Uniform wear|2\.122|27\.00/);
    expect(stripSummary({}, ['uniformWear'])).not.toMatch(/Uniform pressure|1\.415/);
    expect(moreLines('A001', { seen: [] })).toEqual([CHOOSE_FIRST]);
    expect(moreLines('A001', { seen: ['uniformPressure'] }).join(' ')).not.toMatch(/p × r|2\.122/);
  });
  it('lets More follow the hole and the cone chosen', () => {
    expect(rigLines({ innerRadiusM: 0 })).toContain('No hole');
    expect(rigLines({ innerRadiusM: 0.045, halfAngleRad: 30 * DEG })).toEqual(expect.arrayContaining(['Inner radius 45 mm', 'One collar, a cone of half-angle 30°']));
    expect(moreLines('A003', { innerRadiusM: 0.03 })).toEqual([]);
    expect(moreLines('A003', { innerRadiusM: 0, halfAngleRad: 60 * DEG })[1]).toContain('The solid face as a cone with half-angle 60°');
    expect(coneRows(0.045)).not.toEqual(coneRows());
  });
});

describe('F03 pointer positions on a bordered drawing', () => {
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
