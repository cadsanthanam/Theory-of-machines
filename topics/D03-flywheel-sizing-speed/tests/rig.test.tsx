// @vitest-environment jsdom
// The flywheel and rim drawings' labels on a phone and on a wide stage, the two plots over one angle axis, the steps of the three activities
// and of Explore, the order of the Experiment on a phone, the hints and the marker of the questions, and each section of the lesson drawing itself. Expected numbers come from
// draft/fixtures.json.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import file from '../draft/fixtures.json';
import Lab from '../Lab';
import { AlignedPlots } from '../Plots';
import { FlywheelDrawing, RimDrawing } from '../Rig';
import { TURN_SEEN_DEG, TryFlywheel } from '../TryFlywheel';
import { ACTIVITIES } from '../lesson';
import { observation } from '../view';

afterEach(() => { cleanup(); resetGearProblems(); vi.unstubAllGlobals(); });
type Fixture = { id: string; inputs: Record<string, unknown>; expected: Record<string, { value: number }> };
const fixture = (id: string) => (file.fixtures as unknown as Fixture[]).find((c) => c.id === 'D03-' + id)!;
const value = (id: string, key: string) => fixture(id).expected[key]!.value;
const DEG = Math.PI / 180, RPM = Math.PI / 30;
const swing = `${value('F1', 'fluctuationOfEnergyJ').toFixed(1)} J`;
const revMin = (id: string, key: string) => `${(value(id, key) / RPM).toFixed(1)} rev/min`;

/** The boxes of the labels of a drawing `px` wide. jsdom measures nothing: the drawing keeps its first scale of 700 px, so they are worked out. */
function boxes(svg: SVGSVGElement, px: number) {
  const [, , w] = svg.getAttribute('viewBox')!.split(' ').map(Number) as [number, number, number, number], u = w / px, drawn = w / 700;
  return [...svg.querySelectorAll('text')].map((t) => {
    const x = Number(t.getAttribute('x')), y = Number(t.getAttribute('y')), size = Number(t.getAttribute('font-size')) / drawn;
    const width = t.textContent!.length * size * 0.56 * u, anchor = t.getAttribute('text-anchor') ?? 'start';
    const x0 = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
    return { name: t.textContent!, x0, x1: x0 + width, y0: y - size * 0.8 * u, y1: y + size * 0.2 * u };
  });
}
function inside(svg: SVGSVGElement, px: number) {
  const [x0, y0, w, h] = svg.getAttribute('viewBox')!.split(' ').map(Number) as [number, number, number, number], all = boxes(svg, px);
  for (const b of all) { expect(b.x0, b.name).toBeGreaterThanOrEqual(x0); expect(b.x1, b.name).toBeLessThanOrEqual(x0 + w); expect(b.y0, b.name).toBeGreaterThanOrEqual(y0); expect(b.y1, b.name).toBeLessThanOrEqual(y0 + h); }
  all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${a.name} on ${b.name}`).toBe(false)));
}

describe('labels of the drawings', () => {
  for (const px of [180, 240]) it(`the flywheel's inertia stays inside at ${px} px, and its mark turns counter-clockwise`, () => {
    const { container, rerender } = render(<FlywheelDrawing thetaDeg={0} inertiaText="I = 100000 kg·m²" label="A flywheel" />);
    const svg = container.querySelector('svg')!, dot = () => svg.querySelector('[data-mark-dot]')!;
    inside(svg, px);
    const right = [Number(dot().getAttribute('cx')), Number(dot().getAttribute('cy'))];
    rerender(<FlywheelDrawing thetaDeg={90} inertiaText="I = 20 kg·m²" label="A flywheel" />);
    const top = [Number(dot().getAttribute('cx')), Number(dot().getAttribute('cy'))];
    expect(right[0]).toBeGreaterThan(top[0]!);
    expect(top[1]).toBeLessThan(right[1]!);
  });
  for (const px of [250, 320, 540]) it(`the rim's labels stay inside and apart at ${px} px`, () => {
    const { container } = render(<RimDrawing label="A rim" rim={{ meanRadiusM: 0.45, meanRadiusText: 'R = 0.45 m', thicknessM: 0.05107, widthM: 0.10215, thicknessText: '51.07 mm', widthText: '102.1 mm' }} />);
    inside(container.querySelector('svg')!, px);
  });
});

