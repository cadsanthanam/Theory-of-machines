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
const guess = (option: string) => fireEvent.click(within(screen.getByRole('group', { name: /^My guess/ })).getByRole('radio', { name: option }));
const text = () => screen.getByTestId('f06-experiment').textContent!;
/** Everything that answers a guess is away: what to observe, the numbers, the table and the sentence of what was found. */
function nothingGivenAway() {
  for (const id of ['f06-observe', 'f06-more', 'f06-table']) expect(screen.queryByTestId(id)).toBeNull();
  expect(screen.getByTestId('f06-waiting')).not.toBeNull();
  expect(says()).toBe('');
}
const givenAway = () => {
  for (const id of ['f06-observe', 'f06-more', 'f06-table']) expect(screen.getByTestId(id)).not.toBeNull();
  expect(screen.queryByTestId('f06-waiting')).toBeNull();
};
/** The line drawn through the power at every speed, as the path of the graph. */
const curve = () => screen.getByTestId('f06-plot').querySelector('[data-series="Flat belt"] path')!.getAttribute('d');
const dots = () => screen.getByTestId('f06-plot').querySelectorAll('[data-dot]').length;
/** The peak, the zero and their values, wherever they could be printed, the picture's own words among them. */
const PEAK_AND_ZERO = /10\.19 kW|29\.28|50\.71|726\.0 N|at the best speed|no power at|[Pp]eak /;
const spoken = () => screen.getByTestId('f06-experiment').innerHTML;

describe('what answers a guess', () => {
  for (const [name, option] of [['1. Follow the tension', 'Yes'], ['2. Load the belt', 'Smaller'], ['3. Run it faster', 'It only falls']] as const) {
    it(`is not there on entry and comes with the guess: ${name}`, () => {
      open();
      activity(name);
      more();
      nothingGivenAway();
      guess(option);
      givenAway();
    });
  }
  it('comes without a guess once the marker has reached the tight end', () => {
    open();
    more();
    slide(54);
    nothingGivenAway();
    slide(MARKER_STEPS);
    expect(says()).toContain('Each bit of wrap multiplies the grip.');
    givenAway();
  });
  it('comes without a guess once the belt has slipped at both settings', () => {
    open();
    activity('2. Load the belt');
    more();
    slide(8);
    nothingGivenAway();
    fireEvent.click(within(screen.getByRole('group', { name: 'Initial tension' })).getByRole('radio', { name: '400 N' }));
    givenAway();
  });
  it('shows no curve, peak or zero of the power before a guess or the speed has shown it', () => {
    open();
    activity('3. Run it faster');
    more();
    expect([curve(), dots()]).toEqual(['', 0]);
    expect(spoken()).not.toMatch(PEAK_AND_ZERO);
    nothingGivenAway();
    // one speed up (15 m/s): the two points tried, and still no curve
    slide(2);
    expect([curve(), dots()]).toEqual(['', 2]);
    expect(spoken()).not.toMatch(PEAK_AND_ZERO);
    nothingGivenAway();
  });
  it('draws the curve, its peak and its zero with the guess', () => {
    open();
    activity('3. Run it faster');
    guess('It only rises');
    expect(curve()).toMatch(/^M.+L/);
    expect(dots()).toBe(2);
    expect(text()).toContain('Peak 10.19 kW at 29.28 m/s; no power at 50.71 m/s.');
  });
  it('draws them without a guess once the power has been seen to fall', () => {
    open();
    activity('3. Run it faster');
    more();
    slide(7);
    nothingGivenAway();
    slide(8);
    expect(curve()).toMatch(/^M.+L/);
    expect(text()).toContain('Peak 10.19 kW at 29.28 m/s');
    givenAway();
  });
});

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
    guess('Yes');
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
    askFor({ activity: 'A003' });
    open();
    expect(screen.getByTestId('f06-experiment').getAttribute('data-activity')).toBe('A003');
    expect(askedFor()).toBeNull();
  });
  it('opens the load of the third worked example at 3 kW', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    fireEvent.click(within(screen.getByTestId('gear-F06-P005')).getByTestId('f06-lab-link'));
    cleanup();
    open();
    expect(screen.getByTestId('f06-experiment').getAttribute('data-activity')).toBe('A002');
    expect(screen.getByTestId('f06-value').textContent).toBe('3.00 kW');
    expect(screen.getByTestId('f06-tiles').textContent).toContain('3.00 kW');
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
