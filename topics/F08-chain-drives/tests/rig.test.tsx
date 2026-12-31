// @vitest-environment jsdom
// The drawings against the model's pins, the three activities and each section drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetGearProblems } from '../../../src/shared/gears/Problems';
import { HINTS } from '../content';
import Lab from '../Lab';
import { askFor, askedFor } from '../labCase';
import { DriveDrawing, SprocketDrawing } from '../Rig';
import { TryChain } from '../TryChain';
import { driveCase, sprocketLayout } from '../view';

beforeEach(() => { vi.stubGlobal('matchMedia', () => ({ matches: true })); });
afterEach(() => { cleanup(); resetGearProblems(); vi.unstubAllGlobals(); });

describe('the drawings agree with the model', () => {
  it('draws one pin for each tooth, the straight part and, with values, both speeds', () => {
    const c = render(createElement(SprocketDrawing, { input: driveCase(), chiRad: 0, label: 's', values: true })).container;
    expect(c.querySelectorAll('[data-pin=wheel]')).toHaveLength(17);
    expect(c.querySelectorAll('[data-pin=strand]')).toHaveLength(sprocketLayout(driveCase(), 0).strandMm.length);
    expect(c.querySelector('[data-speed=along]')!.textContent).toContain('1.334 m/s');
    cleanup();
    const bare = render(createElement(SprocketDrawing, { input: driveCase(), chiRad: 0, label: 's', values: false })).container;
    expect(bare.textContent).not.toMatch(/\d/);
  });
  it('hides a tooth number that is still to be counted', () => {
    const c = render(createElement(DriveDrawing, { input: driveCase(), label: 'd', counted: { driver: true, driven: false }, distance: 'letter' })).container;
    expect(c.querySelector('[data-label=driver]')!.textContent).toBe('17 teeth');
    expect(c.querySelector('[data-label=driven]')!.textContent).toBe('? teeth');
    expect(c.querySelectorAll('[data-sprocket=driven] [data-pin=wheel]')).toHaveLength(38);
  });
});

const open = () => render(createElement(MemoryRouter, null, createElement(TryChain)));
const state = () => screen.getByTestId('f08-state').textContent;
const press = (id: string) => fireEvent.click(screen.getByTestId(id));
const more = () => { const d = document.querySelector('details.vel-more') as HTMLDetailsElement; d.open = true; fireEvent(d, new Event('toggle')); };
const activity = (name: string) => fireEvent.click(within(screen.getByRole('navigation', { name: 'Activities' })).getByRole('button', { name }));

describe('no straight part of the chain is drawn (it belongs to the belt topic)', () => {
  it.each(['intro', 'concepts', 'solve', 'assessment'] as const)('%s', (section) => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    const sprockets = container.querySelectorAll('[data-sprocket]');
    // the only lines in the chain's colour are the half circles of a sketch, never a tangent from one sprocket to the other
    expect(container.querySelectorAll('.f08-stage [data-sprocket] ~ path[stroke="var(--output)"]')).toHaveLength(0);
    for (const s of sprockets) expect([...s.querySelectorAll('path[stroke="var(--output)"]')].every((p) => p.getAttribute('data-part') === 'wrap')).toBe(true);
  });
  it('and the third activity, with a distance chosen', () => {
    open();
    activity('3. Count teeth, not diameters');
    fireEvent.click(screen.getByRole('radio', { name: '500 mm' }));
    expect(screen.getByTestId('f08-drive').querySelectorAll('path[stroke="var(--output)"]')).toHaveLength(0);
    expect(screen.getByTestId('f08-experiment').textContent).toContain('The straight parts between the sprockets are not drawn.');
  });
});

