// @vitest-environment jsdom
// The pulley drawing, the three activities and each section drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import Lab from '../Lab';
import { askFor, askedFor } from '../labCase';
import { MARKER_STEPS, PulleyDrawing, pointerAt } from '../Rig';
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

const thickTo = () => pulley().querySelector('[data-belt=arc][data-to]')?.getAttribute('data-to') ?? null;
const whole = () => dataOf().governingWrapRad.toFixed(4);

describe('the belt’s thickness round the wrap waits (it answers the first guess)', () => {
  it('is a line on entry, and whole with the guess', () => {
    open();
    expect(thickTo()).toBeNull();
    expect(pulley().querySelector('[data-belt=arc][data-plain]')).not.toBeNull();
    expect(screen.getByTestId('f06-unthick').textContent).toContain('as you move the marker along it, or after your guess');
    // the two straight parts stay as thick as their tensions: they are the two ends the guess starts from
    for (const side of ['tight', 'slack']) expect(pulley().querySelector(`[data-belt=${side}]`)).not.toBeNull();
    guess('Yes');
    expect(thickTo()).toBe(whole());
    expect(screen.queryByTestId('f06-unthick')).toBeNull();
  });
  it('follows the marker without a guess, keeps the furthest point, and is whole once the marker has been to the tight end', () => {
    open();
    slide(30);
    const at30 = thickTo();
    expect(Number(at30)).toBeCloseTo(0.3 * dataOf().governingWrapRad, 3);
    expect(pulley().querySelector('[data-belt=arc-rest]')).not.toBeNull();
    slide(10);
    expect(thickTo()).toBe(at30);
    slide(MARKER_STEPS);
    expect(thickTo()).toBe(whole());
    slide(10);
    expect(thickTo()).toBe(whole());
    expect(screen.queryByTestId('f06-unthick')).toBeNull();
  });
  it('starts again with the marker at the slack end when the belt is changed', () => {
    open();
    slide(60);
    more();
    fireEvent.click(within(screen.getByRole('group', { name: 'The belt' })).getByRole('radio', { name: 'V-belt, 40° groove' }));
    expect(thickTo()).toBeNull();
    expect(screen.getByTestId('f06-value').textContent).toContain('at 0°');
  });
});

describe('the marker’s exact entry and the third activity’s opening line', () => {
  const box = () => screen.getByTestId('f06-exact') as HTMLInputElement;
  const enter = (value: string) => fireEvent.change(box(), { target: { value } });
  it('puts the marker at the typed angle, and says why it cannot', () => {
    open();
    more();
    expect(box().value).toBe('0');
    enter('90');
    expect(screen.getByTestId('f06-value').textContent).toBe('615.8 N at 90°');
    enter('400');
    expect(screen.getByTestId('f06-exact-error').textContent).toBe("That point is not on the belt's arc.");
    expect(box().getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByTestId('f06-value').textContent).toBe('615.8 N at 90°');
    slide(MARKER_STEPS);
    expect(screen.queryByTestId('f06-exact-error')).toBeNull();
    expect(box().value).toBe('165.6');
  });
  it('counts the typed tight end as reached', () => {
    open();
    more();
    enter('165.6');
    expect(says()).toContain('Each bit of wrap multiplies the grip.');
  });
  it('is only in the first activity', () => {
    open();
    activity('2. Load the belt');
    more();
    expect(screen.queryByTestId('f06-exact')).toBeNull();
    expect(screen.getByTestId('f06-kept').textContent).toContain('wraps 165.6° (small pulley) and 194.4° (large pulley)');
  });
  it('prints the starting state on the third activity, without More', () => {
    open();
    activity('3. Run it faster');
    expect(screen.getByTestId('f06-start').textContent).toMatch(/^You start at 9\.42 m\/s .*initial tension \(approximate\) is set again.*648\.1 N at 9\.42 m\/s\.$/);
    guess('It rises, then falls');
    expect(screen.getByTestId('f06-start').textContent).toContain('726.0 N at the best speed');
  });
});

describe('the mark of an explored activity', () => {
  const button = (i: number) => within(screen.getByRole('navigation', { name: 'Activities' })).getAllByRole('button')[i]!;
  it('comes when the activity has shown its finding, and stays', () => {
    open();
    slide(54);
    expect(button(0).textContent).toBe('1. Follow the tension');
    slide(MARKER_STEPS);
    expect(button(0).textContent).toBe('1. Follow the tension ✓ (explored)');
    fireEvent.click(button(1));
    expect(button(0).textContent).toContain('(explored)');
    expect(button(1).textContent).toBe('2. Load the belt');
    slide(8);
    fireEvent.click(within(screen.getByRole('group', { name: 'Initial tension' })).getByRole('radio', { name: '400 N' }));
    expect(button(1).textContent).toContain('(explored)');
    fireEvent.click(screen.getByTestId('f06-reset'));
    expect(button(1).textContent).toContain('(explored)');
  });
  it('is not given by a guess alone', () => {
    open();
    guess('Yes');
    expect(button(0).textContent).toBe('1. Follow the tension');
  });
});

describe('pointer positions', () => {
  it('are read from the content box, inside the CSS border', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.style.borderLeftWidth = svg.style.borderRightWidth = svg.style.borderTopWidth = '1px';
    svg.style.borderLeftStyle = svg.style.borderRightStyle = svg.style.borderTopStyle = 'solid';
    svg.getBoundingClientRect = () => ({ left: 10, top: 20, width: 242 }) as DOMRect;
    document.body.append(svg);
    expect(pointerAt(svg, { clientX: 11, clientY: 21 }, 480)).toEqual([0, 0]);
    expect(pointerAt(svg, { clientX: 251, clientY: 201 }, 480)).toEqual([480, 360]);
    svg.remove();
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
  it('gives every solved problem what is to be found, and each worked example the pulley with its sides named', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    expect(screen.getAllByTestId('f06-find')).toHaveLength(6);
    for (const id of ['P001', 'P002', 'P005']) {
      const sides = [...screen.getByTestId('gear-F06-' + id).querySelectorAll('.f06-pulley text[data-label]')].map((t) => t.textContent!.split(' ')[0]);
      expect(sides, id).toEqual(['tight', 'slack']);
    }
    // the drawings added here print no tension
    expect(document.querySelector('[data-figure=p002pulley] svg')!.textContent).toBe('tightslack');
    expect(document.querySelector('[data-figure=p005pulley] svg')!.textContent).toBe('tightslack');
  });
  it('pairs each worked example with its practice, with drawings, hints and lab links', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    expect(screen.getAllByTestId(/^gear-F06-P00\d$/)).toHaveLength(6);
    expect(screen.getAllByTestId('f06-hint')).toHaveLength(6);
    expect(screen.getAllByTestId('f06-lab-link')).toHaveLength(3);
    for (const id of ['P001', 'P002', 'P005']) expect(screen.getByTestId('gear-F06-' + id).querySelector('figure')).not.toBeNull();
  });
});
