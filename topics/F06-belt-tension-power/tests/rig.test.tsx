// @vitest-environment jsdom
// The pulley drawing, the three activities and each section drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import Lab from '../Lab';
import { askFor, askedFor } from '../labCase';
import { MARKER_STEPS, PulleyDrawing } from '../Rig';
import { TryTension } from '../TryTension';
import { PRESET, dataOf, limitInput, loadInput, pulleyScene } from '../view';

afterEach(() => { cleanup(); resetGearProblems(); });

const drawn = (p: Parameters<typeof PulleyDrawing>[0]['p']) => render(createElement(PulleyDrawing, { p, label: 'belt', values: true })).container;

describe('the drawing agrees with the model', () => {
  it('draws each straight part as thick as its tension', () => {
    const c = drawn(PRESET), scene = pulleyScene(PRESET), d = dataOf(PRESET);
    const thickness = (which: string) => Number(c.querySelector(`[data-belt=${which}]`)!.getAttribute('data-thickness'));
    expect(thickness('tight') / thickness('slack')).toBeCloseTo(d.tightTensionN! / d.slackTensionN!, 2);
    expect(thickness('tight')).toBeCloseTo(scene.spans[0].thickness!, 2);
    expect(c.querySelector('[data-label=tight]')!.textContent).toBe('tight 900.0 N');
  });
  it('shades the wrap a holding load needs, and draws a loose belt over the speed limit', () => {
    expect(drawn(loadInput(dataOf().initialTensionN!, 3000)).querySelector('[data-needed]')).not.toBeNull();
    cleanup();
    const c = drawn(limitInput({ beltSpeedMPerS: 55 }));
    expect(c.querySelector('[data-belt=loose]')).not.toBeNull();
    expect(c.querySelector('[data-belt=tight]')).toBeNull();
  });
});

const open = () => render(createElement(MemoryRouter, null, createElement(TryTension)));
const says = () => screen.getByTestId('f06-says').textContent;
const state = () => screen.getByTestId('f06-state').textContent;
const pulley = () => screen.getByTestId('f06-pulley');
const slide = (v: number) => fireEvent.change(screen.getByTestId('f06-slider'), { target: { value: String(v) } });
const more = () => { const d = document.querySelector('details.vel-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const activity = (name: string) => fireEvent.click(within(screen.getByRole('navigation', { name: 'Activities' })).getByRole('button', { name }));

describe('following the tension', () => {
  it('shows no numbers until the marker moves', () => {
    open();
    expect([...pulley().querySelectorAll('text')].map((t) => t.textContent)).toEqual(['tight', 'slack']);
    expect(screen.queryByTestId('f06-tiles')).toBeNull();
    expect(state()).toBe('');
    expect(says()).toBe('');
  });
  it('prints the tension at the marker and says what it found at the tight end', () => {
    open();
    slide(54);
    expect(pulley().querySelector('[data-label=marker]')!.textContent).toMatch(/^6\d\d\.\d N at 89\.4°$/);
    expect(says()).toBe('');
    slide(MARKER_STEPS);
    expect(pulley().querySelector('[data-label=marker]')!.textContent).toBe('900.0 N at 165.6°');
    expect(says()).toBe('Each bit of wrap multiplies the grip. Over 165.6° the gripping tension can grow 2.38 times, and no more.');
    expect(state()).toContain('on the point of slipping');
  });
  it('shows the short piece, the table and the V-belt under More', () => {
    open();
    more();
    expect(screen.getByTestId('f06-table').querySelectorAll('tbody tr')).toHaveLength(7);
    fireEvent.click(within(screen.getByRole('group', { name: 'The belt' })).getByRole('radio', { name: 'V-belt, 40° groove' }));
    expect(state()).toContain('The slack side is 99.9 N and the belt carries 7.54 kW.');
  });
});

describe('loading the belt', () => {
  it('raises the load until it slips at both settings', () => {
    open();
    activity('2. Load the belt');
    slide(4);
    expect(state()).toContain('The belt holds.');
    expect(screen.getByTestId('f06-bars').textContent).toContain('1.695');
    slide(8);
    expect(state()).toContain('The belt slips. At this initial tension it can carry only 4.75 kW.');
    expect(says()).toBe('');
    fireEvent.click(within(screen.getByRole('group', { name: 'Initial tension' })).getByRole('radio', { name: '400 N' }));
    expect(state()).toContain('2.84 kW');
    expect(says()).toBe('At 648.1 N of initial tension the belt slips at 4.75 kW. Slackened to 400 N it slips at 2.84 kW.');
  });
});

describe('running it faster', () => {
  it('finds the best speed with a hold mark and draws the belt slack beyond the limit', () => {
    open();
    activity('3. Run it faster');
    slide(5);
    fireEvent.click(screen.getByTestId('f06-hold'));
    slide(7);
    expect(says()).toBe('With its tight side kept at 900 N, the belt carries most, 10.19 kW, at 29.28 m/s. Faster than that, its own mass uses up the tension.');
    slide(11);
    expect(state()).toContain('Run it slower.');
    expect(pulley().querySelector('[data-belt=loose]')).not.toBeNull();
    expect(screen.getByTestId('f06-tiles').textContent).toContain('slower speed needed');
  });
  it('opens at the activity a worked example asks for, once', () => {
    askFor('A003');
    open();
    expect(screen.getByTestId('f06-experiment').getAttribute('data-activity')).toBe('A003');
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
  it('pairs each worked example with its practice, with drawings, hints and lab links', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    expect(screen.getAllByTestId(/^gear-F06-P00\d$/)).toHaveLength(6);
    expect(screen.getAllByTestId('f06-hint')).toHaveLength(6);
    expect(screen.getAllByTestId('f06-lab-link')).toHaveLength(3);
    for (const id of ['P001', 'P002', 'P005']) expect(screen.getByTestId('gear-F06-' + id).querySelector('figure')).not.toBeNull();
  });
});