describe('a problem drawing shows nothing that is asked for', () => {
  const figures = (section: 'solve' | 'assessment') => [...render(createElement(MemoryRouter, null, createElement(Lab, { section }))).container.querySelectorAll('figure[data-figure]')];
  it('marks the sense of the driver only', () => {
    const all = [...figures('solve'), ...figures('assessment')];
    expect(all.map((f) => f.getAttribute('data-figure')).sort()).toEqual(['p001Drive', 'p002Drive', 'p003Drive', 'p005Drive', 'p101Drive']);
    for (const f of all) {
      expect(f.querySelectorAll('[data-sprocket=driver] [data-turn]')).toHaveLength(1);
      expect(f.querySelectorAll('[data-sprocket=driven] [data-turn]')).toHaveLength(0);
    }
  });
  it('leaves no pins to count where the tooth numbers are the unknowns', () => {
    const unknown = figures('solve').find((f) => f.getAttribute('data-figure') === 'p005Drive')!;
    expect(unknown.querySelectorAll('[data-pin], [data-part=polygon]')).toHaveLength(0);
    expect([...unknown.querySelectorAll('[data-label]')].map((t) => t.textContent)).toEqual(['z₁ = ?', 'z₂ = ?']);
    expect(unknown.querySelectorAll('[data-part=teeth], [data-part=carrying]')).toHaveLength(0);
    expect(unknown.querySelectorAll('[data-part=wrap]')).toHaveLength(2);
  });
  it('while the lesson’s own drawing keeps both arrows', () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section: 'intro' })));
    expect(container.querySelectorAll('[data-figure=drive] [data-turn]')).toHaveLength(2);
  });
});

const guess = (name: string) => fireEvent.click(within(screen.getByTestId('f08-guess')).getByRole('radio', { name }));
const waits = () => screen.queryByTestId('f08-more-waits')?.textContent ?? '';
const moreText = () => document.querySelector('details.vel-more')!.textContent!;

describe('what answers a guess appears after the guess or after the action, and never on entry', () => {
  it('has the guess above the drawing in every activity', () => {
    open();
    for (const [name, stage] of [['1. A chain on a polygon', 'f08-sprocket'], ['2. Choose the number of teeth', 'f08-sprocket'], ['3. Count teeth, not diameters', 'f08-drive']] as const) {
      activity(name);
      expect(screen.getByTestId('f08-guess').compareDocumentPosition(screen.getByTestId(stage)) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    // no title of an activity says what a guess asks
    expect(screen.getByRole('navigation', { name: 'Activities' }).textContent).not.toMatch(/rough|links/i);
  });
  it('activity 1: absent on entry', () => {
    open();
    more();
    expect(screen.queryByTestId('f08-table')).toBeNull();
    expect(screen.queryByTestId('f08-tooth')).toBeNull();
    expect(screen.queryByTestId('f08-tiles')).toBeNull();
    expect(screen.queryByTestId('f08-plot')).toBeNull();
    expect(moreText()).not.toMatch(/m\/s|cos|along the chain/);
    expect(waits()).toContain('after your guess, or once you have turned the sprocket');
  });
  it('activity 1: a guess opens More; no drawing of values without a turn', () => {
    open();
    more();
    guess('change a little');
    expect(screen.getByTestId('f08-tooth').querySelectorAll('tbody tr')).toHaveLength(3);
    expect(screen.queryByTestId('f08-plot')).toBeNull();
  });
  it('activity 1: a turn without a guess opens More, and the trace goes only as far as the turn until a guess or a whole tooth', () => {
    open();
    press('f08-step');
    more();
    expect(screen.getByTestId('f08-tooth')).toBeTruthy();
    const plot = () => screen.getByTestId('f08-plot');
    expect(plot().querySelectorAll('details tbody tr')).toHaveLength(3);
    expect(plot().querySelector('svg')!.getAttribute('aria-label')).not.toMatch(/dips/);
    guess('change a lot');
    expect(plot().querySelectorAll('details tbody tr')).toHaveLength(61);
    expect(plot().querySelector('svg')!.getAttribute('aria-label')).toContain('With 17 teeth it dips to 98.30 %.');
  });
  it('activity 2: the comparison waits for the guess or for 9 teeth', () => {
    open();
    activity('2. Choose the number of teeth');
    more();
    expect(screen.queryByTestId('f08-ripple')).toBeNull();
    press('f08-play');
    fireEvent.click(screen.getByRole('radio', { name: '25 teeth' }));
    press('f08-play');
    expect(state()).toBe('The comparison and the tables appear after your guess, or once you have played 9 teeth and one other number.');
    expect(screen.queryByTestId('f08-ripple')).toBeNull();
    expect(screen.getByTestId('f08-experiment').textContent).not.toMatch(/6\.03/);
    fireEvent.click(screen.getByRole('radio', { name: '9 teeth' }));
    press('f08-play');
    expect(state()).toContain('With 9 teeth the speed ripples by 6.03 %.');
    expect(screen.getByTestId('f08-ripple')).toBeTruthy();
  });
  it('activity 2: a guess opens it too', () => {
    open();
    activity('2. Choose the number of teeth');
    more();
    guess('larger');
    expect(screen.getByTestId('f08-ripple')).toBeTruthy();
    press('f08-play');
    fireEvent.click(screen.getByRole('radio', { name: '25 teeth' }));
    press('f08-play');
    expect(state()).toContain('With 9 teeth the speed ripples by 6.03 %.');
  });
  it('activity 3: the links wait for the guess or for two distances', () => {
    open();
    activity('3. Count teeth, not diameters');
    more();
    expect(screen.queryByTestId('f08-centres')).toBeNull();
    expect(moreText()).not.toMatch(/1270|1460|2\.225/);
    fireEvent.click(screen.getByRole('radio', { name: '500 mm' }));
    expect(state()).toContain('Round up to 92 links');
    expect(screen.queryByTestId('f08-centres')).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: '600 mm' }));
    expect(screen.getByTestId('f08-centres').querySelectorAll('tbody tr')).toHaveLength(3);
    press('f08-reset');
    more();
    expect(screen.queryByTestId('f08-centres')).toBeNull();
    guess('12 more links');
    expect(screen.getByTestId('f08-centres')).toBeTruthy();
  });
});

