// @vitest-environment jsdom
// Labels of the cam drawings on narrow and wide stages, the three activities, the point-placing tool and each section drawing itself.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import Lab from '../Lab';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import { CamStage, frame, StationLines, stationFrame } from '../Rig';
import type { Box } from '../Rig';
import { TryProfile } from '../TryProfile';
import { CASES, items as itemList, LAB_CASES } from '../content';
import type { LabId } from '../content';
import ref from '../draft/fixtures.json';
import { followerAt, fromPolar, mm, pointAt, pushDirection, START, stationTarget } from '../view';
import type { Settings } from '../view';

const items = itemList();
afterEach(cleanup);
function labels(container: HTMLElement, box: Box, px: number) {
  const u = box.w / px;
  return [...container.querySelectorAll('text')].map((t) => {
    const size = Number(t.getAttribute('font-size')) / u, w = (t.textContent!.length * 7 * size) / 13, x = (Number(t.getAttribute('x')) - box.x0) / u, y = (Number(t.getAttribute('y')) + box.y0 + box.h) / u;
    const anchor = t.getAttribute('text-anchor'), left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    return { name: t.textContent!, x0: left, x1: left + w, y0: y - 0.75 * size, y1: y + 0.22 * size };
  });
}
type Label = ReturnType<typeof labels>[number];
function check(all: Label[], box: Box, px: number) {
  for (const b of all) { expect(b.x0, b.name).toBeGreaterThanOrEqual(-1); expect(b.x1, b.name).toBeLessThanOrEqual(px + 1); expect(b.y0, b.name).toBeGreaterThanOrEqual(-1); expect(b.y1, b.name).toBeLessThanOrEqual((box.h * px) / box.w + 1); }
  all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${a.name} on ${b.name}`).toBe(false)));
}
const CAMS: readonly Settings[] = [START, { ...START, offsetMm: 10 }, CASES.P101, CASES.P103, { ...START, baseMm: 10, liftMm: 50 }];

describe('the turned-back part of a cam on the drawing', () => {
  const short: Settings = { ...START, returnDeg: 30 };
  const draw = (theta: number) => render(<svg><CamStage s={short} thetaDeg={theta} u={1} show={{ cam: true, pitch: true, follower: true }} pressure /></svg>).container;
  it('is labelled, and no follower or push is drawn while the cam is at it', () => {
    const on = draw(181);
    expect(on.textContent).toContain('cannot be followed');
    expect(on.querySelector('[data-follower]')).toBeNull();
    expect(on.querySelector('[data-pressure]')).toBeNull();
    cleanup();
    const off = draw(100);
    expect(off.querySelector('[data-follower="live"]')).not.toBeNull();
    expect(off.querySelector('[data-pressure]')).not.toBeNull();
  });
  for (const px of [270, 440]) it(`the label stays inside the drawing at ${px} px`, () => {
    for (const s of [short, CASES.P008]) {
      const box = frame(s);
      const { container } = render(<svg><CamStage s={s} thetaDeg={0} u={box.w / px} show={{ cam: true, pitch: true, follower: false }} /></svg>);
      check(labels(container, box, px), box, px);
      cleanup();
    }
  });
});

describe('labels of the drawings', () => {
  for (const px of [270, 320, 440]) it(`station numbers stay inside and apart at ${px} px`, () => {
    for (const s of CAMS) {
      const box = stationFrame(s);
      const { container } = render(<svg><StationLines s={s} u={box.w / px} /></svg>);
      const all = labels(container, box, px);
      cleanup();
      expect(all).toHaveLength(12);
      check(all, box, px);
    }
  });
  for (const px of [270, 440]) it(`the push and travel labels stay inside and apart at ${px} px`, () => {
    for (const theta of [0, 30, 60, 90, 200, 225, 250]) for (const offsetMm of [-5, 0, 5]) {
      const s = { ...START, offsetMm }, box = frame(s);
      const { container } = render(<svg><CamStage s={s} thetaDeg={theta} u={box.w / px} show={{ cam: true, pitch: true, follower: true }} pressure /></svg>);
      const all = labels(container, box, px);
      cleanup();
      check(all, box, px);
    }
  });
  it('the push line runs from the touching point to the roller’s centre', () => {
    for (const theta of [20, 45, 100, 200, 240, 300]) {
      const { trace, contact } = followerAt(START, theta), dir = pushDirection(START, theta);
      expect((trace[0] - contact[0]) / START.rollerMm).toBeCloseTo(dir[0], 6);
      expect((trace[1] - contact[1]) / START.rollerMm).toBeCloseTo(dir[1], 6);
    }
  });
});

const open = () => render(createElement(MemoryRouter, null, createElement(TryProfile)));
const says = () => screen.getByTestId('c03-says').textContent;
const theta = () => Number(screen.getByTestId('c03-experiment').getAttribute('data-theta'));
const slider = () => screen.getByLabelText(/^Cam angle:/);
const pick = (group: string, option: string) => fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('radio', { name: option }));
const more = () => { const d = document.querySelector('details.vel-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };

describe('the three activities', () => {
  it('carries the held follower round twelve stations and then names the pitch curve', () => {
    open();
    fireEvent.click(screen.getByTestId('c03-hold'));
    expect(screen.getByTestId('c03-count').textContent).toBe('1 of 12 stations');
    for (let i = 0; i < 10; i++) fireEvent.click(screen.getByTestId('c03-station-next'));
    expect(says()).toBe('');
    fireEvent.click(screen.getByTestId('c03-station-next'));
    expect(says()).toBe('The twelve dots are the pitch curve: 40 mm from the centre on the low dwell and 60 mm on the high one.');
    expect(document.querySelectorAll('[data-station]')).toHaveLength(12);
    fireEvent.click(screen.getByTestId('c03-hold'));
    expect(screen.getByTestId('c03-hold').textContent).toBe('Hold the cam');
  });
  it('shows the cam for each tip', () => {
    open();
    fireEvent.click(screen.getByTestId('c03-next'));
    expect(says()).toBe('');
    fireEvent.click(screen.getByTestId('c03-show'));
    expect(says()).toContain('it is 9.62 mm inside the roller’s centre');
    pick('The follower’s tip', 'Knife edge');
    expect(says()).toBe('For a knife edge the cam is the pitch curve itself.');
    pick('The follower’s tip', 'Flat face');
    expect(says()).toContain('the face must be 35.00 mm wide');
    more();
    pick('Base circle for the flat face', '15 mm');
    expect(says()).toContain('larger than 20.00 mm');
    expect(document.querySelector('[data-back]')).not.toBeNull();
  });
  it('speaks for each follower line once the cam has been through both strokes', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: '3. Watch the pressure angle' }));
    fireEvent.change(slider(), { target: { value: '200' } });
    expect(says()).toBe('');
    fireEvent.change(slider(), { target: { value: '300' } });
    expect(says()).toBe('The angle reaches 17.0° on the rise and 22.2° on the quicker return.');
    pick('The follower’s line', '5 mm to the right');
    expect(says()).toBe('');
    fireEvent.change(slider(), { target: { value: '0' } });
    fireEvent.change(slider(), { target: { value: '300' } });
    expect(says()).toContain('The rise drops to 11.5° and the return grows to 27.3°.');
    expect(screen.getByTestId('c03-state').textContent).toContain('Even at rest');
  });
  it('steps by keyboard and keeps the previous cam when a value is refused', () => {
    open();
    fireEvent.keyDown(slider(), { key: 'PageUp' });
    expect(theta()).toBe(30);
    more();
    const base = screen.getByTestId('c03-field-base');
    fireEvent.change(base, { target: { value: '5' } });
    fireEvent.blur(base);
    expect(screen.getByTestId('c03-error').textContent).toContain('The drawing shows the previous cam.');
    expect(screen.getByTestId('c03-cam').getAttribute('aria-label')).toContain('Base circle 30 mm');
    fireEvent.change(base, { target: { value: '35' } });
    fireEvent.blur(base);
    expect(screen.queryByTestId('c03-error')).toBeNull();
    expect(screen.getByTestId('c03-cam').getAttribute('aria-label')).toContain('Base circle 35 mm');
  });
});

// What answers the guess: absent on entry, shown after a guess, shown after the activity's action without one.
describe('the guess about the two strokes', () => {
  const activity3 = () => { open(); fireEvent.click(screen.getByRole('button', { name: '3. Watch the pressure angle' })); more(); };
  const columns = () => screen.getByTestId('c03-table').querySelectorAll('thead th').length;
  const absent = () => {
    expect(screen.queryByTestId('c03-pressure')).toBeNull();
    expect(columns()).toBe(6);
    expect(screen.getByTestId('c03-table').querySelector('thead')!.textContent).not.toContain('Pressure');
    expect(screen.getByTestId('c03-held').textContent).toContain('after your guess');
  };
  const present = () => {
    expect(screen.getByTestId('c03-pressure')).not.toBeNull();
    expect(columns()).toBe(7);
    expect(screen.queryByTestId('c03-held')).toBeNull();
  };
  it('holds back the plot and the column on entry, also part of the way round', () => {
    activity3();
    absent();
    fireEvent.change(slider(), { target: { value: '150' } });
    absent();
  });
  it('shows them after a guess', () => {
    activity3();
    fireEvent.click(within(screen.getByRole('group', { name: /^My guess/ })).getByRole('radio', { name: 'The return' }));
    present();
  });
  it('shows them once the cam is turned through both strokes, without a guess', () => {
    activity3();
    fireEvent.change(slider(), { target: { value: '270' } });
    present();
  });
});

describe('placing your own points', () => {
  it('starts again when the law of the rise changes, so no point keeps a verdict from another cam', () => {
    open();
    fireEvent.click(screen.getByTestId('c03-next'));
    more();
    fireEvent.change(screen.getByTestId('c03-mark-station'), { target: { value: '30' } });
    fireEvent.change(screen.getByTestId('c03-mark-distance'), { target: { value: String(stationTarget(START, 30).distanceMm) } });
    fireEvent.change(screen.getByTestId('c03-mark-direction'), { target: { value: '30' } });
    fireEvent.click(screen.getByTestId('c03-mark'));
    expect(screen.getByTestId('c03-mark-says').textContent).toContain('where it belongs');
    fireEvent.change(screen.getByTestId('c03-riseLaw'), { target: { value: 'cycloidal' } });
    expect(screen.getByTestId('c03-mark-says').textContent).toBe('');
    expect(document.querySelectorAll('[data-mark]')).toHaveLength(0);
  });

  it('says which part of a point is wrong and draws your curve from six points', () => {
    open();
    fireEvent.click(screen.getByTestId('c03-next'));
    more();
    const place = (station: number, distance: number, direction: number) => {
      fireEvent.change(screen.getByTestId('c03-mark-station'), { target: { value: String(station) } });
      fireEvent.change(screen.getByTestId('c03-mark-distance'), { target: { value: String(distance) } });
      fireEvent.change(screen.getByTestId('c03-mark-direction'), { target: { value: String(direction) } });
      fireEvent.click(screen.getByTestId('c03-mark'));
    };
    const note = () => screen.getByTestId('c03-mark-says').textContent;
    place(30, 30, 30);
    expect(note()).toContain('the distance from the centre is not right');
    place(30, stationTarget(START, 30).distanceMm, 90);
    expect(note()).toContain('the direction is not right');
    expect(screen.getByTestId('c03-draw')).toHaveProperty('disabled', true);
    for (const a of [30, 90, 150, 210, 270]) place(a, stationTarget(START, a).distanceMm, stationTarget(START, a).directionDeg);
    expect(screen.getByTestId('c03-draw')).toHaveProperty('disabled', true);
    place(330, stationTarget(START, 330).distanceMm, stationTarget(START, 330).directionDeg);
    expect(note()).toBe('The point at 330° is where it belongs.');
    expect(document.querySelectorAll('[data-mark]')).toHaveLength(6);
    fireEvent.click(screen.getByTestId('c03-draw'));
    expect(document.querySelector('[data-curve=yours]')).not.toBeNull();
    expect(mm(pointAt(START, 0).pitchRadius)).toBeCloseTo(fromPolar(40, 0)[1], 9);
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
  });
  it('shows all nine worked and practice cards, the one with no worked partner above the Next row', () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    expect(container.querySelectorAll('article.gear-card')).toHaveLength(9);
    expect(within(screen.getByTestId('c03-spare')).getByTestId('gear-C03-P009')).not.toBeNull();
    const next = screen.getByRole('link', { name: 'Next: Assessment' });
    expect(screen.getByTestId('gear-C03-P009').compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe('the cam of a written problem in the Experiment', () => {
  const at = (query: string) => render(createElement(MemoryRouter, { initialEntries: ['/lab/C03/experiment' + query] }, createElement(Lab, { section: 'experiment' })));
  // One figure of each case that its stage shows, taken from the reference file: at a cam angle, a figure under the drawing; or, for a
  // cam judged as a whole, figures of its sentence.
  const fixed = <T,>(id: string) => ref.fixtures.find((f) => f.id === id)!.expected as unknown as T;
  type At = { stations: Record<string, { slope: number; traceRadius: number; pressureAngle: number }> };
  const mm2 = (m: number) => `${(1000 * m).toFixed(2)} mm`, degrees = (rad: number) => (Math.abs(rad) * 180) / Math.PI, d1 = (rad: number) => `${degrees(rad).toFixed(1)}°`, d0 = (rad: number) => `${degrees(rad).toFixed(0)}°`;
  const TRACE = 'Trace point from the cam centre', PHI = 'Pressure angle';
  const F1 = fixed<At['stations']>('C03-F1'), F6 = fixed<{ right: number; left: number }>('C03-F13'), F27 = fixed<{ right: number; left: number }>('C03-F27');
  const turns = (xs: readonly (readonly [number, number])[]) => [d0(xs[0]![0]), d0(xs[0]![1])];
  const SHOWN: Record<LabId, { angle: number; figure: string; value: string } | { says: readonly string[] }> = {
    P001: { angle: 30, figure: PHI, value: d1(F1['30']!.pressureAngle) },
    P002: { angle: 30, figure: 'Touching point from the follower’s line', value: mm2(F1['30']!.slope) },
    P003: { angle: 60, figure: TRACE, value: mm2(fixed<At>('C03-F11').stations['60']!.traceRadius) },
    P004: { angle: 30, figure: TRACE, value: mm2(fixed<At>('C03-F12').stations['30']!.traceRadius) },
    P005: { angle: 0, figure: PHI, value: d1(fixed<At>('C03-F10').stations['0']!.pressureAngle) },
    P006: { says: [mm2(F6.right), mm2(-F6.left)] },
    P007: { says: turns(fixed<{ base20: { intervals: [number, number][] } }>('C03-F14').base20.intervals) },
    P008: { says: turns(fixed<{ turnBack: { intervals: [number, number][] } }>('C03-F15').turnBack.intervals) },
    P101: { angle: 60, figure: TRACE, value: mm2(fixed<{ radius: Record<string, number> }>('C03-F21').radius['60']!) },
    P102: { angle: 60, figure: TRACE, value: mm2(fixed<{ distance: number }>('C03-F22').distance) },
    P103: { angle: 45, figure: TRACE, value: mm2(fixed<{ A: number }>('C03-F23').A) },
    P104: { angle: 45, figure: 'Touching point from the cam centre', value: mm2(fixed<{ distance: number }>('C03-F24').distance) },
    P105: { angle: 50, figure: PHI, value: d1(fixed<{ at50: number }>('C03-F25').at50) },
    P106: { angle: 200, figure: PHI, value: d1(fixed<{ sizeAt200: number }>('C03-F26').sizeAt200) },
    P107: { says: [mm2(F27.right), mm2(F27.left)] },
    P108: { says: turns(fixed<{ turnBack: [number, number][] }>('C03-F28').turnBack).slice(0, 1) },
  };
  const figure = (name: string) => [...screen.getByTestId('c03-tiles').children].find((c) => c.querySelector('dt')!.textContent === name)!.querySelector('dd')!.textContent!;
  it('keeps the cam on the page when the tip picked makes one the model refuses', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: /^2\./ }));
    more();
    const set = (testId: string, v: string) => fireEvent.change(screen.getByTestId(testId), { target: { value: v } });
    const tip = () => (within(screen.getByRole('group', { name: 'The follower’s tip' })).getAllByRole('radio') as HTMLInputElement[]).find((r) => r.checked)!.parentElement!.textContent;
    const refused = () => screen.getByTestId('c03-refused').textContent!;
    // Uniform velocity is allowed with a knife edge only.
    set('c03-tip-select', 'knife-edge');
    set('c03-riseLaw', 'uniform-velocity');
    pick('The follower’s tip', 'Roller');
    expect(tip()).toBe('Knife edge');
    expect(refused()).toContain('knife edge only');
    expect(refused()).toContain('The drawing shows the previous cam.');
    set('c03-riseLaw', 'simple-harmonic');
    expect(screen.queryByTestId('c03-refused')).toBeNull();
  });
  it('opens every case the problems name', () => {
    for (const id of LAB_CASES) {
      at('?case=' + id);
      const shown = SHOWN[id];
      if ('says' in shown) for (const words of shown.says) expect(screen.getByTestId('c03-says').textContent, id).toContain(words);
      else {
        fireEvent.change(screen.getByTestId('c03-exact'), { target: { value: String(shown.angle) } });
        expect(figure(shown.figure).startsWith(shown.value), `${id}: ${figure(shown.figure)} for ${shown.value}`).toBe(true);
      }
      expect(screen.getByTestId('c03-case').textContent).toMatch(/The cam of (Worked example|Practice|Question) \d/);
      expect(screen.queryByRole('navigation', { name: 'Activities' })).toBeNull();
      cleanup();
    }
  // A longer limit: one full render of the Experiment for every case, under 2 s alone, but several times that when all the topics’ tests run at once.
  }, 30_000);
  it('holds the cam, plots the pressure angle and builds the points, with no guess', () => {
    at('?case=P005');
    expect(screen.queryByRole('group', { name: /^My guess/ })).toBeNull();
    fireEvent.click(screen.getByTestId('c03-hold'));
    expect(screen.getByTestId('c03-count').textContent).toBe('1 of 12 stations');
    fireEvent.click(screen.getByTestId('c03-hold'));
    more();
    for (const id of ['c03-pressure', 'c03-construct', 'c03-equations', 'c03-table']) expect(screen.getByTestId(id), id).toBeTruthy();
    expect(screen.getByTestId('c03-next').getAttribute('href')).toBe('/lab/C03/solve');
  });
  it('says when the address names no case it knows', () => {
    at('?case=P009');
    expect(screen.getByTestId('c03-bad-case').textContent).toBe('This case cannot be opened. The preset is shown instead.');
    expect(screen.getByRole('navigation', { name: 'Activities' })).toBeTruthy();
  });
});

describe('the way from a problem into the lab', () => {
  const page = (section: 'solve' | 'assessment') => { resetGearProblems(); render(createElement(MemoryRouter, null, createElement(Lab, { section }))); };
  const card = (id: string) => screen.getByTestId('gear-C03-' + id);
  const link = (id: string) => within(card(id)).queryByTestId('c03-open-' + id);
  const fill = (id: string, value: (i: number) => string) => {
    const inside = within(card(id));
    inside.getAllByRole('textbox').forEach((box, i) => fireEvent.change(box, { target: { value: value(i) } }));
    inside.queryAllByRole('group').forEach((g) => { const radios = within(g).queryAllByRole('radio'); if (radios[0]) fireEvent.click(radios[0]); });
    fireEvent.click(inside.getByTestId('gear-check'));
  };
  it('is there at once on a worked example, and not on the problem that gives one position only', () => {
    page('solve');
    expect(link('P001')!.getAttribute('href')).toBe('/lab/C03/experiment?case=P001');
    expect(within(card('P009')).queryByRole('link')).toBeNull();
  });
  it('appears on a practice problem only once the solution is open', async () => {
    page('solve');
    expect(link('P004')).toBeNull();
    fill('P004', () => '1');
    expect(link('P004')).toBeNull();
    fireEvent.click(within(card('P004')).getByTestId('gear-solution-button'));
    await waitFor(() => expect(link('P004')).not.toBeNull());
  });
  it('appears on a question only after a right answer', async () => {
    page('assessment');
    const fields = items.find((p) => p.id === 'C03-P102')!.fields;
    fill('P102', () => '1');
    expect(link('P102')).toBeNull();
    fill('P102', (i) => { const f = fields[i]!; if (f.kind === 'choice') throw new Error('C03 test'); return f.expected.toFixed(f.decimals); });
    await waitFor(() => expect(link('P102')).not.toBeNull());
  });
});

describe('what the activities add', () => {
  it('names the parts of the turn under the diagram and marks where the cursor is', () => {
    open();
    const current = () => within(screen.getByTestId('c03-segments')).getByText(/°/, { selector: '[aria-current=true]' }).textContent;
    expect(current()).toBe('Rise 0° to 120°');
    fireEvent.change(slider(), { target: { value: '200' } });
    expect(current()).toBe('Return 180° to 270°');
  });
  it('marks an activity as explored once all twelve stations are done', () => {
    open();
    fireEvent.click(screen.getByTestId('c03-hold'));
    expect(screen.queryByTestId('c03-explored-hold')).toBeNull();
    for (let i = 0; i < 11; i++) fireEvent.click(screen.getByTestId('c03-station-next'));
    expect(screen.getByTestId('c03-explored-hold').textContent).toContain('explored');
  });
  it('shows the two views as stills in the first activity and the equations in the second', () => {
    open();
    more();
    expect(screen.getByTestId('c03-stills').querySelectorAll('svg.c03-cam')).toHaveLength(2);
    expect(screen.queryByTestId('c03-equations')).toBeNull();
    fireEvent.click(screen.getByTestId('c03-next'));
    more();
    expect(screen.getByTestId('c03-equations').textContent).toContain('C = T − Rr n');
  });
  it('keeps the 10 mm table back until a guess or the turning, and shows it after', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: '3. Watch the pressure angle' }));
    more();
    expect(screen.queryByTestId('c03-sides')).toBeNull();
    pick('My guess: Which stroke will push the follower further sideways?', 'The rise');
    expect(screen.getByTestId('c03-sides').textContent).toContain('10 mm to the left');
    expect(screen.getByTestId('c03-sides').textContent).toContain('10 mm to the right');
  });
  it('undoes and redoes points, draws the roller circles and the learner’s cam', () => {
    open();
    fireEvent.click(screen.getByTestId('c03-next'));
    more();
    const place = (station: number) => {
      const t = stationTarget(START, station);
      fireEvent.change(screen.getByTestId('c03-mark-station'), { target: { value: String(station) } });
      fireEvent.change(screen.getByTestId('c03-mark-distance'), { target: { value: String(t.distanceMm) } });
      fireEvent.change(screen.getByTestId('c03-mark-direction'), { target: { value: String(t.directionDeg) } });
      fireEvent.click(screen.getByTestId('c03-mark'));
    };
    const count = () => screen.getByTestId('c03-construct').querySelectorAll('[data-mark]').length;
    for (const a of [0, 60, 120, 180, 240, 300]) place(a);
    expect(count()).toBe(6);
    fireEvent.click(screen.getByTestId('c03-undo'));
    expect(count()).toBe(5);
    expect((screen.getByTestId('c03-draw-cam') as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByTestId('c03-redo'));
    expect(count()).toBe(6);
    fireEvent.click(screen.getByTestId('c03-rings'));
    expect(screen.getByTestId('c03-construct').querySelectorAll('[data-ring]')).toHaveLength(6);
    fireEvent.click(screen.getByTestId('c03-draw-cam'));
    expect(screen.getByTestId('c03-own-cam').textContent).toBe('The thick curve is your cam, drawn from your circles.');
    expect(screen.getByTestId('c03-construct').querySelector('[data-curve=program-cam]')).toBeNull();
    fireEvent.click(screen.getByTestId('c03-compare'));
    expect(screen.getByTestId('c03-construct').querySelector('[data-curve=program-cam]')).not.toBeNull();
  });
});