describe('plots over one angle axis', () => {
  it('moves in the plot with the shorter tick labels, so that both axes start at the same place', () => {
    const { container } = render(<AlignedPlots plots={[{ key: 'a', y: { min: 0, max: 2000 }, height: 220, node: 'energy' }, { key: 'b', y: { min: -15, max: 500 }, height: 230, node: 'speed' }]} />);
    const pads = [...container.querySelectorAll<HTMLElement>('.d03-stack > div')].map((d) => parseFloat(d.style.paddingLeft));
    expect(pads).toEqual([0, expect.closeTo(7.4, 6)]);
  });
});

const open = () => render(createElement(MemoryRouter, null, createElement(TryFlywheel)));
const says = () => screen.getByTestId('d03-says').textContent;
const box = (id: string) => screen.getByTestId(id).querySelector('input[type=text]') as HTMLInputElement;
const type = (id: string, v: string) => fireEvent.change(box(id), { target: { value: v } });
const readout = (id = 'd03-readouts') => [...screen.getByTestId(id).querySelectorAll('dd')].map((dd) => dd.textContent);
const more = () => { const d = document.querySelector('.d03-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const nav = (name: string) => fireEvent.click(within(screen.getByRole('navigation', { name: 'Activities' })).getByRole('button', { name }));
const toActivity = (n: 1 | 2 | 3) => nav(`${n}. ${ACTIVITIES[n].title}`);
const series = (id: string) => [...screen.getByTestId(id).querySelectorAll('[data-series]')].map((g) => g.getAttribute('data-series'));
const step = (id: string, name: string) => fireEvent.click(within(screen.getByTestId(id)).getByRole('button', { name }));
const guess = (name: string) => fireEvent.click(screen.getByRole('radio', { name }));
const angle = () => screen.getByTestId('d03-experiment').getAttribute('data-angle');

describe('the activities', () => {
  it('starts at 0° with 20 kg·m² and the speed plot hidden until an unmarked guess', () => {
    open();
    expect(angle()).toBe('0');
    expect(readout()).toEqual([swing, '0.02151', '303.2 rev/min', '296.8 rev/min']);
    expect(screen.queryByTestId('d03-speed')).toBeNull();
    expect(screen.getByTestId('d03-hidden')).toBeTruthy();
    expect(says()).toBe('');
    guess('Neither changes');
    step('d03-inertia-steps', '40');
    expect(readout()[1]).toBe('0.01075');
    expect(document.body.textContent).not.toMatch(/Right\.|Not quite|correct answer/);
    expect(says()).toBe(observation(1));
    expect(series('d03-speed')).toEqual(['Exact speed']);
    expect(screen.getByTestId('d03-speed').querySelector('[data-area]')).not.toBeNull();
  });
  it('sizes the flywheel for each allowed change and keeps a run to compare', () => {
    open();
    guess('Neither changes');
    expect(readout('d03-sizing')).toEqual([`${value('F1', 'inertiaKgM2').toFixed(2)} kg·m²`, '297.0 rev/min', '303.0 rev/min']);
    step('d03-allowed-steps', '4 %');
    expect(readout('d03-sizing')[0]).toBe(`${value('F1', 'inertiaAtCoefficient004KgM2').toFixed(2)} kg·m²`);
    fireEvent.click(screen.getByTestId('d03-keep'));
    step('d03-inertia-steps', '10');
    expect(screen.getByTestId('d03-compare').textContent).toContain('Flywheel inertia: 20.00 kg·m² → 10.00 kg·m²');
    expect(series('d03-speed').sort()).toEqual(['Kept', 'Now']);
    type('d03-inertiaKgM2', '50');
    expect(screen.getByTestId('d03-invalid').textContent).toContain('still show the previous values');
    expect(screen.getByText('Use from 0.1 to 40.')).toBeTruthy();
    expect(box('d03-inertiaKgM2').value).toBe('50');
    type('d03-inertiaKgM2', '0.1');
    expect(screen.queryByTestId('d03-invalid')).toBeNull();
    expect(screen.getByTestId('d03-stale').textContent).toContain('table show the previous case');
    expect(screen.getByTestId('d03-state').textContent).toContain('no flywheel this light');
    expect(screen.getByTestId('d03-speed')).toBeTruthy();
    fireEvent.click(screen.getByTestId('d03-reset'));
    expect(screen.queryByTestId('d03-stale')).toBeNull();
    expect(screen.queryByTestId('d03-compare')).toBeNull();
    expect(screen.queryByTestId('d03-speed')).toBeNull();
  });
  it('moves the cursor round the turn, shows the estimate with its magnified gap and swaps the flywheels', () => {
    open();
    fireEvent.click(screen.getByTestId('d03-next'));
    expect(readout()).toEqual([swing, '0.02000', revMin('F2a', 'speedMaxRadS'), revMin('F2a', 'speedMinRadS')]);
    const speed = screen.getByTestId('d03-speed');
    expect(speed.textContent).not.toContain('fastest');
    guess('Where the stored energy is highest');
    expect(screen.getByTestId('d03-speed').textContent).toContain('fastest');
    expect(screen.getByTestId('d03-speed').textContent).toContain('slowest');
    type('d03-thetaDeg', '81');
    expect(readout('d03-cursor')[0]).toBe('81.00°');
    expect(screen.getByTestId('d03-speed').querySelector('[data-cursor]')!.getAttribute('data-cursor')).toBe('81');
    expect(screen.getByTestId('d03-flywheel').getAttribute('data-crank-angle')).toBe('81');
    expect(says()).toBe(observation(2));
    fireEvent.click(screen.getByTestId('d03-estimate'));
    expect(series('d03-speed').sort()).toEqual(['Estimate, approximate', 'Exact speed']);
    expect(screen.getByTestId('d03-gap')).toBeTruthy();
    expect(screen.getByTestId('d03-gap-says').textContent).toContain('0.005');
    expect(readout('d03-cursor')).toHaveLength(4);
    step('d03-flywheels', 'Light');
    expect(readout()).toEqual([swing, '0.4000', revMin('F2b', 'speedMaxRadS'), revMin('F2b', 'speedMinRadS')]);
    expect(screen.getByTestId('d03-gap-says').textContent).toContain('2.0 %');
    more();
    fireEvent.click(screen.getByTestId('d03-averages'));
    expect(series('d03-speed').sort()).toEqual(['Estimate, approximate', 'Exact speed', 'Middle speed', 'Time-average speed']);
    expect(screen.getByTestId('d03-table').querySelectorAll('tbody tr').length).toBeGreaterThanOrEqual(37);
    expect(screen.getByTestId('d03-further').textContent).toContain('time-average speed');
  });
  it('makes the flywheel lighter until the machine stops', () => {
    open();
    toActivity(3);
    expect(screen.getByTestId('d03-speed')).toBeTruthy();
    expect(screen.queryByTestId('d03-thetaDeg')).toBeNull();
    expect(angle()).toBe('82');
    step('d03-inertia-steps', '8');
    expect(screen.getByTestId('d03-state').textContent).toContain('The machine stops.');
    expect(screen.getByTestId('d03-speed').textContent).toContain('stops here');
    expect(screen.getByTestId('d03-speed').querySelector('[data-area]')).toBeNull();
    expect(readout()[2]).toContain('runs out');
    expect(says()).toBe(observation(3));
    expect(says()).toContain(`stops at ${(value('F4b', 'stallAngleRad') / DEG).toFixed(1)}°`);
    expect(screen.getByText(/There is no speed band/)).toBeTruthy();
    step('d03-inertia-steps', '10');
    expect(screen.getByTestId('d03-state').textContent).toMatch(/^The speed runs from 18\.92 to/);
    fireEvent.click(screen.getByTestId('d03-next'));
    expect(screen.getByTestId('d03-experiment').getAttribute('data-activity')).toBe('explore');
  });
  it('explores the other curves and a speed given at an angle', () => {
    open();
    nav('Explore');
    fireEvent.click(screen.getByRole('radio', { name: 'A curve of straight lines' }));
    expect(readout()[0]).toBe(`${(file.written as Record<string, { value: number }>).sharedLinesSwing!.value.toFixed(0)} J`);
    expect(screen.queryByTestId('d03-angleDeg')).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: 'The first torque curve' }));
    fireEvent.click(screen.getByRole('radio', { name: 'The speed at a named angle' }));
    type('d03-speedRevMin', '60');
    type('d03-angleDeg', '81');
    expect(screen.getByTestId('d03-state').textContent).toContain('The machine stops.');
    expect(screen.getByTestId('d03-speed').textContent).toContain('stops here');
    type('d03-angleDeg', 'x');
    expect(screen.getByTestId('d03-invalid')).toBeTruthy();
    expect(screen.getByTestId('d03-next').getAttribute('href')).toBe('/lab/D03/solve');
    fireEvent.click(screen.getByRole('radio', { name: 'The engine rig, driven on both strokes' }));
    expect(screen.getByTestId('d03-engine-note').textContent).toContain('954.9 rev/min');
  });
});