describe('the Experiment states what is given, and can be turned from the keyboard', () => {
  it('lists the pitch and the driver speed in More before any result, and says them in the third activity', () => {
    open();
    more();
    expect(screen.getByTestId('f08-given').textContent).toContain('15.875 mm');
    expect(screen.getByTestId('f08-given').textContent).toContain('300 rev/min, counter-clockwise');
    expect(screen.queryByTestId('f08-start')).toBeNull();
    activity('3. Count teeth, not diameters');
    expect(screen.getByTestId('f08-start').textContent).toBe('The driver turns at 300 rev/min counter-clockwise, and the chain pitch is 15.875 mm.');
  });
  it('steps one tenth of a tooth with the right arrow key', () => {
    open();
    fireEvent.keyDown(screen.getByTestId('f08-turn'), { key: 'ArrowRight' });
    expect(Number(screen.getByTestId('f08-experiment').getAttribute('data-turned'))).toBeCloseTo((2 * Math.PI) / 170, 4);
    fireEvent.keyDown(screen.getByTestId('f08-turn'), { key: 'ArrowDown' });
    expect(Number(screen.getByTestId('f08-experiment').getAttribute('data-turned'))).toBeCloseTo((2 * Math.PI) / 170, 4);
  });
  it('names the button for what it does with reduced motion', () => {
    open();
    expect(screen.getByTestId('f08-play').textContent).toBe('Step a whole tooth');
    cleanup();
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    open();
    expect(screen.getByTestId('f08-play').textContent).toBe('Play');
  });
  it('never draws one number of teeth twice on the speed plot', () => {
    open();
    activity('2. Choose the number of teeth');
    press('f08-play');
    fireEvent.click(screen.getByRole('radio', { name: '9 teeth' }));
    fireEvent.click(screen.getByRole('radio', { name: '17 teeth' }));
    expect(screen.getByTestId('f08-plot').querySelectorAll('[data-series]')).toHaveLength(1);
  });
});

