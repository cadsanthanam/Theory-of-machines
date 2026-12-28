// @vitest-environment jsdom
// The labels of the cam drawing on a phone and on a wide stage, the steps of the three activities, and each section drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import Lab from '../Lab';
import { CamStage, layout } from '../Rig';
import type { CamStageProps } from '../Rig';
import { TryCam } from '../TryCam';
import { START } from '../view';

afterEach(cleanup);
interface Label { name: string; x0: number; x1: number; y0: number; y1: number }
/** Text boxes in screen pixels for a drawing `px` pixels wide. A letter of the 13 px label is at most 7.5 px wide on average. */
function boxes(px: number, props: Omit<CamStageProps, 'u'>): { labels: Label[]; box: ReturnType<typeof layout>; u: number } {
  const box = layout(props.s), u = (box.right - box.left) / px, { container } = render(<svg><CamStage {...props} u={u} /></svg>);
  const labels = [...container.querySelectorAll('text')].map((t): Label => {
    const size = Number(t.getAttribute('font-size') ?? t.parentElement!.getAttribute('font-size')) / u, w = (t.textContent!.length * 7.5 * size) / 13;
    const x = (Number(t.getAttribute('x')) - box.left) / u, y = (Number(t.getAttribute('y')) + box.top) / u + 20;
    const anchor = t.getAttribute('text-anchor'), left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    return { name: t.textContent!, x0: left, x1: left + w, y0: y - 0.75 * size, y1: y + 0.22 * size };
  });
  cleanup();
  return { labels, box, u };
}
const CASES: Omit<CamStageProps, 'u'>[] = [
  { s: START, thetaDeg: 0, curves: true, centreNames: true }, { s: START, thetaDeg: 180, curves: true }, { s: START, thetaDeg: 90, letters: true },
  { s: { ...START, tip: 'knife', lineMm: 10 }, thetaDeg: 30, curves: true }, { s: { ...START, tip: 'flat', lineMm: -20 }, thetaDeg: 270 },
  { s: { tip: 'roller', discMm: 80, offCentreMm: 30, lineMm: 20, rollerMm: 20 }, thetaDeg: 45, curves: true },
];

