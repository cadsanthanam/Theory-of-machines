// @vitest-environment jsdom
// The plots, the three activities, the problems' plots and hints and each section of the lesson drawing itself. Expected numbers are the
// sentences of the manuscript, which tests/content.test.ts and tests/view.test.ts hold to the Python reference.
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import { figures } from '../Figures';
import Lab from '../Lab';
import { ACTIVITIES, FIGURES, lesson } from '../lesson';
import { ENERGY_Y, TORQUE_Y, WAVES_ENERGY_Y, WAVES_TORQUE_Y } from '../Plots';
import type { Range } from '../Plots';
import { TryShaft } from '../TryShaft';
import { COUNTS, curve, delayed, otherCurve, params, runOf, spaced } from '../view';
import type { D04Run } from '../model';

afterEach(() => { cleanup(); resetGearProblems(); vi.unstubAllGlobals(); });
const open = () => render(createElement(MemoryRouter, null, createElement(TryShaft)));
const root = () => screen.getByTestId('d04-experiment');
const says = () => screen.getByTestId('d04-says').textContent;
const readout = () => [...screen.getByTestId('d04-readouts').querySelectorAll('dd')].map((d) => d.textContent);
const activity = (n: 1 | 2 | 3) => fireEvent.click(screen.getByRole('button', { name: `${n}. ${ACTIVITIES[n].title}` }));
const pick = (name: string) => fireEvent.click(screen.getByRole('radio', { name }));
const more = () => { const d = document.querySelector('.d04-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const delayBox = () => screen.getByTestId('d04-delay').querySelector('input[type=text]') as HTMLInputElement;
const series = (testId: string) => [...screen.getByTestId(testId).querySelectorAll('[data-series]')].map((g) => g.getAttribute('data-series'));

describe('the fixed axes', () => {
  const inside = (run: D04Run, torque: Range, energy: Range) => {
    for (const p of curve(run, 2)) {
      for (const t of [p.torqueNm, ...p.partsNm]) { expect(t).toBeGreaterThanOrEqual(torque.min); expect(t).toBeLessThanOrEqual(torque.max); }
      expect(p.energyJ).toBeGreaterThanOrEqual(energy.min); expect(p.energyJ).toBeLessThanOrEqual(energy.max);
    }
  };
  it('hold every curve the activities can make', () => {
    for (const n of [1, 2, ...COUNTS]) inside(runOf(params(n)), TORQUE_Y, ENERGY_Y);
    for (let d = 0; d <= 710; d += 10) inside(spaced(d), TORQUE_Y, ENERGY_Y);
    inside(runOf(params(4, delayed(0, 90, 180, 270))), TORQUE_Y, ENERGY_Y);
    for (const n of [2, 3]) inside(otherCurve(n), WAVES_TORQUE_Y, WAVES_ENERGY_Y);
  });
});

describe('activity 1: add a second cylinder', () => {
  it('starts with one cylinder and says what two change', () => {
    open();
    expect(root().getAttribute('data-cylinders')).toBe('1');
    expect(readout()[2]).toBe('870.9 J');
    expect(says()).toBe('');
    expect(series('d04-energy')).toEqual(['Now']);
    pick('2');
    expect(says()).toBe('The work per cycle is now 1500 J and the mean torque 119.4 N·m. The swing of energy is 679.5 J, less than the 870.9 J of one cylinder. One cylinder doing the same 1500 J would swing by 1742 J, 2.563 times as much.');
    expect(series('d04-torque')).toHaveLength(3);
    expect(series('d04-energy').sort()).toEqual(['1 cylinder (the start)', 'Now']);
    fireEvent.change(screen.getByRole('slider', { name: /Crank angle of the cursor/ }), { target: { value: '90' } });
    expect(screen.getByTestId('d04-state').textContent).toBe('At 90°: −19.10 and +668.5 N·m, sum 649.4 N·m.');
    fireEvent.click(screen.getByTestId('d04-reset'));
    expect(root().getAttribute('data-cylinders')).toBe('1');
    expect(says()).toBe('');
  });
  it('turns the cursor over the cycle with Play and stops at its end', () => {
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f));
    vi.stubGlobal('cancelAnimationFrame', () => undefined);
    open();
    fireEvent.click(screen.getByTestId('d04-play'));
    let now = 0;
    for (let i = 0; i < 60 && frames.length && root().getAttribute('data-angle') !== '720'; i++) { const f = frames.shift()!; now += 250; act(() => f(now)); }
    expect(root().getAttribute('data-angle')).toBe('720');
    expect(screen.getByTestId('d04-play').textContent).toBe('Play');
  });
});