describe('the activities', () => {
  it('shows no numbers on entry, and says what it found after one tooth of steps', () => {
    open();
    expect(screen.getByTestId('f08-sprocket').textContent).not.toMatch(/\d/);
    expect(screen.queryByTestId('f08-tiles')).toBeNull();
    for (let i = 0; i < 5; i++) press('f08-step');
    expect(screen.getByTestId('f08-tiles').textContent).toContain('1.357 m/s');
    for (let i = 0; i < 4; i++) press('f08-step');
    expect(state()).toBe('');
    press('f08-step');
    expect(state()).toContain('rises and falls 0.74 mm');
    expect(screen.getByTestId('f08-tiles').textContent).toContain('1.334 m/s');
    expect(screen.getByTestId('f08-plot').querySelectorAll('details tbody tr')).toHaveLength(61);
    more();
    expect(screen.getByTestId('f08-tooth').querySelectorAll('tbody tr')).toHaveLength(3);
  });
  it('compares the ripple after two numbers of teeth have been played', () => {
    open();
    activity('2. Choose the number of teeth');
    press('f08-play');
    expect(state()).toBe('');
    fireEvent.click(screen.getByRole('radio', { name: '9 teeth' }));
    press('f08-play');
    expect(state()).toContain('With 9 teeth the speed ripples by 6.03 %.');
    expect(screen.getByTestId('f08-plot').textContent).toContain('17 teeth');
  });
  it('counts both sprockets, then chooses a whole number of links', () => {
    open();
    activity('3. Count teeth, not diameters');
    press('f08-count-driver');
    expect(state()).toBe('');
    press('f08-count-driven');
    expect(state()).toContain('134.2 rev/min');
    fireEvent.click(screen.getByRole('radio', { name: '500 mm' }));
    expect(state()).toContain('Round up to 92 links');
  });
  it('opens at the activity a worked example asks for, once', () => {
    askFor('A003');
    open();
    expect(screen.getByTestId('f08-experiment').getAttribute('data-activity')).toBe('A003');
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
  it('sets each practice problem beside the worked example of its method, with the notes above them', () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    const pairs = [...container.querySelectorAll('.gear-pair')].map((pair) => [...pair.querySelectorAll('.gear-card')].map((c) => c.getAttribute('data-testid')!.slice(-4)));
    expect(pairs).toEqual([['P001', 'P004'], ['P002', 'P003'], ['P005', 'P006']]);
    expect(screen.getByTestId('f08-solve-notes').compareDocumentPosition(screen.getByTestId('gear-solve')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('asks each prediction once, in the quick check', () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section: 'concepts' })));
    expect(container.textContent).not.toContain('Predict first');
    expect(screen.getAllByTestId('gear-quick')).toHaveLength(6);
  });
  it('shows all six problems, with drawings, stepped hints and lab links', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    const cards = screen.getAllByTestId(/^gear-F08-P00\d$/);
    expect(cards).toHaveLength(6);
    const hints = ['F08-P001', 'F08-P002', 'F08-P003', 'F08-P004', 'F08-P005', 'F08-P006'].reduce((n, id) => n + (HINTS[id]?.length ?? 0), 0);
    expect(screen.queryAllByTestId('f08-hint')).toHaveLength(hints);
    expect(screen.getAllByTestId('f08-lab-link')).toHaveLength(2);
    for (const id of ['P001', 'P002', 'P003', 'P005']) expect(screen.getByTestId('gear-F08-' + id).querySelector('figure svg')).not.toBeNull();
  });
});

