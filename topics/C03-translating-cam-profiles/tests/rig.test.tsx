// @vitest-environment jsdom
// Labels of the cam drawings on narrow and wide stages, the three activities, the point-placing tool and each section drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import Lab from '../Lab';
import { CamStage, frame, StationLines, stationFrame } from '../Rig';
import type { Box } from '../Rig';
import { TryProfile } from '../TryProfile';
import { CASES } from '../content';
import { followerAt, fromPolar, mm, pointAt, pushDirection, START, stationTarget } from '../view';
import type { Settings } from '../view';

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