describe('labels of the cam drawing', () => {
  for (const px of [270, 296, 420]) it(`stay inside the drawing and apart at ${px} px`, () => {
    for (const c of CASES) {
      const { labels, box, u } = boxes(px, c), height = (box.top - box.bottom) / u + 60;
      expect(labels.length).toBeGreaterThan(0);
      for (const b of labels) { expect(b.x0, b.name).toBeGreaterThanOrEqual(0); expect(b.x1, b.name).toBeLessThanOrEqual(px); expect(b.y0, b.name).toBeGreaterThanOrEqual(0); expect(b.y1, b.name).toBeLessThanOrEqual(height); }
      labels.forEach((a, i) => labels.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${a.name} on ${b.name} at ${c.thetaDeg}°`).toBe(false)));
    }
  });
});

const open = () => render(createElement(MemoryRouter, null, createElement(TryCam)));
const says = () => screen.getByTestId('c01-says').textContent;
const theta = () => Number(screen.getByTestId('c01-experiment').getAttribute('data-theta'));
const exact = (deg: number) => fireEvent.change(screen.getByTestId('c01-exact'), { target: { value: String(deg) } });
const more = () => { const d = document.querySelector('details.vel-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const pick = (group: string, option: string) => fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('radio', { name: option }));
const step = (name: string, times: number) => { for (let i = 0; i < times; i++) fireEvent.click(screen.getByRole('button', { name })); };

describe('the three activities', () => {
  it('starts paused at 0° with a roller in line and no circles drawn', () => {
    open();
    expect(theta()).toBe(0);
    expect(screen.getByTestId('c01-cam').querySelector('[data-curve=pitch]')).toBeNull();
    expect(screen.getByTestId('c01-play').textContent).toContain('Play');
    expect(says()).toBe('');
  });
  it('speaks only after a full turn and the button', () => {
    open();
    fireEvent.click(screen.getByTestId('c01-show'));
    expect(screen.getByTestId('c01-cam').querySelectorAll('[data-curve]')).toHaveLength(4);
    expect(says()).toBe('');
    more();
    step('Forward 30°', 12);
    expect(says()).toBe('The roller’s centre stays on a circle 10 mm larger in radius than the disc, with the same centre: 50 mm.');
  });
  it('stops a step on the highest position and says so', () => {
    open();
    const slider = screen.getByLabelText(/^Cam angle:/);
    exact(179);
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(theta()).toBe(180);
    expect(screen.getByTestId('c01-event').textContent).toBe('The follower is at its highest point, 20.00 mm above its lowest.');
  });
  it('compares the followers at a quarter turn', () => {
    open();
    fireEvent.click(screen.getByTestId('c01-next'));
    expect(screen.getByTestId('c01-instruction').textContent).toBe('Choose a follower and turn the cam a quarter turn.');
    more();
    step('Forward 30°', 3);
    expect(says()).toBe('Same cam, same 20 mm lift, but at a quarter turn the flat face is up 10.00 mm and the knife edge only 8.73 mm.');
    pick('Follower', 'Flat face');
    expect(screen.getByTestId('c01-cam').querySelector('[data-face]')).not.toBeNull();
    expect(screen.getByTestId('c01-diagram').querySelectorAll('[data-series]')).toHaveLength(3);
  });
  // What answers a guess: absent on entry, shown after a guess, shown after the activity's action without one.
  const curvePoints = () => [...screen.getByTestId('c01-diagram').querySelectorAll('[data-series] path')].map((p) => (p.getAttribute('d') ?? '').split('L').length);
  const swap = () => { open(); fireEvent.click(screen.getByTestId('c01-next')); more(); };
  const line = () => { open(); fireEvent.click(screen.getByRole('button', { name: '3. Move the follower off centre' })); pick('Follower’s line', '10 mm right'); more(); };
  const nothingToCompare = (turnedTo = 0) => {
    expect(screen.queryByTestId('c01-table')).toBeNull();
    expect(screen.getByTestId('c01-held').textContent).toContain('appears after your guess');
    expect(screen.getByTestId('c01-diagram').querySelectorAll('[data-series]')).toHaveLength(1);
    expect(curvePoints()[0]).toBeLessThanOrEqual(turnedTo + 2);
    expect(says()).toBe('');
  };
  const compared = () => {
    expect(screen.getByTestId('c01-table').querySelectorAll('thead th')).toHaveLength(5);
    expect(screen.getByTestId('c01-diagram').querySelectorAll('[data-series]')).toHaveLength(3);
    expect(curvePoints()[0]).toBeGreaterThan(300);
    expect(screen.queryByTestId('c01-held')).toBeNull();
    expect(screen.queryByTestId('c01-partial')).toBeNull();
  };
  it('holds back the comparison of the followers on entry, also when another follower is picked', () => {
    swap();
    nothingToCompare();
    pick('Follower', 'Flat face');
    nothingToCompare();
    step('Forward 30°', 2);
    nothingToCompare(60);
  });
  it('shows the comparison after a guess', () => {
    swap();
    pick('My guess: Which follower will be highest at a quarter turn?', 'Roller');
    compared();
  });
  it('shows the comparison after a quarter turn without a guess', () => {
    swap();
    step('Forward 30°', 3);
    compared();
  });
  const flatHeld = () => {
    expect(screen.getByTestId('c01-table').textContent).not.toContain('Flat face');
    pick('Follower', 'Flat face');
    expect(screen.queryByTestId('c01-extremes')).toBeNull();
    expect(curvePoints()[0]).toBeLessThan(5);
  };
  const flatShown = () => {
    expect(screen.getByTestId('c01-table').textContent).toContain('Flat face');
    pick('Follower', 'Flat face');
    expect(screen.getByTestId('c01-extremes').textContent).toContain('The flat face is lowest');
    expect(curvePoints()[0]).toBeGreaterThan(300);
  };
  it('holds back the flat face’s values when the line is first moved', () => {
    line();
    flatHeld();
    exact(180);
    expect(screen.queryByTestId('c01-event')).toBeNull();
  });
  it('shows the flat face’s values after a guess', () => {
    line();
    pick('My guess: Will the flat face’s lift change?', 'No, it stays the same');
    flatShown();
  });
  it('shows the flat face’s values after one turn without a guess', () => {
    line();
    step('Forward 30°', 14);
    flatShown();
  });
  it('moves the line and speaks after one turn', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: '3. Move the follower off centre' }));
    pick('Follower’s line', '10 mm right');
    more();
    step('Forward 30°', 14); // two steps stop short, on the highest and lowest positions
    expect(says()).toBe('The knife edge now lifts 20.71 mm and takes 188° to rise.');
    fireEvent.click(screen.getByTestId('c01-reset'));
    expect(says()).toBe('');
  });
  it('keeps the previous cam when a typed size is refused', () => {
    open();
    more();
    const disc = screen.getByTestId('c01-size-disc');
    fireEvent.change(disc, { target: { value: '500' } });
    fireEvent.blur(disc);
    expect(screen.getByTestId('c01-sizes-error').textContent).toContain('The drawing shows the previous cam.');
    fireEvent.change(disc, { target: { value: '60' } });
    fireEvent.blur(disc);
    expect(screen.queryByTestId('c01-sizes-error')).toBeNull();
    expect(screen.getByTestId('c01-circles').textContent).toContain('50.00 mm');
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
  });
});
