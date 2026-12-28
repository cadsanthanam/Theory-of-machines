// @vitest-environment jsdom
// Labels of the cam drawings on narrow and wide stages, the three activities, the point-placing tool and each section drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import Lab from '../Lab';
import { CamStage, frame, PivotStations, stationFrame } from '../Rig';
import type { Box } from '../Rig';
import { TrySwing } from '../TrySwing';
import { CASES } from '../content';
import { fromStart, ground, pushAt, START, stationTarget } from '../view';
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
const CAMS: readonly Settings[] = [START, CASES.P003, CASES.P103, { ...START, direction: 'clockwise' }];

describe('labels of the drawings', () => {
  for (const px of [270, 320, 440]) it(`station numbers stay inside and apart at ${px} px`, () => {
    for (const s of CAMS) {
      const box = stationFrame(s);
      const { container } = render(<svg><PivotStations s={s} u={box.w / px} /></svg>);
      const all = labels(container, box, px);
      cleanup();
      expect(all).toHaveLength(12);
      check(all, box, px);
    }
  });
  for (const px of [270, 440]) it(`the push and travel labels stay inside and apart at ${px} px`, () => {
    for (const theta of [0, 30, 60, 90, 200, 225, 250]) for (const s of CAMS) {
      const box = frame(s);
      const { container } = render(<svg><CamStage s={s} thetaDeg={theta} u={box.w / px} show={{ cam: true, pitch: true, arm: true }} pressure /></svg>);
      const all = labels(container, box, px);
      cleanup();
      check(all, box, px);
    }
  });
});

describe('the drawing agrees with the model', () => {
  it('the push runs from the touching point to the roller’s centre, one roller radius long', () => {
    for (const s of CAMS) for (const theta of [20, 45, 100, 200, 300]) {
      const { contact, centre } = pushAt(s, theta);
      expect(Math.hypot(centre[0] - contact[0], centre[1] - contact[1])).toBeCloseTo(s.rollerMm, 6);
    }
  });
  it('turns the cam the way it is said to turn', () => {
    const [ax, ay] = ground([1, 0], 90, START), [cx, cy] = ground([1, 0], 90, { ...START, direction: 'clockwise' });
    expect([ax, ay, cx, cy].map((v) => Math.round(v * 1e6) / 1e6 + 0)).toEqual([0, 1, 0, -1]);
  });
  it('a typed distance and direction is read back as that point', () => {
    const want = stationTarget(START, 90), point = fromStart(want.distanceMm, want.directionDeg);
    expect(Math.hypot(...point)).toBeCloseTo(want.distanceMm, 9);
  });
});

const open = () => render(createElement(MemoryRouter, null, createElement(TrySwing)));
const says = () => screen.getByTestId('c04-says').textContent;
const slider = () => screen.getByLabelText(/^Cam angle:/);
const pick = (group: string | RegExp, option: string) => fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('radio', { name: option }));
const more = () => { const d = document.querySelector('details.vel-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };

describe('the three activities', () => {
  it('speaks about the arm after one full turn', () => {
    open();
    fireEvent.change(slider(), { target: { value: '200' } });
    expect(says()).toBe('');
    fireEvent.change(slider(), { target: { value: '360' } });
    expect(says()).toBe('The arm starts 28.1° above the line of centres and swings 15° more, taking the roller’s centre 19.6 mm along its arc and 19.5 mm further from the cam centre.');
  });
  it('carries the pivot round twelve stations, then shows the cam', () => {
    open();
    fireEvent.click(screen.getByTestId('c04-next'));
    fireEvent.click(screen.getByTestId('c04-hold'));
    expect(document.querySelector('[data-curve=cam]')).toBeNull();
    for (let i = 0; i < 11; i++) fireEvent.click(screen.getByTestId('c04-station-next'));
    expect(says()).toContain('the twelve dots are the pitch curve');
    expect(document.querySelectorAll('[data-station]')).toHaveLength(12);
    fireEvent.click(screen.getByTestId('c04-show'));
    expect(document.querySelector('[data-curve=cam]')).not.toBeNull();
  });
  it('compares the two directions once the cam is reversed', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: '3. Which way should it turn?' }));
    expect(says()).toBe('');
    fireEvent.click(screen.getByTestId('c04-reverse'));
    expect(screen.getByTestId('c04-turning').textContent).toBe('Turning clockwise');
    expect(says()).toBe('Anticlockwise the largest pressure angle is 12.6° on the rise and 27.4° on the return; clockwise it is 22.9° and 17.7°.');
    fireEvent.change(slider(), { target: { value: '150' } });
    expect(screen.getByTestId('c04-state').textContent).toBe('The direction makes no difference here: 12.5° either way.');
  });
  it('tries the three rollers on a short return', () => {
    open();
    fireEvent.click(screen.getByTestId('c04-next'));
    more();
    const roller = (mm: string) => pick(/^A short return/, mm);
    roller('8 mm');
    expect(screen.queryByTestId('c04-verdict')).toBeNull();
    roller('8.74 mm');
    expect(screen.getByTestId('c04-verdict').textContent).toContain('sharp');
    roller('10 mm');
    expect(screen.getByTestId('c04-verdict').textContent).toContain('cannot follow');
    expect(document.querySelector('[data-back]')).not.toBeNull();
  });
  it('keeps the previous cam when a value is refused', () => {
    open();
    more();
    const arm = screen.getByTestId('c04-field-arm');
    fireEvent.change(arm, { target: { value: '20' } });
    fireEvent.blur(arm);
    expect(screen.getByTestId('c04-error').textContent).toContain('The drawing shows the previous cam.');
    expect(screen.getByTestId('c04-cam').getAttribute('aria-label')).toContain('arm 75 mm');
    fireEvent.change(arm, { target: { value: '80' } });
    fireEvent.blur(arm);
    expect(screen.queryByTestId('c04-error')).toBeNull();
    expect(screen.getByTestId('c04-cam').getAttribute('aria-label')).toContain('arm 80 mm');
  });
});

describe('placing your own points', () => {
  it('says what is wrong with a point and draws your curve from six points', () => {
    open();
    fireEvent.click(screen.getByTestId('c04-next'));
    more();
    const place = (station: number, distance: number, direction: number) => {
      fireEvent.change(screen.getByTestId('c04-mark-station'), { target: { value: String(station) } });
      fireEvent.change(screen.getByTestId('c04-mark-distance'), { target: { value: String(distance) } });
      fireEvent.change(screen.getByTestId('c04-mark-direction'), { target: { value: String(direction) } });
      fireEvent.click(screen.getByTestId('c04-mark'));
    };
    const note = () => screen.getByTestId('c04-mark-says').textContent;
    const right = (a: number) => place(a, stationTarget(START, a).distanceMm, stationTarget(START, a).directionDeg);
    place(60, 40, stationTarget(START, 60).directionDeg);
    expect(note()).toBe('Station 60°: Add the swing at that station.');
    for (const a of [30, 60, 90, 120, 150]) right(a);
    expect(screen.getByTestId('c04-draw')).toHaveProperty('disabled', true);
    right(180);
    expect(note()).toBe('Station 180°: That is the point.');
    fireEvent.click(screen.getByTestId('c04-draw'));
    expect(document.querySelector('[data-curve=yours]')).not.toBeNull();
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
  });
});