const count = () => { press('f08-count-driver'); press('f08-count-driven'); };
const strip = () => screen.queryByTestId('f08-tiles')?.textContent ?? '';
const explored = () => screen.queryByTestId('f08-explored')?.textContent ?? '';
const marked = () => within(screen.getByRole('navigation', { name: 'Activities' })).getAllByRole('button').map((b) => b.textContent!.endsWith(', explored'));
const radio = (name: string) => fireEvent.click(screen.getByRole('radio', { name }));

describe('an activity is marked as explored once it has been worked through', () => {
  it('activity 1: after one whole tooth, not before; Reset this clears it', () => {
    open();
    expect(explored()).toBe('');
    guess('change a little');
    expect(explored()).toBe('');
    for (let i = 0; i < 9; i++) press('f08-step');
    expect(explored()).toBe('');
    press('f08-step');
    expect(explored()).toBe('You have explored this activity.');
    expect(marked()).toEqual([true, false, false]);
    press('f08-reset');
    expect(explored()).toBe('');
    expect(marked()).toEqual([false, false, false]);
  });
  it('activity 2 after two numbers of teeth, activity 3 after both counts and a distance; the marks stay when moving on', () => {
    open();
    fireEvent.click(screen.getByTestId('f08-next'));
    press('f08-play');
    expect(explored()).toBe('');
    radio('9 teeth');
    press('f08-play');
    expect(explored()).not.toBe('');
    fireEvent.click(screen.getByTestId('f08-next'));
    expect(explored()).toBe('');
    count();
    expect(explored()).toBe('');
    radio('400 mm');
    expect(explored()).not.toBe('');
    expect(marked()).toEqual([false, true, true]);
  });
});

describe('the strip beside the stage', () => {
  it('activity 1: empty on entry; a guess gives greatest, least and ripple; a turn alone gives only the state now until a whole tooth', () => {
    open();
    expect(strip()).toBe('');
    press('f08-step');
    expect(strip()).toContain('Chain speed now');
    expect(strip()).not.toMatch(/Ripple|Greatest|Least/);
    for (let i = 0; i < 9; i++) press('f08-step');
    expect(strip()).toContain('Ripple1.70 %');
    press('f08-reset');
    expect(strip()).toBe('');
    guess('change a little');
    expect(strip()).toBe('Greatest speed1.357 m/sLeast speed1.334 m/sRipple1.70 %');
  });
  it('activity 2: the ripple waits for the comparison', () => {
    open();
    activity('2. Choose the number of teeth');
    press('f08-play');
    radio('25 teeth');
    press('f08-play');
    expect(strip()).not.toMatch(/Ripple|Greatest/);
    radio('9 teeth');
    press('f08-play');
    expect(strip()).toContain('Ripple6.03 %');
    press('f08-reset');
    guess('larger');
    expect(strip()).toContain('Ripple1.70 %');
  });
  it('activity 3: counts, then the driven speed, then the links', () => {
    open();
    activity('3. Count teeth, not diameters');
    expect(strip()).toBe('');
    press('f08-count-driver');
    expect(strip()).toBe('Driver teeth17');
    press('f08-count-driven');
    expect(strip()).toContain('Driven speed134.2 rev/min');
    expect(strip()).not.toContain('Links');
    radio('600 mm');
    expect(strip()).toContain('Links104');
  });
});

describe('the change of the number of teeth is named beside the kept trace', () => {
  const change = () => screen.queryByTestId('f08-change')?.textContent ?? '';
  it('without ripples until the guess or 9 teeth and another, with them afterwards', () => {
    open();
    activity('2. Choose the number of teeth');
    expect(change()).toBe('');
    press('f08-play');
    expect(change()).toBe('');
    radio('25 teeth');
    expect(change()).toBe('Compared with 17 teeth, you now have 25.');
    radio('9 teeth');
    press('f08-play');
    expect(change()).toBe('Compared with 17 teeth, you now have 9. The ripple was 1.70 % and is now 6.03 %.');
    radio('17 teeth');
    expect(change()).toBe('Compared with 9 teeth, you now have 17. The ripple was 6.03 % and is now 1.70 %.');
    press('f08-reset');
    expect(change()).toBe('');
  });
  it('a guess gives the ripples too', () => {
    open();
    activity('2. Choose the number of teeth');
    guess('larger');
    press('f08-play');
    radio('9 teeth');
    expect(change()).toContain('is now 6.03 %.');
  });
});