describe('activity 2: count up', () => {
  it('reads each count, then the sentence of the manuscript once three, four and six have been tried', () => {
    open();
    activity(2);
    expect(says()).toBe('');
    pick('3');
    expect(says()).toContain('3 cylinders swing by 430.0 J.');
    pick('4');
    pick('6');
    expect(says()).toBe('Three cylinders swing by 430.0 J, four by 187.5 J and six by 75.50 J. Against one cylinder doing the same work that is 6.075, 18.58 and 69.21 times smaller. With four the torque never falls below zero; with six it stays between 261.0 and 534.8 N·m.');
    expect(series('d04-torque')).toHaveLength(7);
  });
  it('offers the curve on a 360° cycle, where three cylinders cancel the swing completely', () => {
    open();
    activity(2);
    more();
    expect(document.body.textContent).toContain('Firing orders 1-3-4-2 and 1-2-4-3 give the same curve.');
    pick('1000 + 400 sin 2θ − 150 cos 4θ, 360° cycle');
    expect(readout()[5]).toBe('1.000');
    pick('3');
    expect(readout()[5]).toBe('Not defined: the combined torque does not fluctuate.');
    expect(says()).toContain("The cylinders cancel each other's rise and fall exactly.");
  });
});

describe('activity 3: space them badly', () => {
  it('says what bunched working strokes cost, and draws even spacing beside it', () => {
    open();
    activity(3);
    pick('180° after the first');
    expect(says()).toContain('The swing is now 1119 J, more than one cylinder alone (870.9 J), although the work has doubled. Both working strokes come in the second turn, and the first turn has none.');
    expect(says()).toContain('These delays are spaced for a 360° cycle.'); // 180° is half the step of two evenly spaced cylinders
    expect(series('d04-energy').sort()).toEqual(['Now', 'Two cylinders, spaced evenly']);
  });
  it('takes any delay of the second cylinder, and refuses one outside the cycle', () => {
    open();
    activity(3);
    more();
    fireEvent.change(delayBox(), { target: { value: '0' } });
    expect(says()).toContain('act on the shaft like one larger cylinder.');
    expect(readout()[2]).toBe('1742 J');
    fireEvent.change(delayBox(), { target: { value: '720' } });
    expect(screen.getByTestId('d04-invalid').textContent).toContain('A firing delay must lie from 0 up to, but not including, the cycle angle (here 720°).');
    expect(readout()[2]).toBe('1742 J');
    fireEvent.click(screen.getByTestId('d04-ninety'));
    expect(screen.queryByTestId('d04-invalid')).toBeNull();
    expect(says()).toContain('spaced for a 360° cycle');
    expect(readout()[2]).toBe('1897 J');
  });
});

describe('the problems', () => {
  it('open the plot and table a question asks to be read, and its hints one at a time', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'assessment' })));
    const card = screen.getByTestId('gear-D04-P105');
    const read = card.querySelector('.d04-read') as HTMLDetailsElement;
    expect(read.querySelector('summary')!.textContent).toBe('Plot and table: three cylinders');
    expect(read.textContent).toContain('Stored energy (J)');
    fireEvent.click(within(card).getByTestId('d04-hint'));
    fireEvent.click(within(card).getByTestId('d04-hint'));
    expect(within(card).getByTestId('d04-hints').querySelectorAll('li')).toHaveLength(2);
    expect(within(card).queryByTestId('d04-hint')).toBeNull();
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