// The guess is optional: what answers it appears once the learner has guessed, or has done what it is about.
describe('what answers a guess', () => {
  const further = () => [...screen.getByTestId('d03-further-values').querySelectorAll('dt')].map((dt) => dt.textContent);
  const answers = () => [screen.queryByTestId('d03-further'), document.querySelector('.d03-more .d03-sub'), screen.queryByTestId('d03-table')];
  const absent = () => { for (const a of answers()) expect(a).toBeNull(); expect(document.querySelector('.d03-more')!.textContent).not.toMatch(/swing belongs|speed follows the stored energy|runs out on the way/); };
  const present = () => { for (const a of answers()) expect(a).not.toBeNull(); };
  const drawn = () => screen.getByTestId('d03-speed').querySelector('[data-series="Exact speed"] path')!.getAttribute('d')!.length;
  const marks = () => [screen.getByTestId('d03-speed').textContent, screen.getByTestId('d03-speed').querySelector('svg')!.getAttribute('aria-label')].join(' ');

  it('activity 1: absent on entry and after another action, present after a guess', () => {
    open(); more();
    absent();
    expect(screen.queryByTestId('d03-speed')).toBeNull();
    step('d03-allowed-steps', '4 %');
    absent();
    expect(screen.queryByTestId('d03-speed')).toBeNull();
    expect(says()).toBe('Guess, or change the flywheel, to see the speed plot and what you should see.');
    guess('Neither changes');
    present();
    expect(screen.getByTestId('d03-speed')).toBeTruthy();
    expect(says()).toBe(observation(1));
  });
  it('activity 1: present after the flywheel is changed, without a guess, until Reset', () => {
    open(); more();
    step('d03-inertia-steps', '40');
    present();
    expect(says()).toBe(observation(1));
    step('d03-inertia-steps', '20');
    present();
    fireEvent.click(screen.getByTestId('d03-reset'));
    absent();
    expect(screen.queryByTestId('d03-speed')).toBeNull();
  });
  it('activity 2: the curve is traced with the cursor, and the rest waits until it has been to 270°', () => {
    expect(TURN_SEEN_DEG).toBe(270);
    open(); toActivity(2); more();
    absent();
    expect(marks()).not.toMatch(/fastest|slowest/);
    expect(says()).toBe('');
    const entry = drawn();
    type('d03-thetaDeg', '100');
    const traced = drawn();
    expect(traced).toBeGreaterThan(entry);
    absent();
    expect(marks()).not.toMatch(/fastest|slowest/);
    expect(says()).toBe(`Guess, or move the cursor to 270°, to see what you should see.`);
    type('d03-thetaDeg', '40');
    expect(drawn()).toBe(traced);
    type('d03-thetaDeg', String(TURN_SEEN_DEG));
    present();
    expect(marks()).toMatch(/fastest/);
    expect(drawn()).toBeGreaterThan(traced);
    expect(says()).toBe(observation(2));
  });
  it('activity 2: present after a guess without moving the cursor', () => {
    open(); toActivity(2); more();
    const entry = drawn();
    guess('Where the torque is greatest');
    present();
    expect(marks()).toMatch(/fastest/);
    expect(drawn()).toBeGreaterThan(entry);
  });
  it('activity 3: the smallest flywheel waits until one that stops has been tried', () => {
    open(); toActivity(3); more();
    absent();
    expect(further()).not.toContain('The flywheel must have more than');
    step('d03-inertia-steps', '10');
    absent();
    expect(further()).not.toContain('The flywheel must have more than');
    expect(says()).toBe('Guess, or go on to lighter flywheels, to see what you should see.');
    step('d03-inertia-steps', '9');
    present();
    expect(further()).toContain('The flywheel must have more than');
    expect(says()).toBe(observation(3));
  });
  it('activity 3: present after a guess with no flywheel tried, and Explore holds nothing back', () => {
    open(); toActivity(3); more();
    guess('About 10 kg·m²');
    present();
    expect(further()).toContain('The flywheel must have more than');
    nav('Explore'); more();
    expect(further()).toContain('The flywheel must have more than');
    expect(screen.getByTestId('d03-table')).toBeTruthy();
  });
});