describe('More says what to do from the start, and the equations only with the results', () => {
  it.each([['1. A chain on a polygon', 4], ['2. Choose the number of teeth', 3], ['3. Count teeth, not diameters', 3]] as const)('%s', (name, steps) => {
    open();
    activity(name);
    more();
    expect(screen.getByTestId('f08-todo').querySelectorAll('li')).toHaveLength(steps);
    expect(moreText()).toContain('Their shape is not part of this model.');
    expect(document.querySelectorAll('.vel-more .gear-eq')).toHaveLength(0);
    expect(moreText()).not.toMatch(/real drive needs more room|quarter of the ripple|139\.3|46\.32/);
    guess(document.querySelector<HTMLInputElement>('[data-testid=f08-guess] input')!.value);
    expect(document.querySelectorAll('.vel-more .gear-eq').length).toBeGreaterThanOrEqual(3);
  });
});

describe('the drawings of the lesson', () => {
  const figure = (section: 'intro' | 'concepts' | 'solve', name: string) => render(createElement(MemoryRouter, null, createElement(Lab, { section }))).container.querySelector(`figure[data-figure=${name}]`)!;
  it('draws a tooth outline round every sprocket whose teeth may be counted', () => {
    const c = render(createElement(DriveDrawing, { input: driveCase(), label: 'd', counted: { driver: true, driven: true }, distance: 'none' })).container;
    expect(c.querySelectorAll('[data-part=teeth]')).toHaveLength(2);
  });
  it('marks the pitch, crosses out the arc and shows the radius and half angle', () => {
    const f = figure('concepts', 'pins');
    expect([...f.querySelectorAll('svg text')].map((t) => t.textContent)).toEqual(['p', 'R', '180°/z']);
    for (const part of ['pitch', 'arc', 'crossed', 'triangle']) expect(f.querySelector(`[data-part=${part}]`), part).not.toBeNull();
  });
  it('numbers the teeth of both sprockets', () => {
    const f = figure('concepts', 'counted');
    expect(f.querySelectorAll('[data-tooth]')).toHaveLength(17 + 38);
  });
  it('puts the speed over three teeth under the carrying pin where the mean speed is taught', () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section: 'concepts' })));
    const f = container.querySelector('[data-concept=mean] figure')!;
    expect(f.querySelectorAll('[data-series]')).toHaveLength(1);
    expect(f.textContent).toContain('The axis starts at 90 %.');
    expect(container.querySelector('[data-concept=corners] figure [data-series]')).toBeNull();
  });
  it('shows the three sprockets above their three traces', () => {
    const f = figure('concepts', 'three');
    expect([...f.querySelectorAll('[data-counted]')].map((g) => g.textContent)).toEqual(['9 teeth', '17 teeth', '25 teeth']);
    expect(f.querySelectorAll('[data-series]')).toHaveLength(3);
  });
  it('writes the givens on worked examples 1 and 3, and rings the carrying pin of the first', () => {
    const one = figure('solve', 'p001Drive');
    expect([...one.querySelectorAll('[data-given]')].map((t) => t.textContent)).toEqual(['Chain pitch p = 15.875 mm', 'Driver 300 rev/min']);
    expect(one.querySelectorAll('[data-part=carrying] [data-arrow]')).toHaveLength(1);
    cleanup();
    const three = figure('solve', 'p005Drive');
    expect([...three.querySelectorAll('[data-given]')].map((t) => t.textContent)).toEqual(['Chain pitch p = 12.7 mm', 'Driver 200 rev/min']);
  });
});
