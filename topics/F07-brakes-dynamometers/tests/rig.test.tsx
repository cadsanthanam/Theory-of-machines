// @vitest-environment jsdom
// The drawings against the view's layouts, the three activities and each section drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import Lab from '../Lab';
import { askFor, askedFor } from '../labCase';
import type { BandInput, BlockInput } from '../model';
import { BandDrawing, BlockDrawing } from '../Rig';
import { TryBrake } from '../TryBrake';
import { bandCase, blockCase, blockLayout, dataOf } from '../view';

afterEach(() => { cleanup(); resetGearProblems(); });

describe('the drawings agree with the model', () => {
  it('draws each force of the block brake at the view’s size, and only a marked pull on a problem drawing', () => {
    const input = blockCase() as BlockInput;
    const c = render(createElement(BlockDrawing, { input, label: 'b', forces: 'all', values: true, turning: 'ccw' })).container;
    const shown = [...c.querySelectorAll('[data-force]')].map((g) => [g.getAttribute('data-force'), Number(g.getAttribute('data-newtons'))]);
    expect(shown).toEqual(blockLayout(input).arrows.map((a) => [a.key, a.newtons]));
    expect(c.textContent).toContain('N = 477.9 N');
    cleanup();
    const p = render(createElement(BlockDrawing, { input, label: 'b', forces: 'none', dims: true, turning: 'both' })).container;
    expect(p.querySelector('[data-force]')).toBeNull();
    expect(p.querySelectorAll('[data-turn]')).toHaveLength(2);
    expect(p.textContent).toContain('a = 600 mm');
  });
  it('draws the band thicker at its tight end and says which end that is', () => {
    for (const sense of ['cw', 'ccw'] as const) {
      const c = render(createElement(BandDrawing, { input: bandCase(sense) as BandInput, label: 'b', tensions: true, turning: sense })).container;
      const width = (run: string) => Number(c.querySelector(`[data-run=${run}]`)!.getAttribute('data-width'));
      const tight = dataOf(bandCase(sense)).tightEnd!, slack = tight === 'pin' ? 'lever' : 'pin';
      expect(width(tight)).toBeGreaterThan(width(slack));
      expect(c.querySelector(`[data-label=${tight}]`)!.textContent).toBe('tight');
      cleanup();
    }
  });
});

const open = () => render(createElement(MemoryRouter, null, createElement(TryBrake)));
const state = () => screen.getByTestId('f07-state').textContent;
const tiles = () => screen.queryByTestId('f07-tiles')?.textContent ?? '';
const slide = (v: number) => fireEvent.change(screen.getByTestId('f07-slider'), { target: { value: String(v) } });
const reverse = () => fireEvent.click(screen.getByTestId('f07-reverse'));
const more = () => { const d = document.querySelector('details.vel-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const activity = (name: string) => fireEvent.click(within(screen.getByRole('navigation', { name: 'Activities' })).getByRole('button', { name }));

describe('the block brake', () => {
  it('shows no numbers on entry', () => {
    open();
    expect(screen.getByTestId('f07-block').textContent).not.toMatch(/\d/);
    expect(screen.queryByTestId('f07-tiles')).toBeNull();
    expect(state()).toBe('');
  });
  it('compares the two directions, then finds the height at which it grips by itself', () => {
    open();
    reverse();
    expect(state()).toContain('26.76 N·m');
    expect(state()).toContain('23.81 N·m');
    expect(tiles()).toContain('Braking torque, clockwise23.81 N·m');
    reverse();
    slide(5);
    expect(screen.getByTestId('f07-badge').textContent).toBe('Grips by itself');
    expect(state()).toContain('No pull is needed');
    expect(tiles()).toContain('no value');
  });
  it('lists the moments under More', () => {
    open();
    more();
    expect(screen.getByTestId('f07-table').textContent).toContain('Moment of friction');
  });
});

describe('the band brake', () => {
  it('reverses, and reads the tension at the marker', () => {
    open();
    activity('2. Wrap a band');
    slide(100);
    expect(state()).toContain('Here the band pulls with 1601 N.');
    reverse();
    expect(screen.getByTestId('f07-value').textContent).toContain('0.00°');
    expect(state()).toContain('only 75.04 N·m');
    expect(tiles()).toContain('Braking torque, clockwise200.3 N·m');
  });
});

describe('the rope brake', () => {
  it('shows the readings on entry and the power after a new weight', () => {
    open();
    activity('3. Measure the power');
    expect(tiles()).toContain('35.0 N');
    expect(tiles()).not.toContain('kW');
    fireEvent.click(screen.getByRole('radio', { name: '600 N' }));
    expect(tiles()).toContain('8.74 kW');
    expect(screen.getByTestId('f07-says').textContent).toContain('8.75 %');
  });
  it('shows the power once More is opened', () => {
    open();
    activity('3. Measure the power');
    more();
    expect(tiles()).toContain('5.83 kW');
    expect(screen.getByTestId('f07-weights').querySelectorAll('tbody tr')).toHaveLength(3);
  });
  it('opens at the activity a worked example asks for, once', () => {
    askFor('A003');
    open();
    expect(screen.getByTestId('f07-experiment').getAttribute('data-activity')).toBe('A003');
    expect(askedFor()).toBeNull();
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
  });
  it('shows all four practice problems, with drawings, stepped hints and lab links', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    expect(screen.getAllByTestId(/^gear-F07-P00\d$/)).toHaveLength(7);
    expect(within(screen.getByTestId('f07-spare')).getByTestId('gear-F07-P007')).toBeTruthy();
    expect(screen.getAllByTestId('f07-hint')).toHaveLength(8);
    expect(screen.getAllByTestId('f07-lab-link')).toHaveLength(3);
    for (const id of ['P001', 'P002', 'P003', 'P004', 'P007']) expect(screen.getByTestId('gear-F07-' + id).querySelector('figure svg')).not.toBeNull();
  });
});