const lab = (section: 'intro' | 'concepts' | 'experiment' | 'solve' | 'assessment' | 'summary') => render(createElement(MemoryRouter, null, createElement(Lab, { section })));

describe('the hints and the marker of the questions', () => {
  it('offers hints only after a wrong check, one at a time, and then the full solution', async () => {
    lab('assessment');
    const card = screen.getByTestId('gear-D03-P101');
    expect(within(card).queryByTestId('d03-hint')).toBeNull();
    fireEvent.change(card.querySelector('input[type=text]')!, { target: { value: (fixture('F14').expected.slipRevPerMinAsRadPerS!.value).toFixed(6) } });
    fireEvent.click(within(card).getByTestId('gear-check'));
    expect(within(card).getByTestId('gear-result').textContent).toContain('not rev/min');
    await waitFor(() => expect(within(card).getByTestId('d03-hint').textContent).toBe('Show a hint'));
    for (let i = 0; i < 3; i++) fireEvent.click(within(card).getByTestId('d03-hint'));
    expect(within(card).getByTestId('d03-full-solution')).toBeTruthy();
  });
  it('offers hints straight away on a practice problem, without the shared hint button', () => {
    lab('solve');
    const card = screen.getByTestId('gear-D03-P002');
    expect(within(card).queryByTestId('gear-hint-button')).toBeNull();
    fireEvent.click(within(card).getByTestId('d03-hint'));
    expect(within(card).getByTestId('d03-hints').querySelectorAll('li')).toHaveLength(1);
  });
  it('takes the marked angle as the answer, without showing where the highest point is', () => {
    lab('assessment');
    const card = screen.getByTestId('gear-D03-P104'), marker = within(card).getByRole('slider', { name: 'Marker: crank angle' });
    expect(card.querySelector('[data-line=x]')).toBeNull();
    expect(card.querySelector('[data-dot]')).toBeNull();
    expect(card.querySelector('svg[role=img]')!.getAttribute('aria-label')).not.toContain('highest');
    const top = Math.round(value('F17', 'speedMaxAngleRad') / DEG);
    fireEvent.change(marker, { target: { value: String(top) } });
    expect(card.textContent).toContain(`Marker at ${top}°`);
    fireEvent.click(within(card).getByTestId('d03-mark-use'));
    expect((card.querySelector('#D03-P104-angle') as HTMLInputElement).value).toBe(String(top));
    fireEvent.click(within(card).getByTestId('gear-check'));
    expect(within(card).getByTestId('gear-result').textContent).toContain('Right.');
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = lab(section);
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity|D0\d/);
    for (const el of container.querySelectorAll('[aria-label]')) expect(el.getAttribute('aria-label')).not.toMatch(/NaN|undefined|D0\d/);
    for (const svg of container.querySelectorAll('svg[role=img]')) expect(svg.getAttribute('aria-label')!.length).toBeGreaterThan(20);
  });
  it('draws every figure the lesson and the worked examples name', () => {
    lab('concepts');
    for (const key of ['energy-speed-labelled', 'band', 'band-two', 'markers', 'estimate', 'stall', 'rim']) expect(document.querySelector(`[data-figure=${key}] svg[role=img]`), key).not.toBeNull();
    cleanup();
    lab('solve');
    for (const key of ['band-case', 'speeds-light', 'estimate-angle', 'average', 'stall-case', 'rim-case']) expect(document.querySelector(`[data-figure=${key}] svg[role=img]`), key).not.toBeNull();
    expect([...document.querySelectorAll('[data-figure=average] [data-series]')].map((g) => g.getAttribute('data-series')).sort()).toEqual(['Exact speed', 'Middle speed', 'Time-average speed']);
  });
  it('hides the speed on the Overview, where nothing answers the guess or is said twice', () => {
    const { container } = lab('intro');
    expect(document.querySelectorAll('[data-figure=energy-speed] svg[role=img]')).toHaveLength(1);
    const text = container.textContent!;
    expect(text).toContain('until your guess in the Experiment');
    expect(text).not.toMatch(/cannot remove the swing|lends the same energy|swing of energy stays|By the end you can/);
    expect(text.match(/45 minutes/g)).toHaveLength(1);
  });
});

/** A screen narrower than the two columns: only the answer to the width question is needed. */
const narrow = () => vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
/** The order of these parts in the page. */
const inOrder = (...parts: Element[]) => parts.every((p, i) => i === 0 || Boolean(parts[i - 1]!.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING));
const the = (id: string) => screen.getByTestId(id);
const radio = (name: string) => screen.getByRole('radio', { name });

describe('the order of the Experiment on a phone', () => {
  it('puts Play and the flywheel it turns under the plots and the handle, before the readouts', () => {
    narrow();
    open();
    expect(inOrder(the('d03-energy'), the('d03-inertia-steps'), the('d03-allowedPct'), the('d03-sizing'), the('d03-play'), the('d03-keep'), the('d03-flywheel'), the('d03-readouts'), the('d03-next'))).toBe(true);
    fireEvent.click(the('d03-keep'));
    step('d03-inertia-steps', '10');
    expect(inOrder(the('d03-play'), the('d03-unkeep'), the('d03-flywheel'), the('d03-readouts'), the('d03-compare'))).toBe(true);
    toActivity(2);
    expect(inOrder(the('d03-energy'), the('d03-thetaDeg'), the('d03-estimate'), the('d03-play'), the('d03-reset'), the('d03-flywheel'), the('d03-readouts'), the('d03-next'))).toBe(true);
    type('d03-thetaDeg', '90');
    expect(the('d03-flywheel').getAttribute('data-crank-angle')).toBe('90');
    toActivity(3);
    expect(inOrder(the('d03-energy'), the('d03-inertia-steps'), the('d03-play'), the('d03-flywheel'), the('d03-readouts'), the('d03-next'))).toBe(true);
    for (const id of ['d03-play', 'd03-reset', 'd03-flywheel']) expect(screen.getAllByTestId(id)).toHaveLength(1);
  });
  it('puts the inertia, the angle and Play first in Explore, before the set-up choices', () => {
    narrow();
    open();
    nav('Explore');
    fireEvent.click(radio('The speed at a named angle'));
    expect(inOrder(the('d03-energy'), the('d03-inertiaKgM2'), the('d03-thetaDeg'), the('d03-estimate'), the('d03-play'), the('d03-flywheel'),
      radio('A curve of straight lines'), radio('The middle speed'), the('d03-speedRevMin'), the('d03-angleDeg'), the('d03-allowedPct'), the('d03-sizing'), the('d03-readouts'), the('d03-next'))).toBe(true);
    for (const id of ['d03-inertiaKgM2', 'd03-thetaDeg', 'd03-sizing', 'd03-play', 'd03-flywheel']) expect(screen.getAllByTestId(id)).toHaveLength(1);
  });
  it('leaves the wide screen as it was, with the flywheel and the buttons after the readouts', () => {
    open();
    expect(inOrder(the('d03-allowedPct'), the('d03-readouts'), the('d03-sizing'), the('d03-flywheel'), the('d03-says'), the('d03-play'), the('d03-next'))).toBe(true);
    nav('Explore');
    expect(inOrder(radio('A curve of straight lines'), the('d03-inertiaKgM2'), the('d03-thetaDeg'), the('d03-estimate'), the('d03-readouts'), the('d03-play'))).toBe(true);
  });
});
